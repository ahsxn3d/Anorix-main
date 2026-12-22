'use client';
import { CountrySelect } from './CountrySelect';
import React, { useEffect, useState } from 'react';
import { detectCountry, methodsFor } from '../../lib/payments/countries';
import { useRouter } from 'next/navigation';

export const METHOD_LIST = [
  { id: 'lemonsqueezy', name: 'Card via Lemon Squeezy', blurb: 'Visa, Mastercard, PayPal, Apple Pay' },
  { id: 'paddle', name: 'Card via Paddle', blurb: 'Cards and PayPal, tax handled' },
  { id: 'wise', name: 'Wise transfer', blurb: 'International, in USD' },
  { id: 'jazzcash', name: 'JazzCash', blurb: 'Mobile wallet, Pakistan' },
  { id: 'easypaisa', name: 'Easypaisa', blurb: 'Mobile wallet, Pakistan' },
  { id: 'bank', name: 'Bank transfer', blurb: 'Pakistani bank, IBAN' },
] as const;

const KEY = 'anx-country';
/** Country (auto-detected, editable, remembered) */
export function useCountry() {
  const [country, setC] = useState('ZZ');
  useEffect(() => { setC(localStorage.getItem(KEY) || detectCountry()); }, []);
  const setCountry = (c: string) => { setC(c); try { localStorage.setItem(KEY, c); } catch { /* noop */ } };
  return { country, setCountry };
}

export const MethodPicker: React.FC<{ value: string; onChange: (v: string) => void; country: string; onCountry: (c: string) => void }> = ({ value, onChange, country, onCountry }) => {
  const allowed = methodsFor(country);
  const list = METHOD_LIST.filter((m) => allowed.includes(m.id));
  useEffect(() => { if (!allowed.includes(value as never)) onChange(allowed[0]); }, [country]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div style={{ display: 'grid', gap: 10 }}>
      <div className="px-country">
        <span className="ah-field-label">Paying from</span>
        <CountrySelect value={country} onChange={onCountry} />
      </div>
      <div className="px-methods" role="radiogroup" aria-label="Payment method">
        {list.map((m) => (
          <button key={m.id} type="button" className="px-method" aria-pressed={value === m.id} onClick={() => onChange(m.id)}>
            <em aria-hidden="true" /><span style={{ fontWeight: 600 }}>{m.name}</span><small>{m.blurb}</small>
          </button>
        ))}
      </div>
    </div>
  );
};

export interface Manual { title: string; note: string; lines: { k: string; v: string }[] }

/** Handles the API reply: redirect to provider (or local test checkout) or show manual instructions. */
export function useCheckoutResult() {
  const router = useRouter();
  const [manual, setManual] = useState<Manual | null>(null);
  const handle = (r: { type: string; url?: string; instructions?: Manual }) => {
    if (r.type === 'redirect' && r.url) { if (r.url.startsWith('/')) router.push(r.url); else window.location.href = r.url; }
    else if (r.instructions) setManual(r.instructions);
  };
  return { manual, setManual, handle };
}

export const ManualCard: React.FC<{ m: Manual; onClose?: () => void }> = ({ m, onClose }) => (
  <div className="px-card" role="status">
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
      <h3 style={{ margin: 0, font: '600 24px/1 var(--ah-display)' }}>{m.title}</h3>
      <span className="px-test">Placeholder details</span>
    </div>
    <dl className="px-kv">{m.lines.map((l) => <div key={l.k}><dt>{l.k}</dt><dd>{l.v}</dd></div>)}</dl>
    <p style={{ margin: 0, color: 'var(--ah-dim)', fontSize: 14 }}>{m.note}</p>
    {onClose && <button type="button" className="ah-btn ah-btn-ghost ah-btn-sm" onClick={onClose}>Done</button>}
  </div>
);
