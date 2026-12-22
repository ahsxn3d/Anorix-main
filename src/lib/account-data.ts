import type { CustomerOrder, Invoice, ProjectFile, OrderTimelineStep } from '@prisma/client';
import authDb from '@/lib/auth-db';
import { getTiers } from '@/lib/cms';
import { displayStatus } from '@/lib/invoices';
import { ORDER_STEPS, type OrderView } from '@/components/account/OrderDetail';
import type { OrderRowData } from '@/components/account/OrderList';
import type { Delivery } from '@/components/account/FilesView';
import type { FileNode } from '@/components/account/FileTree';

export const TIMELINE_STEPS: OrderTimelineStep[] = [
  'BRIEF_RECEIVED',
  'QUOTE_INVOICE',
  'PAID',
  'IN_BUILD',
  'REVIEW',
  'DELIVERED',
];

const DATE_FMT: Intl.DateTimeFormatOptions = {
  timeZone: 'Asia/Karachi',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
};

export function timelineIndex(step: OrderTimelineStep | string | null | undefined): number {
  const i = TIMELINE_STEPS.indexOf(step as OrderTimelineStep);
  return i < 0 ? 0 : i;
}

export function timelineLabel(step: OrderTimelineStep | string | null | undefined): string {
  return ORDER_STEPS[timelineIndex(step)];
}

export const FILTER_BY_STEP: Record<OrderTimelineStep, string> = {
  BRIEF_RECEIVED: 'brief',
  QUOTE_INVOICE: 'quote',
  PAID: 'paid',
  IN_BUILD: 'build',
  REVIEW: 'review',
  DELIVERED: 'delivered',
};

export function formatAccountDate(value: Date | string | null | undefined): string {
  if (!value) return '';
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', DATE_FMT).format(d);
}

export function formatMoney(cents: number, currency: string): string {
  const code = (currency || 'USD').toUpperCase();
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: code }).format(cents / 100);
  } catch {
    return `${(cents / 100).toFixed(2)} ${code}`;
  }
}

export function formatBytes(n: number): string {
  if (!Number.isFinite(n) || n < 0) return '';
  if (n < 1024) return `${Math.round(n)} B`;
  const kb = n / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  const mb = kb / 1024;
  return `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`;
}

export function packageNameFor(tierId: string, tiers: { id: string; name: string }[]): string {
  return tiers.find((t) => t.id === tierId)?.name || tierId;
}

function orderTitle(summary: string | null | undefined): string {
  const s = (summary || '').trim().split('\n')[0]?.trim() || '';
  if (!s) return 'Order';
  return s.length > 80 ? `${s.slice(0, 77)}…` : s;
}

function nextStepLabel(step: OrderTimelineStep | string | null | undefined): string | null {
  const i = timelineIndex(step);
  if (i >= ORDER_STEPS.length - 1) return 'This order has been delivered.';
  return ORDER_STEPS[i + 1];
}

type OrderWithInvoice = CustomerOrder & { invoice: Invoice | null };

export function mapInvoice(inv: Invoice) {
  return {
    id: inv.id,
    number: inv.number,
    statusLabel: displayStatus(inv),
    title: inv.title,
    amountLabel: typeof inv.amountCents === 'number' ? formatMoney(inv.amountCents, inv.currency) : null,
  };
}

export function mapOrderRow(order: OrderWithInvoice, tiers: { id: string; name: string }[]): OrderRowData {
  return {
    id: order.id,
    title: orderTitle(order.summary),
    packageName: packageNameFor(order.packageTier, tiers),
    statusLabel: timelineLabel(order.timelineStep),
    updatedLabel: formatAccountDate(order.updatedAt),
    step: FILTER_BY_STEP[order.timelineStep] || 'brief',
  };
}

export function mapOrderView(order: OrderWithInvoice, tiers: { id: string; name: string }[]): OrderView {
  const invoices = order.invoice ? [mapInvoice(order.invoice)] : [];
  return {
    id: order.id,
    packageName: packageNameFor(order.packageTier, tiers),
    statusLabel: timelineLabel(order.timelineStep),
    openedLabel: formatAccountDate(order.createdAt),
    currentStep: timelineIndex(order.timelineStep),
    nextStep: nextStepLabel(order.timelineStep),
    invoices,
  };
}

export function filesToTree(rows: ProjectFile[]): FileNode[] {
  type Folder = FileNode & { children: FileNode[] };
  const root: FileNode[] = [];
  const folders = new Map<string, Folder>();

  const ensureFolder = (segments: string[]): Folder | null => {
    if (!segments.length) return null;
    let parent = root;
    let acc = '';
    let last: Folder | null = null;
    for (const seg of segments) {
      acc = acc ? `${acc}/${seg}` : seg;
      let folder = folders.get(acc);
      if (!folder) {
        folder = { id: `dir:${acc}`, name: seg, kind: 'folder', children: [] };
        folders.set(acc, folder);
        parent.push(folder);
      }
      last = folder;
      parent = folder.children;
    }
    return last;
  };

  for (const row of rows) {
    const raw = (row.path || '').replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
    const parts = raw ? raw.split('/').filter(Boolean) : [];
    const folderParts = parts.length && parts[parts.length - 1] === row.name ? parts.slice(0, -1) : parts;
    const parent = ensureFolder(folderParts);
    const when = formatAccountDate(row.deliveredAt || row.createdAt);
    const node: FileNode = {
      id: row.id,
      name: row.name,
      kind: 'file',
      size: formatBytes(row.size),
      date: when,
    };
    (parent ? parent.children : root).push(node);
  }
  return root;
}

export function deliveryHistory(rows: ProjectFile[]): Delivery[] {
  return [...rows]
    .sort((a, b) => {
      const at = (a.deliveredAt || a.createdAt).getTime();
      const bt = (b.deliveredAt || b.createdAt).getTime();
      return bt - at;
    })
    .map((row) => ({
      id: row.id,
      label: row.path && row.path !== row.name ? `${row.path.replace(/\\/g, '/').replace(/\/+$/, '')}/${row.name}`.replace(/\/+/g, '/') : row.name,
      when: formatAccountDate(row.deliveredAt || row.createdAt),
    }));
}

export function latestDelivery(rows: ProjectFile[]): { label: string; when: string } | null {
  const log = deliveryHistory(rows);
  return log[0] ? { label: log[0].label, when: log[0].when } : null;
}

export async function loadTiers() {
  const tiers = await getTiers();
  return tiers.map((t) => ({ id: t.id, name: t.name }));
}

export async function getCustomerOrders(customerId: string) {
  return authDb.customerOrder.findMany({
    where: { customerId },
    orderBy: { updatedAt: 'desc' },
    include: { invoice: true },
  });
}

export async function getCustomerOrder(customerId: string, id: string) {
  return authDb.customerOrder.findFirst({
    where: { id, customerId },
    include: { invoice: true },
  });
}

export async function getCustomerFiles(customerId: string, orderId?: string | null) {
  return authDb.projectFile.findMany({
    where: { customerId, ...(orderId ? { orderId } : {}) },
    orderBy: { createdAt: 'desc' },
  });
}

export function pickCurrentOrder<T extends { timelineStep: OrderTimelineStep; updatedAt: Date }>(orders: T[]): T | null {
  return orders.find((o) => o.timelineStep !== 'DELIVERED') || orders[0] || null;
}

export type InvoiceView = {
  id: string;
  number: string;
  title?: string | null;
  statusLabel: string;
  amountLabel: string | null;
  issuedLabel: string;
  paid: boolean;
  orderId?: string | null;
};

export function mapInvoiceView(inv: Invoice): InvoiceView {
  const statusLabel = displayStatus(inv);
  return {
    id: inv.id,
    number: inv.number,
    title: inv.title,
    statusLabel,
    amountLabel: typeof inv.amountCents === 'number' ? formatMoney(inv.amountCents, inv.currency) : null,
    issuedLabel: formatAccountDate(inv.issuedAt),
    paid: inv.status === 'paid' || statusLabel === 'paid',
    orderId: inv.orderId,
  };
}

export async function getCustomerInvoices(customerId: string) {
  return authDb.invoice.findMany({
    where: {
      OR: [
        { customerId },
        { order: { customerId } },
      ],
    },
    orderBy: { issuedAt: 'desc' },
  });
}
