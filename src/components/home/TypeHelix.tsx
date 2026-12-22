'use client';

import React, { useEffect, useRef } from 'react';
import { loadGsap, whenSettled } from '../site/gsap';
import './type-helix.css';

const FACETS = [
  'ANORIX STUDIO • IMMERSIVE CRAFT',
  'HIGH PERFORMANCE DIGITAL WORLDS',
  'MOTION WITH PURPOSE & TASTE',
  'NEVER TEMPLATE CHROME',
  'BUILT FOR VISIONARY FOUNDERS',
  'NO BORING WEBSITES',
  'PRECISION ENGINEERING',
  'MEASURED AT 60 FPS ALWAYS',
];

export const TypeHelix: React.FC = () => {
  const root = useRef<HTMLElement>(null);
  const cylinder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const drum = cylinder.current;
    if (!el || !drum) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let killed = false;
    let st: { kill: () => void } | null = null;

    whenSettled(300).then(loadGsap).then(({ gsap, ScrollTrigger }) => {
      if (killed || !el || !drum) return;

      st = ScrollTrigger.create({
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.8,
        onUpdate: (self) => {
          const deg = -360 * self.progress;
          gsap.set(drum, { rotateX: deg, force3D: true });
        },
      });
    });

    return () => {
      killed = true;
      if (st) st.kill();
    };
  }, []);

  return (
    <section ref={root} className="ah-helix" aria-hidden="true" data-section="helix">
      <div className="helix-stage">
        <div ref={cylinder} className="helix-drum">
          {FACETS.map((phrase, i) => (
            <div
              key={i}
              className="helix-facet"
              style={{
                transform: `rotateX(${i * 45}deg) translateZ(var(--helix-radius, 140px))`,
              }}
            >
              <span className="helix-text font-display">{phrase}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TypeHelix;
