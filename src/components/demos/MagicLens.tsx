'use client';

import React, { useEffect, useRef, useState } from 'react';
import { DemoChrome } from './DemoChrome';

const CARDS = [
  { t: 'Orb Lab', d: 'Material and light on a live orb.' },
  { t: 'Magic Lens', d: 'Wireframe under a frosted pill.' },
  { t: 'Glass Studio', d: 'Brand systems and liquid glass.' },
  { t: 'Quote first', d: 'A fixed price before any payment.' },
  { t: 'You own it', d: 'Code and accounts handed over.' },
];

const PageFace: React.FC<{ finished: boolean }> = ({ finished }) => (
  <div className={`ax-lens-page ${finished ? 'is-finished' : 'is-wire'}`}>
    <p className="ax-lens-kicker">ANORIX</p>
    <h2>A site that feels finished.</h2>
    <p className="ax-lens-copy">Warm type, a clear offer, and a button that stays still.</p>
    <div className="ax-lens-cards">
      {['Story', 'Work', 'Contact'].map((label) => (
        <div key={label}>{label}</div>
      ))}
    </div>
    <span className="ax-lens-cta">Start a project</span>
  </div>
);

export const MagicLens: React.FC = () => {
  const stage = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 48, y: 72 });
  const [lens, setLens] = useState({ w: 280, h: 150 });
  const drag = useRef<{ dx: number; dy: number; vx: number; vy: number; lx: number; ly: number; t: number } | null>(null);
  const vel = useRef({ x: 0, y: 0 });
  const rail = useRef<HTMLDivElement>(null);
  const railX = useRef(0);
  const railV = useRef(0);
  const railDrag = useRef<{ x: number } | null>(null);
  const slow = useRef(false);

  useEffect(() => {
    const measure = () => {
      const box = pill.current?.getBoundingClientRect();
      if (box) setLens({ w: box.width, h: box.height });
    };
    measure();
    window.addEventListener('resize', measure);
    let raf = 0;
    const tick = () => {
      if (!drag.current) {
        setPos((p) => {
          const box = stage.current?.getBoundingClientRect();
          const size = pill.current?.getBoundingClientRect();
          if (!box || !size) return p;
          let x = p.x + vel.current.x;
          let y = p.y + vel.current.y;
          vel.current.x *= 0.92;
          vel.current.y *= 0.92;
          const maxX = Math.max(0, box.width - size.width);
          const maxY = Math.max(0, box.height - size.height);
          if (x < 0 || x > maxX) vel.current.x *= -0.4;
          if (y < 0 || y > maxY) vel.current.y *= -0.4;
          return { x: Math.min(maxX, Math.max(0, x)), y: Math.min(maxY, Math.max(0, y)) };
        });
      }
      if (!railDrag.current) {
        railV.current *= slow.current ? 0.96 : 0.94;
        railX.current += railV.current;
        const track = rail.current?.firstElementChild as HTMLElement | null;
        const max = Math.max(0, (track?.scrollWidth || 0) - (rail.current?.clientWidth || 0));
        if (railX.current > 0) { railX.current = 0; railV.current *= -0.3; }
        if (railX.current < -max) { railX.current = -max; railV.current *= -0.3; }
        if (track) track.style.transform = `translate3d(${railX.current}px,0,0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
    };
  }, []);

  return (
    <DemoChrome kicker="Interactive Demo" title="Magic Lens" lead="Drag the frosted pill. Inside it, the wireframe becomes the finished page.">
      <div
        ref={stage}
        className="ax-demo-stage ax-lens-wrap"
        onPointerDown={(e) => {
          const r = stage.current!.getBoundingClientRect();
          drag.current = { dx: e.clientX - r.left - pos.x, dy: e.clientY - r.top - pos.y, vx: 0, vy: 0, lx: e.clientX, ly: e.clientY, t: performance.now() };
          vel.current = { x: 0, y: 0 };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current || !stage.current) return;
          const r = stage.current.getBoundingClientRect();
          const now = performance.now();
          const dt = Math.max(16, now - drag.current.t);
          drag.current.vx = ((e.clientX - drag.current.lx) / dt) * 16;
          drag.current.vy = ((e.clientY - drag.current.ly) / dt) * 16;
          drag.current.lx = e.clientX;
          drag.current.ly = e.clientY;
          drag.current.t = now;
          setPos({ x: e.clientX - r.left - drag.current.dx, y: e.clientY - r.top - drag.current.dy });
        }}
        onPointerUp={() => {
          if (drag.current) vel.current = { x: drag.current.vx, y: drag.current.vy };
          drag.current = null;
        }}
      >
        <div className="ax-lens-wire" aria-hidden="true"><PageFace finished={false} /></div>
        <div
          className="ax-lens-live"
          style={{ clipPath: `ellipse(${lens.w / 2}px ${lens.h / 2}px at ${pos.x + lens.w / 2}px ${pos.y + lens.h / 2}px)` }}
        >
          <PageFace finished />
        </div>
        <div ref={pill} className="ax-lens-pill" style={{ left: pos.x, top: pos.y }} aria-hidden="true" />
      </div>

      <div
        ref={rail}
        className="ax-rail"
        onPointerEnter={() => { slow.current = true; }}
        onPointerLeave={() => { slow.current = false; }}
        onPointerDown={(e) => {
          railDrag.current = { x: e.clientX };
          railV.current = 0;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!railDrag.current) return;
          const dx = e.clientX - railDrag.current.x;
          railDrag.current = { x: e.clientX };
          railX.current += dx;
          railV.current = dx;
          const track = rail.current?.firstElementChild as HTMLElement | null;
          if (track) track.style.transform = `translate3d(${railX.current}px,0,0)`;
        }}
        onPointerUp={() => { railDrag.current = null; }}
      >
        <div className="ax-rail-track">
          {CARDS.map((c) => (
            <article key={c.t} className="ax-rail-card">
              <b>{c.t}</b>
              <p>{c.d}</p>
            </article>
          ))}
        </div>
      </div>
    </DemoChrome>
  );
};
