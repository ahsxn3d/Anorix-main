'use client';

import React, { useEffect, useRef, useState } from 'react';
import { getSiteSound, SOUND_CHOICE_EVENT, toggleSiteSound } from '@/lib/synth-sfx';
import { sfx } from '@/lib/sfx';
import './sound-disc.css';

/** Compact waveform disc. Audio starts only after a click. */
export const SoundDisc: React.FC = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    setOn(getSiteSound() === 'on');
    const sync = () => setOn(getSiteSound() === 'on');
    window.addEventListener(SOUND_CHOICE_EVENT, sync);
    return () => window.removeEventListener(SOUND_CHOICE_EVENT, sync);
  }, []);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let t = 0;
    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = 36;
      if (c.width !== size * dpr) {
        c.width = size * dpr;
        c.height = size * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      ctx.save();
      ctx.translate(18, 18);
      if (on && !reduce) ctx.rotate(t * 0.04);
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.strokeStyle = on ? '#ff6b4c' : 'rgba(255,253,226,.45)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.beginPath();
      const amp = on ? 5.5 : 1.4;
      for (let i = 0; i <= 28; i++) {
        const x = -11 + (i / 28) * 22;
        const y = Math.sin(i * 0.55 + t * (on ? 0.18 : 0.04)) * amp * (on ? 1 : 0.45);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = on ? '#fffde2' : 'rgba(255,253,226,.7)';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.restore();
      t += 1;
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [on]);

  return (
    <button
      type="button"
      className={`ax-disc ${on ? 'is-on' : ''}`}
      aria-pressed={on}
      aria-label={on ? 'Turn sound off' : 'Turn sound on'}
      onClick={() => {
        const next = toggleSiteSound();
        setOn(next);
        if (next) sfx('toggle-on', true);
      }}
    >
      <canvas ref={canvas} width={36} height={36} aria-hidden="true" />
    </button>
  );
};
