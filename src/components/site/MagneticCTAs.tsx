'use client';

/**
 * Elastic magnetic press for primary CTAs — tasteful reuse of Vault spring.
 */
import React, { useEffect } from 'react';
import { loadGsap } from '../site/gsap';

const SELECTOR = '.ah-btn-primary, .ah-cta-big, .ah-hero-ctas .ah-btn';

export const MagneticCTAs: React.FC = () => {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let killed = false;
    const cleanups: Array<() => void> = [];

    loadGsap().then(({ gsap }) => {
      if (killed) return;
      document.querySelectorAll<HTMLElement>(SELECTOR).forEach((btn) => {
        if (btn.dataset.mag === '1') return;
        btn.dataset.mag = '1';
        const onMove = (e: PointerEvent) => {
          const r = btn.getBoundingClientRect();
          const x = e.clientX - (r.left + r.width / 2);
          const y = e.clientY - (r.top + r.height / 2);
          gsap.to(btn, {
            x: x * 0.22,
            y: y * 0.18,
            duration: 0.55,
            ease: 'elastic.out(1, 0.45)',
            overwrite: 'auto',
          });
        };
        const onLeave = () => {
          gsap.to(btn, {
            x: 0,
            y: 0,
            duration: 0.7,
            ease: 'elastic.out(1, 0.5)',
            overwrite: 'auto',
          });
        };
        btn.addEventListener('pointermove', onMove);
        btn.addEventListener('pointerleave', onLeave);
        cleanups.push(() => {
          btn.removeEventListener('pointermove', onMove);
          btn.removeEventListener('pointerleave', onLeave);
          gsap.set(btn, { clearProps: 'transform' });
        });
      });
    });

    return () => {
      killed = true;
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return null;
};

export default MagneticCTAs;