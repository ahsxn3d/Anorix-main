'use client';
import { useEffect, type RefObject } from 'react';

/** One reveal language for the whole homepage: [data-r] children fade-rise in, staggered by --i. */
export function useReveal(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>('[data-r]'));
    if (!('IntersectionObserver' in window)) {
      items.forEach((n) => { n.classList.add('is-in'); n.setAttribute('data-in', ''); });
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            (e.target as HTMLElement).classList.add('is-in'); (e.target as HTMLElement).setAttribute('data-in', '');
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px -18% 0px', threshold: 0.01 },
    );
    items.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [root]);
}

/** Calls fn once when the element first enters the viewport. */
export function onEnter(el: Element, fn: () => void, margin = '0px 0px -20% 0px') {
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        fn();
      }
    },
    { rootMargin: margin },
  );
  io.observe(el);
  return () => io.disconnect();
}
