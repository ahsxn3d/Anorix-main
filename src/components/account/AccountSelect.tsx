'use client';

/**
 * Custom listbox used in place of a native <select>. Keyboard support matches
 * the site's CountrySelect (arrows, Home/End, Enter, Space, Escape, Tab, type-ahead).
 * Pass searchable for long lists (countries) to add a filter field, as in CountrySelect.
 * The open menu is painted by us, so it can follow the glass / solid / cream themes
 * instead of the OS cream-and-blue dropdown.
 *
 * The menu is portaled to document.body with position:fixed so ancestor overflow
 * or transform cannot clip it or disable backdrop-filter. Only the menu panel
 * is blurred — never the whole page.
 */
import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './AccountSelect.css';

export type AccountSelectOption = { value: string; label: string };

type Props = {
  id?: string;
  name?: string;
  value: string;
  options: AccountSelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  /** field = form input (10px); pill = toolbar filter (rounded). */
  variant?: 'field' | 'pill';
  /** Show a type-to-filter box in the menu, for long lists like countries. */
  searchable?: boolean;
  searchPlaceholder?: string;
  'aria-labelledby'?: string;
  'aria-label'?: string;
  'data-nori'?: string;
};

type PopPos = { top: number; left: number; width: number; maxHeight: number };

export const AccountSelect: React.FC<Props> = ({
  id,
  name,
  value,
  options,
  onChange,
  placeholder = 'Select',
  disabled,
  className,
  variant = 'field',
  searchable = false,
  searchPlaceholder = 'Search',
  ...aria
}) => {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const [q, setQ] = useState('');
  const [pos, setPos] = useState<PopPos | null>(null);
  const [mounted, setMounted] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const typeBuf = useRef('');
  const typeAt = useRef(0);
  const uid = useId();
  const listId = id ? `${id}-list` : uid;
  const selected = useMemo(() => options.find((o) => o.value === value), [options, value]);
  const label = selected?.label || placeholder;
  const items = useMemo(() => {
    if (!searchable) return options;
    const s = q.trim().toLowerCase();
    if (!s) return options;
    return options.filter((o) => o.label.toLowerCase().includes(s) || o.value.toLowerCase() === s);
  }, [options, q, searchable]);

  const move = (i: number) => {
    if (!items.length) return;
    setHi(Math.max(0, Math.min(items.length - 1, i)));
  };

  const pick = (v: string) => {
    onChange(v);
    setOpen(false);
    setQ('');
    btn.current?.focus();
  };

  const place = () => {
    const el = btn.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const gap = 6;
    const wanted = 280;
    const spaceBelow = window.innerHeight - r.bottom - gap - 8;
    const spaceAbove = r.top - gap - 8;
    const openUp = spaceBelow < 160 && spaceAbove > spaceBelow;
    const maxHeight = Math.min(wanted, Math.max(120, openUp ? spaceAbove : spaceBelow));
    const top = openUp ? Math.max(8, r.top - gap - maxHeight) : r.bottom + gap;
    setPos({ top, left: r.left, width: Math.max(r.width, variant === 'pill' ? 12 * 16 : r.width), maxHeight });
  };

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    place();
    const onWin = () => place();
    window.addEventListener('resize', onWin);
    window.addEventListener('scroll', onWin, true);
    return () => {
      window.removeEventListener('resize', onWin);
      window.removeEventListener('scroll', onWin, true);
    };
    // place() reads the button box; reopen or variant change is enough
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, variant]);

  useEffect(() => {
    if (!open) return;
    setQ('');
    setHi(Math.max(0, options.findIndex((o) => o.value === value)));
    const out = (e: PointerEvent) => {
      const t = e.target as Node;
      if (root.current?.contains(t) || pop.current?.contains(t)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        btn.current?.focus();
      }
    };
    document.addEventListener('pointerdown', out);
    document.addEventListener('keydown', onKey);
    const t = window.setTimeout(() => { if (searchable) search.current?.focus(); }, 30);
    return () => {
      document.removeEventListener('pointerdown', out);
      document.removeEventListener('keydown', onKey);
      window.clearTimeout(t);
    };
  }, [open, options, value, searchable]);

  useEffect(() => {
    if (!open) return;
    list.current?.querySelector<HTMLElement>(`[data-i="${hi}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [hi, open, items]);

  const typeAhead = (key: string) => {
    if (searchable) {
      setQ((prev) => prev + key);
      return;
    }
    const now = Date.now();
    typeBuf.current = now - typeAt.current > 700 ? key : typeBuf.current + key;
    typeAt.current = now;
    const needle = typeBuf.current.toLowerCase();
    const from = items.findIndex((o, i) => i > hi && o.label.toLowerCase().startsWith(needle));
    const wrap = items.findIndex((o) => o.label.toLowerCase().startsWith(needle));
    const i = from >= 0 ? from : wrap;
    if (i >= 0) move(i);
  };

  const onListKey = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) { setOpen(true); return; }
      move(e.key === 'ArrowDown' ? hi + 1 : hi - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      if (open) move(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      if (open) move(items.length - 1);
    } else if (e.key === 'Enter' || (e.key === ' ' && !searchable)) {
      e.preventDefault();
      if (!open) setOpen(true);
      else if (items[hi]) pick(items[hi].value);
    } else if (e.key === 'Escape') {
      if (open) {
        e.preventDefault();
        setOpen(false);
      }
    } else if (e.key === 'Tab') {
      setOpen(false);
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && !(searchable && e.currentTarget === search.current)) {
      if (!searchable) e.preventDefault();
      if (!open) setOpen(true);
      if (!searchable) typeAhead(e.key);
    }
  };

  const menu = open && pos && mounted ? createPortal(
    <div
      ref={pop}
      className={`cd-accsel-pop${variant === 'pill' ? ' cd-accsel-pop--pill' : ''}`}
      style={{ top: pos.top, left: pos.left, width: pos.width, maxHeight: pos.maxHeight }}
    >
      {searchable ? (
        <input
          ref={search}
          className="cd-accsel-search"
          placeholder={searchPlaceholder}
          value={q}
          tabIndex={0}
          onChange={(e) => { setQ(e.target.value); setHi(0); }}
          onKeyDown={onListKey}
          role="combobox"
          aria-expanded={true}
          aria-controls={listId}
          aria-activedescendant={items[hi] ? `${listId}-opt-${hi}` : undefined}
        />
      ) : null}
      <ul
        ref={list}
        id={listId}
        role="listbox"
        className="cd-accsel-menu"
        tabIndex={-1}
        aria-activedescendant={items[hi] ? `${listId}-opt-${hi}` : undefined}
      >
        {items.map((o, i) => (
          <li
            key={o.value || `empty-${i}`}
            id={`${listId}-opt-${i}`}
            data-i={i}
            role="option"
            aria-selected={o.value === value}
            className={`cd-accsel-opt${i === hi ? ' is-hi' : ''}${o.value === value ? ' is-sel' : ''}`}
            onPointerMove={() => setHi(i)}
            onClick={() => pick(o.value)}
          >
            <span>{o.label}</span>
            {o.value === value ? (
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                <path d="M2 6.5l2.5 2.5L10 3" fill="none" stroke="currentColor" strokeWidth="1.8" />
              </svg>
            ) : null}
          </li>
        ))}
        {items.length === 0 ? <li className="cd-accsel-empty">No match</li> : null}
      </ul>
    </div>,
    document.body,
  ) : null;

  return (
    <div
      className={`cd-accsel cd-accsel--${variant}${open ? ' is-open' : ''}${className ? ` ${className}` : ''}`}
      ref={root}
      data-nori={aria['data-nori']}
    >
      {name ? <input type="hidden" name={name} value={value} /> : null}
      <button
        ref={btn}
        type="button"
        id={id}
        className={`cd-accsel-btn${variant === 'field' ? ' ax-input' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={aria['aria-labelledby']}
        aria-label={aria['aria-label'] || (selected ? undefined : placeholder)}
        disabled={disabled}
        onClick={() => !disabled && setOpen((o) => !o)}
        onKeyDown={onListKey}
      >
        <span className={`cd-accsel-label${selected ? '' : ' is-ph'}`}>{label}</span>
        <svg className="cd-accsel-chev" width="12" height="8" viewBox="0 0 12 8" aria-hidden="true">
          <path d="M1 1l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {menu}
    </div>
  );
};
