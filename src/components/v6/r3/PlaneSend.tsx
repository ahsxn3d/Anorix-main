'use client';
/**
 * PlaneSend (orbit): wraps a submit button.
 * 'fly'  : the pill collapses into a circle in place (scaleX), the paper plane pops out toward the
 *          top right with a short streak, then orbits the circle clockwise, turning with its path and
 *          drawing a thin ring behind it. Ring and plane fade as the orbit closes (~2.2s).
 * 'done' : a bold rounded tick draws in at the centre of the circle.
 * Only transform, opacity and stroke-dashoffset animate (pure CSS keyframes in r4.css).
 * Reduced motion: the parent skips 'fly' and goes straight to 'done'.
 */
import React, { useEffect, useRef } from 'react';
import { sfx } from '@/lib/sfx';

export type PlanePhase = 'idle' | 'fly' | 'done';
export const PLANE_MS = 2250;

export const PlaneSend: React.FC<{ phase: PlanePhase; children: React.ReactNode }> = ({ phase, children }) => {
  const wrap = useRef<HTMLSpanElement>(null);
  // the circle starts at the button's width (pure scaleX), so the collapse is a transform
  useEffect(() => {
    const w = wrap.current; if (!w || phase !== 'idle') return;
    const b = w.querySelector<HTMLElement>('.r3-btn'); if (b) w.style.setProperty('--sx', String(Math.max(1, b.offsetWidth / 58)));
  });
  // sounds follow the CSS timeline: collapse, launch (pop at .34s), orbit (.62s), tick
  useEffect(() => {
    if (phase === 'done') { sfx('send-tick'); return; }
    if (phase !== 'fly') return;
    sfx('send-collapse');
    const t = [window.setTimeout(() => sfx('send-launch'), 340), window.setTimeout(() => sfx('send-orbit'), 620)];
    return () => t.forEach(clearTimeout);
  }, [phase]);
  return (
    <span ref={wrap} className="r3-psend" data-ph={phase === 'idle' ? undefined : phase}>
      {children}
      <span className="r3-psend-dot" aria-hidden="true" />
      <svg className="r3-psend-orbit" viewBox="0 0 96 96" aria-hidden="true">
        <circle className="r3-po-ring" cx="48" cy="48" r="40" />
        <path className="r3-po-streak" d="M44 9 L28 4" />
        <g className="r3-po-arm">
          <g transform="translate(48 8)">
            <g className="r3-po-plane">
              <g transform="rotate(45) translate(-9 -9) scale(.75)">
                <path d="M2.5 11.2 21 3.2l-5.6 17.4-4.3-6.7-8.6-2.7Z" />
                <path className="r3-po-fold" d="M21 3.2 11.1 13.9" />
              </g>
            </g>
          </g>
        </g>
      </svg>
      <svg className="r3-psend-tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5l4.2 4.2L18.5 7.8" /></svg>
      <span className="sr-only" role="status">{phase === 'done' ? 'Brief sent' : ''}</span>
    </span>
  );
};
