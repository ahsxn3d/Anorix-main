'use client';
/** Custom country dropdown: flag + name, type-to-search, full keyboard support (arrows, Home/End,
 *  Enter, Escape, Tab), animated open/close. The trigger keeps the size and border of the old select. */
import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { COUNTRIES } from '@/lib/payments/countries';

export const flagOf = (code: string) =>
  /^[A-Z]{2}$/.test(code) && code !== 'ZZ' ? String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)) : '🌐';

export const CountrySelect: React.FC<{ value: string; onChange: (c: string) => void }> = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [hi, setHi] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();
  const cur = COUNTRIES.find((c) => c.code === value);
  const items = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? COUNTRIES.filter((c) => c.name.toLowerCase().includes(s) || c.code.toLowerCase() === s) : COUNTRIES;
  }, [q]);

  useEffect(() => {
    if (!open) return;
    setQ(''); setHi(Math.max(0, COUNTRIES.findIndex((c) => c.code === value)));
    const t = window.setTimeout(() => input.current?.focus(), 30);
    const out = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', out);
    return () => { window.clearTimeout(t); document.removeEventListener('pointerdown', out); };
  }, [open, value]);
  useEffect(() => { setHi(0); }, [q]);
  useEffect(() => { list.current?.querySelector<HTMLElement>(`[data-i="${hi}"]`)?.scrollIntoView({ block: 'nearest' }); }, [hi, open]);

  const pick = (c: string) => { onChange(c); setOpen(false); root.current?.querySelector<HTMLButtonElement>('button')?.focus(); };
  const key = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => Math.min(items.length - 1, h + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(0, h - 1)); }
    else if (e.key === 'Home') { e.preventDefault(); setHi(0); }
    else if (e.key === 'End') { e.preventDefault(); setHi(items.length - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); if (items[hi]) pick(items[hi].code); }
    else if (e.key === 'Escape') { e.preventDefault(); setOpen(false); root.current?.querySelector<HTMLButtonElement>('button')?.focus(); }
    else if (e.key === 'Tab') setOpen(false);
  };

  return (
    <div className={`px-cs ${open ? 'is-open' : ''}`} ref={root}>
      <button type="button" className="px-cs-btn" aria-haspopup="listbox" aria-expanded={open} aria-label={`Country: ${cur?.name || 'Other'}`}
        onClick={() => setOpen((o) => !o)} onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setOpen(true); } }}>
        <span className="px-cs-flag" aria-hidden="true">{flagOf(value)}</span>
        <span className="px-cs-name">{cur?.name || 'Other'}</span>
        <svg className="px-cs-chev" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
      </button>
      <div className="px-cs-pop" aria-hidden={!open}>
        <input ref={input} className="px-cs-search" placeholder="Search countries" value={q} tabIndex={open ? 0 : -1}
          onChange={(e) => setQ(e.target.value)} onKeyDown={key} role="combobox" aria-expanded={open} aria-controls={id} aria-activedescendant={items[hi] ? `${id}-${items[hi].code}` : undefined} />
        <ul ref={list} id={id} role="listbox" className="px-cs-list">
          {items.map((c, i) => (
            <li key={c.code} id={`${id}-${c.code}`} data-i={i} role="option" aria-selected={c.code === value}
              className={`${i === hi ? 'is-hi' : ''} ${c.code === value ? 'is-sel' : ''}`} style={{ ['--i' as string]: Math.min(i, 12) } as React.CSSProperties}
              onPointerMove={() => setHi(i)} onClick={() => pick(c.code)}>
              <span aria-hidden="true">{flagOf(c.code)}</span>{c.name}
              {c.code === value && <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.5l2.5 2.5L10 3" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>}
            </li>
          ))}
          {items.length === 0 && <li className="px-cs-empty">No match</li>}
        </ul>
      </div>
    </div>
  );
};
