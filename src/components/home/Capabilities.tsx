'use client';
/**
 * Capabilities strip: two rows of what Ahsan builds, drifting in opposite directions. Scroll
 * speeds them up (velocity-coupled), hover pauses the row and opens the item to show what it
 * means in practice. Transforms only; reduced motion = static wrapped lists.
 */
import React, { useEffect, useRef } from 'react';

const A = [
  ['Next.js sites', 'App Router, server components, fast on real phones'],
  ['Live 3D on the web', 'three.js / R3F scenes with baked Blender lighting'],
  ['Scroll motion', 'GSAP ScrollTrigger + Lenis, scrubbed both ways'],
  ['Design in Figma', 'Layouts and motion studies before the build'],
  ['Dashboards', 'Admin panels, kanban boards, client areas'],
];
const B = [
  ['Archviz renders', 'Blender + Cycles, exterior and interior'],
  ['Payments + accounts', 'Auth.js, Lemon Squeezy / Paddle, invoices'],
  ['Motion + FX', 'Houdini and Unreal for heavier visual work'],
  ['Tailwind UI systems', 'Tokens, components, dark and light'],
  ['Vercel launches', 'Domains, analytics, SEO and handover'],
];

const Row: React.FC<{ items: string[][]; dir: 1 | -1 }> = ({ items, dir }) => (
  <div className="ah-cap-row" data-dir={dir}>
    <div className="ah-cap-track">
      {[0, 1].map((k) => (
        <ul key={k} className="ah-cap-set" aria-hidden={k === 1}>
          {items.map(([h, p]) => (
            <li key={h} className="ah-cap-item" tabIndex={k === 0 ? 0 : -1}>
              <span className="ah-cap-h">{h}</span>
              <span className="ah-cap-p">{p}</span>
              <span className="ah-cap-dot" aria-hidden="true" />
            </li>
          ))}
        </ul>
      ))}
    </div>
  </div>
);

export const Capabilities: React.FC = () => {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rows = Array.from(el.querySelectorAll<HTMLElement>('.ah-cap-row'));
    const state = rows.map(() => ({ x: 0, paused: false }));
    rows.forEach((r, i) => {
      r.addEventListener('pointerenter', () => { state[i].paused = true; });
      r.addEventListener('pointerleave', () => { state[i].paused = false; });
      r.addEventListener('focusin', () => { state[i].paused = true; });
      r.addEventListener('focusout', () => { state[i].paused = false; });
    });
    let raf = 0, on = false, lastY = window.scrollY, last = performance.now(), boost = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const y = window.scrollY; boost += (Math.min(900, Math.abs(y - lastY) / Math.max(dt, 0.001)) - boost) * 0.1; lastY = y;
      rows.forEach((r, i) => {
        const track = r.firstElementChild as HTMLElement;
        const w = (track.firstElementChild as HTMLElement).offsetWidth || 1;
        const dir = Number(r.dataset.dir);
        const s = state[i].paused ? 0 : (40 + boost * 0.35) * dt;
        state[i].x = (state[i].x - dir * s) % w;
        if (state[i].x > 0) state[i].x -= w;
        track.style.transform = `translate3d(${state[i].x.toFixed(2)}px,0,0)`;
      });
      raf = on ? requestAnimationFrame(tick) : 0;
    };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }, { rootMargin: '100px' });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  return (
    <section ref={root} className="ah-cap ah-bleed" aria-label="What I build">
      <div className="ah-wrap ah-cap-head">
        <p className="ah-chapter"><span className="ah-serif">04.5</span><span className="ah-chapter-rule" /><span>What I build</span></p>
        <p className="ah-cap-lede">One person, the full pipeline: design, code, 3D and launch. Hover a line to see what it means.</p>
      </div>
      <Row items={A} dir={1} />
      <Row items={B} dir={-1} />
    </section>
  );
};
