'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { lenisInstance } from '../SmoothScroll';
import { registerNavigate, skipTransition } from './navigate';

const EASE = 'cubic-bezier(0.76, 0, 0.24, 1)';
const COVER_MS = 500;
const EXIT_MS = 500;
const RISE_MS = 500;
const FADE_MS = 200;

type Phase = 'idle' | 'cover' | 'hold' | 'exit' | 'fade';
type Mode = 'curtain' | 'pixel';

/** Work / project pages get the pixel transition; every other page gets the curtain. */
const modeFor = (url: string): Mode => (/^\/(deployments|project)(\/|$|\?)/.test(url) ? 'pixel' : 'curtain');
const PX_COLS = 14;
const PX_ROWS = 9;
const PX_SEEDS = Array.from({ length: PX_COLS * PX_ROWS }, (_, i) => {
  const x = i % PX_COLS;
  const y = Math.floor(i / PX_COLS);
  // diagonal sweep + noise, 0..1
  return Math.min(1, ((x / PX_COLS) * 0.55 + (y / PX_ROWS) * 0.25 + ((Math.sin(i * 91.7) + 1) / 2) * 0.35));
});

/**
 * Cover-panel page transition for App Router.
 * Cover slides up → router.push → panel exits up while main content rises in.
 * Back/forward: reveal half only (no blocking cover).
 * Skips /account, /signin, /admin, /checkout shells.
 */
export const RouteCurtain: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname() || '';
  const [phase, setPhase] = useState<Phase>('idle');
  const [mode, setMode] = useState<Mode>('curtain');
  const pending = useRef<string | null>(null);
  const selfNav = useRef(false);
  const first = useRef(true);
  const busy = useRef(false);

  const resetScroll = () => {
    try {
      if (lenisInstance) {
        lenisInstance.scrollTo(0, { immediate: true, force: true });
        (lenisInstance as { resize?: () => void }).resize?.();
      } else {
        window.scrollTo(0, 0);
      }
    } catch {
      window.scrollTo(0, 0);
    }
  };

  const riseMain = () => {
    const main = document.querySelector('.ah-main');
    if (!main) return;
    main.classList.remove('ah-route-in');
    // force reflow so the animation restarts
    void (main as HTMLElement).offsetWidth;
    main.classList.add('ah-route-in');
    window.setTimeout(() => main.classList.remove('ah-route-in'), RISE_MS + 40);
  };

  const navigate = useCallback(
    (href: string) => {
      if (!href || busy.current) return;
      const url = href.startsWith('/') ? href : `/${href}`;
      const pathOnly = url.split('?')[0] || url;
      if (pathOnly === pathname.split('?')[0]) return;

      if (skipTransition(url) || skipTransition(pathname)) {
        router.push(url);
        resetScroll();
        return;
      }

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setMode(modeFor(url));
      busy.current = true;
      pending.current = url;
      selfNav.current = true;

      if (reduce) {
        setPhase('fade');
        window.setTimeout(() => {
          router.push(url);
          resetScroll();
        }, FADE_MS / 2);
        return;
      }

      setPhase('cover');
    },
    [pathname, router],
  );

  useEffect(() => {
    registerNavigate(navigate);
    return () => registerNavigate(null);
  }, [navigate]);

  // intercept same-origin <a> clicks (least invasive for Link / footer anchors)
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
      if (a.target === '_blank' || a.hasAttribute('download')) return;
      let url: URL;
      try {
        url = new URL(href, window.location.origin);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === pathname && url.search === window.location.search) return;
      e.preventDefault();
      navigate(url.pathname + url.search + url.hash);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [navigate, pathname]);

  // after cover completes → push route
  useEffect(() => {
    if (phase !== 'cover') return;
    const t = window.setTimeout(() => {
      const href = pending.current;
      if (href) {
        router.push(href);
        resetScroll();
      }
      setPhase('hold');
    }, COVER_MS);
    return () => window.clearTimeout(t);
  }, [phase, router]);

  // reduced-motion fade completion after route mounts
  useEffect(() => {
    if (phase !== 'fade') return;
    // wait for pathname flip then clear
    const t = window.setTimeout(() => {
      riseMain();
      setPhase('idle');
      busy.current = false;
      selfNav.current = false;
      pending.current = null;
    }, FADE_MS + 80);
    return () => window.clearTimeout(t);
  }, [phase, pathname]);

  // pathname changed
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }

    if (selfNav.current) {
      // new route mounted under the cover — exit upward
      if (phase === 'fade') return;
      const t = window.setTimeout(() => {
        resetScroll();
        setPhase('exit');
        riseMain();
      }, 40);
      return () => window.clearTimeout(t);
    }

    // back / forward: reveal half only (panel starts covered, exits up)
    if (skipTransition(pathname)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      riseMain();
      return;
    }
    busy.current = true;
    setPhase('exit');
    riseMain();
    resetScroll();
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  // exit animation end → idle
  useEffect(() => {
    if (phase !== 'exit') return;
    const t = window.setTimeout(() => {
      setPhase('idle');
      busy.current = false;
      selfNav.current = false;
      pending.current = null;
    }, EXIT_MS);
    return () => window.clearTimeout(t);
  }, [phase]);

  if (phase === 'idle') return null;

  const cls =
    phase === 'cover'
      ? 'ah-curtain is-cover'
      : phase === 'hold'
        ? 'ah-curtain is-hold'
        : phase === 'exit'
          ? 'ah-curtain is-exit'
          : 'ah-curtain is-fade';

  if (mode === 'pixel' && phase !== 'fade') {
    return (
      <div className={`ah-pxt is-${phase}`} aria-hidden="true" style={{ ['--px-cols' as string]: PX_COLS }}>
        {PX_SEEDS.map((d, i) => (
          <i key={i} style={{ ['--d' as string]: `${Math.round(d * 300)}ms` }} />
        ))}
      </div>
    );
  }

  return <div className={cls} style={{ ['--ah-curtain-ease' as string]: EASE }} aria-hidden="true" />;
};

export default RouteCurtain;

