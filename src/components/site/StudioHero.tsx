'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { softNavigate } from './navigate';
import { Btn } from '../v6/r3/ui';
import { StudioRibbon } from './StudioRibbon';
import { StudioUnderlay } from './StudioUnderlay';
import { getSiteSound, SOUND_CHOICE_EVENT, toggleSiteSound } from '@/lib/synth-sfx';
import { sfx } from '@/lib/sfx';

const nav = (router: ReturnType<typeof useRouter>, href: string) => softNavigate(href, (h) => router.push(h));

const Letters: React.FC<{ text: string; line: 'one' | 'two'; lineRef: React.RefObject<HTMLSpanElement | null> }> = ({ text, line, lineRef }) => (
  <span ref={lineRef} className={`ax-studio-line ax-studio-line--${line}`} aria-hidden="true">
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

const nearLine = (rect: DOMRect, x: number, y: number, pad: number) => (
  x >= rect.left - pad && x <= rect.right + pad && y >= rect.top - pad && y <= rect.bottom + pad
);

/** Split-name Anorix hero: monumental type, curved film ribbon, vinyl lens reveal. */
export const StudioHero: React.FC = () => {
  const router = useRouter();
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const vinylRef = useRef<HTMLDivElement>(null);
  const lineOne = useRef<HTMLSpanElement>(null);
  const lineTwo = useRef<HTMLSpanElement>(null);
  const slotRef = useRef<HTMLSpanElement>(null);
  const ribbonWrap = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!mounted) return;
    const hero = heroRef.current;
    const stage = stageRef.current;
    const lens = lensRef.current;
    const vinyl = vinylRef.current;
    const ring = ringRef.current;
    const slot = slotRef.current;
    const ribbon = ribbonWrap.current;
    if (!hero || !stage || !lens || !vinyl || !ring || !slot || !ribbon) return;

    const placeRibbon = () => {
      const stageBox = stage.getBoundingClientRect();
      const slotBox = slot.getBoundingClientRect();
      ribbon.style.top = `${slotBox.top - stageBox.top}px`;
      ribbon.style.height = `${slotBox.height}px`;
    };
    placeRibbon();
    const ribbonTimer = window.setTimeout(placeRibbon, 400);
    window.addEventListener('resize', placeRibbon);

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine) {
      return () => {
        window.clearTimeout(ribbonTimer);
        window.removeEventListener('resize', placeRibbon);
      };
    }

    const html = document.documentElement;
    let tx = -200;
    let ty = -200;
    let x = -200;
    let y = -200;
    let radius = 0;
    let targetRadius = 0;
    let inside = false;
    let raf = 0;

    const lensRadius = () => Math.max(132, Math.min(240, window.innerWidth * 0.16));

    const tick = () => {
      raf = 0;
      const follow = reduce ? 1 : 0.16;
      x += (tx - x) * follow;
      y += (ty - y) * follow;
      radius += (targetRadius - radius) * (reduce ? 1 : 0.18);

      const open = Math.min(1, radius / Math.max(1, lensRadius()));
      const size = 64 + open * (lensRadius() * 2 - 64);
      vinyl.style.width = `${size}px`;
      vinyl.style.height = `${size}px`;
      vinyl.style.margin = `${-size / 2}px 0 0 ${-size / 2}px`;
      vinyl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      vinyl.style.opacity = inside ? String(Math.max(0, 1 - open * 1.15)) : '0';
      vinyl.classList.toggle('is-lens', targetRadius > 8);

      const box = stage.getBoundingClientRect();
      const lx = x - box.left;
      const ly = y - box.top;
      lens.style.clipPath = `circle(${Math.max(0, radius)}px at ${lx}px ${ly}px)`;
      ring.style.width = `${Math.max(0, radius) * 2}px`;
      ring.style.height = `${Math.max(0, radius) * 2}px`;
      ring.style.transform = `translate3d(${lx - radius}px, ${ly - radius}px, 0)`;
      ring.style.opacity = radius > 12 ? '1' : '0';

      const moving = Math.abs(tx - x) + Math.abs(ty - y) > 0.2 || Math.abs(targetRadius - radius) > 0.4;
      if (moving || inside) raf = requestAnimationFrame(tick);
    };

    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

    const updateTarget = (clientX: number, clientY: number) => {
      tx = clientX;
      ty = clientY;
      if (x < -100) { x = clientX; y = clientY; }
      const heroBox = hero.getBoundingClientRect();
      inside = clientX >= heroBox.left && clientX <= heroBox.right && clientY >= heroBox.top && clientY <= heroBox.bottom;
      html.classList.toggle('ax-studio-cursor', inside);
      const overLetters = (line: HTMLElement | null) => Boolean(
        line && [...line.querySelectorAll<HTMLElement>('.ax-studio-ch')].some((ch) => nearLine(ch.getBoundingClientRect(), clientX, clientY, 28)),
      );
      const overType = inside && (overLetters(lineOne.current) || overLetters(lineTwo.current));
      targetRadius = overType ? lensRadius() : 0;
      hero.classList.toggle('is-lensing', overType);
      kick();
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      updateTarget(event.clientX, event.clientY);
    };
    const leave = () => {
      inside = false;
      targetRadius = 0;
      html.classList.remove('ax-studio-cursor');
      hero.classList.remove('is-lensing');
      kick();
    };

    window.addEventListener('pointermove', move, { passive: true });
    hero.addEventListener('pointerleave', leave);
    window.addEventListener('blur', leave);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(ribbonTimer);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('resize', placeRibbon);
      hero.removeEventListener('pointerleave', leave);
      window.removeEventListener('blur', leave);
      html.classList.remove('ax-studio-cursor');
    };
  }, [mounted]);

  return (
    <section ref={heroRef} className="ax-studio-hero" id="top" data-section="hero" aria-label="Anorix Studio">
      <div className="ax-studio-stage" ref={stageRef}>
        <StudioUnderlay />
        <h1 className="ax-studio-name">
          <span className="ah-sr-only">Anorix Studio</span>
          <Letters text="ANORIX" line="one" lineRef={lineOne} />
          <span className="ax-studio-ribbon-slot" ref={slotRef} aria-hidden="true" />
          <Letters text="STUDIO" line="two" lineRef={lineTwo} />
        </h1>
        <div className="ax-studio-lens" ref={lensRef} aria-hidden="true">
          <StudioUnderlay />
        </div>
        <div className="ax-studio-lens-ring" ref={ringRef} aria-hidden="true" />
        <div className="ax-studio-ribbon-wrap" ref={ribbonWrap}>
          <StudioRibbon />
        </div>
      </div>
      <div className="ax-studio-ctas">
        <Btn label="Start a project" variant="cream" size="lg" arrow onClick={() => nav(router, '/contact')} cursor="Go" />
        <Btn label="See the work" variant="ghost" size="lg" onClick={() => document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' })} />
      </div>
      <VinylDisc />
      {mounted ? createPortal(
        <div className="ax-vinyl-cursor" ref={vinylRef} aria-hidden="true">
          <svg viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="37" fill="#10141c" stroke="#fffde2" strokeWidth="1.2" />
            <g className="ax-vinyl-cursor-spin">
              <circle cx="40" cy="40" r="30" fill="none" stroke="rgba(255,253,226,0.35)" strokeWidth="0.7" />
              <circle cx="40" cy="40" r="24" fill="none" stroke="rgba(255,253,226,0.28)" strokeWidth="0.6" />
              <circle cx="40" cy="40" r="18" fill="none" stroke="rgba(255,253,226,0.22)" strokeWidth="0.6" />
              <circle cx="40" cy="40" r="11" fill="#ff6b4c" />
              <circle cx="40" cy="40" r="2.4" fill="#070b14" />
              <path d="M40 12 A28 28 0 0 1 66 32" fill="none" stroke="#fffde2" strokeWidth="1.4" strokeLinecap="round" />
            </g>
          </svg>
        </div>,
        document.body,
      ) : null}
    </section>
  );
};
