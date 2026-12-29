'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import type { DeploymentProduct } from '@/types';
import { workHref } from '@/data/studio-demos';
import { Btn, Kicker } from '../v6/r3/ui';
import { softNavigate } from './navigate';
import './work-wall.css';

const CATS = ['All', '3D & motion', 'Interactive', 'Brand', 'Web apps'] as const;
type Cat = (typeof CATS)[number];

const img = (p: DeploymentProduct) => p.coverImageUrl || p.thumbnailUrl || p.thumbnail || '';
const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const smooth = (t: number) => t * t * (3 - 2 * t);

function tagsOf(p: DeploymentProduct): Cat[] {
  const stack = (p.techStack || p.tags || []).join(' ').toLowerCase();
  const title = `${p.title || ''} ${p.slug || ''}`.toLowerCase();
  const cat = `${p.category || ''}`.toLowerCase();
  const desc = `${p.shortDescription || ''}`.toLowerCase();
  const hay = `${stack} ${title} ${cat} ${desc}`;
  const out: Cat[] = [];
  if (/three|webgl|\b3d\b|\borb\b|\bmotion\b/.test(hay)) out.push('3D & motion');
  if (/canvas|pointer|\blens\b/.test(hay)) out.push('Interactive');
  if (/\bcss\b|\bbrand\b|glass/.test(hay)) out.push('Brand');
  if (/next\.?js|react|dashboard|web app|interactive demo|canvas|three|webgl|\bcss\b/.test(hay)) out.push('Web apps');
  return out.length ? out : ['Web apps'];
}

type Spring = { x: number; y: number; z: number; rot: number; sc: number; op: number; vx: number; vy: number; vz: number; vr: number; vs: number; vo: number };

const blank = (): Spring => ({ x: 0, y: 0, z: 0, rot: 0, sc: 1, op: 1, vx: 0, vy: 0, vz: 0, vr: 0, vs: 0, vo: 0 });

function step(s: Spring, key: keyof Spring, vel: keyof Spring, target: number, dt: number) {
  const stiff = 220;
  const damp = 26;
  const v = (s[vel] as number) + ((target - (s[key] as number)) * stiff - (s[vel] as number) * damp) * dt;
  (s[vel] as number) = v;
  (s[key] as number) = (s[key] as number) + v * dt;
}

export const WorkWall: React.FC<{
  items: DeploymentProduct[];
  total: number;
  solo: boolean;
  onAll: () => void;
}> = ({ items, total, solo, onAll }) => {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<Cat>('All');
  const [mode, setMode] = useState<'wall' | 'swipe' | 'static'>('wall');
  const pointer = useRef({ x: 0, y: 0 });
  const filterRef = useRef<Cat>('All');
  filterRef.current = filter;

  const tagged = useMemo(() => items.map((p) => ({ p, cats: tagsOf(p) })), [items]);

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 767px)');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setMode(reduce.matches ? 'static' : mobile.matches ? 'swipe' : 'wall');
    sync();
    mobile.addEventListener('change', sync);
    reduce.addEventListener('change', sync);
    return () => {
      mobile.removeEventListener('change', sync);
      reduce.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    const stage = root.current;
    const section = stage?.closest<HTMLElement>('.r3-work');
    if (!stage || !section || mode !== 'wall') return;
    section.classList.add('ax-wall-run');
    const cards = Array.from(stage.querySelectorAll<HTMLElement>('.ax-wall-card'));
    const springs = cards.map(() => blank());
    let raf = 0;
    let last = performance.now();
    let primed = false;
    let visible = true;

    const targets = () => {
      const rect = section.getBoundingClientRect();
      const run = Math.max(1, section.offsetHeight - window.innerHeight);
      const p = smooth(clamp(-rect.top / run));
      const active = filterRef.current;
      const shown = cards.filter((card) => active === 'All' || (card.dataset.cats || '').split('|').includes(active));
      return cards.map((card, i) => {
        const cats = (card.dataset.cats || '').split('|');
        const on = active === 'All' || cats.includes(active);
        const matchIndex = shown.indexOf(card);
        const count = Math.max(1, shown.length);
        const filtering = active !== 'All';
        const stackX = 210 + (i - (cards.length - 1) / 2) * 28;
        const stackY = 36 + (i - (cards.length - 1) / 2) * 16;
        const slot = matchIndex < 0 ? i : matchIndex;
        const spread = filtering ? (count > 1 ? 0.5 : 0) : (count > 2 ? 0.58 : 0.72);
        const angle = (slot - (count - 1) / 2) * spread + (filtering ? 0 : pointer.current.x * 0.22);
        const radius = filtering ? 620 : 720;
        const wallX = Math.sin(angle) * radius;
        const wallZ = Math.cos(angle) * radius - radius;
        const wallY = filtering ? 0 : pointer.current.y * -36;
        const x = stackX + (wallX - stackX) * p;
        const y = stackY + (wallY - stackY) * p;
        const z = wallZ * p;
        const rot = (-angle * 57.3) * p;
        const sc = 0.92 + p * 0.08;
        if (!on) return { x: x + (i - (cards.length - 1) / 2) * 220, y: y + 120, z: z - 280, rot: rot * 1.2, sc: sc * 0.72, op: 0 };
        return { x, y, z, rot, sc, op: 1 };
      });
    };

    const paint = (now: number) => {
      raf = 0;
      if (!visible) return;
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const next = targets();
      cards.forEach((card, i) => {
        const s = springs[i];
        const t = next[i];
        if (!primed) {
          s.x = t.x; s.y = t.y; s.z = t.z; s.rot = t.rot; s.sc = t.sc; s.op = t.op;
        } else {
          step(s, 'x', 'vx', t.x, dt);
          step(s, 'y', 'vy', t.y, dt);
          step(s, 'z', 'vz', t.z, dt);
          step(s, 'rot', 'vr', t.rot, dt);
          step(s, 'sc', 'vs', t.sc, dt);
          s.op += (t.op - s.op) * Math.min(1, dt * 14);
          if (t.op === 0 && s.op < 0.02) s.op = 0;
          s.vo = 0;
        }
        card.style.transform = `translate3d(calc(-50% + ${s.x.toFixed(1)}px), calc(-50% + ${s.y.toFixed(1)}px), ${s.z.toFixed(1)}px) rotateY(${s.rot.toFixed(2)}deg) scale(${s.sc.toFixed(3)})`;
        card.style.opacity = s.op.toFixed(3);
        card.style.pointerEvents = s.op < 0.2 ? 'none' : 'auto';
        card.style.zIndex = String(30 - Math.round(Math.abs(s.rot) / 4));
      });
      primed = true;
      raf = requestAnimationFrame(paint);
    };
    const kick = () => {
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(paint);
      }
    };

    const onPointer = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      pointer.current = {
        x: ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2,
        y: ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2,
      };
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) kick();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    }, { rootMargin: '20% 0px' });
    io.observe(section);
    raf = requestAnimationFrame(paint);
    stage.addEventListener('pointermove', onPointer);
    return () => {
      section.classList.remove('ax-wall-run');
      io.disconnect();
      cancelAnimationFrame(raf);
      stage.removeEventListener('pointermove', onPointer);
    };
  }, [mode, items.length]);

  const open = (p: DeploymentProduct) => softNavigate(workHref(p), (h) => router.push(h));
  const hoverOk = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  return (
    <div ref={root} className={mode === 'wall' ? 'ax-wall-pin' : 'ax-wall-flow'}>
      <div className="r3-wrap ax-wall-head">
        <div className={`r3-work-head ${solo ? 'is-solo' : ''}`}>
          <div>
            <Kicker n="03">Selected work</Kicker>
            <h2 className="r3-h2">Work worth <em>a closer look.</em></h2>
          </div>
          <div className="r3-work-side">
            <Btn
              label={solo ? 'View project' : `All ${total} projects`}
              variant="ghost"
              arrow
              onClick={onAll}
            />
          </div>
        </div>
      </div>
      <div
        className="ax-wall-stage"
        onMouseLeave={() => {
          pointer.current = { x: 0, y: 0 };
          if (hoverOk()) setFilter('All');
        }}
      >
        <ul className="ax-wall-index" aria-label="Filter selected work">
          {CATS.map((cat) => (
            <li key={cat}>
              <button
                type="button"
                className={filter === cat ? 'is-on' : undefined}
                onMouseEnter={() => { if (hoverOk()) setFilter(cat); }}
                onFocus={() => setFilter(cat)}
                onClick={() => setFilter(cat)}
              >
                {cat}
              </button>
            </li>
          ))}
        </ul>
        <div className={mode === 'swipe' ? 'ax-wall-swipe' : 'ax-wall-cards'}>
          {tagged.map(({ p, cats }, i) => {
            const on = filter === 'All' || cats.includes(filter);
            return (
              <div
                key={p.id}
                className={`ax-wall-card${on ? '' : ' is-out'}`}
                data-cats={cats.join('|')}
              >
                <article className="r3-wcard">
                  <button type="button" className="r3-wcard-hit" onClick={() => open(p)} aria-label={`Open ${p.title}`} data-cursor="View" />
                  <div className="r3-wcard-media">
                    {img(p) ? <Image src={img(p)} alt="" fill sizes="(max-width: 768px) 80vw, 280px" /> : null}
                  </div>
                  <div className="r3-wcard-info">
                    <span className="r3-wcard-n">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <h3>{p.title}</h3>
                      <p>{p.shortDescription}</p>
                    </div>
                    <div className="r3-wcard-tags">
                      <span className="r3-tag">{p.category || 'Demo'}</span>
                      {(p.techStack || []).slice(0, 2).map((t) => <span key={t} className="r3-chip">{t}</span>)}
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
        {mode === 'wall' ? <div className="ax-wall-vignette" aria-hidden="true" /> : null}
      </div>
    </div>
  );
};
