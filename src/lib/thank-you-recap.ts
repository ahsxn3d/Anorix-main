import authDb from '@/lib/auth-db';
import { formatCentsRange } from '@/lib/estimate-engine';
import { assertAnorixDevDb, asSelections } from '@/lib/quote-requests';
import {
  emailsMatch,
  isRecordId,
  verifyThankYouAccess,
  type ThankYouFromKind,
} from '@/lib/thank-you-access';

export type BriefRecap = {
  kind: 'brief';
  package?: string;
  pages?: string;
  addOns?: string;
  notes?: string;
};

export type EstimateRecap = {
  kind: 'estimate';
  lines: { id: string; label: string; amount: string }[];
  total: string | null;
  emptyCopy: string | null;
  partial: boolean;
};

export type ContactRecap = {
  kind: 'contact';
  subject?: string;
  firstLine?: string;
};

export type ThankYouRecap = BriefRecap | EstimateRecap | ContactRecap;

function lineOf(message: string, prefix: string): string {
  const re = new RegExp(`^${prefix}\\s*:\\s*(.+)$`, 'im');
  const m = (message || '').match(re);
  return (m?.[1] || '').trim();
}

function notesFromBriefMessage(message: string): string {
  let body = (message || '').replace(/^Package:\s*[^\n]*\n+/, '').trim();
  const cut = body.search(/\n--- Brief ---\n/);
  if (cut >= 0) body = body.slice(0, cut).trim();
  const meta = /^(Type|Package|Suggested package|Scope|Features|Add-ons|Stack|Design|Timeline|Budget|Request|Offer|Estimate range)\s*:/i;
  return body.split(/\r?\n/).filter((line) => line.trim() && !meta.test(line.trim())).join('\n').trim();
}

function firstLineOf(message: string): string {
  const body = (message || '').split(/\n--- Brief ---\n/)[0] || '';
  const line = body.split(/\r?\n/).map((s) => s.trim()).find(Boolean) || '';
  return line.slice(0, 240);
}

function contactToBrief(row: { projectType: string | null; budget: string | null; timeline: string | null; message: string }): BriefRecap | null {
  const pkg = (row.projectType || '').trim();
  const pages = lineOf(row.message, 'Scope');
  const addOns = lineOf(row.message, 'Add-ons') || lineOf(row.message, 'Features');
  const notes = notesFromBriefMessage(row.message);
  const recap: BriefRecap = { kind: 'brief' };
  if (pkg && pkg !== 'General Inquiry') recap.package = pkg;
  if (pages) recap.pages = pages;
  if (addOns) recap.addOns = addOns;
  if (notes && notes !== recap.package) recap.notes = notes;
  if (!recap.package && !recap.pages && !recap.addOns && !recap.notes) return null;
  return recap;
}

function contactToMessage(row: { projectType: string | null; message: string }): ContactRecap | null {
  const subject = (row.projectType || '').trim();
  const firstLine = firstLineOf(row.message);
  const recap: ContactRecap = { kind: 'contact' };
  if (subject && subject !== 'General Inquiry') recap.subject = subject;
  if (firstLine) recap.firstLine = firstLine;
  if (!recap.subject && !recap.firstLine) return null;
  return recap;
}

function quoteToEstimate(row: { selections: unknown }): EstimateRecap | null {
  const sel = asSelections(row.selections);
  const est = sel?.estimate;
  if (!est) return null;
  const lines = (est.lines || []).map((l) => ({
    id: l.id,
    label: l.label,
    amount: l.included ? 'Included' : (formatCentsRange(l.minCents, l.maxCents) || 'TBD'),
  }));
  return {
    kind: 'estimate',
    lines,
    total: formatCentsRange(est.minCents, est.maxCents),
    emptyCopy: est.emptyCopy,
    partial: Boolean(est.partial),
  };
}

async function loadOwnedContact(id: string, email: string | null, viaToken: boolean) {
  assertAnorixDevDb();
  const row = await authDb.contactSubmission.findUnique({
    where: { id },
    select: { id: true, email: true, projectType: true, budget: true, timeline: true, message: true },
  });
  if (!row) return null;
  if (viaToken) {
    // Token is enough for a guest. If someone else is signed in, do not show it.
    if (email && !emailsMatch(email, row.email)) return null;
    return row;
  }
  if (!emailsMatch(email, row.email)) return null;
  return row;
}

async function loadOwnedQuote(id: string, email: string | null, viaToken: boolean) {
  assertAnorixDevDb();
  const row = await authDb.quoteRequest.findUnique({
    where: { id },
    select: { id: true, email: true, selections: true },
  });
  if (!row) return null;
  if (viaToken) {
    if (email && !emailsMatch(email, row.email)) return null;
    return row;
  }
  if (!emailsMatch(email, row.email)) return null;
  return row;
}

/**
 * Load a recap only when the signed-in session owns the row, or when a
 * short-lived signed token for that same record is valid. Guessable ids
 * alone never reveal another person's data.
 */
export async function loadThankYouRecap(opts: {
  from: ThankYouFromKind | 'default';
  id?: string | null;
  token?: string | null;
  email?: string | null;
}): Promise<ThankYouRecap | null> {
  const from = opts.from;
  if (from === 'default') return null;

  const signed = verifyThankYouAccess(opts.token);
  const tokenOk = Boolean(signed && signed.from === from && isRecordId(signed.id));
  const sessionOk = Boolean(opts.email && isRecordId(opts.id));

  let id: string | null = null;
  let viaToken = false;
  if (sessionOk && isRecordId(opts.id)) {
    id = opts.id;
  } else if (tokenOk && signed) {
    id = signed.id;
    viaToken = true;
  }
  if (!id) return null;

  try {
    if (from === 'estimate') {
      const row = await loadOwnedQuote(id, opts.email || null, viaToken);
      return row ? quoteToEstimate(row) : null;
    }
    const row = await loadOwnedContact(id, opts.email || null, viaToken);
    if (!row) return null;
    return from === 'brief' ? contactToBrief(row) : contactToMessage(row);
  } catch (err) {
    console.error('[thank-you recap]', (err as Error).message);
    return null;
  }
}
