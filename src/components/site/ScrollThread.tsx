'use client';

/**
 * Lusion-style scroll thread: thin glowing SVG path drawn via stroke-dashoffset
 * scrubbed to page scroll. No pin. Hidden / simplified on small screens.
 */
import React, { useEffect, useRef } from 'react';
import { loadGsap, whenSettled } from './gsap';
import './scroll-thread.css';

export const ScrollThread: React.FC = () => {
  const wrap = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const root = wrap.current;
    const path = pathRef.current;
    const svg = svgRef.current;
    if (!root || !path || !svg) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.classList.add('is-static');
      return;
    }
    if (window.matchMedia('(max-width: 899px)').matches) {
      root.classList.add('is-mobile');
      return;
    }

    let killed = false;
    let st: { kill: () => void } | null = null;
    let onResize: (() => void) | null = null;

    const build = () => {
      const home = document.querySelector('.ah-home') as HTMLElement | null;
      if (!home) return;
      const h = Math.max(home.scrollHeight, document.documentElement.scrollHeight);
      const w = Math.min(window.innerWidth, 1440);
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svg.setAttribute('height', String(h));
      svg.style.height = `${h}px`;

      // gentle S-curve down the left-center gutter
      const x0 = Math.round(w * 0.08);
      const x1 = Math.round(w * 0.18);
      const mid = Math.round(w * 0.12);
      const segs = 6;
      let d = `M ${x0} 0`;
      for (let i = 1; i <= segs; i++) {
        const y = Math.round((h / segs) * i);
        const prevY = Math.round((h / segs) * (i - 1));
        const cpY1 = prevY + (y - prevY) * 0.35;
        const cpY2 = prevY + (y - prevY) * 0.65;
        const xA = i % 2 === 0 ? x0 : x1;
        const xB = i % 2 === 0 ? x1 : x0;
        d += ` C ${xA} ${cpY1}, ${xB} ${cpY2}, ${mid} ${y}`;
      }
      path.setAttribute('d', d);

      const len = path.getTotalLength();
      path.style.strokeDasharray = `${len}`;
      path.style.strokeDashoffset = `${len}`;
      return len;
    };

    whenSettled(800)
      .then(loadGsap)
      .then(({ gsap, ScrollTrigger }) => {
        if (killed) return;
        const len = build();
        if (len == null) return;

        st = ScrollTrigger.create({
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.55,
          onUpdate: (self) => {
            path.style.strokeDashoffset = String(len * (1 - self.progress));
          },
        });

        onResize = () => {
          const n = build();
          if (n != null && st) {
            let prog = 0;
            try { prog = (st as unknown as { progress: number }).progress || 0; } catch { /* */ }
            path.style.strokeDashoffset = String(n * (1 - prog));
            ScrollTrigger.refresh();
          }
        };
        window.addEventListener('resize', onResize, { passive: true });
      });

    return () => {
      killed = true;
      st?.kill();
      if (onResize) window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div ref={wrap} className="ah-thread" aria-hidden="true">
      <svg ref={svgRef} className="ah-thread-svg" xmlns="http://www.w3.org/2000/svg" width="100%" preserveAspectRatio="none">
        <defs>
          <linearGradient id="ah-thread-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(177,215,237,0)" />
            <stop offset="12%" stopColor="rgba(177,215,237,0.55)" />
            <stop offset="50%" stopColor="rgba(79,124,255,0.7)" />
            <stop offset="88%" stopColor="rgba(201,160,98,0.45)" />
            <stop offset="100%" stopColor="rgba(201,160,98,0)" />
          </linearGradient>
          <filter id="ah-thread-glow" x="-50%" y="-2%" width="200%" height="104%">
            <feGaussianBlur stdDeviation="2.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          ref={pathRef}
          className="ah-thread-path"
          fill="none"
          stroke="url(#ah-thread-grad)"
          strokeWidth="1.25"
          strokeLinecap="round"
          filter="url(#ah-thread-glow)"
        />
      </svg>
    </div>
  );
};

export default ScrollThread;