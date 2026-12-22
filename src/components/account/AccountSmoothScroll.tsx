'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import type Lenis from 'lenis';
import { loadGsap, whenSettled } from '@/components/site/gsap';

/** Same Lenis recipe as the public site SmoothScroll, bound to the dashboard content pane. */
export const AccountSmoothScroll: React.FC = () => {
  const path = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const isTouchDevice =
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(pointer: coarse)').matches ||
      window.innerWidth < 768;

    if (isTouchDevice || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const wrapper = document.querySelector('.cd-body') as HTMLElement | null;
    const content = document.querySelector('.cd-body-scroll') as HTMLElement | null;
    if (!wrapper || !content) return;

    let cancelled = false;
    let cleanup = () => {};

    whenSettled().then(async () => {
      const [{ default: LenisCtor }, { gsap }] = await Promise.all([import('lenis'), loadGsap()]);
      if (cancelled) return;
      const wrap = document.querySelector('.cd-body') as HTMLElement | null;
      const inner = document.querySelector('.cd-body-scroll') as HTMLElement | null;
      if (!wrap || !inner) return;
      const lenis = new LenisCtor({
        wrapper: wrap,
        content: inner,
        duration: 0.8,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1.0,
        syncTouch: false,
        infinite: false,
        autoRaf: false,
      });
      lenisRef.current = lenis;
      const update = (time: number) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(update);
      gsap.ticker.lagSmoothing(0);
      cleanup = () => {
        gsap.ticker.remove(update);
        lenis.destroy();
        if (lenisRef.current === lenis) lenisRef.current = null;
      };
    });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(0, { immediate: true, force: true });
      return;
    }
    const el = document.querySelector('.cd-body') as HTMLElement | null;
    if (el) el.scrollTop = 0;
  }, [path]);

  return null;
};
