'use client';

import React, { useEffect, useRef, useState } from 'react';
import { lenisInstance } from '../SmoothScroll';
import { loadGsap } from './gsap';

const FLAG = 'ah-intro-seen';
const MIN_MS = 1700;
const MAX_MS = 2400;
const EXIT_EASE = 'cubic-bezier(0.76, 0, 0.24, 1)';

type Greeting = {
  text: string;
  font: string;
  weight?: number | string;
  style?: 'normal' | 'italic';
  dir?: 'ltr' | 'rtl';
  scale?: number;
};

const GREETINGS: Greeting[] = [
  { text: 'Hello', font: "'Playfair Display'", weight: 600 },
  { text: 'Assalam-o-Alaikum', font: "'Cormorant Garamond'", weight: 600, style: 'italic', scale: 0.72 },
  { text: 'خوش آمدید', font: "'Noto Nastaliq Urdu'", weight: 700, dir: 'rtl', scale: 0.95 },
  { text: 'Bonjour', font: "'Libre Baskerville'", weight: 700 },
  { text: 'Hola', font: "'Bebas Neue'", weight: 400, scale: 1.15 },
  { text: 'こんにちは', font: "'Noto Sans JP'", weight: 700, scale: 0.9 },
  { text: 'Ciao', font: "'Great Vibes'", weight: 400, scale: 1.2 },
  { text: 'Merhaba', font: "'Syne'", weight: 700 },
  { text: 'Welcome', font: "'Instrument Serif'", weight: 400, style: 'italic', scale: 1.05 },
];

/**
 * Intro faces load as ONE tiny Google Fonts request subset to just the glyphs
 * in GREETINGS (text= param), so the intro no longer waits on 11 full font files.
 */
const FONT_HREF = (() => {
  const fams = [
    'Playfair+Display:wght@600',
    'Cormorant+Garamond:ital,wght@1,600',
    'Noto+Nastaliq+Urdu:wght@700',
    'Libre+Baskerville:wght@700',
    'Bebas+Neue',
    'Noto+Sans+JP:wght@700',
    'Great+Vibes',
    'Syne:wght@700',
    'Instrument+Serif:ital@1',
  ];
  const glyphs = Array.from(new Set(GREETINGS.map((g) => g.text).join(''))).join('');
  return `https://fonts.googleapis.com/css2?${fams.map((f) => `family=${f}`).join('&')}&text=${encodeURIComponent(glyphs)}&display=block`;
})();

function ensureIntroFonts() {
  if (document.getElementById('ah-intro-fonts')) return;
  const l = document.createElement('link');
  l.id = 'ah-intro-fonts';
  l.rel = 'stylesheet';
  l.href = FONT_HREF;
  document.head.appendChild(l);
}

function sleep(ms: number) {
  return new Promise<void>((r) => window.setTimeout(r, ms));
}

function holdFor(i: number, n: number) {
  if (i === n - 1) return 420;
  const t = i / Math.max(1, n - 2);
  return Math.round(140 - t * 50);
}

/**
 * Multilingual hello intro. Site hydrates behind a fixed overlay.
 * Fonts are intro-only (intro-fonts.ts). Exit: clip-path wipe up.
 */
export const SessionIntro: React.FC = () => {
  const [show, setShow] = useState(false);
  const [word, setWord] = useState(GREETINGS[0]);
  const root = useRef<HTMLDivElement>(null);
  const wordEl = useRef<HTMLParagraphElement>(null);
  const grain = useRef<HTMLDivElement>(null);
  const done = useRef(false);
  
  useEffect(() => {
    try {
      if (sessionStorage.getItem(FLAG) === '1') {
        document.documentElement.classList.remove('ah-intro-lock', 'ah-intro-pending');
        return;
      }
    } catch {
      /* private mode */
    }
    ensureIntroFonts();
    setShow(true);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce) {
      document.documentElement.classList.add('ah-intro-lock');
      document.documentElement.classList.remove('ah-intro-pending');
      document.body.style.overflow = 'hidden';
    } else {
      document.documentElement.classList.remove('ah-intro-lock', 'ah-intro-pending');
    }
    try {
      lenisInstance?.stop();
    } catch {
      /* */
    }
  }, []);

  // one-shot high-res noise tile; motion is CSS transform only (no per-frame redraw)
  useEffect(() => {
    if (!show) return;
    const node = grain.current;
    if (!node) return;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const cssSize = 128;
    const size = Math.round(cssSize * dpr);
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const img = ctx.createImageData(size, size);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = (Math.random() * 255) | 0;
      d[i] = d[i + 1] = d[i + 2] = v;
      d[i + 3] = 22;
    }
    ctx.putImageData(img, 0, 0);
    const url = canvas.toDataURL('image/png');
    node.style.backgroundImage = `url(${url})`;
    node.style.backgroundSize = `${cssSize}px ${cssSize}px`;
  }, [show]);

  useEffect(() => {
    if (!show) return;
    let cancelled = false;
    const start = performance.now();

    const fontsReady = document.fonts?.ready?.catch(() => undefined) ?? Promise.resolve();

    document.querySelectorAll('.ah-hero img').forEach((node) => {
      if (node instanceof HTMLImageElement && node.src) {
        const img = new Image();
        img.src = node.src;
      }
    });

    const unlockScroll = () => {
      document.body.style.overflow = '';
      try {
        lenisInstance?.start();
      } catch {
        /* */
      }
    };

    const exit = async () => {
      if (cancelled || done.current) return;
      done.current = true;
      try {
        sessionStorage.setItem(FLAG, '1');
      } catch {
        /* */
      }

      window.dispatchEvent(new CustomEvent('ah:intro-exit'));
      document.documentElement.classList.remove('ah-intro-lock');
      document.documentElement.classList.add('ah-intro-ready');

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const el = root.current;
      if (reduce) {
        if (el) {
          el.style.transition = 'opacity 0.4s ease';
          el.style.opacity = '0';
        }
        await sleep(400);
      } else if (el) {
        el.style.transition = `clip-path 0.9s ${EXIT_EASE}`;
        el.style.clipPath = 'inset(0 0 100% 0)';
        await sleep(920);
      }
      unlockScroll();
      if (!cancelled) setShow(false);
    };

    (async () => {
      const { gsap } = await loadGsap();
      if (cancelled) return;

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (reduce) {
        setWord(GREETINGS[GREETINGS.length - 1]);
        await Promise.race([
          fontsReady.then(async () => {
            const elapsed = performance.now() - start;
            if (elapsed < MIN_MS) await sleep(MIN_MS - elapsed);
          }),
          sleep(MAX_MS),
        ]);
        if (!cancelled) await exit();
        return;
      }

      if (wordEl.current) gsap.set(wordEl.current, { opacity: 0, y: 18 });

      for (let i = 0; i < GREETINGS.length; i++) {
        if (cancelled || done.current) return;
        setWord(GREETINGS[i]);
        await sleep(16);
        if (cancelled) return;
        const node = wordEl.current;
        if (node) {
          gsap.killTweensOf(node);
          gsap.fromTo(
            node,
            { opacity: 0, y: 10 },
            {
              opacity: 1,
              y: 0,
              duration: i === GREETINGS.length - 1 ? 0.42 : 0.22,
              ease: 'power2.out',
              force3D: true,
            },
          );
        }
        await sleep(holdFor(i, GREETINGS.length));
        if (cancelled || done.current) return;
        if (i < GREETINGS.length - 1 && wordEl.current) {
          gsap.to(wordEl.current, {
            opacity: 0,
            y: -8,
            duration: 0.18,
            ease: 'power2.in',
            force3D: true,
          });
          await sleep(110);
        }
      }

      const elapsed = performance.now() - start;
      const remain = Math.max(0, Math.min(MAX_MS - elapsed, Math.max(MIN_MS - elapsed, 180)));
      await Promise.race([
        fontsReady.then(async () => {
          if (remain > 0) await sleep(remain);
        }),
        sleep(Math.max(180, MAX_MS - elapsed)),
      ]);

      if (!cancelled) await exit();
    })();

    return () => {
      cancelled = true;
    };
  }, [show]);

  if (!show) return null;

  const scale = word.scale ?? 1;

  return (
    <div
      ref={root}
      className="ah-intro"
      style={{ clipPath: 'inset(0 0 0 0)' }}
      role="presentation"
      aria-hidden="true"
    >
      <div className="ah-intro-aurora" aria-hidden="true">
        <span className="ah-intro-aurora-a" />
        <span className="ah-intro-aurora-b" />
      </div>
      <div className="ah-intro-orb" aria-hidden="true" />
      <div className="ah-intro-vignette" aria-hidden="true" />
      <div ref={grain} className="ah-intro-grain" aria-hidden="true" />
      <div className="ah-intro-inner">
        <div className="ah-intro-word-scale" style={{ transform: `scale(${scale})` }}>
          <p
            ref={wordEl}
            className="ah-intro-word"
            dir={word.dir || 'ltr'}
            style={{
              fontFamily: `${word.font}, var(--font-ah-display), serif`,
              fontWeight: word.weight || 500,
              fontStyle: word.style || 'normal',
              textRendering: 'geometricPrecision',
              WebkitFontSmoothing: 'antialiased',
              transform: 'translateZ(0)',
              backfaceVisibility: 'hidden',
            }}
          >
            {word.text}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SessionIntro;

