'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { softNavigate } from './navigate';
import { Btn } from '../v6/r3/ui';
import { HeroRibbon } from './HeroRibbon';
import { getSiteSound, SOUND_CHOICE_EVENT, toggleSiteSound } from '@/lib/synth-sfx';
import { sfx } from '@/lib/sfx';

const nav = (router: ReturnType<typeof useRouter>, href: string) => softNavigate(href, (h) => router.push(h));

const Letters: React.FC<{ text: string; line: 'one' | 'two' }> = ({ text, line }) => (
  <span className={`ax-studio-line ax-studio-line--${line}`} aria-hidden="true">
    {text.split('').map((ch, i) => (
      <span
        key={`${ch}-${i}`}
        className="ax-studio-ch"
        style={{ ['--i' as string]: i }}
        onAnimationEnd={(e) => { if (e.target === e.currentTarget) e.currentTarget.classList.add('is-settled'); }}
      >
        <i className="ax-studio-streak" aria-hidden="true"><b /><b /><b /></i>
        {ch}
      </span>
    ))}
  </span>
);

const VinylDisc: React.FC = () => {
  const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(getSiteSound() === 'on');
    const sync = () => setOn(getSiteSound() === 'on');
    window.addEventListener(SOUND_CHOICE_EVENT, sync);
    return () => window.removeEventListener(SOUND_CHOICE_EVENT, sync);
  }, []);

  return (
    <button
      type="button"
      className={`ax-vinyl ${on ? 'is-on' : ''}`}
      aria-pressed={on}
      aria-label={on ? 'Turn sound off' : 'Turn sound on'}
      onClick={() => {
        const next = toggleSiteSound();
        setOn(next);
        if (next) sfx('toggle-on', true);
      }}
    >
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <g className="ax-vinyl-rings">
          <circle cx="100" cy="100" r="97.5" />
          <circle cx="100" cy="100" r="90.9" />
          <circle cx="100" cy="100" r="84.2" />
        </g>
        <g className="ax-vinyl-record">
          <circle cx="100" cy="100" r="66" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <g className="ax-vinyl-grooves" fill="none" stroke="currentColor" strokeWidth="0.5">
            <circle cx="100" cy="100" r="38" />
            <circle cx="100" cy="100" r="44" />
            <circle cx="100" cy="100" r="50" />
            <circle cx="100" cy="100" r="56" />
            <circle cx="100" cy="100" r="62" />
          </g>
          <circle className="ax-vinyl-label" cx="100" cy="100" r="20" />
          <text className="ax-vinyl-mark" x="100" y="109">A</text>
        </g>
      </svg>
    </button>
  );
};

/** Split-name Anorix hero: monumental ANORIX / STUDIO, rolling ribbon, vinyl sound disc. */
export const StudioHero: React.FC = () => {
  const router = useRouter();
  return (
    <section className="ax-studio-hero" id="top" data-section="hero" aria-label="Anorix Studio">
      <h1 className="ax-studio-name">
        <span className="ah-sr-only">Anorix Studio</span>
        <Letters text="ANORIX" line="one" />
        <HeroRibbon tone="bold" />
        <Letters text="STUDIO" line="two" />
      </h1>
      <div className="ax-studio-ctas">
        <Btn label="Start a project" variant="cream" size="lg" arrow onClick={() => nav(router, '/contact')} cursor="Go" />
        <Btn label="See the work" variant="ghost" size="lg" onClick={() => document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' })} />
      </div>
      <VinylDisc />
    </section>
  );
};
