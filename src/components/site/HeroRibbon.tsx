'use client';

import React from 'react';

export const HERO_FRAMES = [
  { src: '/hero-frames/orb-lab.webp', label: 'Orb Lab' },
  { src: '/hero-frames/magic-lens.webp', label: 'Magic Lens' },
  { src: '/hero-frames/glass-studio.webp', label: 'Glass Studio' },
  { src: '/hero-frames/motion-systems.webp', label: 'Motion Systems' },
  { src: '/hero-frames/brand-craft.webp', label: 'Brand Craft' },
  { src: '/hero-frames/interactive-web.webp', label: 'Interactive Web' },
] as const;

/** Infinitely rolling Anorix film ribbon. Hover slows the strip and lifts the focused frame. */
export const HeroRibbon: React.FC<{ tone: 'soft' | 'bold' }> = ({ tone }) => {
  const frames = [...HERO_FRAMES, ...HERO_FRAMES];
  return (
    <div className={`ax-ribbon ax-ribbon--${tone}`} aria-hidden="true">
      <div className="ax-ribbon-track">
        {frames.map((frame, i) => (
          <figure
            key={`${frame.label}-${i}`}
            className="ax-ribbon-frame"
            style={{ ['--tilt' as string]: `${(i % 2 ? 1 : -1) * 0.7}deg` }}
          >
            <img src={frame.src} alt="" width={960} height={720} decoding="async" />
            <figcaption>{frame.label}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
};
