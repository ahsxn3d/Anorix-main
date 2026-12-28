'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { VERT, FRAG } from '../morph/shaders';
import { DemoChrome } from './DemoChrome';
import { CraftSlider } from './CraftSlider';

const PRESETS = {
  'Obsidian Glass': { c1: '#fffde2', c2: '#3a4a78', c3: '#080808', liquid: 0.35, facet: 0.15, sheen: 0.9, glow: 0.35 },
  'Liquid Coral': { c1: '#fffde2', c2: '#ff6b4c', c3: '#3a120c', liquid: 1, facet: 0, sheen: 0.45, glow: 0.55 },
  'Warm Cream Ceramic': { c1: '#fffde2', c2: '#e7d7b8', c3: '#8a7358', liquid: 0.2, facet: 0.05, sheen: 0.25, glow: 0.2 },
  Chrome: { c1: '#fafafa', c2: '#a1a1aa', c3: '#27272a', liquid: 0.15, facet: 0.7, sheen: 1, glow: 0.4 },
} as const;

type Preset = keyof typeof PRESETS;

export const OrbLab: React.FC = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [preset, setPreset] = useState<Preset>('Liquid Coral');
  const [light, setLight] = useState(0.55);
  const [turbulence, setTurbulence] = useState(0.8);
  const [speed, setSpeed] = useState(0.35);
  const [wire, setWire] = useState(false);
  const live = useRef({ preset, light, turbulence, speed, wire });
  live.current = { preset, light, turbulence, speed, wire };

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const renderer = new THREE.WebGLRenderer({ canvas: el, alpha: true, antialias: true, premultipliedAlpha: true });
    renderer.setClearColor(0, 0);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
    camera.position.z = 4.2;
    const uniforms = {
      uT: { value: 0 }, uLiquid: { value: 1 }, uRibbon: { value: 0 }, uFacet: { value: 0 }, uLens: { value: 0 }, uCore: { value: 0 },
      uPulse: { value: 0 }, uBreath: { value: 1 }, uAlpha: { value: 1 }, uGlow: { value: 0.4 }, uIri: { value: 0 }, uTintA: { value: 0 },
      uTint: { value: new THREE.Color('#ff6b4c') }, uRes: { value: new THREE.Vector2() }, uRect: { value: new THREE.Vector4() },
      uThumb: { value: new THREE.Texture() }, uThumbOn: { value: 0 }, uPtr: { value: new THREE.Vector3(0, 0, 1) }, uHov: { value: 0 }, uPush: { value: 1 },
      uPal: { value: 1 }, uC1: { value: new THREE.Color() }, uC2: { value: new THREE.Color() }, uC3: { value: new THREE.Color() },
      uSheen: { value: 0.5 }, uIriP: { value: 0.2 },
    };
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, transparent: true });
    const geo = new THREE.IcosahedronGeometry(1.15, 28);
    geo.setAttribute('aFacet', geo.attributes.position.clone());
    geo.setAttribute('aRib', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);
    let raf = 0;
    let t = 0;
    let last = performance.now();
    const resize = () => {
      const w = el.clientWidth || 640;
      const h = el.clientHeight || 480;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = live.current;
      const p = PRESETS[s.preset];
      t += dt * (0.25 + s.speed);
      uniforms.uT.value = t;
      uniforms.uLiquid.value = p.liquid * (0.35 + s.turbulence);
      uniforms.uFacet.value = p.facet;
      uniforms.uGlow.value = p.glow * (0.4 + s.light);
      uniforms.uSheen.value = p.sheen;
      uniforms.uC1.value.set(p.c1);
      uniforms.uC2.value.set(p.c2);
      uniforms.uC3.value.set(p.c3);
      mat.wireframe = s.wire;
      mesh.rotation.y = t * 0.35;
      mesh.rotation.x = Math.sin(t * 0.2) * 0.18;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(draw);
    };
    resize();
    raf = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <DemoChrome kicker="Interactive Demo" title="Orb Lab" lead="Switch the material, then drag the sliders. Wireframe shows the shader mesh.">
      <div className="ax-demo-stage ax-orb-grid">
        <canvas ref={canvas} className="ax-orb-canvas" aria-label="Interactive orb" />
        <div className="ax-orb-panel">
          <div className="ax-orb-presets">
            {(Object.keys(PRESETS) as Preset[]).map((name) => (
              <button key={name} type="button" className={preset === name ? 'is-on' : ''} onClick={() => setPreset(name)}>{name}</button>
            ))}
          </div>
          <CraftSlider label="Lighting" value={light} onChange={setLight} />
          <CraftSlider label="Turbulence" value={turbulence} onChange={setTurbulence} />
          <CraftSlider label="Rotation" value={speed} onChange={setSpeed} />
          <button type="button" className={wire ? 'is-on' : ''} onClick={() => setWire((v) => !v)} style={{ height: 36, borderRadius: 999, border: '1px solid rgba(255,253,226,.16)', background: wire ? '#fffde2' : '#121212', color: wire ? '#070b14' : '#fafafa' }}>
            {wire ? 'Shader view' : 'Wireframe'}
          </button>
        </div>
      </div>
    </DemoChrome>
  );
};
