'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

type Props = { paused?: boolean };

/** Glossy cross-jacks in a dark stage. Original geometry, not a copied asset. */
export function JackField({ paused = false }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x121216, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
    camera.position.set(0.2, 0.05, 5.6);

    scene.add(new THREE.AmbientLight(0xffffff, 0.62));
    const key = new THREE.DirectionalLight(0xffffff, 2.6);
    key.position.set(5, 7, 6);
    scene.add(key);
    const cool = new THREE.DirectionalLight(0x9eb6ff, 0.7);
    cool.position.set(-6, -1, 2);
    scene.add(cool);
    const rim = new THREE.PointLight(0xffffff, 18, 24);
    rim.position.set(-1.5, 3.2, 3.5);
    scene.add(rim);

    const radius = 0.28;
    const length = 1.38;
    const cyl = new THREE.CylinderGeometry(radius, radius, length, 28, 1);
    const cap = new THREE.SphereGeometry(radius, 22, 14);
    const hole = new THREE.CircleGeometry(radius * 0.46, 18);
    const holeMat = new THREE.MeshBasicMaterial({ color: 0x07080c });
    const axes = [
      new THREE.Vector3(1, 0, 0),
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0, 0, 1),
    ];
    const palette = [0x2451ff, 0x101114, 0xf3f4f6, 0x8e95a1, 0x1c1c22, 0x3558ff, 0xd7dae2];
    const materials: THREE.Material[] = [holeMat];
    const group = new THREE.Group();

    for (let i = 0; i < 26; i++) {
      const mat = new THREE.MeshPhysicalMaterial({
        color: palette[i % palette.length],
        roughness: 0.22,
        metalness: 0.04,
        clearcoat: 0.9,
        clearcoatRoughness: 0.16,
      });
      materials.push(mat);
      const jack = new THREE.Group();
      for (const axis of axes) {
        const body = new THREE.Mesh(cyl, mat);
        body.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis);
        const a = new THREE.Mesh(cap, mat);
        const b = new THREE.Mesh(cap, mat);
        a.position.copy(axis).multiplyScalar(length / 2);
        b.position.copy(axis).multiplyScalar(-length / 2);
        const holeA = new THREE.Mesh(hole, holeMat);
        const holeB = new THREE.Mesh(hole, holeMat);
        holeA.position.copy(axis).multiplyScalar(length / 2 + 0.01);
        holeB.position.copy(axis).multiplyScalar(-(length / 2 + 0.01));
        holeA.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), axis);
        holeB.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), axis.clone().multiplyScalar(-1));
        jack.add(body, a, b, holeA, holeB);
      }
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const rad = 0.15 + Math.random() * 2.15;
      jack.position.set(
        rad * Math.sin(phi) * Math.cos(theta),
        rad * Math.sin(phi) * Math.sin(theta) * 0.78,
        rad * Math.cos(phi) * 0.55,
      );
      jack.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      jack.scale.setScalar(0.7 + Math.random() * 0.85);
      group.add(jack);
    }
    scene.add(group);

    const pointer = { x: 0, y: 0 };
    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 0.7;
      pointer.y = ((event.clientY - rect.top) / rect.height - 0.5) * 0.4;
    };
    el.addEventListener('pointermove', onMove);

    const resize = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    }, { threshold: 0.02 });
    io.observe(el);

    let frame = 0;
    const started = performance.now();
    const loop = () => {
      frame = requestAnimationFrame(loop);
      if (!visible) return;
      const t = (performance.now() - started) / 1000;
      if (!pausedRef.current && !reduce) {
        group.rotation.y = t * 0.18;
        group.rotation.x += (pointer.y * 0.35 - group.rotation.x) * 0.045;
        group.rotation.z += (pointer.x * 0.28 - group.rotation.z) * 0.045;
        group.position.y = Math.sin(t * 0.35) * 0.08;
      }
      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener('pointermove', onMove);
      cyl.dispose();
      cap.dispose();
      hole.dispose();
      materials.forEach((material) => material.dispose());
      renderer.dispose(); renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} className="lu-gl" />;
}
