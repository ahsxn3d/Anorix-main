'use client';

import React, { useEffect, useRef } from 'react';

/**
 * Seamless diagonal noisy coarse-square pixel transition band.
 * - Top edge (row 0) is ALWAYS `from` (top section hex, painted as canvas container background).
 * - Bottom edge (last row) is ALWAYS `to` (bottom section hex, painted as `fill`).
 * - Across the interior rows, a thick scattered coarse-square diagonal wave sweeps smoothly
 *   as you scroll down and reverses cleanly as you scroll back up — ZERO inverted seams.
 */
function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2d(xi, yi);
  const b = hash2d(xi + 1, yi);
  const c = hash2d(xi, yi + 1);
  const d = hash2d(xi + 1, yi + 1);
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}

export const PixelBand: React.FC<{ dir?: 'in' | 'out'; from?: string; to?: string }> = ({ dir = 'in', from, to }) => {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const w = wrap.current;
    const c = cv.current;
    if (!w || !c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let cell = 28;
    let cols = 0;
    let rows = 0;
    let thresh = new Float32Array(0);
    let fill = '#f4f1e6';
    let targetP = 0.5;
    let currentP = 0.5;
    let raf = 0;

    const BAND_WIDTH = 0.44;

    const computeTarget = () => {
      if (reduce) return 0.52;
      const r = w.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      // Smoothly progress from 0 (band entering bottom of viewport) to 1 (band exiting top)
      const startY = vh * 1.05;
      const endY = -r.height * 0.25;
      return Math.min(1, Math.max(0, (startY - r.top) / Math.max(1, startY - endY)));
    };

    const renderFrame = (p: number) => {
      if (!width || !height) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      ctx.fillStyle = fill;
      // Sweep cutoff smoothly across the interior rows while keeping row 0 = `from` and last row = `to`
      const cutoff = 0.16 + p * 0.72;
      const drawSize = cell + 0.5;

      for (let row = 0; row < rows; row++) {
        const y = row * cell;
        const base = row * cols;

        // Top row ALWAYS stays `from` (unpainted container background) so top seam is 0px
        if (row === 0) continue;

        // Bottom row ALWAYS fills `to` (bottom section color) so bottom seam is 0px
        if (row === rows - 1) {
          ctx.fillRect(0, y, width + 2, height - y + 2);
          continue;
        }

        for (let col = 0; col < cols; col++) {
          if (thresh[base + col] <= cutoff) {
            ctx.fillRect(col * cell, y, drawSize, drawSize);
          }
        }
      }
    };

    const tick = () => {
      raf = 0;
      targetP = computeTarget();
      const diff = targetP - currentP;
      if (Math.abs(diff) < 0.0008) {
        currentP = targetP;
        renderFrame(currentP);
        return;
      }
      currentP += diff * 0.16;
      renderFrame(currentP);
      raf = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const size = () => {
      const r = w.getBoundingClientRect();
      width = Math.max(1, Math.ceil(r.width));
      height = Math.max(1, Math.ceil(r.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(width * dpr);
      c.height = Math.round(height * dpr);

      cell = width < 768 ? 22 : 30;
      cols = Math.ceil(width / cell);
      rows = Math.max(4, Math.ceil(height / cell));
      fill = to || getComputedStyle(w).getPropertyValue('--pb-fill').trim() || (dir === 'in' ? '#f4f1e6' : '#070b14');

      thresh = new Float32Array(cols * rows);
      const maxCol = Math.max(1, cols - 1);
      const maxRow = Math.max(1, rows - 1);
      for (let row = 0; row < rows; row++) {
        // ny = 0 at TOP (from), ny = 1 at BOTTOM (to)
        const ny = row / maxRow;
        for (let col = 0; col < cols; col++) {
          const nx = col / maxCol;
          // Polarity: BOTTOM cells have LOW threshold -> painted `to` first!
          // TOP cells have HIGH threshold -> remain `from`!
          // Diagonal skew: bottom-right -> top-left wave with thick organic pixel scatter.
          const diag = (1 - ny) * 0.72 + (1 - nx) * 0.28;
          const coarse = valueNoise(col * 0.20, row * 0.20);
          const fine = hash2d(col + 17, row + 31);
          const noise = coarse * 0.42 + fine * 0.58;
          // Gentle edge taper on row 1 and row rows-2 so the transition feels organic, never a ruler line
          const edgeBias = row === 1 ? 0.14 : row === rows - 2 ? -0.14 : 0;
          thresh[row * cols + col] = diag + (noise - 0.5) * BAND_WIDTH + edgeBias;
        }
      }
      currentP = computeTarget();
      targetP = currentP;
      renderFrame(currentP);
    };

    size();
    const ro = new ResizeObserver(size);
    ro.observe(w);
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', size);
    return () => {
      ro.disconnect();
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', size);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [dir, from, to]);

  const inlineStyle: React.CSSProperties | undefined =
    from || to
      ? {
          ...(from ? { background: from } : {}),
          ...(to ? { ['--pb-fill' as string]: to } : {}),
        }
      : undefined;

  return (
    <div ref={wrap} className={dir === 'out' ? 'h5-pixel h5-pixel-out' : 'h5-pixel'} style={inlineStyle} aria-hidden="true">
      <canvas ref={cv} />
    </div>
  );
};
