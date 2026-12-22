import prisma from '@/lib/prisma';

/** Studio notification (dashboard bell). Never throws: a failed notification must not break checkout or messaging. */
export async function notify(kind: 'order' | 'payment' | 'invoice_request' | 'message', title: string, body?: string, href?: string) {
  try { await prisma.notification.create({ data: { kind, title, body: body?.slice(0, 500), href } }); } catch { /* ignore */ }
}
