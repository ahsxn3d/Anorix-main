'use client';

/**
 * Own lightweight pixel dissolve / reveal between sections.
 * Inspired by GSAP Vault pixel dissolve transition behaviour
 * (https://gsapvault.com/effects/pixel-dissolve-transition) — not a copy.
 * Canvas grid, GPU-friendly (transform+opacity via drawImage cells), ~60fps.
 * Reduced motion → plain opacity fade.
 */
import React, { useEffect, useRef } from 'react';

type Props = {
  /** CSS colour of the dissolve veil (matches site midnight) */
  color?: string;
  /** Coarser = faster. ~18–28 is a sweet spot. */
  cols?: number;
  className?: string;
};

export function PixelDissolve({
  color = '#070b14',
  cols = 22,
  className = '',
}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = host.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      root.classList.add('pd-reduced');
      return;
    }

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let raf = 0;
    let progress = 0; // 0 = clear, 1 = fully veiled
    let target = 0;
    let alive = true;
    let w = 0;
    let h = 0;
    let cell = 0;
    let rows = 0;
    let c = cols;
    // Stable random order per resize
    let order: number[] = [];

    const rebuild = () => {
      const rect = root.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = Math.ceil(w / c);
      rows = Math.ceil(h / cell);
      const n = c * rows;
      order = Array.from({ length: n }, (_, i) => i);
      // deterministic shuffle
      for (let i = n - 1; i > 0; i--) {
        const j = (Math.imul(i + 1, 2654435761) >>> 0) % (i + 1);
        const t = order[i];
        order[i] = order[j];
        order[j] = t;
      }
      draw(progress);
    };

    const draw = (p: number) => {
      ctx.clearRect(0, 0, w, h);
      if (p <= 0.001) return;
      ctx.fillStyle = color;
      const n = order.length;
      const show = Math.floor(p * n);
      for (let k = 0; k < show; k++) {
        const idx = order[k];
        const x = (idx % c) * cell;
        const y = Math.floor(idx / c) * cell;
        ctx.fillRect(x, y, cell + 0.5, cell + 0.5);
      }
    };

    const tick = () => {
      raf = 0;
      if (!alive) return;
      const d = target - progress;
      if (Math.abs(d) < 0.002) {
        progress = target;
        draw(progress);
        return;
      }
      progress += d * 0.18; // ease toward target (~60fps friendly)
      draw(progress);
      raf = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      const rect = root.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // Mid-screen crossing: progress rises as boundary approaches centre, both dirs
      const mid = rect.top + rect.height * 0.5;
      const dist = mid - vh * 0.5;
      const band = vh * 0.35;
      // 0 outside band, peaks at 1 when mid === centre
      const raw = 1 - Math.min(1, Math.abs(dist) / band);
      target = Math.max(0, Math.min(1, raw));
      kick();
    };

    rebuild();
    onScroll();
    const ro = new ResizeObserver(() => rebuild());
    ro.observe(root);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      alive = false;
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [color, cols]);

  return (
    <div
      ref={host}
      className={`pd-host ${className}`}
      aria-hidden
    >
      <canvas ref={canvasRef} className="pd-canvas" />
    </div>
  );
}
