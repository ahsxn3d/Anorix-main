'use client';
/**
 * Page transition: two panels (coral hairline layer + deep navy) rise from the bottom with a
 * curved leading edge, the destination name slides in, the route swaps underneath, then the
 * panels lift away while the new page rises in. Web Animations API only (compositor-friendly
 * transforms + opacity), ~0.65s in / ~0.75s out. Reduced motion: instant swap.
 */
import React, { useCallback, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { lenisInstance } from '../SmoothScroll';
import './r3.css';
import { registerNavigate, skipTransition, isAccountPath, consumeAccountEntry } from '../site/navigate';

const EASE = 'cubic-bezier(0.76, 0, 0.24, 1)';
const OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
const NAMES: [RegExp, string][] = [
  [/^\/$/, 'Home'],
  [/^\/platforms\/science/, 'Science'],
  [/^\/platforms\/silicon/, 'Silicon'],
  [/^\/platforms\/operator/, 'Operator'],
  [/^\/platforms/, 'Platforms'],
  [/^\/blog\//, 'Note'],
  [/^\/blog/, 'Blog'],
  [/^\/work/, 'Work'],
  [/^\/deployments/, 'Work'],
  [/^\/project\//, 'Project'],
  [/^\/about/, 'About'],
  [/^\/pricing/, 'Pricing'],
  [/^\/faq/, 'FAQ'],
  [/^\/contact/, 'Contact'],
  [/^\/(nori|nex)/, 'Nex'],
  [/^\/privacy/, 'Privacy'],
  [/^\/terms/, 'Terms'],
  [/^\/security/, 'Security'],
  [/^\/sign-in/, 'Sign in'],
  [/^\/sign-up/, 'Sign up'],
  [/^\/forgot-password/, 'Reset'],
  [/^\/reset-password/, 'Reset'],
  [/^\/account/, 'Profile'],
];
const nameFor = (p: string) => NAMES.find(([r]) => r.test(p))?.[1] || 'Anorix';

const toTop = () => {
  try { if (lenisInstance) { lenisInstance.scrollTo(0, { immediate: true, force: true }); return; } } catch { /* */ }
  window.scrollTo(0, 0);
};
const frames = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

export const PageTransition: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const root = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const pathRef = useRef(pathname);
  const waiter = useRef<(() => void) | null>(null);

  useEffect(() => {
    pathRef.current = pathname;
    const w = waiter.current;
    if (w) { waiter.current = null; w(); }
  }, [pathname]);

  // Post sign-in lands on /account via a server redirect, so play the cover once with the Profile label.
  useEffect(() => {
    if (!isAccountPath(pathname) || !consumeAccountEntry()) return;
    const el = root.current;
    if (!el || busy.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const [a, b] = Array.from(el.querySelectorAll<HTMLElement>('.v6t-panel'));
    const label = el.querySelector<HTMLElement>('.v6t-label');
    if (!a || !b) return;
    busy.current = true;
    if (label) {
      label.textContent = 'Profile';
      label.style.transform = 'translate3d(0,0,0)';
      label.style.opacity = '1';
    }
    a.style.transform = b.style.transform = 'translate3d(0,0,0)';
    el.classList.add('is-on');
    let safety = 0;
    const release = () => {
      window.clearTimeout(safety);
      try {
        a.style.transform = '';
        b.style.transform = '';
        if (label) { label.style.transform = ''; label.style.opacity = ''; }
        el.classList.remove('is-on');
        el.classList.remove('is-stuck');
      } catch { /* */ }
      busy.current = false;
    };
    safety = window.setTimeout(() => { el.classList.add('is-stuck'); release(); }, 4000);
    (async () => {
      try {
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null))));
        await new Promise((r) => window.setTimeout(r, 180));
        const lift = [
          { transform: 'translate3d(0,0,0)', borderBottomLeftRadius: '50% 0vh', borderBottomRightRadius: '50% 0vh' },
          { transform: 'translate3d(0,-100%,0)', borderBottomLeftRadius: '50% 14vh', borderBottomRightRadius: '50% 14vh' },
        ];
        const out: Animation[] = [];
        if (label) out.push(label.animate([{ transform: 'translate3d(0,0,0)', opacity: 1 }, { transform: 'translate3d(0,-110%,0)', opacity: 1 }], { duration: 380, easing: EASE, fill: 'forwards' }));
        out.push(b.animate(lift, { duration: 760, delay: 120, easing: EASE, fill: 'forwards' }));
        out.push(a.animate(lift, { duration: 760, delay: 200, easing: EASE, fill: 'forwards' }));
        try { await Promise.all(out.map((x) => x.finished)); } catch { /* */ }
        out.forEach((x) => x.cancel());
      } finally {
        release();
      }
    })();
  }, [pathname]);

  const go = useCallback(async (href: string) => {
    if (!href) return;
    const url = href.startsWith('/') ? href : `/${href}`;
    const target = url.split(/[?#]/)[0] || '/';
    if (busy.current) return;
    if (target === pathRef.current && url.indexOf('?') < 0) return;
    const el = root.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!el || reduce || target === pathRef.current) { router.push(url); toTop(); return; }
    const fromAcct = isAccountPath(pathRef.current);
    const toAcct = isAccountPath(target);
    // In-dashboard switches stay instant. Entering or leaving /account plays the site cover.
    if (fromAcct && toAcct) { router.push(url); toTop(); return; }
    if (!fromAcct && !toAcct && (skipTransition(target) || skipTransition(pathRef.current))) { router.push(url); toTop(); return; }

    busy.current = true;
    // start loading the next route while the cover rises
    try { router.prefetch(url); } catch { /* */ }
    const [a, b] = Array.from(el.querySelectorAll<HTMLElement>('.v6t-panel'));
    const label = el.querySelector<HTMLElement>('.v6t-label');
    const main = document.querySelector<HTMLElement>('.ah-main');
    let safety = 0;

    const release = () => {
      window.clearTimeout(safety);
      try {
        if (a) a.style.transform = '';
        if (b) b.style.transform = '';
        if (label) label.style.transform = '';
        if (main) {
          main.style.opacity = '';
          main.style.transform = '';
        }
        el.classList.remove('is-on');
        el.classList.remove('is-stuck');
      } catch { /* */ }
      busy.current = false;
    };

    // Hard cap: never leave the cover up. 7s covers the animation plus a slow route; if we overshoot, drop it
    // and mark the overlay as stuck so pointer-events cannot block the page.
    safety = window.setTimeout(() => {
      el.classList.add('is-stuck');
      release();
    }, 7000);

    try {
      if (label) label.textContent = nameFor(target);
      el.classList.add('is-on');

      const rise = [
        { transform: 'translate3d(0,100%,0)', borderTopLeftRadius: '50% 14vh', borderTopRightRadius: '50% 14vh' },
        { transform: 'translate3d(0,0,0)', borderTopLeftRadius: '50% 0vh', borderTopRightRadius: '50% 0vh' },
      ];
      const anims: Animation[] = [];
      anims.push(a.animate(rise, { duration: 620, easing: EASE, fill: 'forwards' }));
      const bIn = b.animate(rise, { duration: 620, delay: 80, easing: EASE, fill: 'forwards' });
      anims.push(bIn);
      if (main) anims.push(main.animate([{ transform: 'translate3d(0,0,0)', opacity: 1 }, { transform: 'translate3d(0,-6vh,0)', opacity: 0.35 }], { duration: 640, easing: EASE, fill: 'forwards' }));
      if (label) anims.push(label.animate([{ transform: 'translate3d(0,110%,0)' }, { transform: 'translate3d(0,0,0)' }], { duration: 520, delay: 300, easing: OUT, fill: 'forwards' }));
      try { await bIn.finished; } catch { /* */ }

      const mounted = new Promise<void>((r) => { waiter.current = r; window.setTimeout(r, 4000); });
      router.push(url);
      await mounted;
      if (!busy.current) return;

      a.style.transform = b.style.transform = 'translate3d(0,0,0)';
      if (label) label.style.transform = 'translate3d(0,0,0)';
      if (main) { main.style.opacity = '0'; }
      anims.forEach((x) => x.cancel());
      toTop();
      await frames();
      await new Promise((r) => window.setTimeout(r, 140));
      if (!busy.current) return;
      if (main) main.style.opacity = '';

      const lift = [
        { transform: 'translate3d(0,0,0)', borderBottomLeftRadius: '50% 0vh', borderBottomRightRadius: '50% 0vh' },
        { transform: 'translate3d(0,-100%,0)', borderBottomLeftRadius: '50% 14vh', borderBottomRightRadius: '50% 14vh' },
      ];
      const out: Animation[] = [];
      if (label) out.push(label.animate([{ transform: 'translate3d(0,0,0)', opacity: 1 }, { transform: 'translate3d(0,-110%,0)', opacity: 1 }], { duration: 380, easing: EASE, fill: 'forwards' }));
      out.push(b.animate(lift, { duration: 760, delay: 120, easing: EASE, fill: 'forwards' }));
      out.push(a.animate(lift, { duration: 760, delay: 200, easing: EASE, fill: 'forwards' }));
      if (main) out.push(main.animate([{ transform: 'translate3d(0,8vh,0)', opacity: 0.4 }, { transform: 'translate3d(0,0,0)', opacity: 1 }], { duration: 900, delay: 260, easing: OUT, fill: 'backwards' }));
      try { await Promise.all(out.map((x) => x.finished)); } catch { /* */ }
      out.forEach((x) => x.cancel());
    } finally {
      release();
    }
  }, [router]);

  useEffect(() => { registerNavigate(go); return () => registerNavigate(null); }, [go]);

  // same-origin <a> clicks go through the transition
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute('href') || '';
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || a.target === '_blank' || a.hasAttribute('download') || a.hasAttribute('data-plain')) return;
      let u: URL;
      try { u = new URL(href, window.location.origin); } catch { return; }
      if (u.origin !== window.location.origin) return;
      if (u.pathname === pathRef.current && !u.search) return;
      if (isAccountPath(u.pathname) && isAccountPath(pathRef.current)) return;
      e.preventDefault();
      go(u.pathname + u.search + u.hash);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [go]);

  return (
    <div ref={root} className="v6t" aria-hidden="true">
      <div className="v6t-panel v6t-a" />
      <div className="v6t-panel v6t-b">
        <span className="v6t-mask"><span className="v6t-label" /></span>
      </div>
    </div>
  );
};