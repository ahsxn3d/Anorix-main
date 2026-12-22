'use client';

/**
 * Achievement-style milestone timeline. A vertical line draws with scroll (scrubbed through
 * ScrollTrigger, Lenis-synced). When the line's tip reaches a step, its node "unlocks":
 * fills with the accent, rings burst once and a soft glow stays; the card reveals.
 * Passed steps stay lit; scrolling back re-locks them. Transforms/opacity only.
 * Reduced motion: everything is lit and static.
 */
import React, { useEffect, useRef } from 'react';
import { loadGsap, whenSettled } from './gsap';

export type Milestone = { title: string; desc: string; when?: string; out?: string[] };

export const MilestoneTimeline: React.FC<{ steps: Milestone[]; label?: string }> = ({ steps, label = 'Milestones' }) => {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const fill = el.querySelector<HTMLElement>('.ah-ms-fill');
    const items = Array.from(el.querySelectorAll<HTMLElement>('.ah-ms-item'));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.classList.add('is-static');
      items.forEach((i) => i.classList.add('is-on'));
      return;
    }
    let marks: number[] = [];
    const measure = () => {
      const h = el.offsetHeight || 1;
      marks = items.map((i) => {
        const node = i.querySelector<HTMLElement>('.ah-ms-node');
        return node ? (i.offsetTop + node.offsetTop + node.offsetHeight / 2) / h : 0;
      });
    };
    const render = (p: number) => {
      if (fill) fill.style.transform = `scaleY(${p.toFixed(4)})`;
      items.forEach((i, k) => i.classList.toggle('is-on', p >= marks[k] - 0.002));
    };
    measure();
    render(0);
    let st: { kill: () => void } | null = null;
    let killed = false;
    whenSettled().then(loadGsap).then(({ ScrollTrigger }) => {
      if (killed) return;
      st = ScrollTrigger.create({
        trigger: el, start: 'top 62%', end: 'bottom 62%', scrub: 0.4,
        onUpdate: (s) => render(s.progress),
        onRefresh: (s) => { measure(); render(s.progress); },
      });
    });
    return () => { killed = true; st?.kill(); };
  }, [steps.length]);

  return (
    <div className="ah-ms" ref={root}>
      <span className="ah-ms-line" aria-hidden="true"><span className="ah-ms-fill" /></span>
      <ol className="ah-ms-list" aria-label={label}>
      {steps.map((s, k) => (
        <li key={s.title} className={`ah-ms-item ${k % 2 ? 'is-r' : 'is-l'}`}>
          <span className="ah-ms-node" aria-hidden="true">
            <span className="ah-ms-ring" /><span className="ah-ms-ring ah-ms-ring2" />
            <span className="ah-ms-core">
              <svg viewBox="0 0 16 16" width="10" height="10" fill="none"><path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
          </span>
          <div className="ah-ms-card">
            <p className="ah-ms-top">
              <span className="ah-serif ah-ms-n">{String(k + 1).padStart(2, '0')}</span>
              {s.when && <span className="ah-label">{s.when}</span>}
              <span className="ah-label ah-ms-badge">Unlocked</span>
            </p>
            <h3 className="ah-d3 ah-ms-title">{s.title}</h3>
            <p className="ah-body ah-ms-desc">{s.desc}</p>
            {s.out && s.out.length > 0 && (
              <ul className="ah-ms-out">{s.out.map((o) => <li key={o}>{o}</li>)}</ul>
            )}
          </div>
        </li>
      ))}
      </ol>
    </div>
  );
};

export default MilestoneTimeline;
