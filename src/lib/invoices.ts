import prisma from '@/lib/prisma';

export type LineItem = { desc: string; qty: number; unitCents: number };

/** next free ANX-YYYY-NNNN number (highest of this year + 1) */
export async function nextInvoiceNumber() {
  const y = new Date().getFullYear();
  const last = await prisma.invoice.findFirst({ where: { number: { startsWith: `ANX-${y}-` } }, orderBy: { number: 'desc' }, select: { number: true } });
  const n = last ? Number(last.number.split('-')[2]) || 0 : 0;
  return `ANX-${y}-${String(n + 1).padStart(4, '0')}`;
}

/** what the client sees: legacy open = sent; a sent invoice past its due date shows as overdue */
export function displayStatus(i: { status: string; dueAt: Date | string | null }) {
  const s = i.status === 'open' ? 'sent' : i.status;
  if (s === 'sent' && i.dueAt && new Date(i.dueAt).getTime() < Date.now()) return 'overdue';
  return s;
}
