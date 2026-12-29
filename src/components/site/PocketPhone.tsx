'use client';

import React, { useEffect, useRef } from 'react';
import type { DeploymentProduct } from '@/types';
import { scrollHooks } from '../SmoothScroll';
import './pocket-phone.css';

const CAPTURES = [
  '/footer-previews/orb-lab-phone.webp',
  '/footer-previews/magic-lens.webp',
  '/footer-previews/glass-studio.webp',
  '/footer-previews/home.webp',
];

export const PocketPhone: React.FC<{ items: DeploymentProduct[] }> = ({ items }) => {
  const root = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const posters = items.map((p) => p.coverImageUrl || p.thumbnailUrl || '').filter(Boolean);
  const posterKey = posters.join('|');

  useEffect(() => {
    const rootEl = root.current;
    const canvas = canvasRef.current;
    if (!rootEl || !canvas) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let dead = false;
    let raf = 0;
    let cleanup = () => {};

    (async () => {
      const THREE = await import('three');
      const { RoundedBoxGeometry } = await import('three/examples/jsm/geometries/RoundedBoxGeometry.js');
      if (dead) return;
      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 40);
      const compact = window.innerWidth < 768;
      camera.position.set(0, 0.02, compact ? 9.4 : 8.6);

      const body = new THREE.Mesh(
        new RoundedBoxGeometry(1.72, 3.48, 0.18, 5, 0.18),
        new THREE.MeshStandardMaterial({
          color: 0x1a1d24,
          metalness: 0.72,
          roughness: 0.22,
        }),
      );
      const bezel = new THREE.Mesh(
        new RoundedBoxGeometry(1.52, 3.22, 0.04, 3, 0.12),
        new THREE.MeshBasicMaterial({ color: 0x07080c }),
      );
      bezel.position.z = 0.08;

      const screenCanvas = document.createElement('canvas');
      screenCanvas.width = 512;
      screenCanvas.height = 1024;
      const sctx = screenCanvas.getContext('2d');
      const screenTex = new THREE.CanvasTexture(screenCanvas);
      screenTex.colorSpace = THREE.SRGBColorSpace;
      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(1.42, 3.08),
        new THREE.MeshBasicMaterial({ map: screenTex }),
      );
      screen.position.z = 0.11;

      const phone = new THREE.Group();
      phone.add(body, bezel, screen);
      phone.scale.setScalar(compact ? 0.82 : 1.02);
      scene.add(phone);
      scene.add(new THREE.AmbientLight(0xfffde2, 0.85));
      const key = new THREE.DirectionalLight(0xfffde2, 0.7);
      key.position.set(2.4, 3.2, 4);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0xff6b4c, 0.45);
      rim.position.set(-3, -1, 2);
      scene.add(rim);

      const shot = new Image();
      shot.decoding = 'async';
      shot.src = CAPTURES[0];
      shot.onload = () => { painted = -1; screenTex.needsUpdate = true; };
      let scroll = 0;
      let painted = -1;

      const paintScreen = () => {
        if (!sctx) return;
        if (Math.abs(scroll - painted) < 0.0015 && painted >= 0) return;
        painted = scroll;
        sctx.fillStyle = '#080808';
        sctx.fillRect(0, 0, 512, 1024);
        if (shot.complete && shot.naturalWidth) {
          const scale = 512 / shot.naturalWidth;
          const h = shot.naturalHeight * scale;
          const travel = Math.max(1, h - 1024);
          const y = -((scroll * travel) % travel);
          sctx.drawImage(shot, 0, y, 512, h);
          if (y + h < 1024) sctx.drawImage(shot, 0, y + h, 512, h);
        }
        screenTex.needsUpdate = true;
      };

      const resize = () => {
        const w = canvas.clientWidth || 1;
        const h = canvas.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();

      const pointer = { x: 0, y: 0 };
      let visible = false;
      const onPointer = (e: PointerEvent) => {
        pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
        pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
      };

      const draw = (now: number) => {
        raf = 0;
        if (dead || !visible) return;
        const rect = rootEl.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / (window.innerHeight + rect.height)));
        if (!reduce) {
          const run = Math.max(1, rootEl.offsetHeight - window.innerHeight);
          const pinned = Math.min(1, Math.max(0, -rect.top / run));
          scroll = (scroll + 0.00115) % 1;
          phone.position.y = -1.05 + pinned * 2.15 + p * 0.2;
          phone.position.x = pointer.x * 0.22;
          phone.rotation.y = -0.34 + Math.sin(now * 0.00045) * 0.2 + pointer.x * 0.36 + pinned * 0.18;
          phone.rotation.x = 0.1 + Math.sin(now * 0.00032) * 0.1 + pointer.y * 0.22 - pinned * 0.08;
          phone.rotation.z = Math.sin(now * 0.00022) * 0.05 + pointer.x * 0.05;
        } else {
          phone.rotation.y = -0.22;
          phone.position.y = -0.04;
        }
        paintScreen();
        renderer.render(scene, camera);
        if (!reduce) raf = requestAnimationFrame(draw);
      };
      const kick = () => { if (visible && !raf) raf = requestAnimationFrame(draw); };
      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) kick();
        else {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      }, { rootMargin: '20% 0px' });
      io.observe(rootEl);
      scrollHooks.add(kick);
      window.addEventListener('scroll', kick, { passive: true });
      window.addEventListener('resize', resize);
      window.addEventListener('pointermove', onPointer, { passive: true });
      cleanup = () => {
        io.disconnect();
        scrollHooks.delete(kick);
        window.removeEventListener('scroll', kick);
        window.removeEventListener('resize', resize);
        window.removeEventListener('pointermove', onPointer);
        renderer.dispose();
        screenTex.dispose();
      };
    })();

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      cleanup();
    };
  }, [posterKey]);

  const loop = [...CAPTURES, ...posters, ...CAPTURES, ...posters];

  return (
    <section ref={root} className="ax-pocket" aria-label="Every site, in your pocket">
      <div className="ax-pocket-pin">
        <div className="ax-pocket-copy">
          <h2>Every site, <em>in your pocket.</em></h2>
        </div>
        <div className="ax-pocket-marquee" aria-hidden="true">
          {loop.map((src, i) => <img key={`${src}-${i}`} src={src} alt="" />)}
        </div>
        <div className="ax-pocket-stage">
          <canvas ref={canvasRef} aria-hidden="true" />
        </div>
      </div>
    </section>
  );
};
