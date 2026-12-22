import React from 'react';
import Link from 'next/link';
import { EmptyState, SectionHead } from './EmptyState';
import type { InvoiceView } from '@/lib/account-data';

export const InvoiceList: React.FC<{ invoices?: InvoiceView[] | null }> = ({ invoices }) => {
  const rows = invoices ?? [];

  return (
    <div className="cd-orders">
      <SectionHead
        title="Invoices"
        lede="Quotes, invoices and receipts for your work will be kept here."
      />
      {rows.length ? (
        <ul className="cd-order-list">
          {rows.map((inv) => (
            <li key={inv.id}>
              <article className={`cd-order-row ax-glass cd-inv-row${inv.paid ? ' is-paid' : ''}`} data-nori="cd-invoices">
                {inv.paid ? <span className="cd-paid-stamp" aria-label="Paid">Paid</span> : null}
                <span className="cd-order-row-main">
                  <span className="cd-order-row-title">{inv.title || inv.number}</span>
                </span>
                <span className="cd-order-row-cell">
                  <span className="cd-kicker">Status</span>
                  <span>{inv.statusLabel}</span>
                </span>
                <span className="cd-order-row-cell">
                  <span className="cd-kicker">Amount</span>
                  <span>{inv.amountLabel || '—'}</span>
                </span>
                <span className="cd-order-row-cell">
                  <span className="cd-kicker">Issued</span>
                  <span>{inv.issuedLabel || '—'}</span>
                </span>
                {inv.orderId ? (
                  <span className="cd-order-row-cell">
                    <span className="cd-kicker">Order</span>
                    <Link href={`/account/orders/${inv.orderId}`} className="cd-quiet" data-nori="cd-orders-view">View order</Link>
                  </span>
                ) : null}
              </article>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          nori="cd-empty-invoices"
          title="No invoices yet"
          body="Nothing to settle right now. Invoices will appear here after a quote is agreed."
        />
      )}
    </div>
  );
};
