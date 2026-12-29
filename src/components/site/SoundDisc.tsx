'use client';

import React, { useEffect, useRef, useState } from 'react';
import { getSiteSound, SOUND_CHOICE_EVENT, toggleSiteSound } from '@/lib/synth-sfx';
import { sfx } from '@/lib/sfx';
import './sound-disc.css';

const MASTER = 0.95;
const SEGS = 32;

const sat = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const cubicInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/** Header sound toggle. Canvas waveform; the button itself never moves. */
export const SoundDisc: React.FC = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const [on, setOn] = useState(false);
  const onRef = useRef(false);
  const hoverRef = useRef(false);

  useEffect(() => {
    const sync = () => {
      const next = getSiteSound() === 'on';
      onRef.current = next;
      setOn(next);
    };
    sync();
    window.addEventListener(SOUND_CHOICE_EVENT, sync);
    return () => window.removeEventListener(SOUND_CHOICE_EVENT, sync);
  }, []);

  useEffect(() => {
    const c = canvas.current;
    const el = btn.current;
    if (!c || !el) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let last = performance.now();
    let volume = onRef.current ? MASTER : 0;
    let soundBtnTime = 0;
    let hoverRatio = 0;
    let hoverAngle = 0;

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const size = el.clientWidth || 48;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (c.width !== Math.round(size * dpr) || c.height !== Math.round(size * dpr)) {
        c.width = Math.round(size * dpr);
        c.height = Math.round(size * dpr);
      }
      const target = onRef.current ? MASTER : 0;
      volume += (target - volume) * Math.min(1, dt * 3.2);
      hoverRatio = sat(hoverRatio + (hoverRef.current ? dt : -dt) / 0.3);
      if (!reduce) {
        soundBtnTime += dt * 0.6 * (1 + hoverRatio * 0.5);
        hoverAngle += dt * 1.6 * hoverRatio;
      }

      const r = size;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, r, r);
      ctx.save();
      ctx.translate(r / 2, r / 2);

      const t = cubicInOut(sat(volume / MASTER));
      if (t < 1) {
        ctx.beginPath();
        ctx.arc(0, 0, r / 2 - 0.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 253, 226, 0.08)';
        ctx.fill();
      }
      if (t > 0) {
        ctx.save();
        ctx.rotate(hoverAngle);
        ctx.translate(0, lerp(r * 0.75, 0, 1 - Math.pow(1 - t, 2)));
        ctx.scale(t, t);
        ctx.beginPath();
        ctx.arc(0, 0, r / 2, 0, Math.PI * 2);
        ctx.fillStyle = '#ff6b4c';
        ctx.fill();
        ctx.restore();
      }

      ctx.strokeStyle = t > 0.5 ? '#fffde2' : 'rgba(255, 253, 226, 0.86)';
      ctx.lineWidth = r * 0.05;
      ctx.lineCap = 'round';
      const span = r * 0.4;
      const amp = r * 0.28 * sat(volume) * (0.55 + 0.45 * hoverRatio);
      ctx.beginPath();
      for (let f = 0; f <= SEGS; f++) {
        const p = -span / 2 + (span * f) / SEGS;
        const edge = 1 - Math.abs(f / SEGS - 0.5) * 2;
        const env = lerp(0.3, 1, edge > 0.25 ? 1 : edge * 4 * 0.7);
        const g = Math.sin(soundBtnTime * 8 + (f / SEGS) * 7) * (amp / 2) * env;
        if (f === 0) ctx.moveTo(p, g);
        else ctx.lineTo(p, g);
      }
      ctx.stroke();
      ctx.restore();
      if (!reduce) raf = requestAnimationFrame(draw);
    };

    const onEnter = () => { hoverRef.current = true; };
    const onLeave = () => { hoverRef.current = false; };
    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [on]);

  return (
    <button
      ref={btn}
      type="button"
      className={`ax-sound ${on ? 'is-on' : ''}`}
      aria-pressed={on}
      aria-label={on ? 'Turn sound off' : 'Turn sound on'}
      onClick={() => {
        const next = toggleSiteSound();
        onRef.current = next;
        setOn(next);
        if (next) sfx('toggle-on', true);
      }}
    >
      <canvas ref={canvas} aria-hidden="true" />
    </button>
  );
};
