'use client';

import React, { useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { softNavigate } from '@/components/site/navigate';
import { Btn } from '@/components/v6/r3/ui';
import type { Tier } from '@/lib/pricing';
import type { BriefView } from '@/lib/account-briefs';
import { AccountSelect } from './AccountSelect';

type Status = 'idle' | 'sending' | 'sent' | 'error';

export const BriefForm: React.FC<{
  email?: string;
  name?: string | null;
  tiers: Tier[];
  briefs?: BriefView[];
}> = ({ email, name, tiers, briefs = [] }) => {
  const router = useRouter();
  const q = useSearchParams();
  const initialPkg = q.get('package') || '';
  const options = useMemo(() => {
    const list: { value: string; label: string }[] = [
      { value: '', label: 'Not sure yet' },
      ...tiers.map((t) => ({ value: t.id, label: t.name })),
    ];
    if (!list.some((o) => o.value === 'custom')) list.push({ value: 'custom', label: 'Custom quote' });
    return list;
  }, [tiers]);
  const [pkg, setPkg] = useState(() => (options.some((o) => o.value === initialPkg) ? initialPkg : ''));
  const [fullName, setFullName] = useState(name || '');
  const [mail, setMail] = useState(email || '');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [err, setErr] = useState('');
  const [composing, setComposing] = useState(briefs.length === 0 || Boolean(initialPkg));

  const pkgLabel = options.find((o) => o.value === pkg)?.label || 'Not sure yet';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    setErr('');
    if (!/^\S+@\S+\.\S+$/.test(mail.trim())) {
      setErr('Add a valid email so I can reply.');
      setStatus('error');
      return;
    }
    if (!message.trim()) {
      setErr('Add a few words about the project.');
      setStatus('error');
      return;
    }
    setStatus('sending');
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fullName.trim() || null,
          email: mail.trim(),
          projectType: pkgLabel,
          message: `Package: ${pkgLabel}\n\n${message.trim()}`,
          sourcePage: '/account/brief',
          thanksFrom: 'brief',
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.success) throw new Error(j.error || 'Could not send the brief. Try again, or email me directly.');
      const q = new URLSearchParams({ from: 'brief' });
      if (typeof j.id === 'string' && j.id) q.set('id', j.id);
      if (typeof j.token === 'string' && j.token) q.set('t', j.token);
      softNavigate(`/thank-you?${q.toString()}`, (h) => router.push(h));
      return;
    } catch (x) {
      setErr((x as Error).message);
      setStatus('error');
    }
  };

  const startAnother = () => {
    setStatus('idle');
    setMessage('');
    setErr('');
    setComposing(true);
  };

  const history = briefs.length ? (
    <div className="cd-briefs">
      <ol className="cd-brief-list">
        {briefs.map((b) => (
          <li key={b.id} className="cd-card ax-glass cd-brief-item">
            <div className="cd-brief-top">
              <p className="cd-brief-status">{b.statusLabel}</p>
              <p className="cd-brief-date">{b.createdLabel}</p>
            </div>
            {b.projectType ? <h3 className="cd-brief-pkg">{b.projectType}</h3> : null}
            {b.message ? <p className="cd-brief-body">{b.message}</p> : <p className="cd-hint">No extra notes were included.</p>}
          </li>
        ))}
      </ol>
    </div>
  ) : null;

  if (status === 'sent') {
    return (
      <div className="cd-brief-wrap">
        <div className="cd-card ax-glass cd-form" data-nori="cd-brief" role="status">
          <h2>Got it{fullName.trim() ? `, ${fullName.trim().split(' ')[0]}` : ''}.</h2>
          <p className="cd-hint">Your brief is in. I will reply to <b>{mail.trim()}</b>.</p>
          <div className="cd-brief-actions">
            <Btn type="button" label="Send another brief" variant="cream" size="sm" onClick={startAnother} />
          </div>
        </div>
        {history}
      </div>
    );
  }

  if (!composing && briefs.length) {
    return (
      <div className="cd-brief-wrap">
        {history}
        <div className="cd-brief-actions">
          <Btn type="button" label="Send another brief" variant="cream" size="sm" onClick={startAnother} />
        </div>
      </div>
    );
  }

  return (
    <div className="cd-brief-wrap">
      {briefs.length ? history : null}
      <form className="cd-card ax-glass cd-form" data-nori="cd-brief" onSubmit={submit} noValidate>
        <div className="cd-fields">
          <div className="ax-field">
            <div className="ax-label"><label htmlFor="cd-brief-name">Name</label></div>
            <input id="cd-brief-name" className="ax-input" name="name" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name" />
          </div>
          <div className="ax-field">
            <div className="ax-label"><label htmlFor="cd-brief-email">Email</label></div>
            <input id="cd-brief-email" className="ax-input" name="email" type="email" autoComplete="email" value={mail} onChange={(e) => setMail(e.target.value)} required placeholder="you@company.com" />
          </div>
          <div className="ax-field">
            <div className="ax-label"><label id="cd-brief-pkg-label" htmlFor="cd-brief-pkg">Package</label></div>
            <AccountSelect
              id="cd-brief-pkg"
              name="package"
              value={pkg}
              options={options}
              onChange={setPkg}
              placeholder="Not sure yet"
              aria-labelledby="cd-brief-pkg-label"
            />
          </div>
          <div className="ax-field">
            <div className="ax-label"><label htmlFor="cd-brief-msg">About the project</label></div>
            <textarea id="cd-brief-msg" className="ax-input cd-textarea" name="message" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Who it is for, pages you need, deadlines…" />
          </div>
        </div>
        {err ? <p className="cd-hint" role="alert">{err}</p> : null}
        <div className="cd-brief-actions">
          <Btn type="submit" label={status === 'sending' ? 'Sending…' : 'Send brief'} variant="cream" size="sm" disabled={status === 'sending'} />
          {briefs.length ? (
            <button type="button" className="cd-quiet" onClick={() => { setComposing(false); setErr(''); }}>
              Cancel
            </button>
          ) : null}
        </div>
      </form>
    </div>
  );
};
