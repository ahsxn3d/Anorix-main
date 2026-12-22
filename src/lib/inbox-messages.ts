import authDb from '@/lib/auth-db';
import { assertAnorixDevDb, getQuoteRequest } from '@/lib/quote-requests';
import { formatAccountDateTime } from '@/lib/account-briefs';

/**
 * Inbox threads are not their own table. A thread is a QuoteRequest or a ContactSubmission
 * (brief) the client owns, named "quote-<id>" or "brief-<id>". InboxMessage rows hang off
 * that key. Offers also stay on QuoteRequest (status + selections.quote), which Cortex sets.
 */
export type ThreadRef = { kind: 'quote' | 'brief'; id: string };

export function parseThreadKey(key: string): ThreadRef | null {
  const m = /^(quote|brief)-([A-Za-z0-9_-]{8,64})$/.exec((key || '').trim());
  return m ? { kind: m[1] as 'quote' | 'brief', id: m[2] } : null;
}

const sameEmail = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** True when the quote or brief behind this thread belongs to that email. */
export async function ownsThread(email: string, key: string): Promise<boolean> {
  const ref = parseThreadKey(key);
  const address = (email || '').trim();
  if (!ref || !address) return false;
  if (ref.kind === 'quote') {
    const row = await getQuoteRequest(ref.id);
    return !!row && sameEmail(row.email, address);
  }
  const brief = await authDb.contactSubmission.findFirst({
    where: { id: ref.id, email: { equals: address, mode: 'insensitive' } },
    select: { id: true },
  });
  return !!brief;
}

export type StoredMessage = {
  id: string;
  threadKey: string;
  author: 'client' | 'studio';
  kind: string;
  body: string;
  at: Date;
  readByClient: boolean;
};

/** Messages for one client. Returns [] (and logs) if the table is not there yet, so the inbox still loads. */
export async function listCustomerMessages(customerId: string): Promise<StoredMessage[]> {
  if (!customerId) return [];
  try {
    const rows = await authDb.inboxMessage.findMany({
      where: { customerId },
      orderBy: { createdAt: 'asc' },
      take: 500,
    });
    return rows.map((r) => ({
      id: r.id,
      threadKey: r.threadKey,
      author: r.author === 'studio' ? 'studio' : 'client',
      kind: r.kind,
      body: r.body,
      at: r.createdAt,
      readByClient: !!r.readByClientAt,
    }));
  } catch (e) {
    console.error('[inbox] could not read messages', (e as Error).message);
    return [];
  }
}

export async function addMessage(input: {
  customerId: string;
  threadKey: string;
  author: 'client' | 'studio';
  kind?: 'message' | 'offer_response';
  body: string;
}) {
  assertAnorixDevDb();
  const now = new Date();
  const row = await authDb.inboxMessage.create({
    data: {
      customerId: input.customerId,
      threadKey: input.threadKey,
      author: input.author,
      kind: input.kind || 'message',
      body: input.body,
      // the sender has, by definition, read their own message
      readByClientAt: input.author === 'client' ? now : null,
      readByStudioAt: input.author === 'studio' ? now : null,
    },
  });
  return { id: row.id, body: row.body, at: row.createdAt, atLabel: formatAccountDateTime(row.createdAt) };
}

export async function markThreadReadByClient(customerId: string, threadKey: string) {
  assertAnorixDevDb();
  await authDb.inboxMessage.updateMany({
    where: { customerId, threadKey, author: 'studio', readByClientAt: null },
    data: { readByClientAt: new Date() },
  });
}

