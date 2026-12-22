'use client';
import React, { useEffect, useRef } from 'react';
import { Head } from './Head';
import { useReveal } from './useReveal';

const STEPS = [
  { t: 'Brief', d: 'A short call about goals and deadline.', get: 'A one-page scope and a fixed quote.' },
  { t: 'Design', d: 'Designs you approve before any code.', get: 'Designs you approve before any code.' },
  { t: 'Build', d: 'Next.js, motion, forms. Weekly previews.', get: 'Preview links you can click every week.' },
  { t: 'Launch', d: 'Live site. You own the code.', get: 'A live site and code you fully own.' },
];

export const Process: React.FC = () => {
  const root = useRef<HTMLElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  useReveal(root);

  // scroll-linked progress line (no pin, no ScrollTrigger needed)
  useEffect(() => {
    const el = root.current;
    const b = bar.current;
    if (!el || !b) return;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height * 0.75)));
      b.style.transform = `scaleX(${p})`;
      const steps = el.querySelectorAll<HTMLElement>('.h5-step');
      steps.forEach((s, i) => s.classList.toggle('is-lit', p >= (i + 0.35) / steps.length));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); if (raf) cancelAnimationFrame(raf); };
  }, []);

  return (
    <section ref={root} className="h5-sec h5-process" id="process" aria-label="How it works">
      <div className="h5-wrap">
        <Head n="02" label="How it works" title={<>Four steps. <em>No surprises.</em></>} lead="You always know what comes next." />
        <div className="h5-steps">
          <div className="h5-steps-line" aria-hidden="true"><span ref={bar} /></div>
          {STEPS.map((s, i) => (
            <article key={s.t} className="h5-card h5-step" data-r style={{ ['--i' as string]: i }}>
              <span className="h5-step-dot" aria-hidden="true" />
              <p className="h5-step-n">0{i + 1}</p>
              <h3>{s.t}</h3>
              <p className="h5-step-d">{s.d}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
