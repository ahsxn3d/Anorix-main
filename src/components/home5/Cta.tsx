'use client';
import React, { useEffect, useRef } from 'react';
import { useReveal } from './useReveal';

export const Cta: React.FC<{ onStart: () => void; onQuote: () => void }> = ({ onStart, onQuote }) => {
  const root = useRef<HTMLElement>(null);
  const orb = useRef<HTMLButtonElement>(null);
  useReveal(root);
  // magnetic pull on the round button (fine pointers only)
  useEffect(() => {
    const b = orb.current;
    if (!b || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const zone = b.parentElement as HTMLElement;
    const move = (e: PointerEvent) => {
      const r = b.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      b.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
    };
    const leave = () => { b.style.transform = ''; };
    zone.addEventListener('pointermove', move);
    zone.addEventListener('pointerleave', leave);
    return () => { zone.removeEventListener('pointermove', move); zone.removeEventListener('pointerleave', leave); };
  }, []);
  const ring = 'START A PROJECT • START A PROJECT • ';
  return (
    <section ref={root} className="h5-sec h5-cta" id="contact" aria-label="Start a project">
      <div className="h5-wrap h5-cta-grid">
        <div>
          <p className="h5-kicker" data-r><span>06</span><i />Next step</p>
          <h2 className="h5-cta-title" data-r style={{ ['--i' as string]: 1 }}>
            Got a site <em>in your head?</em><br />Let&apos;s build it.
          </h2>
          <p className="h5-lead" data-r style={{ ['--i' as string]: 2 }}>Fixed quote. No sales call.</p>
          <div className="h5-cta-row" data-r style={{ ['--i' as string]: 3 }}>
            <button type="button" className="h5-btn h5-btn-ghost" onClick={onQuote}><span>Get an estimate</span></button>
          </div>
        </div>
        <div className="h5-cta-zone" data-r style={{ ['--i' as string]: 2 }}>
          <button ref={orb} type="button" className="h5-cta-orb" onClick={onStart} aria-label="Start a project">
            <svg viewBox="0 0 200 200" aria-hidden="true">
              <defs><path id="h5ring" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
              <text><textPath href="#h5ring">{ring}</textPath></text>
            </svg>
            <span className="h5-cta-arrow">
              <svg width="34" height="34" viewBox="0 0 14 14" fill="none"><path d="M2 12L12 2M12 2H4.5M12 2V9.5" stroke="currentColor" strokeWidth="1.3" /></svg>
            </span>
          </button>
        </div>
      </div>
    </section>
  );
};
