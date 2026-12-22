'use client';

import React, { useEffect, useRef, useId } from 'react';
import { loadGsap, whenSettled } from '../site/gsap';
import './serpentine.css';

interface SerpentineProps {
  text: string;
  reverse?: boolean;
}

export const Serpentine: React.FC<SerpentineProps> = ({ text, reverse = false }) => {
  const root = useRef<HTMLElement>(null);
  const textPathRef = useRef<SVGTextPathElement>(null);
  const rawId = useId();
  const pathId = `serp-curve-${rawId.replace(/:/g, '')}`;

  useEffect(() => {
    const el = root.current;
    const tp = textPathRef.current;
    if (!el || !tp) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let killed = false;
    let st: { kill: () => void } | null = null;

    whenSettled(300).then(loadGsap).then(({ gsap, ScrollTrigger }) => {
      if (killed || !el || !tp) return;

      const startVal = reverse ? -400 : 200;
      const endVal = reverse ? 200 : -400;

      st = ScrollTrigger.create({
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.6,
        onUpdate: (self) => {
          const val = startVal + (endVal - startVal) * self.progress;
          tp.setAttribute('startOffset', `${val}px`);
        },
      });
    });

    return () => {
      killed = true;
      if (st) st.kill();
    };
  }, [reverse]);

  const repeated = `${text}  •  ${text}  •  ${text}  •  ${text}  •  `;

  return (
    <section ref={root} className="ah-serpentine" aria-hidden="true" data-section="serpentine">
      <svg className="serp-svg" viewBox="0 0 2400 240" preserveAspectRatio="xMidYMid meet">
        <path
          id={pathId}
          d="M -600,120 C 0,20 400,220 900,120 C 1400,20 1800,220 2300,120 C 2800,20 3200,220 3700,120"
          fill="none"
        />
        <text className="serp-svg-text">
          <textPath ref={textPathRef} href={`#${pathId}`} startOffset="0px">
            {repeated}
          </textPath>
        </text>
      </svg>
    </section>
  );
};

export default Serpentine;
