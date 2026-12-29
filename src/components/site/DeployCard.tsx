'use client';
/**
 * Deployment card (shared by /deployments and the homepage). One rounded surface holds the
 * media and its story side by side; sides alternate. Hover: the card lifts and tilts toward
 * the pointer, the media zooms inside its own clipped, GPU-isolated frame (no radius or
 * outline artefacts), a light sweep follows the cursor.
 */
import Image from 'next/image';
import React from 'react';
import type { DeploymentProduct } from '../../types';
import { Arrow, BlurText } from './BlurText';

const pad = (n: number) => String(n).padStart(2, '0');

export const DeployCard: React.FC<{ item: DeploymentProduct; index: number; total?: number; onInspect: (p: DeploymentProduct) => void }> = ({ item, index, total, onInspect }) => {
  const [name, ...rest] = item.title.split(' | ');
  const sub = rest.join(' | ');
  const img = item.coverImageUrl || item.thumbnailUrl || item.thumbnail;
  const demo = item.liveUrl || item.demoUrl;
  const tags = (item.techStack?.length ? item.techStack : item.tags || []).slice(0, 4);
  const year = item.year ?? (item.createdAt ? String(item.createdAt).slice(0, 4) : '');
  const move = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    el.style.setProperty('--px', ((e.clientX - r.left) / r.width).toFixed(3));
    el.style.setProperty('--py', ((e.clientY - r.top) / r.height).toFixed(3));
  };
  const leave = (e: React.PointerEvent<HTMLElement>) => { e.currentTarget.style.setProperty('--px', '.5'); e.currentTarget.style.setProperty('--py', '.5'); };
  return (
    <article className={`ah-dc ${index % 2 ? 'is-flip' : ''}`} onPointerMove={move} onPointerLeave={leave} data-r="">
      <div className="ah-dc-in">
        <button type="button" className="ah-dc-media" onClick={() => onInspect(item)} aria-label={`Inspect ${item.title}`}>
          <span className="ah-dc-clip">
            {img ? <Image src={img} alt={item.title} width={1376} height={860} sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" /> : null}
          </span>
          <span className="ah-dc-badge">{item.category}</span>
        </button>
        <div className="ah-dc-body">
          <p className="ah-dc-meta">
            <span className="ah-serif ah-dc-n">{pad(index + 1)}{total ? <small>/{pad(total)}</small> : null}</span>
            {year ? <span className="ah-label">{year}</span> : null}
          </p>
          <h3 className="ah-dc-title">{name}{sub ? <span className="ah-serif">{sub}</span> : null}</h3>
          <BlurText text={item.shortDescription || item.description || ''} className="ah-dc-desc" />
          {tags.length > 0 && <ul className="ah-dc-tags">{tags.map((t) => <li key={t}>{t}</li>)}</ul>}
          <div className="ah-dc-acts">
            <button type="button" className="ah-btn ah-btn-primary ah-btn-sm" onClick={() => onInspect(item)}><span>Case study</span><Arrow className="ah-btn-arrow" /></button>
            {demo && demo !== '#' ? <a className="ah-link" href={demo} target="_blank" rel="noreferrer"><span>Live demo</span><Arrow /></a> : null}
          </div>
        </div>
        <span className="ah-dc-sheen" aria-hidden="true" />
      </div>
    </article>
  );
};
