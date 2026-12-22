'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ReceiptPrinter } from '../site/ReceiptPrinter';

const STEPS = ['Configure', 'Checkout', 'Brief call'];

export const TestCheckout: React.FC<{ kind: string; refId: string; provider: string }> = ({ kind, refId, provider }) => {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [paid, setPaid] = useState(false);
  const pay = async () => {
    setBusy(true);
    const r = await fetch('/api/checkout/test-confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, ref: refId }),
    });
    const j = await r.json();
    setPaid(true);
    window.setTimeout(() => router.push(j.next || '/'), 900);
  };
  const tip = kind === 'tip';
  return (
    <div className="px-page px-co">
      <div className="ah-glow" aria-hidden="true" />
      <ol className="px-co-steps" aria-label="Progress">
        {(tip ? ['Tip jar', 'Checkout', 'Thank you'] : STEPS).map((s, i) => (
          <li key={s} className={i < 1 ? 'is-done' : i === 1 ? 'is-cur' : ''}>
            <b>{String(i + 1).padStart(2, '0')}</b>
            {s}
          </li>
        ))}
      </ol>
      <div className="px-co-grid">
        <header className="px-co-copy">
          <span className="px-test">Test checkout - no real money</span>
          <h1 className="ah-d2">
            Secure <span className="ah-serif-i">checkout</span>.
          </h1>
          <p className="ah-lede">
            The real {provider} checkout appears here once its API keys are added. For now this simulates a successful
            payment so the whole flow can be tested end to end.
          </p>
          <ul className="px-co-trust">
            <li>Fixed price, agreed upfront</li>
            <li>Invoice issued to your account</li>
            <li>{tip ? 'Every tip lands in the live jar' : 'Brief call booked within 24 hours'}</li>
          </ul>
        </header>
        <div className="px-sum px-co-sheet">
          <ReceiptPrinter
            title={tip ? 'ANORIX TIP' : 'ANORIX ORDER'}
            className="rp-test-receipt"
            lines={[
              { id: 'type', left: 'TYPE', right: tip ? 'Tip' : 'Project order' },
              { id: 'ref', left: 'REF', right: refId || '--------', dim: !refId },
              { id: 'prov', left: 'VIA', right: provider },
              { id: 'mode', left: 'MODE', right: 'Test' },
            ]}
            footer={paid ? 'Tear-off - payment ok' : 'Awaiting simulated payment'}
            torn={paid}
            tearLabel={paid && refId ? 'ID ' + refId.slice(-8).toUpperCase() : undefined}
          />
          <div className="px-co-brand">
            <span className="px-co-logo" aria-hidden="true">
              {provider === 'Paddle' ? 'P' : 'LS'}
            </span>
            <div>
              <b>{provider}</b>
              <small>Simulated gateway</small>
            </div>
          </div>
          <dl className="px-kv">
            <div>
              <dt>Type</dt>
              <dd>{tip ? 'Tip' : 'Project order'}</dd>
            </div>
            <div>
              <dt>Reference</dt>
              <dd>{refId || '-'}</dd>
            </div>
            <div>
              <dt>Mode</dt>
              <dd>Test</dd>
            </div>
          </dl>
          <button className="px-hold" type="button" disabled={busy} onClick={pay}>
            <span>{busy ? 'Processing...' : 'Simulate successful payment'}</span>
          </button>
          <button className="ah-btn ah-btn-ghost ah-btn-sm px-co-cancel" type="button" onClick={() => router.back()}>
            <span>Cancel and go back</span>
          </button>
          <p className="px-co-fine">Encrypted by the provider in live mode. Anorix never sees card details.</p>
        </div>
      </div>
    </div>
  );
};
