'use client';
import React, { useEffect, useRef, useState } from 'react';
import './scroll-phase-rail.css';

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

type Pt = { x: number; y: number };

function loopPath(points: Pt[]) {
  if (points.length < 2) return '';
  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const dy = b.y - a.y;
    const swing = i % 2 === 0 ? -15 : 15;
    const midY = a.y + dy * 0.5;
    d += ` C ${(a.x + swing).toFixed(2)} ${(a.y + dy * 0.28).toFixed(2)}, ${(a.x + swing).toFixed(2)} ${(midY - 4).toFixed(2)}, ${a.x.toFixed(2)} ${midY.toFixed(2)}`;
    d += ` C ${(a.x - swing).toFixed(2)} ${(midY + 4).toFixed(2)}, ${(b.x - swing).toFixed(2)} ${(b.y - dy * 0.28).toFixed(2)}, ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
  }
  return d;
}

export const ScrollPhaseRail: React.FC<{ phases?: ScrollPhaseItem[]; label?: string }> = ({
  phases = HOME_PHASES,
  label = 'Page sections',
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [onLight, setOnLight] = useState(false);
  const [fill, setFill] = useState('#070b14');
  const [geom, setGeom] = useState({ d: '', w: 36, h: 1, len: 0 });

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

      const anchors = resolved.map((r, i) => (i === 0 ? Math.min(r.top, 40) : r.top));

      let currentIdx = 0;
      for (let i = 0; i < count; i++) {
        if (triggerY >= anchors[i]) currentIdx = i;
      }

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      if (window.scrollY >= maxScroll - 36) currentIdx = count - 1;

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
      const sectionBg = activeEl ? getComputedStyle(activeEl).backgroundColor : '';
      const opaque = sectionBg && sectionBg !== 'rgba(0, 0, 0, 0)' && sectionBg !== 'transparent'
        ? sectionBg
        : light ? '#f4f1e6' : '#070b14';

      const track = trackRef.current;
      if (track) {
        const box = track.getBoundingClientRect();
        const dots = [...track.querySelectorAll<HTMLElement>('.ax-phase-dot')];
        const points = dots.map((dot) => {
          const r = dot.getBoundingClientRect();
          return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
        });
        const d = loopPath(points);
        setGeom((prev) => (prev.d === d && prev.h === box.height ? prev : { d, w: Math.max(36, box.width), h: Math.max(1, box.height), len: 0 }));
      }

      setActiveIdx(currentIdx);
      setProgress(Math.min(1, Math.max(0, exactProgress)));
      setOnLight(light);
      setFill(opaque);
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

  useEffect(() => {
    const path = pathRef.current;
    if (!path || !geom.d) return;
    const len = path.getTotalLength();
    setGeom((prev) => (prev.len === len ? prev : { ...prev, len }));
  }, [geom.d]);

  const jump = (selector: string) => {
    const el = document.querySelector<HTMLElement>(selector);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const len = geom.len || 1;

  return (
    <nav
      className={`ax-phase-rail ${onLight ? 'is-on-light' : ''}`}
      aria-label={label}
      style={{ ['--ax-rail-fill' as string]: fill }}
    >
      <div className="ax-phase-track" ref={trackRef}>
        <svg className="ax-phase-path" viewBox={`0 0 ${geom.w} ${geom.h}`} width={geom.w} height={geom.h} aria-hidden="true">
          <path className="ax-phase-path-base" d={geom.d} />
          <path
            ref={pathRef}
            className="ax-phase-path-fill"
            d={geom.d}
            style={{ strokeDasharray: len, strokeDashoffset: len * (1 - progress) }}
          />
        </svg>
        {phases.map((p, idx) => {
          const isActive = idx === activeIdx;
          const isPassed = idx < activeIdx;
          return (
            <button
              key={p.id}
              type="button"
              className={`ax-phase-item ${isActive ? 'is-active' : ''} ${isPassed ? 'is-passed' : ''}`}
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
