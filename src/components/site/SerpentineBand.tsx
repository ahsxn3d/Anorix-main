'use client';

/**
 * Curved text breather: SVG textPath with startOffset scrubbed to scroll.
 * Inspired by serpentine-path lettering technique — original code, no pin.
 */
import React, { useEffect, useId, useRef } from 'react';
import { loadGsap, whenSettled } from './gsap';
import './serpentine-band.css';

type Props = {
  text: string;
  variant?: 'services' | 'cta';
  className?: string;
};

export const SerpentineBand: React.FC<Props> = ({ text, variant = 'services', className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const pathId = `ah-serp-path-${uid}`;
  const root = useRef<HTMLElement>(null);
  const textPath = useRef<SVGTextPathElement>(null);

  useEffect(() => {
    const el = root.current;
    const tp = textPath.current;
    if (!el || !tp) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile = window.matchMedia('(max-width: 899px)').matches;
    if (reduced || mobile) {
      el.classList.add(reduced ? 'is-static' : 'is-marquee');
      return;
    }

    let killed = false;
    let st: { kill: () => void } | null = null;

    whenSettled(600)
      .then(loadGsap)
      .then(({ ScrollTrigger }) => {
        if (killed) return;
        st = ScrollTrigger.create({
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.45,
          onUpdate: (self) => {
            // travel along path: 0% -> ~55%
            const off = (self.progress * 55).toFixed(2);
            tp.setAttribute('startOffset', `${off}%`);
          },
        });
      });

    return () => {
      killed = true;
      st?.kill();
    };
  }, [text]);

  const sep = ' ' + String.fromCharCode(0xb7) + ' ';
  const repeated = text + sep + text + sep + text;

  return (
    <section
      ref={root}
      className={`ah-serp ah-serp-${variant} ${className}`}
      aria-label={text}
    >
      <p className="ah-serp-fallback">{text}</p>
      <svg className="ah-serp-svg" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <path
            id={pathId}
            d="M-40,110 C200,20 400,150 600,70 S1000,140 1240,50"
            fill="none"
          />
          <filter id={`ah-serp-glow-${uid}`} x="-10%" y="-50%" width="120%" height="200%">
            <feGaussianBlur stdDeviation="1.4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <text className="ah-serp-text" filter={`url(#ah-serp-glow-${uid})`}>
          <textPath ref={textPath} href={`#${pathId}`} startOffset="0%">
            {repeated}
          </textPath>
        </text>
      </svg>
    </section>
  );
};

export default SerpentineBand;
