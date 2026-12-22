'use client';

/**
 * Live thermal-style receipt bound to real form/cart state.
 * Technique inspiration only (line feed + tear) — original implementation.
 * Sound skipped: site audio engine is muted.
 */
import React, { useEffect, useId, useRef } from 'react';
import { loadGsap } from './gsap';
import './receipt-printer.css';

export type ReceiptLine = {
  id: string;
  left: string;
  right?: string;
  dim?: boolean;
  strong?: boolean;
  rule?: boolean;
  center?: boolean;
};

type Props = {
  title?: string;
  lines: ReceiptLine[];
  footer?: string;
  torn?: boolean;
  tearLabel?: string;
  className?: string;
};

export const ReceiptPrinter: React.FC<Props> = ({
  title = 'ANORIX',
  lines,
  footer,
  torn = false,
  tearLabel,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const paper = useRef<HTMLDivElement>(null);
  const prev = useRef<string>('');

  useEffect(() => {
    const el = paper.current;
    if (!el) return;
    const key = lines.map((l) => `${l.id}:${l.left}:${l.right || ''}`).join('|') + (torn ? '|torn' : '');
    if (key === prev.current) return;
    prev.current = key;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rows = Array.from(el.querySelectorAll<HTMLElement>('.rp-line'));

    if (reduced) {
      rows.forEach((r) => {
        r.style.opacity = '1';
        r.style.transform = 'none';
      });
      return;
    }

    let killed = false;
    loadGsap().then(({ gsap }) => {
      if (killed) return;
      const fresh = rows.filter((r) => !r.dataset.printed);
      if (!fresh.length && !torn) return;
      fresh.forEach((r) => {
        r.dataset.printed = '1';
        gsap.fromTo(
          r,
          { opacity: 0, y: 10, filter: 'blur(2px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.28, ease: 'power2.out', stagger: 0.04 },
        );
      });
      if (torn) {
        gsap.fromTo(
          el,
          { y: 0, rotate: 0 },
          { y: 18, rotate: -1.2, duration: 0.55, ease: 'back.out(1.4)' },
        );
      }
    });
    return () => {
      killed = true;
    };
  }, [lines, torn]);

  const now = new Date();
  const stamp = now.toLocaleDateString() + ' ' + String.fromCharCode(0xb7) + ' ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <aside className={`rp ${torn ? 'is-torn' : ''} ${className}`} aria-live="polite">
      <div className="rp-slot" aria-hidden="true" />
      <div ref={paper} className="rp-paper" id={`rp-${uid}`}>
        <div className="rp-jag" aria-hidden="true" />
        <p className="rp-brand">{title}</p>
        <p className="rp-stamp">{stamp}</p>
        <div className="rp-rule" aria-hidden="true" />
        {lines.map((l) =>
          l.rule ? (
            <div key={l.id} className="rp-rule rp-line" aria-hidden="true" />
          ) : (
            <div
              key={l.id}
              className={`rp-line${l.dim ? ' is-dim' : ''}${l.strong ? ' is-strong' : ''}${l.center ? ' is-center' : ''}`}
            >
              <span>{l.left || '————————'}</span>
              {l.right != null ? <span>{l.right || '—'}</span> : null}
            </div>
          ),
        )}
        {footer ? <p className="rp-foot">{footer}</p> : null}
        {torn && tearLabel ? <p className="rp-order">{tearLabel}</p> : null}
        <div className="rp-jag is-bottom" aria-hidden="true" />
      </div>
    </aside>
  );
};

export default ReceiptPrinter;
