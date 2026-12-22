import authDb from '@/lib/auth-db';

const DATE_TIME_FMT: Intl.DateTimeFormatOptions = {
  timeZone: 'Asia/Karachi',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
};

/** Date and time in Asia/Karachi, labelled PKT. */
export function formatAccountDateTime(value: Date | string | null | undefined): string {
  if (!value) return '';
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return `${new Intl.DateTimeFormat('en-GB', DATE_TIME_FMT).format(d)} PKT`;
}

const BRIEF_STATUS: Record<string, string> = {
  NEW: 'New',
  UNREAD: 'Unread',
  QUALIFYING: 'Qualifying',
  PROPOSAL_SENT: 'Proposal sent',
  IN_NEGOTIATION: 'In negotiation',
  WON: 'Won',
  LOST: 'Lost',
  IN_REVIEW: 'In review',
  CONTACTED: 'Contacted',
  CLOSED: 'Closed',
};

export function briefStatusLabel(status: string): string {
  if (BRIEF_STATUS[status]) return BRIEF_STATUS[status];
  const cleaned = status.replace(/_/g, ' ').toLowerCase();
  return cleaned.replace(/\b\w/g, (c) => c.toUpperCase());
}

function briefBody(message: string): string {
  return (message || '').replace(/^Package:\s*[^\n]*\n+/, '').trim();
}

export type BriefView = {
  id: string;
  statusLabel: string;
  createdLabel: string;
  createdAtMs: number;
  projectType: string | null;
  message: string;
};

/**
 * Briefs for a signed-in client, matched by session email.
 * ContactSubmission and QuoteRequest have no customerId column, and we
 * are not adding one. /account/brief writes to ContactSubmission.
 */
export async function getCustomerBriefs(email: string): Promise<BriefView[]> {
  const address = (email || '').trim();
  if (!address) return [];
  const rows = await authDb.contactSubmission.findMany({
    where: { email: { equals: address, mode: 'insensitive' } },
    orderBy: { createdAt: 'desc' },
    take: 20,
  });
  return rows.map((row) => ({
    id: row.id,
    statusLabel: briefStatusLabel(row.status),
    createdLabel: formatAccountDateTime(row.createdAt),
    createdAtMs: row.createdAt.getTime(),
    projectType: row.projectType,
    message: briefBody(row.message),
  }));
}
