'use server';

import { revalidatePath } from 'next/cache';
import { currentCustomer } from '@/auth';
import authDb from '@/lib/auth-db';
import { rateLimit } from '@/lib/rate-limit';
import { notify } from '@/lib/notify';
import { asSelections, assertAnorixDevDb, getQuoteRequest } from '@/lib/quote-requests';
import { addMessage, markThreadReadByClient, ownsThread, parseThreadKey } from '@/lib/inbox-messages';
import {
  clearPresence,
  getPresence,
  isPresenceKind,
  setPresence,
  type InboxPresenceKind,
} from '@/lib/inbox-presence';

const MAX_BODY = 4000;
const MAX_NOTE = 1000;

export type InboxSendResult =
  | { ok: true; message: { id: string; body: string; atLabel: string } }
  | { ok: false; error: string };

export async function sendInboxMessageAction(threadKey: string, rawBody: string): Promise<InboxSendResult> {
  const me = await currentCustomer();
  if (!me?.email) return { ok: false, error: 'Please sign in again.' };
  const body = String(rawBody ?? '').trim();
  if (!body) return { ok: false, error: 'Write a message first.' };
  if (body.length > MAX_BODY) return { ok: false, error: `Keep a message under ${MAX_BODY} characters.` };
  if (!rateLimit('inbox-send:' + me.id, 20, 10 * 60_000).ok) return { ok: false, error: 'Too many messages. Wait a few minutes and try again.' };
  try {
    if (!(await ownsThread(me.email, threadKey))) return { ok: false, error: 'That conversation is not available.' };
    const saved = await addMessage({ customerId: me.id, threadKey, author: 'client', body });
    await notify('message', `Message from ${me.name || me.email}`, body);
    revalidatePath('/account/inbox');
    return { ok: true, message: { id: saved.id, body: saved.body, atLabel: saved.atLabel } };
  } catch (e) {
    console.error('[inbox] send failed', (e as Error).message);
    return { ok: false, error: 'Could not send that. Try again in a moment.' };
  }
}

export type OfferResponse = 'accepted' | 'declined' | 'changes';
export type OfferResult =
  | { ok: true; status: OfferResponse; message: { id: string; body: string; atLabel: string } | null }
  | { ok: false; error: string };

const NEXT_STATUS: Record<OfferResponse, 'ACCEPTED' | 'DECLINED' | 'REVIEWING'> = {
  accepted: 'ACCEPTED',
  declined: 'DECLINED',
  changes: 'REVIEWING',
};

/**
 * Answer a studio offer. The offer is the QuoteRequest's stored quote, so the only thing that changes
 * is its status (QUOTED -> ACCEPTED | DECLINED | REVIEWING). expectedCents must match the stored
 * amount, so a client can never accept a price the studio has since changed.
 */
export async function respondToOfferAction(
  quoteId: string,
  response: OfferResponse,
  expectedCents: number,
  rawNote?: string,
): Promise<OfferResult> {
  const me = await currentCustomer();
  if (!me?.email) return { ok: false, error: 'Please sign in again.' };
  if (!(response in NEXT_STATUS)) return { ok: false, error: 'Unknown response.' };
  if (!rateLimit('inbox-offer:' + me.id, 12, 10 * 60_000).ok) return { ok: false, error: 'Too many attempts. Wait a few minutes and try again.' };

  const note = String(rawNote ?? '').trim();
  if (response === 'changes') {
    if (note.length < 3) return { ok: false, error: 'Tell the studio what to change.' };
    if (note.length > MAX_NOTE) return { ok: false, error: `Keep the note under ${MAX_NOTE} characters.` };
  }

  try {
    assertAnorixDevDb();
    const row = await getQuoteRequest(quoteId);
    if (!row || row.email.trim().toLowerCase() !== me.email.trim().toLowerCase()) return { ok: false, error: 'That offer is not available.' };
    const sel = asSelections(row.selections);
    if (!sel?.quote) return { ok: false, error: 'There is no offer to answer yet.' };
    if (sel.quote.amountCents !== expectedCents) return { ok: false, error: 'The offer was updated. Reload to see the latest.' };
    if (row.status !== 'QUOTED') return { ok: false, error: 'This offer has already been answered.' };

    // Compare-and-set on status so two taps (or two tabs) cannot both win.
    const res = await authDb.quoteRequest.updateMany({
      where: { id: row.id, status: 'QUOTED' },
      data: { status: NEXT_STATUS[response] },
    });
    if (res.count === 0) return { ok: false, error: 'This offer has already been answered.' };

    const line = response === 'accepted' ? 'Accepted the offer.'
      : response === 'declined' ? 'Declined the offer.'
      : `Asked for changes: ${note}`;
    let message: { id: string; body: string; atLabel: string } | null = null;
    try {
      const saved = await addMessage({ customerId: me.id, threadKey: `quote-${row.id}`, author: 'client', kind: 'offer_response', body: line });
      message = { id: saved.id, body: saved.body, atLabel: saved.atLabel };
    } catch (e) {
      // The status change is the source of truth; the thread line is a courtesy.
      console.error('[inbox] offer response saved, thread line was not', (e as Error).message);
    }
    await notify('message', `Offer ${response === 'changes' ? 'change request' : response} · ${me.name || me.email}`, line);
    revalidatePath('/account/inbox');
    return { ok: true, status: response, message };
  } catch (e) {
    console.error('[inbox] offer response failed', (e as Error).message);
    return { ok: false, error: 'Could not save that. Try again in a moment.' };
  }
}

export async function markThreadReadAction(threadKey: string): Promise<void> {
  const me = await currentCustomer();
  if (!me?.email) return;
  try {
    if (!(await ownsThread(me.email, threadKey))) return;
    await markThreadReadByClient(me.id, threadKey);
    revalidatePath('/account/inbox');
  } catch (e) {
    console.error('[inbox] mark read failed', (e as Error).message);
  }
}


export async function pulseInboxPresenceAction(threadKey: string, kind: InboxPresenceKind | null): Promise<void> {
  const me = await currentCustomer();
  if (!me?.email) return;
  const key = String(threadKey ?? '').trim();
  if (!parseThreadKey(key)) return;
  try {
    if (!(await ownsThread(me.email, key))) return;
    if (kind && isPresenceKind(kind)) setPresence(me.id, key, 'client', kind);
    else clearPresence(me.id, key, 'client');
  } catch (e) {
    console.error('[inbox] presence pulse failed', (e as Error).message);
  }
}

export async function getInboxPresenceAction(threadKey: string): Promise<{ kind: InboxPresenceKind } | null> {
  const me = await currentCustomer();
  if (!me?.email) return null;
  const key = String(threadKey ?? '').trim();
  if (!parseThreadKey(key)) return null;
  try {
    if (!(await ownsThread(me.email, key))) return null;
    const kind = getPresence(me.id, key, 'studio');
    return kind ? { kind } : null;
  } catch (e) {
    console.error('[inbox] presence read failed', (e as Error).message);
    return null;
  }
}
