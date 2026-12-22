import type { Tier } from '@/lib/pricing';
import { listCustomerMessages, type StoredMessage } from '@/lib/inbox-messages';
import { formatAccountDateTime, getCustomerBriefs, type BriefView } from '@/lib/account-briefs';
import { asSelections, getQuotesByEmail, type QuoteSelections } from '@/lib/quote-requests';
import { formatCentsRange } from '@/lib/estimate-engine';
import { intentLabel, quoteStatusLabel } from '@/lib/estimate-schema';
import {
  SITE_TYPES,
  STACKS,
  DESIGN,
  TIMELINE,
  EXTRAS,
  FEATURES,
  packageLabel,
} from '@/components/v6/r4/brief';

export type InboxOfferStatus = 'pending' | 'changes' | 'accepted' | 'declined' | 'withdrawn';

export type InboxOffer = {
  title: string;
  scope: string[];
  priceLabel: string | null;
  deliveryLabel: string | null;
  revisionsLabel: string | null;
  status: InboxOfferStatus;
  note: string | null;
  estimateHref: string | null;
  sample?: boolean;
  /** Set on real offers: the QuoteRequest the buttons answer, and the amount shown. */
  quoteId?: string;
  amountCents?: number;
};

export type InboxEventKind = 'brief' | 'estimate' | 'meeting' | 'file';

export type InboxMessageItem = {
  id: string;
  kind: 'message';
  author: 'client' | 'studio';
  body: string;
  atLabel: string;
  sortAt?: number;
};

export type InboxEventItem = {
  id: string;
  kind: 'event';
  event: InboxEventKind;
  title: string;
  body?: string;
  href?: string;
  hrefLabel?: string;
  fileName?: string;
  atLabel: string;
  sortAt?: number;
};

export type InboxOfferItem = {
  id: string;
  kind: 'offer';
  offer: InboxOffer;
  atLabel: string;
  sortAt?: number;
};

export type InboxItem = InboxMessageItem | InboxEventItem | InboxOfferItem;

export type InboxThread = {
  id: string;
  title: string;
  preview: string;
  atLabel: string;
  unread: boolean;
  offerChip: string | null;
  items: InboxItem[];
  lastAt?: number;
};

function lab(list: { v: string; l: string }[], v: string | null | undefined) {
  if (!v) return '';
  return list.find((o) => o.v === v)?.l || v;
}

function quoteOfferStatus(status: string): InboxOfferStatus | null {
  if (status === 'QUOTED') return 'pending';
  if (status === 'ACCEPTED') return 'accepted';
  if (status === 'DECLINED') return 'declined';
  if (status === 'REVIEWING') return 'changes';
  return null;
}

export function offerStatusLabel(status: InboxOfferStatus) {
  if (status === 'pending') return 'Pending';
  if (status === 'changes') return 'Asked to change';
  if (status === 'accepted') return 'Accepted';
  if (status === 'declined') return 'Declined';
  return 'Withdrawn';
}

function scopeFromSelections(sel: QuoteSelections, tiers: Tier[]): string[] {
  const out: string[] = [];
  const pkg = sel.packageId ? packageLabel(sel.packageId, tiers) : '';
  if (pkg) out.push(`${pkg} package`);
  if (sel.type) out.push(lab(SITE_TYPES, sel.type));
  out.push(`${sel.pages} page${sel.pages === 1 ? '' : 's'}, ${sel.sections} section${sel.sections === 1 ? '' : 's'} each`);
  const feats = FEATURES.filter((f) => sel.feats.includes(f.v)).map((f) => f.l);
  if (feats.length) out.push(`Features: ${feats.join(', ')}`);
  const extras = EXTRAS.filter((e) => sel.extras.includes(e.v)).map((e) => e.l);
  if (extras.length) out.push(`Add-ons: ${extras.join(', ')}`);
  if (sel.stack) out.push(`Stack: ${lab(STACKS, sel.stack)}`);
  if (sel.design) out.push(`Design: ${lab(DESIGN, sel.design)}`);
  return out;
}

function threadFromQuote(
  row: Awaited<ReturnType<typeof getQuotesByEmail>>[number],
  tiers: Tier[],
): InboxThread {
  const sel = asSelections(row.selections);
  const intent = intentLabel(sel?.intent || 'estimate');
  const pkg = sel?.packageId ? packageLabel(sel.packageId, tiers) : '';
  const title = pkg || intent;
  const atLabel = formatAccountDateTime(row.createdAt);
  const statusLabel = quoteStatusLabel(row.status);
  const range = sel?.estimate
    ? (formatCentsRange(sel.estimate.minCents, sel.estimate.maxCents) || sel.estimate.emptyCopy || 'Estimate range appears once pricing is set')
    : 'Estimate range appears once pricing is set';
  const quoteLabel = sel?.quote ? formatCentsRange(sel.quote.amountCents, sel.quote.amountCents) : null;
  const offerState = sel?.quote ? quoteOfferStatus(row.status) : null;

  const items: InboxItem[] = [
    {
      id: `${row.id}-req`,
      kind: 'event',
      event: sel?.intent === 'estimate' ? 'estimate' : 'brief',
      title: intent,
      body: range,
      href: sel?.publicToken ? `/estimate/${sel.publicToken}` : undefined,
      hrefLabel: sel?.publicToken ? 'Open pinned estimate' : undefined,
      atLabel,
      sortAt: row.createdAt.getTime(),
    },
  ];

  if (sel?.quote && offerState && quoteLabel) {
    items.push({
      id: `${row.id}-offer`,
      kind: 'offer',
      atLabel: sel.quote.adjustedAt ? formatAccountDateTime(sel.quote.adjustedAt) : atLabel,
      sortAt: sel.quote.adjustedAt ? Date.parse(sel.quote.adjustedAt) || row.createdAt.getTime() : row.createdAt.getTime(),
      offer: {
        title,
        scope: scopeFromSelections(sel, tiers),
        priceLabel: quoteLabel,
        deliveryLabel: sel.timeline ? lab(TIMELINE, sel.timeline) : null,
        revisionsLabel: null,
        status: offerState,
        note: sel.quote.note || null,
        estimateHref: sel.publicToken ? `/estimate/${sel.publicToken}` : null,
        quoteId: row.id,
        amountCents: sel.quote.amountCents,
      },
    });
  }

  return {
    id: `quote-${row.id}`,
    title,
    preview: quoteLabel ? `Final quote ${quoteLabel}` : `${intent} · ${statusLabel}`,
    atLabel,
    unread: false,
    offerChip: offerState ? offerStatusLabel(offerState) : statusLabel,
    items,
    lastAt: row.createdAt.getTime(),
  };
}

function threadFromBrief(brief: BriefView): InboxThread {
  const title = brief.projectType || 'Brief';
  const snippet = (brief.message || '').replace(/\s+/g, ' ').trim();
  return {
    id: `brief-${brief.id}`,
    title,
    preview: snippet ? (snippet.length > 80 ? `${snippet.slice(0, 77)}…` : snippet) : 'Brief received',
    atLabel: brief.createdLabel,
    unread: false,
    offerChip: brief.statusLabel || null,
    items: [
      {
        id: `brief-${brief.id}-ev`,
        kind: 'event',
        event: 'brief',
        title: 'Brief received',
        body: snippet || undefined,
        atLabel: brief.createdLabel,
        sortAt: brief.createdAtMs,
      },
    ],
    lastAt: brief.createdAtMs,
  };
}

function withMessages(thread: InboxThread, all: StoredMessage[]): InboxThread {
  const mine = all.filter((m) => m.threadKey === thread.id);
  if (!mine.length) return thread;
  const msgItems: InboxMessageItem[] = mine.map((m) => ({
    id: m.id,
    kind: 'message',
    author: m.author,
    body: m.body,
    atLabel: formatAccountDateTime(m.at),
    sortAt: m.at.getTime(),
  }));
  const items = [...thread.items, ...msgItems].sort((x, y) => (x.sortAt ?? 0) - (y.sortAt ?? 0));
  const last = mine[mine.length - 1];
  const snippet = last.body.replace(/\s+/g, ' ').trim();
  const clipped = snippet.length > 80 ? `${snippet.slice(0, 77)}…` : snippet;
  return {
    ...thread,
    items,
    preview: last.author === 'client' ? `You: ${clipped}` : clipped,
    atLabel: formatAccountDateTime(last.at),
    unread: mine.some((m) => m.author === 'studio' && !m.readByClient),
    lastAt: last.at.getTime(),
  };
}

/** The signed-in client's threads: their briefs and quote requests, plus the messages sent in each. */
export async function getInboxThreads(email: string, tiers: Tier[], customerId?: string): Promise<InboxThread[]> {
  const address = (email || '').trim();
  if (!address) return [];
  const [quotes, briefs, messages] = await Promise.all([
    getQuotesByEmail(address),
    getCustomerBriefs(address),
    customerId ? listCustomerMessages(customerId) : Promise.resolve([] as StoredMessage[]),
  ]);
  return [...quotes.map((row) => threadFromQuote(row, tiers)), ...briefs.map(threadFromBrief)]
    .map((t) => withMessages(t, messages))
    .sort((x, y) => (y.lastAt ?? 0) - (x.lastAt ?? 0));
}

/** Labelled sample content for /account/inbox?preview=1. Never mixed into the real inbox. */
export function sampleInboxThreads(): InboxThread[] {
  return [
    {
      id: 'sample-studio',
      title: 'Anorix',
      preview: 'Here’s a custom offer for the landing page.',
      atLabel: 'Today, 4:12 PM PKT',
      unread: true,
      offerChip: 'Pending',
      items: [
        {
          id: 's-brief',
          kind: 'event',
          event: 'brief',
          title: 'Brief received',
          body: 'A sample brief for a marketing landing page, used only to show this layout.',
          atLabel: 'Today, 2:04 PM PKT',
        },
        {
          id: 's-est',
          kind: 'event',
          event: 'estimate',
          title: 'Pinned estimate',
          body: 'The estimate link would open here once a real request is saved.',
          href: '/account/brief',
          hrefLabel: 'View brief page',
          atLabel: 'Today, 2:05 PM PKT',
        },
        {
          id: 's-c1',
          kind: 'message',
          author: 'client',
          body: 'Hi — I’d like a marketing landing page with a clear offer and a contact form. This is sample text, not a real message.',
          atLabel: 'Today, 2:10 PM PKT',
        },
        {
          id: 's-meet',
          kind: 'event',
          event: 'meeting',
          title: 'Meeting',
          body: 'A booked review would show up in the thread like this.',
          href: '/account/meetings',
          hrefLabel: 'Book a meeting',
          atLabel: 'Today, 3:40 PM PKT',
        },
        {
          id: 's-file',
          kind: 'event',
          event: 'file',
          title: 'File',
          fileName: 'sample-brief.pdf',
          body: 'Sample file chip — not a real delivery.',
          atLabel: 'Today, 3:41 PM PKT',
        },
        {
          id: 's-m2',
          kind: 'message',
          author: 'studio',
          body: 'Here’s a custom offer for the landing page. This whole thread is a sample layout, not a real quote.',
          atLabel: 'Today, 4:12 PM PKT',
        },
        {
          id: 's-offer',
          kind: 'offer',
          atLabel: 'Today, 4:12 PM PKT',
          offer: {
            title: 'Marketing landing page',
            scope: [
              'One landing page, four sections',
              'Contact form and mobile layout',
              'Copy laid out from your brief',
            ],
            priceLabel: 'Sample only',
            deliveryLabel: 'Sample · not a real timeline',
            revisionsLabel: 'Sample · not a real revision count',
            status: 'pending',
            note: 'Sample offer for layout review. This is not a quote and not a price.',
            estimateHref: null,
            sample: true,
          },
        },
      ],
    },
    {
      id: 'sample-quiet',
      title: 'Care plan question',
      preview: 'You: Thanks, I’ll read the packages first.',
      atLabel: 'Yesterday, 6:20 PM PKT',
      unread: false,
      offerChip: null,
      items: [
        {
          id: 'q1',
          kind: 'message',
          author: 'client',
          body: 'Do you also look after the site after launch? Sample message only.',
          atLabel: 'Yesterday, 6:02 PM PKT',
        },
        {
          id: 'q2',
          kind: 'message',
          author: 'studio',
          body: 'Yes — care plans will live under Packages when that step is built. This is sample text.',
          atLabel: 'Yesterday, 6:18 PM PKT',
        },
        {
          id: 'q3',
          kind: 'message',
          author: 'client',
          body: 'Thanks, I’ll read the packages first.',
          atLabel: 'Yesterday, 6:20 PM PKT',
        },
      ],
    },
  ];
}
