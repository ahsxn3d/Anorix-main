'use client';

/** Fan/elastic hover on the homepage review card stack. */
import React, { useEffect } from 'react';
import { loadGsap } from './gsap';

export const ReviewFan: React.FC = () => {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let killed = false;
    const cleanups: Array<() => void> = [];

    loadGsap().then(({ gsap }) => {
      if (killed) return;
      const stage = document.querySelector('.ah-reviews-body') as HTMLElement | null;
      if (!stage) return;
      const cards = Array.from(stage.querySelectorAll<HTMLElement>('.ah-review-card, .ah-quote'));
      if (cards.length < 2) return;

      cards.forEach((card, i) => {
        gsap.set(card, {
          transformOrigin: '50% 100%',
          zIndex: cards.length - i,
        });
      });

      const fan = (open: boolean, focus = -1) => {
        const mid = (cards.length - 1) / 2;
        cards.forEach((card, i) => {
          const isFocus = focus === i;
          gsap.to(card, {
            x: open ? (i - mid) * (isFocus ? 0 : 28) : 0,
            y: open ? (isFocus ? -18 : Math.abs(i - mid) * 6) : 0,
            rotation: open ? (isFocus ? 0 : (i - mid) * 3.5) : 0,
            scale: isFocus ? 1.03 : 1,
            duration: 0.75,
            ease: 'elastic.out(1, 0.5)',
            overwrite: 'auto',
          });
          card.style.zIndex = String(isFocus ? 40 : 10 + i);
        });
      };

      const onEnter = () => fan(true, -1);
      const onLeave = () => fan(false, -1);
      stage.addEventListener('pointerenter', onEnter);
      stage.addEventListener('pointerleave', onLeave);
      cleanups.push(() => {
        stage.removeEventListener('pointerenter', onEnter);
        stage.removeEventListener('pointerleave', onLeave);
      });

      cards.forEach((card, i) => {
        const enter = () => fan(true, i);
        card.addEventListener('pointerenter', enter);
        cleanups.push(() => card.removeEventListener('pointerenter', enter));
      });
    });

    return () => {
      killed = true;
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return null;
};

export default ReviewFan;