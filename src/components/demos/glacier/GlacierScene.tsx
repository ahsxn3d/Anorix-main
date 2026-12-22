'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  CAMERA_LOOK_POINTS,
  CAMERA_PATH_POINTS,
  MONOLITHS,
  type MonolithSpec,
  type ShaderControls,
} from './glacierData';
import {
  ICE_FLOOR_FRAGMENT_SHADER,
  ICE_FLOOR_VERTEX_SHADER,
  MONOLITH_FRAGMENT_SHADER,
  MONOLITH_VERTEX_SHADER,
  SANCTUARY_FRAGMENT_SHADER,
  SANCTUARY_VERTEX_SHADER,
  SKY_FRAGMENT_SHADER,
  SKY_VERTEX_SHADER,
  SNOW_FRAGMENT_SHADER,
  SNOW_VERTEX_SHADER,
  TERRAIN_FRAGMENT_SHADER,
  TERRAIN_VERTEX_SHADER,
} from './glacierShaders';

export interface TelemetryData {
  x: number;
  y: number;
  z: number;
  fps: number;
  progress: number;
}

export interface HoveredTag {
  id: MonolithSpec['id'];
  code: string;
  x: number;
  y: number;
}

interface GlacierSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  selectedId: MonolithSpec['id'] | null;
  onSelectMonolith: (id: MonolithSpec['id'] | null) => void;
  onHoverChange: (tag: HoveredTag | null) => void;
  onHoverSound: () => void;
  globalWireframe: boolean;
  controlsById: Record<MonolithSpec['id'], ShaderControls>;
  onTelemetry: (data: TelemetryData) => void;
}

// Deterministic 2D value noise + FBM for procedural glacial peaks
function hash2D(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise2D(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2D(ix, iz);
  const b = hash2D(ix + 1, iz);
  const c = hash2D(ix, iz + 1);
  const d = hash2D(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm2D(x: number, z: number): number {
  let value = 0;
  let amp = 0.52;
  let freq = 1.0;
  for (let i = 0; i < 5; i++) {
    // Ridged abs noise gives sharp alpine crystalline peaks
    const n = valueNoise2D(x * freq, z * freq);
    const ridge = 1.0 - Math.abs(n * 2.0 - 1.0);
    value += ridge * ridge * amp;
    freq *= 2.04;
    amp *= 0.48;
  }
  return value;
}

function createMonolithGeometry(type: MonolithSpec['geometryType']): THREE.BufferGeometry {
  if (type === 'cryo') {
    const geo = new THREE.DodecahedronGeometry(1.55, 0);
    geo.scale(0.95, 1.18, 0.95);
    return geo;
  }
  if (type === 'prism') {
    const geo = new THREE.CylinderGeometry(0.62, 0.95, 3.35, 6, 3);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      // Taper top & bottom into sharp crystalline prism tips
      const normY = y / 1.675;
      const pinch = Math.max(0.16, 1.0 - Math.pow(Math.abs(normY), 2.4) * 0.85);
      const twist = y * 0.14;
      const rx = (x * Math.cos(twist) - z * Math.sin(twist)) * pinch;
      const rz = (x * Math.sin(twist) + z * Math.cos(twist)) * pinch;
      pos.setXYZ(i, rx, y, rz);
    }
    geo.computeVertexNormals();
    return geo;
  }
  // 'octa' — sculpted double-pyramid ice artifact
  const geo = new THREE.OctahedronGeometry(1.65, 0);
  geo.scale(0.88, 1.38, 0.88);
  return geo;
}

export const GlacierScene: React.FC<GlacierSceneProps> = ({
  scrollProgressRef,
  selectedId,
  onSelectMonolith,
  onHoverChange,
  onHoverSound,
  globalWireframe,
  controlsById,
  onTelemetry,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  // Live reactive refs so the RAF loop reads latest React state without re-mounting WebGL
  const selectedIdRef = useRef<MonolithSpec['id'] | null>(selectedId);
  selectedIdRef.current = selectedId;

  const globalWireframeRef = useRef<boolean>(globalWireframe);
  globalWireframeRef.current = globalWireframe;

  const controlsRef = useRef<Record<MonolithSpec['id'], ShaderControls>>(controlsById);
  controlsRef.current = controlsById;

  const callbacksRef = useRef({
    onSelectMonolith,
    onHoverChange,
    onHoverSound,
    onTelemetry,
  });
  callbacksRef.current = {
    onSelectMonolith,
    onHoverChange,
    onHoverSound,
    onTelemetry,
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglError('WebGL context could not be initialized on this device.');
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const fogColor = new THREE.Color(0x9caab6);
    const fogDensity = 0.0195;
    const sunDirection = new THREE.Vector3(0.45, 0.52, -0.72).normalize();

    const scene = new THREE.Scene();
    scene.background = fogColor;
    scene.fog = new THREE.FogExp2(0x9caab6, fogDensity);

    const camera = new THREE.PerspectiveCamera(
      46,
      (container.clientWidth || window.innerWidth) / Math.max(1, container.clientHeight || window.innerHeight),
      0.1,
      260
    );

    const disposableGeometries: THREE.BufferGeometry[] = [];
    const disposableMaterials: THREE.Material[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposableGeometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      disposableMaterials.push(m);
      return m;
    };

    // 1. ATMOSPHERIC ARCTIC SKY DOME
    const skyGeo = trackGeo(new THREE.SphereGeometry(185, 32, 24));
    const skyMat = trackMat(
      new THREE.ShaderMaterial({
        vertexShader: SKY_VERTEX_SHADER,
        fragmentShader: SKY_FRAGMENT_SHADER,
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uZenithColor: { value: new THREE.Color(0x556776) },
          uMidColor: { value: new THREE.Color(0x8f9fa9) },
          uHorizonColor: { value: new THREE.Color(0xc2cfd9) },
          uSunDirection: { value: sunDirection },
          uTime: { value: 0 },
        },
      })
    );
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyMesh);

    // 2. PROCEDURAL GLACIAL MOUNTAIN VALLEY TERRAIN (160x160)
    const terrainGeo = trackGeo(new THREE.PlaneGeometry(210, 160, 160, 160));
    terrainGeo.rotateX(-Math.PI / 2);
    const tPos = terrainGeo.attributes.position;
    for (let i = 0; i < tPos.count; i++) {
      const vx = tPos.getX(i);
      const vz = tPos.getZ(i) - 34; // Center valley along camera corridor
      tPos.setZ(i, vz);

      // Gently meandering central glacial corridor
      const corridorCenter = Math.sin(vz * 0.055) * 2.6;
      const distFromCorridor = Math.abs(vx - corridorCenter);

      // Smooth valley walls rising sharply on both flanks
      const wallRamp = THREE.MathUtils.smoothstep(distFromCorridor, 5.2, 28.0);
      const outerPeaks = THREE.MathUtils.smoothstep(distFromCorridor, 14.0, 62.0);

      // Distant arctic mountain range closing the horizon around z < -62
      const horizonWall = THREE.MathUtils.smoothstep(-vz, 56, 102);

      const nLarge = fbm2D(vx * 0.042 + 3.1, vz * 0.042 - 1.7);
      const nDetail = fbm2D(vx * 0.11 - 7.3, vz * 0.11 + 4.2);

      let y = -0.35;
      y += wallRamp * (4.2 + nLarge * 16.5 + nDetail * 3.8);
      y += outerPeaks * (6.0 + nLarge * 14.0);
      y += horizonWall * (5.5 + nLarge * 18.0) * (0.45 + 0.55 * Math.min(1, distFromCorridor / 16));

      // Keep Sanctuary clearing & monolith corridor crisp and unobstructed
      const sanctuaryClear = 1.0 - THREE.MathUtils.smoothstep(Math.hypot(vx, vz - 2.2), 4.5, 11.5);
      y *= 1.0 - sanctuaryClear * 0.92;

      tPos.setY(i, y);
    }
    terrainGeo.computeVertexNormals();

    const terrainMat = trackMat(
      new THREE.ShaderMaterial({
        vertexShader: TERRAIN_VERTEX_SHADER,
        fragmentShader: TERRAIN_FRAGMENT_SHADER,
        uniforms: {
          uSunDirection: { value: sunDirection },
          uFogColor: { value: fogColor },
          uFogDensity: { value: fogDensity },
          uTime: { value: 0 },
        },
      })
    );
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    scene.add(terrainMesh);

    // 3. FROZEN VALLEY FLOOR (CRACKED GLACIAL ICE PLANE)
    const floorGeo = trackGeo(new THREE.PlaneGeometry(180, 175, 1, 1));
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = trackMat(
      new THREE.ShaderMaterial({
        vertexShader: ICE_FLOOR_VERTEX_SHADER,
        fragmentShader: ICE_FLOOR_FRAGMENT_SHADER,
        uniforms: {
          uFogColor: { value: fogColor },
          uFogDensity: { value: fogDensity },
          uSunDirection: { value: sunDirection },
          uTime: { value: 0 },
        },
      })
    );
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.set(0, -0.08, -32);
    scene.add(floorMesh);

    // 4. STATION 01: SCULPTED GEODESIC ICE SANCTUARY (IGLOO DOME) AT z = 2.2
    const sanctuaryGroup = new THREE.Group();
    sanctuaryGroup.position.set(0, 0, 2.2);
    scene.add(sanctuaryGroup);

    // Hexagonal crystalline plinth
    const plinthGeo = trackGeo(new THREE.CylinderGeometry(3.25, 3.85, 0.55, 6));
    const plinthMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x6b8194,
        roughness: 0.26,
        metalness: 0.15,
        flatShading: true,
      })
    );
    const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
    plinthMesh.position.y = 0.22;
    sanctuaryGroup.add(plinthMesh);

    // Geodesic dome shell (hemisphere cut from icosahedron)
    const domeGeo = trackGeo(new THREE.IcosahedronGeometry(2.35, 2));
    const dPos = domeGeo.attributes.position;
    for (let i = 0; i < dPos.count; i++) {
      const y = dPos.getY(i);
      if (y < -0.15) {
        dPos.setY(i, -0.15);
      }
    }
    domeGeo.computeVertexNormals();

    const sanctuaryMat = trackMat(
      new THREE.ShaderMaterial({
        vertexShader: SANCTUARY_VERTEX_SHADER,
        fragmentShader: SANCTUARY_FRAGMENT_SHADER,
        transparent: true,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uSunDirection: { value: sunDirection },
          uFogColor: { value: fogColor },
          uFogDensity: { value: fogDensity },
        },
      })
    );
    const domeMesh = new THREE.Mesh(domeGeo, sanctuaryMat);
    domeMesh.position.y = 0.48;
    sanctuaryGroup.add(domeMesh);

    // Architectural geodesic wireframe ribs over the igloo dome
    const domeWireGeo = trackGeo(new THREE.EdgesGeometry(domeGeo, 8));
    const domeWireMat = trackMat(
      new THREE.LineBasicMaterial({
        color: 0xdff2ff,
        transparent: true,
        opacity: 0.42,
      })
    );
    const domeWire = new THREE.LineSegments(domeWireGeo, domeWireMat);
    domeWire.position.y = 0.49;
    domeWire.scale.setScalar(1.006);
    sanctuaryGroup.add(domeWire);

    // Glowing sanctuary interior core crystal
    const coreGeo = trackGeo(new THREE.OctahedronGeometry(0.68, 0));
    const coreMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xe6f6ff,
        transparent: true,
        opacity: 0.85,
      })
    );
    const sanctuaryCore = new THREE.Mesh(coreGeo, coreMat);
    sanctuaryCore.position.y = 1.25;
    sanctuaryGroup.add(sanctuaryCore);

    // Delicate floating technical halo ring around sanctuary
    const haloGeo = trackGeo(new THREE.TorusGeometry(3.45, 0.016, 8, 96));
    const haloMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xdcf0ff,
        transparent: true,
        opacity: 0.45,
      })
    );
    const sanctuaryHalo = new THREE.Mesh(haloGeo, haloMat);
    sanctuaryHalo.rotation.x = Math.PI / 2;
    sanctuaryHalo.position.y = 1.15;
    sanctuaryGroup.add(sanctuaryHalo);

    // Surrounding chiseled ice shards around sanctuary plinth
    const shardGeo = trackGeo(new THREE.ConeGeometry(0.32, 1.45, 5));
    const shardMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x8aa3b8,
        roughness: 0.2,
        metalness: 0.1,
        flatShading: true,
      })
    );
    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * Math.PI * 2 + 0.3;
      const dist = 3.6 + (i % 3) * 0.65;
      const shard = new THREE.Mesh(shardGeo, shardMat);
      shard.position.set(Math.cos(angle) * dist, 0.35 + (i % 2) * 0.25, Math.sin(angle) * dist);
      shard.rotation.set((i % 3 - 1) * 0.22, angle, (i % 2 === 0 ? 1 : -1) * 0.18);
      shard.scale.setScalar(0.65 + (i % 4) * 0.26);
      sanctuaryGroup.add(shard);
    }

    // Subtle scene lights for standard materials (plinth, shards, inner cores)
    const hemiLight = new THREE.HemisphereLight(0xdcebf7, 0x263544, 1.15);
    scene.add(hemiLight);
    const dirLight = new THREE.DirectionalLight(0xf3f9ff, 1.4);
    dirLight.position.set(16, 22, -18);
    scene.add(dirLight);
    const sanctuaryLight = new THREE.PointLight(0xd6f1ff, 3.2, 12);
    sanctuaryLight.position.set(0, 1.35, 2.2);
    scene.add(sanctuaryLight);

    // 5. THREE INTERACTIVE FLOATING REFRACTIVE ICE MONOLITHS
    interface MonolithRuntime {
      spec: MonolithSpec;
      group: THREE.Group;
      outerMesh: THREE.Mesh;
      hitMesh: THREE.Mesh;
      innerGroup: THREE.Group;
      orbitRing: THREE.Mesh;
      shaderMat: THREE.ShaderMaterial;
      hoverValue: number;
      selectedValue: number;
    }

    const monolithRuntimes: MonolithRuntime[] = [];
    const hitMeshes: THREE.Object3D[] = [];

    const hitGeo = trackGeo(new THREE.SphereGeometry(2.35, 12, 10));
    const hitMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));
    const microShardGeo = trackGeo(new THREE.OctahedronGeometry(0.14, 0));

    for (const spec of MONOLITHS) {
      const group = new THREE.Group();
      group.position.set(spec.position[0], spec.position[1], spec.position[2]);
      scene.add(group);

      const outerGeo = trackGeo(createMonolithGeometry(spec.geometryType));
      const shaderMat = trackMat(
        new THREE.ShaderMaterial({
          vertexShader: MONOLITH_VERTEX_SHADER,
          fragmentShader: MONOLITH_FRAGMENT_SHADER,
          transparent: true,
          side: THREE.DoubleSide,
          uniforms: {
            uTime: { value: 0 },
            uFrostDensity: { value: spec.defaults.frostDensity },
            uIorRim: { value: spec.defaults.iorRim },
            uHover: { value: 0 },
            uSelected: { value: 0 },
            uAccent: { value: new THREE.Color(spec.accentHex) },
            uSunDirection: { value: sunDirection },
            uFogColor: { value: fogColor },
            uFogDensity: { value: fogDensity },
          },
        })
      );

      const outerMesh = new THREE.Mesh(outerGeo, shaderMat);
      outerMesh.userData.monolithId = spec.id;
      group.add(outerMesh);

      // Invisible generous raycast target for effortless clicking
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.userData.monolithId = spec.id;
      group.add(hitMesh);
      hitMeshes.push(hitMesh, outerMesh);

      // Inner architectural core unique to each monolith
      const innerGroup = new THREE.Group();
      group.add(innerGroup);

      if (spec.geometryType === 'cryo') {
        const innerGeo = trackGeo(new THREE.IcosahedronGeometry(0.86, 0));
        const innerSolid = new THREE.Mesh(
          innerGeo,
          trackMat(
            new THREE.MeshStandardMaterial({
              color: 0x0f1822,
              roughness: 0.25,
              metalness: 0.75,
              flatShading: true,
            })
          )
        );
        const innerWire = new THREE.LineSegments(
          trackGeo(new THREE.EdgesGeometry(innerGeo)),
          trackMat(new THREE.LineBasicMaterial({ color: 0xbce6ff, transparent: true, opacity: 0.85 }))
        );
        innerWire.scale.setScalar(1.04);
        innerGroup.add(innerSolid, innerWire);
      } else if (spec.geometryType === 'prism') {
        const ring1 = new THREE.Mesh(
          trackGeo(new THREE.TorusGeometry(1.18, 0.022, 8, 64)),
          trackMat(new THREE.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.72 }))
        );
        const ring2 = new THREE.Mesh(
          trackGeo(new THREE.TorusGeometry(0.88, 0.018, 8, 48)),
          trackMat(new THREE.MeshBasicMaterial({ color: 0x8cc9ef, transparent: true, opacity: 0.8 }))
        );
        ring2.rotation.x = Math.PI / 2.2;
        const spine = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 2.3, 6)),
          trackMat(new THREE.MeshBasicMaterial({ color: 0xeaf7ff, transparent: true, opacity: 0.75 }))
        );
        innerGroup.add(ring1, ring2, spine);
      } else {
        const latticeGeo = trackGeo(new THREE.OctahedronGeometry(0.9, 1));
        const lattice = new THREE.LineSegments(
          trackGeo(new THREE.EdgesGeometry(latticeGeo)),
          trackMat(new THREE.LineBasicMaterial({ color: 0xe0f4ff, transparent: true, opacity: 0.85 }))
        );
        innerGroup.add(lattice);
        // 14 orbiting micro frost shards
        const shardMiniMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xd2ecff,
            roughness: 0.18,
            metalness: 0.2,
            flatShading: true,
          })
        );
        for (let s = 0; s < 14; s++) {
          const ang = (s / 14) * Math.PI * 2;
          const r = 1.9 + (s % 3) * 0.35;
          const m = new THREE.Mesh(microShardGeo, shardMiniMat);
          m.position.set(Math.cos(ang) * r, Math.sin(ang * 2.0) * 0.75, Math.sin(ang) * r);
          m.rotation.set(s * 0.5, s * 0.8, 0);
          innerGroup.add(m);
        }
      }

      // Precision orbital indicator ring around each monolith
      const orbitRing = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(2.05, 0.012, 8, 72)),
        trackMat(new THREE.MeshBasicMaterial({ color: 0xd6eeff, transparent: true, opacity: 0.38 }))
      );
      orbitRing.rotation.x = Math.PI * 0.44;
      group.add(orbitRing);

      // Ice pedestal beneath monolith on the valley floor
      const pedestal = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(1.15, 1.85, 0.42, 6)),
        plinthMat
      );
      pedestal.position.set(spec.position[0], 0.12, spec.position[2]);
      scene.add(pedestal);

      monolithRuntimes.push({
        spec,
        group,
        outerMesh,
        hitMesh,
        innerGroup,
        orbitRing,
        shaderMat,
        hoverValue: 0,
        selectedValue: 0,
      });
    }

    // 6. GPU SNOW & ICE-DUST PARTICLES (1,800 PARTICLES)
    const particleCount = 1800;
    const pPositions = new Float32Array(particleCount * 3);
    const pScales = new Float32Array(particleCount);
    const pPhases = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3 + 0] = (Math.random() - 0.5) * 56;
      pPositions[i * 3 + 1] = Math.random() * 24 - 2;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 64;
      pScales[i] = 0.65 + Math.random() * 1.65;
      pPhases[i] = Math.random() * Math.PI * 2;
    }
    const snowGeo = trackGeo(new THREE.BufferGeometry());
    snowGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    snowGeo.setAttribute('aScale', new THREE.BufferAttribute(pScales, 1));
    snowGeo.setAttribute('aPhase', new THREE.BufferAttribute(pPhases, 1));

    const snowMat = trackMat(
      new THREE.ShaderMaterial({
        vertexShader: SNOW_VERTEX_SHADER,
        fragmentShader: SNOW_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uCameraPos: { value: new THREE.Vector3() },
        },
      })
    );
    const snowPoints = new THREE.Points(snowGeo, snowMat);
    snowPoints.frustumCulled = false;
    scene.add(snowPoints);

    // 7. SCROLL-DRIVEN CAMERA SPLINES
    const cameraCurve = new THREE.CatmullRomCurve3(
      CAMERA_PATH_POINTS.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
      false,
      'catmullrom',
      0.45
    );
    const lookCurve = new THREE.CatmullRomCurve3(
      CAMERA_LOOK_POINTS.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
      false,
      'catmullrom',
      0.45
    );

    // Initialize camera immediately at station 01
    let smoothedProgress = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
    const currentCamPos = cameraCurve.getPoint(smoothedProgress);
    const currentLookPos = lookCurve.getPoint(smoothedProgress);
    camera.position.copy(currentCamPos);
    camera.lookAt(currentLookPos);

    // Interaction state (parallax, raycasting, orbital drag)
    const pointerNDC = new THREE.Vector2(99, 99);
    const mouseParallax = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const raycaster = new THREE.Raycaster();
    let hoveredId: MonolithSpec['id'] | null = null;
    let isDragging = false;
    let dragMoved = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let orbitYaw = 0.55;
    let orbitPitch = 0.14;
    let targetOrbitYaw = 0.55;
    let targetOrbitPitch = 0.14;

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      pointerNDC.set(nx, ny);
      mouseParallax.targetX = nx;
      mouseParallax.targetY = ny;

      if (isDragging && selectedIdRef.current) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        if (Math.hypot(dx, dy) > 4) dragMoved = true;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        targetOrbitYaw -= dx * 0.0085;
        targetOrbitPitch = THREE.MathUtils.clamp(targetOrbitPitch + dy * 0.006, -0.45, 0.72);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      isDragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
    };

    const onPointerUp = () => {
      if (!dragMoved && hoveredId) {
        if (selectedIdRef.current !== hoveredId) {
          targetOrbitYaw = 0.58;
          targetOrbitPitch = 0.14;
          callbacksRef.current.onSelectMonolith(hoveredId);
        }
      }
      isDragging = false;
      dragMoved = false;
    };

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', onResize);

    // Animation loop
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let frameCount = 0;
    let fpsAccum = 0;
    let currentFps = 60;
    let lastTelemetryPush = 0;
    const desiredCam = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();
    const projectedVec = new THREE.Vector3();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      frameCount++;
      fpsAccum += dt;
      if (fpsAccum >= 0.35) {
        currentFps = Math.round(frameCount / fpsAccum);
        frameCount = 0;
        fpsAccum = 0;
      }

      // Smooth scroll progress inertia
      const targetProgress = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
      smoothedProgress += (targetProgress - smoothedProgress) * Math.min(1, dt * 6.5);

      // Smooth parallax & orbital drag inertia
      mouseParallax.x += (mouseParallax.targetX - mouseParallax.x) * Math.min(1, dt * 5.0);
      mouseParallax.y += (mouseParallax.targetY - mouseParallax.y) * Math.min(1, dt * 5.0);
      orbitYaw += (targetOrbitYaw - orbitYaw) * Math.min(1, dt * 7.0);
      orbitPitch += (targetOrbitPitch - orbitPitch) * Math.min(1, dt * 7.0);

      // Global wireframe sync
      const gWire = globalWireframeRef.current;
      terrainMat.wireframe = gWire;
      sanctuaryMat.wireframe = gWire;

      // Update environment shaders
      skyMat.uniforms.uTime.value = elapsed;
      terrainMat.uniforms.uTime.value = elapsed;
      floorMat.uniforms.uTime.value = elapsed;
      sanctuaryMat.uniforms.uTime.value = elapsed;

      // Sanctuary subtle life
      sanctuaryCore.rotation.y = elapsed * 0.45;
      sanctuaryCore.position.y = 1.25 + Math.sin(elapsed * 1.4) * 0.08;
      sanctuaryHalo.rotation.z = elapsed * 0.12;

      // Raycast monoliths
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      const nextHovered: MonolithSpec['id'] | null =
        hits.length > 0 ? (hits[0].object.userData.monolithId as MonolithSpec['id']) : null;

      if (nextHovered !== hoveredId) {
        hoveredId = nextHovered;
        renderer.domElement.style.cursor = hoveredId
          ? 'pointer'
          : selectedIdRef.current
          ? 'grab'
          : 'default';
        if (hoveredId) {
          callbacksRef.current.onHoverSound();
        }
      }

      // Animate monoliths & bind live shader uniforms
      const activeSelected = selectedIdRef.current;
      let inspectedRuntime: MonolithRuntime | null = null;
      let hoveredRuntime: MonolithRuntime | null = null;

      for (let i = 0; i < monolithRuntimes.length; i++) {
        const m = monolithRuntimes[i];
        const ctrl = controlsRef.current[m.spec.id] ?? m.spec.defaults;
        const isHov = hoveredId === m.spec.id;
        const isSel = activeSelected === m.spec.id;

        if (isSel) inspectedRuntime = m;
        if (isHov) hoveredRuntime = m;

        m.hoverValue += ((isHov ? 1 : 0) - m.hoverValue) * Math.min(1, dt * 8);
        m.selectedValue += ((isSel ? 1 : 0) - m.selectedValue) * Math.min(1, dt * 6);

        const speed = ctrl.rotationSpeed;
        m.group.position.y = m.spec.position[1] + Math.sin(elapsed * 0.9 + i * 1.7) * 0.18;
        m.outerMesh.rotation.y += dt * 0.28 * speed;
        m.outerMesh.rotation.x = Math.sin(elapsed * 0.4 + i) * 0.1;
        m.innerGroup.rotation.y -= dt * 0.55 * speed;
        m.innerGroup.rotation.z += dt * 0.22 * speed;
        m.orbitRing.rotation.z += dt * 0.35 * speed;

        m.shaderMat.uniforms.uTime.value = elapsed;
        m.shaderMat.uniforms.uFrostDensity.value = ctrl.frostDensity;
        m.shaderMat.uniforms.uIorRim.value = ctrl.iorRim;
        m.shaderMat.uniforms.uHover.value = m.hoverValue;
        m.shaderMat.uniforms.uSelected.value = m.selectedValue;
        m.shaderMat.wireframe = gWire || ctrl.wireframe;
      }

      // Compute desired camera position & lookAt (Orbital Inspect vs Scroll Spline)
      if (inspectedRuntime) {
        const center = inspectedRuntime.group.position;
        const r = inspectedRuntime.spec.orbitRadius;
        const horiz = Math.cos(orbitPitch) * r;
        desiredCam.set(
          center.x + Math.sin(orbitYaw) * horiz,
          center.y + inspectedRuntime.spec.orbitElevation + Math.sin(orbitPitch) * r * 0.65,
          center.z + Math.cos(orbitYaw) * horiz
        );
        // Offset look slightly right so the inspected monolith balances the right-side drawer
        desiredLook.set(center.x + 0.55, center.y, center.z);
        currentCamPos.lerp(desiredCam, Math.min(1, dt * 5.2));
        currentLookPos.lerp(desiredLook, Math.min(1, dt * 6.0));
      } else {
        cameraCurve.getPoint(smoothedProgress, desiredCam);
        lookCurve.getPoint(smoothedProgress, desiredLook);
        // Subtle mouse-look parallax
        desiredCam.x += mouseParallax.x * 0.55;
        desiredCam.y += mouseParallax.y * 0.28;
        currentCamPos.lerp(desiredCam, Math.min(1, dt * 6.2));
        currentLookPos.lerp(desiredLook, Math.min(1, dt * 6.8));
      }

      camera.position.copy(currentCamPos);
      camera.lookAt(currentLookPos);
      skyMesh.position.copy(camera.position);

      // Snow particles follow camera volume
      snowMat.uniforms.uTime.value = elapsed;
      snowMat.uniforms.uCameraPos.value.copy(camera.position);

      renderer.render(scene, camera);

      // Project hovered monolith 3D position -> 2D screen coords for HUD tag
      if (hoveredRuntime && activeSelected !== hoveredRuntime.spec.id) {
        projectedVec.copy(hoveredRuntime.group.position);
        projectedVec.y += 1.65;
        projectedVec.project(camera);
        if (projectedVec.z < 1) {
          const sx = (projectedVec.x * 0.5 + 0.5) * window.innerWidth;
          const sy = (-projectedVec.y * 0.5 + 0.5) * window.innerHeight;
          callbacksRef.current.onHoverChange({
            id: hoveredRuntime.spec.id,
            code: hoveredRuntime.spec.code,
            x: sx,
            y: sy,
          });
        } else {
          callbacksRef.current.onHoverChange(null);
        }
      } else {
        callbacksRef.current.onHoverChange(null);
      }

      // Throttled telemetry push (~12Hz) so React never re-renders at 60fps
      if (now - lastTelemetryPush > 85) {
        lastTelemetryPush = now;
        callbacksRef.current.onTelemetry({
          x: currentCamPos.x,
          y: currentCamPos.y,
          z: currentCamPos.z,
          fps: currentFps,
          progress: smoothedProgress,
        });
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      for (const g of disposableGeometries) g.dispose();
      for (const m of disposableMaterials) m.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  if (webglError) {
    return (
      <div className="glc-fallback">
        <div className="glc-fallback-card">
          <div className="glc-mono-xs">GLACIER // 001 — WEBGL UNAVAILABLE</div>
          <p>{webglError}</p>
        </div>
      </div>
    );
  }

  return <div ref={mountRef} className="glc-canvas-mount" aria-label="Interactive 3D Glacial Environment" />;
};

