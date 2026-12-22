'use client';
import React, { useEffect, useMemo, useState } from 'react';
import './scroll-phase-rail.css';
import { AuthSmoke } from './AuthSmoke';

export interface ScrollPhaseItem {
  id: string;
  num: string;
  label: string;
  selector: string;
}

export const HOME_PHASES: ScrollPhaseItem[] = [
  { id: 'hero', num: '01', label: 'Hero', selector: '.r3-hero' },
  { id: 'services', num: '02', label: 'Services', selector: '#services' },
  { id: 'work', num: '03', label: 'Work', selector: '#work, .r3-work' },
  { id: 'pricing', num: '04', label: 'Pricing', selector: '#pricing, .r3-plans' },
  { id: 'faq', num: '05', label: 'FAQ', selector: '#faq, .h5-faq' },
  { id: 'contact', num: '06', label: 'Brief', selector: '#brief, .r3-brief' },
];

export const PRICING_PHASES: ScrollPhaseItem[] = [
  { id: 'top', num: '01', label: 'Overview', selector: '.r3-phero' },
  { id: 'packages', num: '02', label: 'Packages', selector: '#packages' },
  { id: 'care', num: '03', label: 'Care plans', selector: '#care-plans' },
  { id: 'addons', num: '04', label: 'Add-ons', selector: '#addons, .r3-addons' },
  { id: 'ask', num: '05', label: 'Quote', selector: '.r3-endcta' },
];

export const ABOUT_PHASES: ScrollPhaseItem[] = [
  { id: 'intro', num: '01', label: 'About', selector: '.r3-phero' },
  { id: 'doing', num: '02', label: 'What I do', selector: '.r4-doing' },
  { id: 'journey', num: '03', label: 'Journey', selector: '.r4-tl' },
  { id: 'tools', num: '04', label: 'Tools', selector: '.r4-logos-sec' },
];

export const WORK_PHASES: ScrollPhaseItem[] = [
  { id: 'intro', num: '01', label: 'Overview', selector: '.r3-phero' },
  { id: 'work', num: '02', label: 'Projects', selector: '.r3-sc, .v6s-wrap, .r3-work, #work' },
  { id: 'cta', num: '03', label: 'Start', selector: '.r3-endcta' },
];

export const CONTACT_PHASES: ScrollPhaseItem[] = [
  { id: 'intro', num: '01', label: 'Start', selector: '.r3-phero' },
  { id: 'brief', num: '02', label: 'Workspace', selector: '#brief-section, .r3-ct' },
  { id: 'next', num: '03', label: 'Next steps', selector: '.r4-next' },
];

/** Builds a compact smooth vertical S-curve weaving through each phase dot (mini Journey timeline curve). */
function buildCurvePath(count: number, rowH: number): { d: string; height: number; xs: number[] } {
  if (count <= 1) return { d: 'M 14 14 L 14 14', height: 28, xs: [14] };
  const padY = 14;
  const xs = Array.from({ length: count }, (_, i) => (i % 2 === 0 ? 18 : 15));
  const ys = Array.from({ length: count }, (_, i) => padY + i * rowH);
  let d = `M ${xs[0]} ${ys[0]}`;
  for (let i = 0; i < count - 1; i++) {
    const x0 = xs[i];
    const y0 = ys[i];
    const x1 = xs[i + 1];
    const y1 = ys[i + 1];
    const midY = (y0 + y1) / 2;
    d += ` C ${x0} ${midY}, ${x1} ${midY}, ${x1} ${y1}`;
  }
  return { d, height: ys[count - 1] + padY, xs };
}

/**
 * Puffy scalloped cloud backplate (Ahsan's drawing, 22 Dec): a half-cloud emerging from the right
 * viewport edge, built as the union of 7 overlapping round puffs fitted to the drawing (top big puff,
 * small puff, two medium puffs, largest lower-middle puff, transitional puff, bottom big puff), with
 * crisp cusps where neighbouring puffs meet. True elliptical SVG arcs (circles stretched to the plate).
 * Widest puff ~108px from the right edge inside a 110px plate. Filled with the Hero Wand gradient.
 */
const CLOUD_PUFFS: [number, number, number][] = [
  [0.070000, 0.150000, 0.125000], // large top puff
  [0.150000, 0.255000, 0.060000], // small puff
  [0.175000, 0.355000, 0.095000], // medium puff
  [0.165000, 0.445000, 0.056000], // small puff
  [0.140000, 0.610000, 0.155000], // largest lower-middle puff
  [0.120000, 0.780000, 0.088000], // medium puff
  [0.020000, 0.895000, 0.098000], // medium-small bottom puff
];
const CLOUD_MAX_LEFT = 0.295000;

function buildPlatePath(count: number, rowH: number): { fill: string; edge: string; w: number; h: number; topPad: number } {
  const W = 110;
  const pad = 2;
  const topPad = 50;
  const botPad = 56;
  const n = Math.max(1, count);
  const h = topPad + 28 + (n - 1) * rowH + botPad;
  const f = (v: number) => Math.round(v * 100) / 100;
  type P = [number, number];
  const sx = (W - pad) / CLOUD_MAX_LEFT;
  const X = (d: number) => W - d * sx;
  const Y = (v: number) => v * h;
  const cs = CLOUD_PUFFS;

  const isect = (a: [number, number, number], b: [number, number, number]): P[] | null => {
    const [x1, y1, r1] = a;
    const [x2, y2, r2] = b;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const d = Math.hypot(dx, dy);
    if (d > r1 + r2 || d < Math.abs(r1 - r2) || d === 0) return null;
    const aa = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
    const hh = Math.sqrt(Math.max(0, r1 * r1 - aa * aa));
    const xm = x1 + (aa * dx) / d;
    const ym = y1 + (aa * dy) / d;
    return [
      [xm + (hh * dy) / d, ym - (hh * dx) / d],
      [xm - (hh * dy) / d, ym + (hh * dx) / d],
    ];
  };
  const insideOther = (p: P, skip: number[]) =>
    cs.some(([cx, cy, r], j) => !skip.includes(j) && Math.hypot(p[0] - cx, p[1] - cy) < r - 1e-6);
  const wallPts = ([cx, cy, r]: [number, number, number]): P[] => {
    const dy = Math.sqrt(Math.max(0, r * r - cx * cx));
    return [
      [0, cy - dy],
      [0, cy + dy],
    ];
  };

  const start = wallPts(cs[0])[0];
  const end = wallPts(cs[cs.length - 1])[1];
  const trans: P[] = [];
  for (let i = 0; i < cs.length - 1; i++) {
    const pts = isect(cs[i], cs[i + 1]) || [];
    const cand = pts.filter((p) => !insideOther(p, [i, i + 1])).sort((p, q) => q[0] - p[0]);
    trans.push(cand[0] || pts[0]);
  }
  const chain: P[] = [start, ...trans, end];

  const arc = (c: [number, number, number], p0: P, p1: P): string => {
    const [cx, cy, r] = c;
    const a0 = Math.atan2(p0[1] - cy, p0[0] - cx);
    const a1 = Math.atan2(p1[1] - cy, p1[0] - cx);
    const TAU = Math.PI * 2;
    const sPos = (a1 - a0 + TAU) % TAU;
    const sNeg = (a0 - a1 + TAU) % TAU;
    const mPos = a0 + sPos / 2;
    const mNeg = a0 - sNeg / 2;
    const dPos = cx + r * Math.cos(mPos);
    const dNeg = cx + r * Math.cos(mNeg);
    const positive = dPos > dNeg;
    const span = positive ? sPos : sNeg;
    const large = span > Math.PI ? 1 : 0;
    // depth axis points left, so the orientation is mirrored on screen
    const sweep = positive ? 0 : 1;
    return ' A ' + f(r * sx) + ' ' + f(r * h) + ' 0 ' + large + ' ' + sweep + ' ' + f(X(p1[0])) + ' ' + f(Y(p1[1]));
  };

  let edge = 'M ' + f(W + 2) + ' ' + f(Y(start[1]));
  for (let i = 0; i < cs.length; i++) edge += arc(cs[i], chain[i], chain[i + 1]);
  const fill = edge + ' L ' + f(W + 2) + ' ' + f(Y(start[1])) + ' Z';
  return { fill, edge, w: W, h, topPad };
}


export const ScrollPhaseRail: React.FC<{ phases?: ScrollPhaseItem[]; label?: string }> = ({
  phases = HOME_PHASES,
  label = 'Page sections',
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [onLight, setOnLight] = useState(false);

  const rowH = 34;
  const curve = useMemo(() => buildCurvePath(phases.length, rowH), [phases.length]);
  const plate = useMemo(() => buildPlatePath(phases.length, rowH), [phases.length]);
  const plateUid = React.useId().replace(/:/g, '');

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const vh = window.innerHeight;
      const triggerY = window.scrollY + vh * 0.42;
      const count = phases.length;
      if (count === 0) return;

      const resolved: { el: HTMLElement | null; top: number }[] = phases.map((p, idx) => {
        const el = document.querySelector<HTMLElement>(p.selector);
        if (!el) return { el: null, top: idx * vh * 0.85 };
        const rect = el.getBoundingClientRect();
        return { el, top: Math.max(0, rect.top + window.scrollY) };
      });

      // Anchor 0 starts at 0 so the top of the page aligns cleanly to dot 0
      const anchors = resolved.map((r, i) => (i === 0 ? Math.min(r.top, 40) : r.top));

      let currentIdx = 0;
      for (let i = 0; i < count; i++) {
        if (triggerY >= anchors[i]) currentIdx = i;
      }

      // If scrolled near the very bottom of the page, activate the final section cleanly
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      if (window.scrollY >= maxScroll - 36) {
        currentIdx = count - 1;
      }

      // Piecewise-linear progress between exact section anchors so the curve tip meets each dot accurately
      let exactProgress = 0;
      if (count > 1) {
        const seg = 1 / (count - 1);
        if (triggerY <= anchors[0]) {
          exactProgress = 0;
        } else if (triggerY >= anchors[count - 1] || window.scrollY >= maxScroll - 36) {
          exactProgress = 1;
        } else {
          for (let i = 0; i < count - 1; i++) {
            const a0 = anchors[i];
            const a1 = Math.max(a0 + 1, anchors[i + 1]);
            if (triggerY >= a0 && triggerY <= a1) {
              const frac = (triggerY - a0) / (a1 - a0);
              exactProgress = (i + frac) * seg;
              break;
            }
          }
        }
      }

      const activeEl = resolved[currentIdx]?.el;
      const light = Boolean(
        activeEl &&
        (activeEl.classList.contains('r3-light') ||
          activeEl.classList.contains('r3-paper') ||
          activeEl.closest('.r3-light, .r3-paper'))
      );

      setActiveIdx(currentIdx);
      setProgress(Math.min(1, Math.max(0, exactProgress)));
      setOnLight(light);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    const t1 = window.setTimeout(measure, 350);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.clearTimeout(t1);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [phases]);

  const jump = (selector: string) => {
    const el = document.querySelector<HTMLElement>(selector);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const dashOffset = Math.max(0, Math.min(100, 100 - progress * 100));

  return (
    <nav className={`ax-phase-rail ${onLight ? 'is-on-light' : ''}`} aria-label={label}>
      {/* Sculpted organic scalloped frosted-glass backplate, flush to the right edge */}
      <div
        className="ax-phase-plate"
        aria-hidden="true"
        style={{
          width: `${plate.w}px`,
          height: `${plate.h}px`,
          top: `${-(plate.topPad)}px`,
          clipPath: `path('${plate.fill}')`,
          WebkitClipPath: `path('${plate.fill}')`,
        } as React.CSSProperties}
      >
        {/* Exact Hero Wand WebGL liquid gradient inside the slim organic plate */}
        <AuthSmoke className="ax-portal-wand-canvas ax-phase-plate-smoke" interactive={false} fitContainer pauseOffscreen hueShift={0} coralBoost={0.72} brightness={1.04} timeOffset={20} zoom={0.82} />
        <span className="ax-phase-plate-scrim" aria-hidden="true" />
      </div>
      <svg
        className="ax-phase-plate-rim"
        aria-hidden="true"
        width={plate.w}
        height={plate.h}
        viewBox={`0 0 ${plate.w} ${plate.h}`}
        style={{ top: `${-(plate.topPad)}px` }}
        fill="none"
      >
        <defs>
          <linearGradient id={`ax-plate-rim-${plateUid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(166, 226, 255, 0.55)" />
            <stop offset="40%" stopColor="rgba(68, 197, 171, 0.34)" />
            <stop offset="72%" stopColor="rgba(255, 107, 76, 0.36)" />
            <stop offset="100%" stopColor="rgba(244, 241, 230, 0.34)" />
          </linearGradient>
        </defs>
        <path className="ax-phase-plate-rim-glow" d={plate.edge} />
        <path className="ax-phase-plate-rim-line" d={plate.edge} stroke={`url(#ax-plate-rim-${plateUid})`} />
      </svg>
      <div className="ax-phase-track-wrap" style={{ height: `${curve.height}px` }}>
        <svg
          className="ax-phase-curve"
          viewBox={`0 0 26 ${curve.height}`}
          width="26"
          height={curve.height}
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="ax-rail-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff6b4c" />
              <stop offset="55%" stopColor="#ffb38a" />
              <stop offset="100%" stopColor="#44c5ab" />
            </linearGradient>
          </defs>
          <path className="ax-phase-curve-bg" d={curve.d} />
          <path
            className="ax-phase-curve-fg"
            d={curve.d}
            pathLength={100}
            strokeDasharray="100"
            strokeDashoffset={dashOffset}
          />
        </svg>

        {phases.map((p, idx) => {
          const isActive = idx === activeIdx;
          const isPassed = idx < activeIdx;
          const dotX = curve.xs[idx] ?? 14;
          const topY = 14 + idx * rowH;
          return (
            <button
              key={p.id}
              type="button"
              className={`ax-phase-item ${isActive ? 'is-active' : ''} ${isPassed ? 'is-passed' : ''}`}
              style={{ top: `${topY}px`, ['--dot-shift' as string]: `${26 - dotX}px` }}
              onClick={() => jump(p.selector)}
              aria-current={isActive ? 'location' : undefined}
            >
              <span className="ax-phase-label">{p.label}</span>
              <span className="ax-phase-dot" aria-hidden="true" />
            </button>
          );
        })}
      </div>
    </nav>
  );
};
