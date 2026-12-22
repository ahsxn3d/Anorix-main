/** Short-lived inbox presence (typing / recording / attaching).
 *  Process-local memory, same pattern as the rate limiter. Entries expire in 6s.
 *  No database table: a multi-instance deploy would need shared storage later.
 */
export type InboxPresenceKind = 'typing' | 'recording' | 'attaching';
export type InboxPresenceActor = 'client' | 'studio';

export const PRESENCE_TTL_MS = 6000;

const KINDS: InboxPresenceKind[] = ['typing', 'recording', 'attaching'];

type Entry = { kind: InboxPresenceKind; at: number };

const g = globalThis as unknown as { anorixInboxPresence?: Map<string, Entry> };

function store() {
  if (!g.anorixInboxPresence) g.anorixInboxPresence = new Map();
  return g.anorixInboxPresence;
}

function key(customerId: string, threadKey: string, actor: InboxPresenceActor) {
  return `${customerId}:${threadKey}:${actor}`;
}

export function isPresenceKind(v: unknown): v is InboxPresenceKind {
  return typeof v === 'string' && (KINDS as string[]).includes(v);
}

export function setPresence(customerId: string, threadKey: string, actor: InboxPresenceActor, kind: InboxPresenceKind) {
  store().set(key(customerId, threadKey, actor), { kind, at: Date.now() });
}

export function clearPresence(customerId: string, threadKey: string, actor: InboxPresenceActor) {
  store().delete(key(customerId, threadKey, actor));
}

export function getPresence(customerId: string, threadKey: string, actor: InboxPresenceActor): InboxPresenceKind | null {
  const row = store().get(key(customerId, threadKey, actor));
  if (!row) return null;
  if (Date.now() - row.at > PRESENCE_TTL_MS) {
    store().delete(key(customerId, threadKey, actor));
    return null;
  }
  return row.kind;
}
