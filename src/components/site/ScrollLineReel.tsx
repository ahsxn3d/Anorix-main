'use client';

import React, { useEffect, useRef } from 'react';
import './scroll-line-reel.css';

const FRAMES = [
  { k: '01', t: 'Orb Lab', s: '3D stage' },
  { k: '02', t: 'Magic Lens', s: 'Wireframe reveal' },
  { k: '03', t: 'Glass Studio', s: 'Brand systems' },
];

/** Scroll-drawn coral-to-cream path plus a short original reel. Progress follows the section, including when scrolling back. */
export const ScrollLineReel: React.FC = () => {
  const root = useRef<HTMLElement>(null);
  const path = useRef<SVGPathElement>(null);

  useEffect(() => {
    const el = root.current;
    const line = path.current;
    if (!el || !line) return;
    const len = line.getTotalLength();
    line.style.strokeDasharray = `${len}`;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const draw = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const start = vh * 0.92;
      const end = vh * 0.18;
      const p = reduce ? 1 : Math.min(1, Math.max(0, (start - r.top) / Math.max(1, start - end)));
      line.style.strokeDashoffset = `${len * (1 - p)}`;
      el.style.setProperty('--reel', p.toFixed(3));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(draw); };
    draw();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <section ref={root} className="ax-reel" aria-label="Selected work transition">
      <svg className="ax-reel-svg" viewBox="0 0 1200 280" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="ax-reel-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ff6b4c" />
            <stop offset="100%" stopColor="#fffde2" />
          </linearGradient>
        </defs>
        <path
          ref={path}
          d="M20 210 C 180 40, 320 250, 480 120 S 760 40, 900 150 S 1100 230, 1180 70"
          fill="none"
          stroke="url(#ax-reel-grad)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      <div className="ax-reel-track" aria-hidden="true">
        {FRAMES.map((f) => (
          <div key={f.k} className="ax-reel-frame">
            <span>{f.k}</span>
            <b>{f.t}</b>
            <small>{f.s}</small>
          </div>
        ))}
      </div>
    </section>
  );
};
