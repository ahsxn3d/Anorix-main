'use client';
import React, { useEffect, useRef, useState } from 'react';

/** Rising clear water reveal for /sign-in and /sign-up, matching the homepage loading screen. */
export const AuthWaterReveal: React.FC = () => {
  const [done, setDone] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setDone(true); return; }
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let W = window.innerWidth, H = window.innerHeight;
    cv.width = W; cv.height = H;
    const t0 = performance.now();
    const DUR = 1250;
    let raf = 0;

    const frame = (now: number) => {
      const p = Math.min(1, (now - t0) / DUR);
      // Rise swiftly (0..0.42), then drain cleanly downward to unveil the glass auth card (0.42..1)
      const level = p < 0.42 ? 1 - Math.pow(1 - p / 0.42, 3) : 1 - ((p - 0.42) / 0.58) * ((p - 0.42) / 0.58) * (3 - 2 * ((p - 0.42) / 0.58));
      ctx.clearRect(0, 0, W, H);
      if (level > 0.005) {
        const baseY = H * (1 - level);
        const amp = Math.sin(level * Math.PI) * 18;
        const t = (now - t0) / 1000;
        ctx.beginPath();
        ctx.moveTo(0, H + 30);
        for (let i = 0; i <= 48; i++) {
          const nx = i / 48;
          const y = baseY + Math.sin(nx * 8 + t * 4) * amp + Math.cos(nx * 15 - t * 3) * amp * 0.45;
          ctx.lineTo(nx * W, y);
        }
        ctx.lineTo(W, H + 30);
        ctx.closePath();
        const g = ctx.createLinearGradient(0, baseY, 0, H);
        g.addColorStop(0, 'rgba(79, 124, 255, 0.92)');
        g.addColorStop(0.35, 'rgba(23, 64, 169, 0.95)');
        g.addColorStop(0.75, 'rgba(11, 26, 69, 0.98)');
        g.addColorStop(1, 'rgba(5, 18, 54, 1)');
        ctx.fillStyle = g;
        ctx.fill();

        ctx.beginPath();
        for (let i = 0; i <= 48; i++) {
          const nx = i / 48;
          const y = baseY + Math.sin(nx * 8 + t * 4) * amp + Math.cos(nx * 15 - t * 3) * amp * 0.45;
          if (i === 0) ctx.moveTo(0, y); else ctx.lineTo(nx * W, y);
        }
        ctx.strokeStyle = 'rgba(255, 253, 226, 0.72)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      if (p < 1) raf = requestAnimationFrame(frame);
      else setDone(true);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (done) return null;
  return <canvas ref={canvasRef} aria-hidden="true" style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', zIndex: 80, pointerEvents: 'none' }} />;
};
