'use client';

import { useEffect } from 'react';
import { loadGsap, whenSettled } from './gsap';

const SECTION_COLORS: Array<{ sel: string; bg: string }> = [
  { sel: '.ah-hero', bg: '#0d1530' },
  { sel: '[data-section="helix"]', bg: '#13193e' },
  { sel: '.ah-work', bg: '#22113b' },
  { sel: '[data-section="serpentine"]', bg: '#281343' },
  { sel: '[data-section="split-words"]', bg: '#181c4a' },
  { sel: '#services, .ah-service-path', bg: '#341510' },
  { sel: '#process, .ah-process-natural', bg: '#0a2622' },
  { sel: '#pricing, .ah-elastic-pricing-section', bg: '#13173a' },
  { sel: '#faq, .ah-faq-teaser', bg: '#1c1134' },
  { sel: '.ah-cta-wrap, #contact', bg: '#132047' },
  { sel: '.ah-footer', bg: '#070a16' },
];

export const SectionColor: React.FC = () => {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let killed = false;
    let triggers: Array<{ kill: () => void }> = [];

    whenSettled(300).then(loadGsap).then(({ gsap, ScrollTrigger }) => {
      if (killed) return;

      const body = document.body;
      const html = document.documentElement;

      SECTION_COLORS.forEach(({ sel, bg }) => {
        const el = document.querySelector(sel);
        if (!el) return;

        const st = ScrollTrigger.create({
          trigger: el,
          start: 'top 60%',
          end: 'bottom 40%',
          onEnter: () => {
            gsap.to([body, html], {
              backgroundColor: bg,
              duration: 0.85,
              ease: 'power2.out',
              overwrite: 'auto',
            });
          },
          onEnterBack: () => {
            gsap.to([body, html], {
              backgroundColor: bg,
              duration: 0.85,
              ease: 'power2.out',
              overwrite: 'auto',
            });
          },
        });
        triggers.push(st);
      });
    });

    return () => {
      killed = true;
      triggers.forEach((t) => t.kill());
    };
  }, []);

  return null;
};

export default SectionColor;
