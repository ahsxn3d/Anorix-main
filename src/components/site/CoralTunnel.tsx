'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { DeploymentProduct } from '@/types';
import { scrollHooks } from '../SmoothScroll';
import './coral-tunnel.css';

const PREVIEWS = [
  '/footer-previews/orb-lab.webp',
  '/footer-previews/magic-lens.webp',
  '/footer-previews/glass-studio.webp',
  '/footer-previews/work.webp',
  '/footer-previews/home.webp',
  '/footer-previews/pricing.webp',
];

function progressOf(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  const run = Math.max(1, el.offsetHeight - window.innerHeight);
  return Math.min(1, Math.max(0, -rect.top / run));
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

export const CoralTunnel: React.FC<{ items: DeploymentProduct[] }> = ({ items }) => {
  const root = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const [simple, setSimple] = useState(() => (
    typeof window !== 'undefined'
    && (window.matchMedia('(max-width: 767px)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  ));

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 767px)');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setSimple(mobile.matches || reduce.matches);
    sync();
    mobile.addEventListener('change', sync);
    reduce.addEventListener('change', sync);
    return () => {
      mobile.removeEventListener('change', sync);
      reduce.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    if (simple) return;
    const rootEl = root.current;
    const canvas = canvasRef.current;
    const pin = pinRef.current;
    if (!rootEl || !canvas) return;
    let dead = false;
    let raf = 0;
    let renderer: import('three').WebGLRenderer | null = null;
    let started = false;

    const start = async () => {
      const THREE = await import('three');
      if (dead) return;
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setClearColor(0x070b14, 1);
      const scene = new THREE.Scene();
      scene.fog = new THREE.Fog(0x070b14, 8, 46);
      const camera = new THREE.PerspectiveCamera(68, 1, 0.1, 90);

      const radius = 5.4;
      const length = 78;
      const geo = new THREE.CylinderGeometry(radius, radius, length, 80, 1, true);
      const posters = [
        ...PREVIEWS,
        ...items.map((p) => p.coverImageUrl || p.thumbnailUrl || '').filter((src) => src && !src.endsWith('.svg')),
      ];
      const images = (await Promise.all(posters.slice(0, 8).map(loadImage))).filter((img): img is HTMLImageElement => !!img);
      if (dead) return;
      try {
        await document.fonts.ready;
        await document.fonts.load('600 52px "Inter Tight"');
        await document.fonts.load('italic 58px "Instrument Serif"');
      } catch {}
      if (dead) return;

      const wall = document.createElement('canvas');
      wall.width = 2048;
      wall.height = 3072;
      const ctx = wall.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#080808';
        ctx.fillRect(0, 0, wall.width, wall.height);
        const cols = 8;
        const rows = 12;
        const cellW = wall.width / cols;
        const cellH = wall.height / rows;
        for (let row = 0; row < rows; row += 1) {
          if (row === 2) continue;
          for (let col = 0; col < cols; col += 1) {
            const image = images[(row * cols + col) % Math.max(1, images.length)];
            if (!image) continue;
            const x = col * cellW + 16;
            const y = row * cellH + 14;
            ctx.globalAlpha = 0.34;
            ctx.drawImage(image, x, y, cellW - 32, cellH - 28);
          }
        }
        ctx.globalAlpha = 1;
        const bandY = cellH * 2;
        ctx.fillStyle = 'rgba(8, 8, 8, 0.72)';
        ctx.fillRect(0, bandY, wall.width, cellH);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        const drawLine = (y: number) => {
          ctx.font = '600 52px "Inter Tight", sans-serif';
          const a = 'Launch in ';
          const b = 'WEEKS';
          const c = ', not months.';
          const wa = ctx.measureText(a).width;
          ctx.font = 'italic 58px "Instrument Serif", serif';
          const wb = ctx.measureText(b).width;
          ctx.font = '600 52px "Inter Tight", sans-serif';
          const wc = ctx.measureText(c).width;
          let x = (wall.width - (wa + wb + wc)) / 2;
          ctx.fillStyle = '#fffde2';
          ctx.font = '600 52px "Inter Tight", sans-serif';
          ctx.fillText(a, x, y);
          x += wa;
          ctx.fillStyle = '#ff6b4c';
          ctx.font = 'italic 58px "Instrument Serif", serif';
          ctx.fillText(b, x, y);
          x += wb;
          ctx.fillStyle = '#fffde2';
          ctx.font = '600 52px "Inter Tight", sans-serif';
          ctx.fillText(c, x, y);
        };
        drawLine(bandY + cellH * 0.52);
      }
      const map = new THREE.CanvasTexture(wall);
      map.colorSpace = THREE.SRGBColorSpace;
      map.wrapS = THREE.RepeatWrapping;
      map.wrapT = THREE.ClampToEdgeWrapping;
      map.repeat.x = -1;
      map.offset.x = 1;
      map.anisotropy = 4;
      const mat = new THREE.MeshBasicMaterial({ map, side: THREE.BackSide, fog: true });
      const tube = new THREE.Mesh(geo, mat);
      tube.rotation.x = Math.PI / 2;
      scene.add(tube);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.9, radius * 1.04, 72),
        new THREE.MeshBasicMaterial({ color: 0xff6b4c, side: THREE.DoubleSide }),
      );
      ring.position.z = -length / 2 + 0.15;
      scene.add(ring);

      const resize = () => {
        const w = canvas.clientWidth || window.innerWidth;
        const h = canvas.clientHeight || window.innerHeight;
        renderer?.setSize(w, h, false);
        camera.aspect = w / Math.max(1, h);
        camera.updateProjectionMatrix();
      };
      resize();

      const draw = () => {
        raf = 0;
        if (dead || !renderer) return;
        const p = progressOf(rootEl);
        const start = length / 2 - 3.4;
        const end = -length / 2 + 4.6;
        const z = start + (end - start) * p;
        camera.position.set(Math.sin(p * Math.PI * 1.35) * 0.28, Math.cos(p * Math.PI * 1.05) * 0.16, z);
        camera.rotation.z = p * 0.46;
        camera.lookAt(Math.sin(p * Math.PI) * 0.12, 0, z - 12);
        const exit = Math.min(1, Math.max(0, (p - 0.74) / 0.2));
        renderer.setClearColor(0x070b14, 1 - exit);
        renderer.render(scene, camera);
        if (pin) {
          pin.style.setProperty('--iris', `${(exit * 140).toFixed(2)}%`);
          pin.style.background = exit > 0.02 ? 'transparent' : '#070b14';
          pin.style.opacity = exit >= 0.99 ? '0' : '1';
        }
      };
      const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
      draw();
      scrollHooks.add(kick);
      window.addEventListener('scroll', kick, { passive: true });
      window.addEventListener('resize', resize);
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) kick(); });
      io.observe(rootEl);

      return () => {
        io.disconnect();
        scrollHooks.delete(kick);
        window.removeEventListener('scroll', kick);
        window.removeEventListener('resize', resize);
        geo.dispose();
        mat.dispose();
        map.dispose();
        ring.geometry.dispose();
        (ring.material as import('three').Material).dispose();
        renderer?.dispose();
      };
    };

    let cleanup: (() => void) | undefined;
    const boot = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || started || dead) return;
      started = true;
      boot.disconnect();
      start().then((fn) => { cleanup = fn; });
    }, { rootMargin: '80% 0px' });
    boot.observe(rootEl);

    return () => {
      dead = true;
      boot.disconnect();
      cancelAnimationFrame(raf);
      cleanup?.();
    };
  }, [simple, items]);

  return (
    <section ref={root} className="ax-tunnel" aria-label="Launch in weeks">
      <div className="ax-tunnel-band">
        <p>Launch in <em>WEEKS</em>, not months.</p>
      </div>
      {!simple ? (
        <div ref={pinRef} className="ax-tunnel-pin">
          <canvas ref={canvasRef} aria-hidden="true" />
        </div>
      ) : null}
    </section>
  );
};
