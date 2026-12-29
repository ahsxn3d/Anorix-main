'use client';
/**
 * /deployments showcase (round 3): intro strip, stack filters, grid/index toggle and a dense bento.
 * Every card is a reference demo (tagged "Demo"); stack shows only what was detectable, else "Not verified".
 */
import Image from 'next/image';
import Link from 'next/link';
import React, { useMemo, useState } from 'react';
import type { DeploymentProduct } from '../../types';

const pad = (n: number) => String(n).padStart(2, '0');
const Arrow = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13L13 3M13 3H5.5M13 3V10.5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>;
const img = (p: DeploymentProduct) => p.coverImageUrl || p.thumbnailUrl || p.thumbnail || '';
const stackOf = (p: DeploymentProduct) => (p.techStack && p.techStack.length ? p.techStack : ['Not verified']);
// bento rhythm: big, tall, normal... repeats every 7 cards
const SHAPE = ['xl', 'tall', 'n', 'n', 'wide', 'n', 'n'];

export const Showcase: React.FC<{ items: DeploymentProduct[]; onOpen: (p: DeploymentProduct) => void; label?: string }> = ({ items, onOpen, label = 'Demos' }) => {
  const [f, setF] = useState('All');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [hot, setHot] = useState(0);
  const [follow, setFollow] = useState<{ src: string; x: number; y: number } | null>(null);
  const filters = useMemo(() => {
    const m = new Map<string, number>();
    items.forEach((p) => stackOf(p).forEach((s) => m.set(s, (m.get(s) || 0) + 1)));
    return [['All', items.length] as [string, number], ...Array.from(m.entries()).sort((a, b) => b[1] - a[1])];
  }, [items]);
  const list = f === 'All' ? items : items.filter((p) => stackOf(p).includes(f));
  const cur = list[Math.min(hot, list.length - 1)];

  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    const k = r.width > 500 ? 3 : 6; // big cards tilt less
    el.style.setProperty('--rx', `${((0.5 - (e.clientY - r.top) / r.height) * k).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width - 0.5) * k * 1.3).toFixed(2)}deg`);
  };
  const untilt = (e: React.PointerEvent<HTMLElement>) => { const st = e.currentTarget.style; st.setProperty('--rx', '0deg'); st.setProperty('--ry', '0deg'); };

  if (!items.length) return null;
  return (
    <section className="r3-sc" aria-label={label}>
      <div className="r3-wrap">
        <div className="r3-sc-bar" data-r>
          <div className="r3-sc-filters" role="tablist" aria-label="Filter by stack">
            {filters.map(([k, n]) => (
              <button key={k} type="button" role="tab" aria-selected={f === k} className={`r3-pill ${f === k ? 'is-on' : ''}`} onClick={() => { setF(k); setHot(0); }}>
                {k}<sup>{n}</sup>
              </button>
            ))}
          </div>
          <div className="r3-sc-view" role="group" aria-label="View">
            <button type="button" aria-pressed={view === 'grid'} className={view === 'grid' ? 'is-on' : ''} onClick={() => setView('grid')}>Grid</button>
            <button type="button" aria-pressed={view === 'list'} className={view === 'list' ? 'is-on' : ''} onClick={() => setView('list')}>Index</button>
            <span className="r3-sc-view-k" style={{ transform: view === 'list' ? 'translateX(100%)' : 'none' }} aria-hidden="true" />
          </div>
        </div>

        {view === 'grid' ? (
          <div className="r3-bento" key={'g' + f}>
            {list.map((p, i) => (
              <article key={p.id} className={`r3-bc r3-bc--${i === list.length - 1 && list.length % 7 === 1 ? 'wide' : SHAPE[i % SHAPE.length]}`} onPointerMove={tilt} onPointerLeave={untilt} style={{ ['--k' as string]: i % 6 }}>
                <span className="r4-sweep" aria-hidden="true" />
                <button type="button" className="r3-bc-hit" onClick={() => onOpen(p)} aria-label={`Open ${p.title}`} data-cursor="View" />
                <div className="r3-bc-media">{img(p) ? <Image src={img(p)} alt="" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" loading={i < 3 ? 'eager' : 'lazy'} priority={i === 0} /> : null}</div>
                <span className="r3-bc-glow" aria-hidden="true" />
                <div className="r3-bc-top"><span className="r3-tag">{p.category || "Demo"}</span><span className="r3-bc-n">{pad(items.indexOf(p) + 1)}</span></div>
                <div className="r3-bc-info">
                  <h3>{p.title}</h3>
                  <p>{p.shortDescription}</p>
                  <div className="r3-bc-chips">{stackOf(p).map((s) => <span key={s} className="r3-chip">{s}</span>)}</div>
                </div>
                <span className="r3-bc-go" aria-hidden="true"><Arrow /></span>
              </article>
            ))}
            <Link href="/contact" className={`r3-bc r3-bc-cta r3-bc--${list.length % 7 === 1 ? 'wide' : 'n'}`} style={{ ['--k' as string]: 0 }} data-cursor="Go" onPointerMove={tilt} onPointerLeave={untilt}>
              <span className="r4-sweep" aria-hidden="true" />
              <span className="r3-bc-cta-k">Your project</span>
              <b>Could be the next card here.</b>
              <span className="r3-bc-go" aria-hidden="true"><Arrow /></span>
            </Link>
          </div>
        ) : (
          <div className="r3-idx" key={'l' + f}>
            <ol className="r3-idx-list">
              {list.map((p, i) => (
                <li key={p.id}>
                  <button type="button" className={`r3-idx-row ${cur?.id === p.id ? 'is-on' : ''}`} onMouseEnter={() => setHot(i)} onFocus={() => setHot(i)} onMouseMove={(e) => { if (img(p)) setFollow({ src: img(p), x: e.clientX + 22, y: e.clientY + 18 }); }} onMouseLeave={() => setFollow(null)} onClick={() => onOpen(p)} data-cursor="View">
                    <span className="r3-idx-n">{pad(items.indexOf(p) + 1)}</span>
                    <span className="r3-idx-t">{p.title}</span>
                    <span className="r3-idx-s">{stackOf(p).join(' · ')}</span>
                    <span className="r3-tag">{p.category || "Demo"}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="r3-idx-stage" aria-hidden="true">
              {list.map((p) => (
                <div key={p.id} className={`r3-idx-shot ${cur?.id === p.id ? 'is-on' : ''}`}>
                  {img(p) ? <Image src={img(p)} alt="" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" /> : null}
                </div>
              ))}
              {cur ? <p className="r3-idx-cap">{cur.shortDescription}</p> : null}
            </div>
          </div>
        )}
      </div>
      {follow ? (
        <div className="r3-idx-follow is-on" style={{ left: follow.x, top: follow.y, transform: 'none' }} aria-hidden="true">
          <img src={follow.src} alt="" />
        </div>
      ) : null}
    </section>
  );
};
