'use client';

/**
 * Hero pop-out: split-word stagger as intro wipe begins (or on first paint if no intro).
 * scale 0.85->1, y 40->0, opacity 0->1, back.out(1.6); subtitle + CTAs follow.
 */
import React, { useEffect } from 'react';
import { loadGsap } from '../site/gsap';

export const HeroPop: React.FC = () => {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let killed = false;
    let ran = false;

    const run = async () => {
      if (killed || ran) return;
      ran = true;
      const hero = document.querySelector('.ah-hero') as HTMLElement | null;
      if (!hero) return;

      hero.classList.add('ah-hero-popping');

      if (reduced) {
        hero.classList.add('ah-hero-popped');
        hero.classList.remove('ah-hero-popping');
        return;
      }

      const { gsap } = await loadGsap();
      if (killed) return;

      const words = Array.from(hero.querySelectorAll<HTMLElement>('.ah-hero-h1 .ah-bt-w'));
      const note = hero.querySelector<HTMLElement>('.ah-hero-note');
      const ctas = hero.querySelectorAll<HTMLElement>('.ah-hero-ctas > *');
      const cue = hero.querySelector<HTMLElement>('.ah-scrollcue');

      gsap.set(words, { opacity: 0, y: 40, scale: 0.85, filter: 'blur(6px)', transformOrigin: '50% 80%' });
      if (note) gsap.set(note, { opacity: 0, y: 18 });
      if (ctas.length) gsap.set(ctas, { opacity: 0, y: 16 });
      if (cue) gsap.set(cue, { opacity: 0 });

      const tl = gsap.timeline({
        defaults: { ease: 'back.out(1.6)' },
        onComplete: () => {
          hero.classList.add('ah-hero-popped');
          hero.classList.remove('ah-hero-popping');
        },
      });

      tl.to(words, {
        opacity: 1,
        y: 0,
        scale: 1,
        filter: 'blur(0px)',
        duration: 0.7,
        stagger: 0.045,
        clearProps: 'filter',
      });
      if (note) {
        tl.to(note, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }, '-=0.35');
      }
      if (ctas.length) {
        tl.to(ctas, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'power3.out' }, '-=0.28');
      }
      if (cue) {
        tl.to(cue, { opacity: 1, duration: 0.4, ease: 'power2.out' }, '-=0.25');
      }
    };

    const locked =
      document.documentElement.classList.contains('ah-intro-lock') ||
      document.documentElement.classList.contains('ah-intro-pending');

    const onExit = () => {
      run();
    };

    if (locked) {
      window.addEventListener('ah:intro-exit', onExit, { once: true });
      const t = window.setTimeout(() => {
        if (!ran && !document.documentElement.classList.contains('ah-intro-lock')) run();
      }, 4000);
      return () => {
        killed = true;
        window.removeEventListener('ah:intro-exit', onExit);
        window.clearTimeout(t);
      };
    }

    const t = window.setTimeout(run, 80);
    return () => {
      killed = true;
      window.clearTimeout(t);
    };
  }, []);

  return null;
};

export default HeroPop;
