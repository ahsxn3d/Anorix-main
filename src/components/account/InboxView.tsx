'use client';

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Btn } from '@/components/v6/r3/ui';
import { ChamberMark } from '@/components/site/ChamberMark';
import { EmptyState } from './EmptyState';
import { IcAttach, IcCheck, IcMic, IcPlus } from './icons';
import { getInboxPresenceAction, markThreadReadAction, pulseInboxPresenceAction, respondToOfferAction, sendInboxMessageAction } from '@/lib/inbox-actions';
import type { InboxPresenceKind } from '@/lib/inbox-presence';
import type { AccountPerson } from './AccountShell';
import {
  offerStatusLabel,
  sampleInboxThreads,
  type InboxEventItem,
  type InboxItem,
  type InboxMessageItem,
  type InboxOffer,
  type InboxOfferStatus,
  type InboxThread,
} from '@/lib/account-inbox';
import { ThreadRail, type ThreadRailItem } from './ThreadRail';
import './InboxView.css';

const ATTACH_UNAVAILABLE = 'File attachments need storage on the thread first. Inbox messages are text-only for now.';
const VOICE_UNAVAILABLE = 'Voice notes need storage on the thread first. Inbox messages are text-only for now.';

function presenceLine(kind: InboxPresenceKind) {
  if (kind === 'recording') return 'Anorix is recording a voice message...';
  if (kind === 'attaching') return 'Anorix is attaching a file...';
  return 'Anorix is typing...';
}

function initialOf(me: AccountPerson) {
  const n = (me.name || me.email || '?').trim();
  return n.charAt(0).toUpperCase();
}

function StudioAvatar({ className }: { className?: string }) {
  return (
    <span className={`cd-avatar cd-inbox-av ${className || ''}`} aria-hidden="true">
      <ChamberMark title="Anorix" />
    </span>
  );
}

function ClientAvatar({ me, className }: { me: AccountPerson; className?: string }) {
  return (
    <span className={`cd-avatar cd-inbox-av ${className || ''}`} aria-hidden="true">
      {me.image ? <img src={me.image} alt="" /> : <span>{initialOf(me)}</span>}
    </span>
  );
}

const OfferCard: React.FC<{
  offer: InboxOffer;
  preview?: boolean;
  id?: string;
  onLocalStatus?: (status: InboxOfferStatus) => void;
  onSaved?: (message: { id: string; body: string; atLabel: string } | null) => void;
}> = ({ id, offer, preview, onLocalStatus, onSaved }) => {
  const router = useRouter();
  const [ask, setAsk] = useState(false);
  const [note, setNote] = useState('');
  const [hint, setHint] = useState<string | null>(null);
  const [busy, startBusy] = useTransition();
  const pending = offer.status === 'pending';
  const live = !preview && !!offer.quoteId && typeof offer.amountCents === 'number';

  const respond = (status: 'accepted' | 'declined' | 'changes') => {
    if (preview) {
      onLocalStatus?.(status);
      setAsk(false);
      setHint(null);
      return;
    }
    if (!live) return;
    setHint(null);
    startBusy(async () => {
      const res = await respondToOfferAction(offer.quoteId as string, status, offer.amountCents as number, status === 'changes' ? note : undefined);
      if (!res.ok) { setHint(res.error); return; }
      setAsk(false);
      setNote('');
      onSaved?.(res.message);
      setHint(status === 'accepted' ? 'Accepted. The studio has been told.' : status === 'declined' ? 'Declined. The studio has been told.' : 'Sent. The studio will reply with an updated offer.');
      router.refresh();
    });
  };

  return (
    <article id={id} className="cd-card ax-glass cd-inbox-offer" data-nori="cd-inbox-offer" data-status={offer.status}>
      <div className="cd-inbox-offer-top">
        <p className="cd-kicker">{offer.sample ? 'Sample offer' : 'Custom offer'} · {offerStatusLabel(offer.status)}</p>
        <p className="cd-inbox-offer-price"><small>{offer.sample ? 'Price (sample)' : 'Price'}</small>{offer.priceLabel || '—'}</p>
      </div>
      <h3 className="cd-inbox-offer-title">{offer.title}</h3>
      {offer.scope.length ? (
        <div>
          <p className="cd-kicker">Scope</p>
          <ul className="cd-inbox-scope">
            {offer.scope.map((line) => <li key={line}>{line}</li>)}
          </ul>
        </div>
      ) : null}
      <dl className="cd-kv cd-inbox-offer-meta">
        {offer.deliveryLabel ? (
          <div>
            <dt>Delivery</dt>
            <dd>{offer.deliveryLabel}</dd>
          </div>
        ) : null}
        {offer.revisionsLabel ? (
          <div>
            <dt>Revisions</dt>
            <dd>{offer.revisionsLabel}</dd>
          </div>
        ) : null}
        <div>
          <dt>Status</dt>
          <dd>{offerStatusLabel(offer.status)}</dd>
        </div>
      </dl>
      {offer.note ? <p className="cd-hint">{offer.note}</p> : null}
      {offer.estimateHref ? (
        <p className="cd-inbox-offer-link"><Link href={offer.estimateHref} className="cd-quiet" data-nori="cd-inbox-estimate">Open pinned estimate</Link></p>
      ) : null}
      {pending ? (
        <div className="cd-actions cd-inbox-offer-actions">
          <span className="cd-nori" data-nori="cd-inbox-accept">
            <Btn type="button" label="Accept" variant="cream" size="sm" onClick={() => respond('accepted')} disabled={busy} />
          </span>
          <span className="cd-nori" data-nori="cd-inbox-decline">
            <Btn type="button" label="Decline" variant="ghost" size="sm" onClick={() => respond('declined')} disabled={busy} />
          </span>
          <span className="cd-nori" data-nori="cd-inbox-change">
            <Btn type="button" label="Ask for changes" variant="ghost" size="sm" onClick={() => { setAsk(true); setHint(null); }} />
          </span>
        </div>
      ) : null}
      {ask && pending ? (
        <div className="cd-inbox-ask">
          <label className="ax-field">
            <span>What would you like changed?</span>
            <textarea className="ax-input cd-inbox-textarea" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="A short note for the studio" />
          </label>
          <p className="cd-hint">{preview ? 'Sample only. Nothing is sent.' : 'This goes to the studio with your response.'}</p>
          <span className="cd-nori" data-nori="cd-inbox-change">
            <Btn type="button" label="Send request" variant="ghost" size="sm" disabled={busy || (!preview && note.trim().length < 3)} onClick={() => respond('changes')} />
          </span>
        </div>
      ) : null}
      {hint ? <p className="cd-hint" role="status">{hint}</p> : null}
    </article>
  );
};

const EventCard: React.FC<{ item: InboxEventItem }> = ({ item }) => (
  <article id={item.id} className="cd-card ax-glass cd-inbox-event" data-kind={item.event}>
    <p className="cd-kicker">{item.title}</p>
    {item.fileName ? <span className="cd-inbox-filechip">{item.fileName}</span> : null}
    {item.body ? <p className="cd-hint">{item.body}</p> : null}
    {item.href && item.hrefLabel ? (
      <Link href={item.href} className="cd-quiet" data-nori={item.event === 'meeting' ? 'cd-inbox-meeting' : 'cd-inbox-estimate'}>{item.hrefLabel}</Link>
    ) : null}
    <p className="cd-inbox-time">{item.atLabel}</p>
  </article>
);

const railLabel = (s: string) => { const t = s.replace(/\s+/g, ' ').trim(); return t.length > 70 ? t.slice(0, 67) + '...' : t; };

/** Tick rail for the thread: built from the thread items, mounted inside the thread pane. */
const RailFor: React.FC<{ items: InboxItem[]; scrollContainerRef: React.RefObject<HTMLElement | null> }> = ({ items, scrollContainerRef }) => {
  const rail = useMemo<ThreadRailItem[]>(() => items.map((item): ThreadRailItem => {
    if (item.kind === 'message') {
      const mine = item.author === 'client';
      return { id: item.id, label: railLabel(item.body), sender: mine ? 'You' : 'Anorix', time: item.atLabel, kind: mine ? 'client' : 'studio' };
    }
    if (item.kind === 'event') {
      const meeting = item.event === 'meeting';
      return { id: item.id, label: item.title, sender: 'Anorix', time: item.atLabel, kind: meeting ? 'meeting' : 'event', about: item.title, tags: meeting ? [{ text: 'Booking', key: 'booking' }] : undefined };
    }
    const o = item.offer;
    return {
      id: item.id, label: o.title, sender: 'Anorix', time: item.atLabel, kind: 'offer',
      about: o.sample ? 'Sample offer' : 'Custom offer',
      tags: [{ text: 'Offer', key: 'offer' }, { text: o.sample ? 'Price (sample)' : 'Price', key: 'price' }, { text: offerStatusLabel(o.status), key: 'status' }],
    };
  }), [items]);
  return <ThreadRail items={rail} scrollContainerRef={scrollContainerRef} />;
};
/** Attach menu for the composer "+". UI only: uploads need file storage on the thread, so every option is
    shown disabled with a "Coming soon" note. Nothing is picked, uploaded or sent. */
const AttachMenu: React.FC = () => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const id = React.useId();
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);
  return (
    <div className="cd-attach" ref={ref}>
      <button
        type="button"
        className="cd-inbox-tool cd-attach-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        aria-label="Attach"
        title="Attach"
        onClick={() => setOpen((v) => !v)}
      >
        <IcPlus />
      </button>
      {open ? (
        <div className="cd-attach-menu cd-menu-glass" id={id} role="menu" aria-label="Attach">
          <button type="button" role="menuitem" disabled aria-disabled="true"><IcAttach /><span>Upload file</span><em>Coming soon</em></button>
          <button type="button" role="menuitem" disabled aria-disabled="true"><IcAttach /><span>Photo</span><em>Coming soon</em></button>
          <p className="cd-attach-note">Attachments need file storage on the thread first. Messages are text-only for now.</p>
        </div>
      ) : null}
    </div>
  );
};
export const InboxView: React.FC<{
  me: AccountPerson;
  threads: InboxThread[];
  preview?: boolean;
  initialThread?: string | null;
}> = ({ me, threads: realThreads, preview, initialThread }) => {
  const router = useRouter();
  const pathname = usePathname() || '/account/inbox';
  const searchParams = useSearchParams();
  const threads = preview ? sampleInboxThreads() : realThreads;
  const [query, setQuery] = useState('');
  const [localOffers, setLocalOffers] = useState<Record<string, InboxOfferStatus>>({});
  const [localMessages, setLocalMessages] = useState<Record<string, InboxMessageItem[]>>({});
  const [readThreads, setReadThreads] = useState<Record<string, boolean>>({});
  const [draft, setDraft] = useState('');
  const [sendErr, setSendErr] = useState<string | null>(null);
  const [sending, startSend] = useTransition();
  const [sent, setSent] = useState(false);
  const [presence, setPresence] = useState<InboxPresenceKind | null>(null);
  const pulseAt = useRef(0);
  const [wide, setWide] = useState(true);
  const streamRef = useRef<HTMLDivElement>(null);
  const draftRef = useRef<HTMLTextAreaElement>(null);

  // small phones (<=480px): the composer is a one-line pill that grows to 4 lines
  useEffect(() => {
    const ta = draftRef.current;
    if (!ta) return;
    if (!window.matchMedia('(max-width: 480px)').matches) { ta.style.removeProperty('--ta-h'); return; }
    ta.style.setProperty('--ta-h', '36px');
    const lh = parseFloat(getComputedStyle(ta).lineHeight) || 22;
    const max = lh * 4 + 14;
    ta.style.setProperty('--ta-h', Math.max(36, Math.min(ta.scrollHeight, max)) + 'px');
    ta.style.overflowY = ta.scrollHeight > max + 1 ? 'auto' : 'hidden';
  }, [draft]);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setWide(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const decorated = useMemo(() => threads.map((thread) => {
    // a message just sent is shown at once; drop it when the server copy (same id) arrives
    const extra = (localMessages[thread.id] || []).filter((m) => !thread.items.some((i) => i.id === m.id));
    return {
      ...thread,
      unread: preview ? thread.unread : thread.unread && !readThreads[thread.id],
      items: [...thread.items, ...extra].map((item) => {
        if (item.kind !== 'offer') return item;
        const next = localOffers[item.id];
        return next ? { ...item, offer: { ...item.offer, status: next } } : item;
      }),
    };
  }), [threads, localOffers, localMessages, readThreads, preview]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return decorated;
    return decorated.filter((t) =>
      [t.title, t.preview, t.offerChip, t.atLabel].some((s) => (s || '').toLowerCase().includes(q)),
    );
  }, [decorated, query]);

  const requested = searchParams.get('thread') || initialThread || '';
  const selected = visible.find((t) => t.id === requested) || (wide && visible[0] && !requested ? visible[0] : null);
  const mobileOpen = !!requested;

  useLayoutEffect(() => {
    const el = streamRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [selected?.id, selected?.items.length]);

  useLayoutEffect(() => {
    const el = draftRef.current;
    if (!el) return;
    el.style.height = '0px';
    el.style.height = `${Math.min(Math.max(el.scrollHeight, 40), 160)}px`;
  }, [draft, selected?.id]);

  useEffect(() => { setDraft(''); setSendErr(null); setSent(false); setPresence(null); }, [selected?.id]);

  // opening a thread marks the studio's replies as read
  useEffect(() => {
    if (preview || !selected || !selected.unread) return;
    const id = selected.id;
    setReadThreads((prev) => ({ ...prev, [id]: true }));
    void markThreadReadAction(id);
  }, [preview, selected?.id, selected?.unread]);

  // pick up studio replies without a reload
  useEffect(() => {
    if (preview) return;
    const t = window.setInterval(() => { if (document.visibilityState === 'visible') router.refresh(); }, 20000);
    return () => window.clearInterval(t);
  }, [preview, router]);

  // studio presence: poll only while this thread is open and the tab is visible
  useEffect(() => {
    if (preview || !selected) { setPresence(null); return; }
    const key = selected.id;
    let on = true;
    const tick = async () => {
      if (!on || document.visibilityState !== 'visible') return;
      const row = await getInboxPresenceAction(key);
      if (on) setPresence(row?.kind ?? null);
    };
    void tick();
    const t = window.setInterval(() => { void tick(); }, 3000);
    const onVis = () => { if (document.visibilityState === 'visible') void tick(); };
    document.addEventListener('visibilitychange', onVis);
    return () => { on = false; window.clearInterval(t); document.removeEventListener('visibilitychange', onVis); void pulseInboxPresenceAction(key, null); };
  }, [preview, selected?.id]);

  const addLocal = (key: string, msg: InboxMessageItem) =>
    setLocalMessages((prev) => ({ ...prev, [key]: [...(prev[key] || []), msg] }));

  const pulse = (kind: InboxPresenceKind | null, force = false) => {
    if (preview || !selected) return;
    const now = Date.now();
    if (!force && kind && now - pulseAt.current < 2000) return;
    pulseAt.current = now;
    void pulseInboxPresenceAction(selected.id, kind);
  };

  const send = () => {
    if (preview || !selected || sending || sent) return;
    const body = draft.trim();
    if (!body) return;
    const key = selected.id;
    setSendErr(null);
    startSend(async () => {
      const res = await sendInboxMessageAction(key, body);
      if (!res.ok) { setSendErr(res.error); return; }
      setDraft('');
      pulse(null, true);
      addLocal(key, { id: res.message.id, kind: 'message', author: 'client', body: res.message.body, atLabel: res.message.atLabel });
      setSent(true);
      await new Promise((r) => setTimeout(r, 1600));
      setSent(false);
    });
  };

  const openThread = (id: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (id) params.set('thread', id);
    else params.delete('thread');
    if (preview) params.set('preview', '1');
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  if (!preview && realThreads.length === 0) {
    return (
      <div className="cd-section">
        <header className="cd-pagehead">
          <h1>Inbox</h1>
          <p>Messages between you and the studio will live here.</p>
        </header>
        <EmptyState
          nori="cd-empty-inbox"
          title="No messages yet"
          body="When a conversation starts, it will appear in this inbox. A brief is the first step."
          action={{ href: '/account/brief', nori: 'cd-brief', label: 'Start a brief' }}
        />
      </div>
    );
  }

  const threadPane = selected ? (
    <section className="cd-inbox-thread ax-glass" data-nori="cd-inbox-thread">
      <header className="cd-inbox-thread-head">
        <button type="button" className="cd-inbox-back" onClick={() => openThread(null)} data-nori="cd-inbox">
          Back
        </button>
        <div className="cd-inbox-thread-who">
          <StudioAvatar />
          <div>
            <h2>{selected.title}</h2>
            <p className="cd-hint cd-inbox-presence-slot">
              {presence ? (
                <span className="cd-inbox-presence" aria-live="polite">
                  <span className="cd-inbox-dots" aria-hidden="true"><i /><i /><i /></span>
                  {presenceLine(presence)}
                </span>
              ) : (
                <>Anorix studio{preview ? ' · sample thread' : ''}</>
              )}
            </p>
          </div>
        </div>
        <span className="cd-nori cd-inbox-head-act" data-nori="cd-inbox-meeting">
          <Btn href="/book" label="Book a meeting" variant="ghost" size="sm" />
        </span>
      </header>

      <div id="inbox-stream" className="cd-inbox-stream" ref={streamRef}>
        {selected.items.map((item) => {
          if (item.kind === 'message') {
            const mine = item.author === 'client';
            return (
              <div key={item.id} id={item.id} className={`cd-inbox-msg${mine ? ' is-me' : ' is-studio'}`}>
                {mine ? <ClientAvatar me={me} /> : <StudioAvatar />}
                <div className="cd-inbox-bubble">
                  <p>{item.body}</p>
                  <p className="cd-inbox-time">{item.atLabel}</p>
                </div>
              </div>
            );
          }
          if (item.kind === 'event') return <EventCard key={item.id} item={item} />;
          return (
            <OfferCard
              key={item.id}
              id={item.id}
              offer={item.offer}
              preview={preview}
              onLocalStatus={(status) => setLocalOffers((prev) => ({ ...prev, [item.id]: status }))}
              onSaved={(m) => { if (m) addLocal(selected.id, { id: m.id, kind: 'message', author: 'client', body: m.body, atLabel: m.atLabel }); }}
            />
          );
        })}
      </div>

      <RailFor items={selected.items} scrollContainerRef={streamRef} />

      <form className="cd-inbox-composer" data-nori="cd-inbox-composer" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <div className="cd-inbox-box">
          <label className="cd-inbox-composer-field">
            <span className="sr-only">Message</span>
            <textarea
              ref={draftRef}
              className="ax-input cd-inbox-textarea"
              rows={1}
              maxLength={4000}
              placeholder="Write a message…"
              value={draft}
              disabled={preview}
              onChange={(e) => {
                const v = e.target.value;
                setDraft(v);
                pulse(v.trim() ? 'typing' : null, !v.trim());
              }}
              onBlur={() => pulse(null, true)}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing || e.keyCode === 229) return;
                e.preventDefault();
                send();
              }}
            />
          </label>
          <div className="cd-inbox-box-bar">
            <AttachMenu />

            <div className="cd-inbox-box-end">
              <button
                type="button"
                className="cd-inbox-tool"
                disabled
                title={VOICE_UNAVAILABLE}
                aria-label={VOICE_UNAVAILABLE}
              >
                <IcMic />
              </button>
              <span className="cd-nori cd-inbox-composer-send" data-nori="cd-inbox-send">
                {sent ? (
                  <span className="cd-inbox-sent" role="status">
                    <IcCheck />
                    Sent
                  </span>
                ) : (
                  <Btn
                    type="submit"
                    label={sending ? "Sending..." : "Send"}
                    variant="solid"
                    size="sm"
                    arrow
                    disabled={preview || sending || !draft.trim()}
                  />
                )}
              </span>
            </div>
          </div>
        </div>
        <p className="cd-hint cd-inbox-composer-status" role="status">{preview ? "Sample thread — nothing is sent." : sendErr || (sent ? "Sent." : sending ? "Sending…" : " ")}</p>
      </form>
    </section>
  ) : (
    <section className="cd-inbox-thread ax-glass cd-inbox-thread-empty" data-nori="cd-inbox-thread">
      <p className="cd-hint">Pick a conversation from the list.</p>
    </section>
  );

  return (
    <div className={`cd-inbox${preview ? ' is-preview' : ''}${mobileOpen ? ' is-thread' : ''}`}>
      {preview ? (
        <p className="cd-inbox-banner" role="note">
          Sample layout — not a real conversation. Messages and prices here are for design review only.
        </p>
      ) : null}

      <aside className="cd-inbox-list ax-glass" data-nori="cd-inbox-list">
        <div className="cd-inbox-list-head">
          <header className="cd-inbox-list-title">
            <h1>Inbox</h1>
            <p>{preview ? 'Sample conversations, so you can check the layout.' : 'Messages between you and the studio.'}</p>
          </header>
          <label className="cd-search" data-nori="cd-inbox-search">
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M11 11l3 3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              aria-label="Search conversations"
            />
          </label>
        </div>
        {visible.length ? (
          <ul className="cd-inbox-rows">
            {visible.map((thread) => {
              const on = selected?.id === thread.id;
              return (
                <li key={thread.id}>
                  <button
                    type="button"
                    className={`cd-inbox-row${on ? ' is-on' : ''}${thread.unread ? ' is-unread' : ''}`}
                    aria-current={on ? 'true' : undefined}
                    data-nori="cd-inbox-thread"
                    onClick={() => openThread(thread.id)}
                  >
                    <StudioAvatar />
                    <span className="cd-inbox-row-copy">
                      <span className="cd-inbox-row-top">
                        <span className="cd-inbox-row-title">{thread.title}</span>
                        {thread.unread ? <span className="cd-inbox-dot" aria-label="Unread" /> : null}
                      </span>
                      <span className="cd-inbox-row-preview">{thread.preview}</span>
                      <span className="cd-inbox-row-meta">
                        <span className="cd-inbox-time">{thread.atLabel}</span>
                        {thread.offerChip ? <span className="cd-inbox-chip">{thread.offerChip}</span> : null}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="cd-hint cd-inbox-none">No conversations match that search.</p>
        )}
      </aside>

      {threadPane}
    </div>
  );
};
