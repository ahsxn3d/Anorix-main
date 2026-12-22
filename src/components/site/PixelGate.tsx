'use client';

/**
 * Pixelated section gate — own implementation inspired by
 * details.so/vault/section-transition-03 (Pixelated Transition).
 * Behaviour studied: a square grid covers the boundary in a shuffled
 * cascade, then clears to reveal the next section. One-shot per cross
 * (not a sticky mid-scroll veil — that looked glitchy).
 * Not a copy of Details/Vault source.
 */
import React, { useEffect, useRef } from 'react';
import './pixel-gate.css';

type Props = {
  color?: string;
  /** Grid density on the short axis (~10–16 feels like the vault demos). */
  cells?: number;
  className?: string;
};

export function PixelGate({ color = '#070b14', cells = 12, className = '' }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = host.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      root.classList.add('pg-reduced');
      return;
    }

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let raf = 0;
    let alive = true;
    let w = 0;
    let h = 0;
    let cols = cells;
    let rows = 0;
    let cell = 0;
    let order: number[] = [];
    let playing = false;
    let phase: 'idle' | 'in' | 'out' = 'idle';
    let t0 = 0;
    let lastDir = 0; // 1 down, -1 up
    let armed = true;

    const IN_MS = 380;
    const HOLD_MS = 60;
    const OUT_MS = 420;

    const rebuild = () => {
      const rect = root.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(window.innerHeight * 0.55));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = Math.ceil(w / cols);
      rows = Math.ceil(h / cell);
      const n = cols * rows;
      order = Array.from({ length: n }, (_, i) => i);
      for (let i = n - 1; i > 0; i--) {
        const j = (Math.imul(i + 7, 2654435761) >>> 0) % (i + 1);
        const tmp = order[i];
        order[i] = order[j];
        order[j] = tmp;
      }
      ctx.clearRect(0, 0, w, h);
    };

    const draw = (p: number) => {
      ctx.clearRect(0, 0, w, h);
      if (p <= 0.001) return;
      ctx.fillStyle = color;
      const n = order.length;
      const show = Math.floor(p * n);
      for (let k = 0; k < show; k++) {
        const idx = order[k];
        const x = (idx % cols) * cell;
        const y = Math.floor(idx / cols) * cell;
        ctx.fillRect(x, y, cell + 1, cell + 1);
      }
    };

    const ease = (x: number) => 1 - Math.pow(1 - x, 3);

    const tick = (now: number) => {
      if (!alive) return;
      const elapsed = now - t0;
      if (phase === 'in') {
        const p = ease(Math.min(1, elapsed / IN_MS));
        draw(p);
        if (elapsed >= IN_MS) {
          phase = 'out';
          t0 = now + HOLD_MS;
          // reshuffle for exit so it feels organic
          for (let i = order.length - 1; i > 0; i--) {
            const j = (Math.imul(i + 3, 1597334677) >>> 0) % (i + 1);
            const tmp = order[i];
            order[i] = order[j];
            order[j] = tmp;
          }
        }
        raf = requestAnimationFrame(tick);
        return;
      }
      if (phase === 'out') {
        if (now < t0) {
          draw(1);
          raf = requestAnimationFrame(tick);
          return;
        }
        const e = now - t0;
        const p = 1 - ease(Math.min(1, e / OUT_MS));
        draw(p);
        if (e >= OUT_MS) {
          phase = 'idle';
          playing = false;
          draw(0);
          // re-arm after leaving the band
          window.setTimeout(() => {
            armed = true;
          }, 400);
          raf = 0;
          return;
        }
        raf = requestAnimationFrame(tick);
        return;
      }
      raf = 0;
    };

    const play = () => {
      if (playing || !armed) return;
      playing = true;
      armed = false;
      phase = 'in';
      t0 = performance.now();
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      const rect = root.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const mid = rect.top + rect.height * 0.5;
      const band = vh * 0.12;
      const inBand = Math.abs(mid - vh * 0.5) < band;
      // direction from previous mid
      const dir = mid < vh * 0.5 ? 1 : -1;
      if (inBand && armed && !playing) {
        lastDir = dir;
        play();
      }
      if (!inBand && !playing) {
        // stay armed when outside
        armed = true;
      }
    };

    rebuild();
    const ro = new ResizeObserver(() => rebuild());
    ro.observe(root);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();

    return () => {
      alive = false;
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [color, cells]);

  return (
    <div ref={host} className={`pg-host ${className}`} aria-hidden>
      <canvas ref={canvasRef} className="pg-canvas" />
    </div>
  );
}

export default PixelGate;
