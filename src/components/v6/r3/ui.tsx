'use client';
/**
 * Round-3 shared UI: one button language for the whole site and a split-text helper.
 * Btn: the fill wipes up from the bottom and the label rolls to a second copy. Every variant
 * sets BOTH the fill colour and the hover text colour, so text never matches its background.
 */
import React from 'react';
import Link from 'next/link';

type Variant = 'solid' | 'ghost' | 'ink' | 'cream' | 'line-ink';
type Common = { label: string; variant?: Variant; arrow?: boolean; className?: string; size?: 'md' | 'lg' | 'sm'; cursor?: string };

const Inner: React.FC<{ label: string; arrow?: boolean }> = ({ label, arrow }) => (
  <>
    <span className="r3-btn-fill" aria-hidden="true" />
    <span className="r3-btn-lbl" aria-hidden="true"><span>{label}</span><span aria-hidden="true" data-dup={label} /></span>
    {arrow ? (
      <span className="r3-btn-ico" aria-hidden="true">
        <svg viewBox="0 0 16 16"><path d="M3 13L13 3M13 3H5.5M13 3V10.5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
        <svg viewBox="0 0 16 16"><path d="M3 13L13 3M13 3H5.5M13 3V10.5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
      </span>
    ) : null}
  </>
);

const cls = (v: Variant = 'solid', size = 'md', c = '') => `r3-btn r3-edge r3-btn--${v} r3-btn--${size} ${c}`.trim();

export const Btn: React.FC<Common & ({ href: string; onClick?: never; type?: never } | { href?: undefined; onClick?: () => void; type?: 'button' | 'submit' }) & { disabled?: boolean }> = (p) => {
  const { label, variant, arrow, className, size = 'md', cursor } = p;
  if (p.href) {
    const ext = /^https?:|^mailto:/.test(p.href);
    if (ext) return <a href={p.href} className={cls(variant, size, className)} data-cursor={cursor} aria-label={label} target={p.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer"><Inner label={label} arrow={arrow} /></a>;
    return <Link href={p.href} className={cls(variant, size, className)} data-cursor={cursor} aria-label={label}><Inner label={label} arrow={arrow} /></Link>;
  }
  return (
    <button type={p.type || 'button'} className={cls(variant, size, className)} onClick={p.onClick} data-cursor={cursor} disabled={p.disabled} aria-label={label}>
      <Inner label={label} arrow={arrow} />
    </button>
  );
};

/** Words split into masked chars for a GSAP or CSS reveal. `accent` words get the serif italic coral style. */
export const Split: React.FC<{ text: string; accent?: string[]; className?: string; start?: number }> = ({ text, accent = [], className = '', start = 0 }) => {
  let n = start;
  const words = text.split(' ').filter(Boolean);
  return (
    <span className={`r3-split ${className}`}>
      {words.map((w, wi) => {
        const isA = accent.some((a) => a.replace(/[.,!]/g, '').toLowerCase() === w.replace(/[.,!]/g, '').toLowerCase());
        return (
          <React.Fragment key={wi}>
            <span className={`r3-w ${isA ? 'is-accent' : ''}`}>
              {w.split('').map((c, ci) => <span key={ci} className="r3-c" style={{ ['--c' as string]: n++ }}><span>{c}</span></span>)}
            </span>
            {wi < words.length - 1 ? ' ' : null}
          </React.Fragment>
        );
      })}
    </span>
  );
};

export const Kicker: React.FC<{ n?: string; children: React.ReactNode; light?: boolean }> = ({ n, children, light }) => (
  <p className={`r3-kicker ${light ? 'is-light' : ''}`} data-r>{n ? <span>{n}</span> : null}<i aria-hidden="true" />{children}</p>
);

export const Marquee: React.FC<{ items: string[]; className?: string; speed?: number }> = ({ items, className = '', speed = 40 }) => (
  <div className={`r3-mq ${className}`} aria-label={items.join(', ')} style={{ ['--mq' as string]: `${speed}s` }}>
    <div className="r3-mq-track" aria-hidden="true">
      {[0, 1].map((k) => (
        <div className="r3-mq-set" key={k}>{items.map((t, i) => <span key={i}>{t}<i>✦</i></span>)}</div>
      ))}
    </div>
  </div>
);
