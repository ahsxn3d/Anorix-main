import React from 'react';
import { Btn } from '@/components/v6/r3/ui';
import { EmptyState, SectionHead } from './EmptyState';

export const ORDER_STEPS = [
  'Brief received',
  'Quote/Invoice',
  'Paid',
  'In build',
  'Review',
  'Delivered',
] as const;

export type OrderInvoiceView = {
  id: string;
  number: string;
  statusLabel: string;
  title?: string | null;
  amountLabel?: string | null;
};

export type OrderView = {
  id: string;
  packageName?: string | null;
  statusLabel?: string | null;
  openedLabel?: string | null;
  currentStep?: number | null;
  nextStep?: string | null;
  invoices?: OrderInvoiceView[] | null;
};

export const OrderNotFound: React.FC = () => (
  <div className="cd-order">
    <SectionHead title="Order" lede="The order you opened is not in your account." />
    <EmptyState
      nori="cd-empty-orders"
      title="Order not found"
      body="This link may be out of date, or the order is not on this account. You can go back to your orders list."
      action={{ href: '/account/orders', label: 'Back to orders', nori: 'cd-orders' }}
    />
  </div>
);

export const OrderDetail: React.FC<{
  order?: OrderView | null;
  preview?: boolean;
  tierNames?: string[];
}> = ({ order, preview, tierNames }) => {
  const packageName = order?.packageName || null;
  const statusLabel = order?.statusLabel || null;
  const openedLabel = order?.openedLabel || null;
  const currentStep = typeof order?.currentStep === 'number' ? order.currentStep : null;
  const nextStep = order?.nextStep || null;
  const projectKey = order?.id || (preview ? 'preview' : '');
  const filesHref = projectKey ? `/account/files?project=${encodeURIComponent(projectKey)}` : '/account/files';

  return (
    <div className="cd-order">
      <header className="cd-pagehead">
        <p className="cd-kicker">Order</p>
        <h1>Order</h1>
        <p>
          {preview
            ? 'This is how an order page is laid out. Fields stay empty until a real order is connected.'
            : 'Status, files, invoices and the next step for this piece of work.'}
        </p>
        <span className="cd-nori" data-nori="cd-orders">
          <Btn href="/account/orders" label="Back to orders" variant="ghost" size="sm" />
        </span>
      </header>

      <article className="cd-card ax-glass" data-nori="cd-orders">
        <dl className="cd-kv cd-order-meta">
          <div>
            <dt>Package</dt>
            <dd>{packageName || '—'}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{statusLabel || '—'}</dd>
          </div>
          <div>
            <dt>Opened</dt>
            <dd>{openedLabel || '—'}</dd>
          </div>
        </dl>
        {tierNames?.length ? (
          <p className="cd-hint">Package names come from the site list: {tierNames.join(', ')}.</p>
        ) : null}
      </article>

      <article className="cd-card ax-glass" data-nori="cd-status">
        <div className="cd-card-top">
          <div>
            <p className="cd-kicker">Status</p>
            <h2>Progress</h2>
          </div>
        </div>
        <ol className="cd-track cd-order-track">
          {ORDER_STEPS.map((step, i) => {
            const done = currentStep != null && i <= currentStep;
            const current = currentStep != null && i === currentStep;
            return (
              <li key={step} className={done ? (current ? 'is-on is-now' : 'is-on') : undefined}>
                <i aria-hidden="true">{i + 1}</i>
                <span>{step}</span>
              </li>
            );
          })}
        </ol>
        <p className="cd-hint">Stages an order will move through, once one is in.</p>
      </article>

      <div className="cd-order-grid">
        <article className="cd-card ax-glass" data-nori="cd-files">
          <div className="cd-card-top">
            <div>
              <p className="cd-kicker">Files</p>
              <h2>Project files</h2>
            </div>
          </div>
          <p className="cd-hint">Previews and deliveries for this order will be collected in the files tree, filtered to this project.</p>
          <span className="cd-nori" data-nori="cd-files">
            <Btn href={filesHref} label="Open project files" variant="cream" size="sm" />
          </span>
        </article>

        <article className="cd-card ax-glass" data-nori="cd-invoices">
          <div className="cd-card-top">
            <div>
              <p className="cd-kicker">Invoices</p>
              <h2>Quotes and invoices</h2>
            </div>
          </div>
          {order?.invoices?.length ? (
            <ul className="cd-files-log">
              {order.invoices.map((inv) => (
                <li key={inv.id}>
                  <strong>{inv.title || inv.number}</strong>
                  <span>{[inv.statusLabel, inv.amountLabel].filter(Boolean).join(' · ')}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="cd-hint">Quotes, invoices and receipts for this order will be listed here. Nothing is due right now.</p>
          )}
          <span className="cd-nori" data-nori="cd-invoices">
            <Btn href="/account/invoices" label="View invoices" variant="ghost" size="sm" />
          </span>
        </article>

        <article className="cd-card ax-glass" data-nori="cd-inbox">
          <div className="cd-card-top">
            <div>
              <p className="cd-kicker">Talk</p>
              <h2>Messages and meetings</h2>
            </div>
          </div>
          <p className="cd-hint">Write to the studio or book a review from inside your account.</p>
          <div className="cd-actions">
            <span className="cd-nori" data-nori="cd-inbox-go">
              <Btn href="/account/inbox" label="Open inbox" variant="cream" size="sm" />
            </span>
            <span className="cd-nori" data-nori="cd-meeting-go">
              <Btn href="/account/meetings" label="Book a meeting" variant="ghost" size="sm" />
            </span>
          </div>
        </article>

        <article className="cd-card ax-glass" data-nori="cd-status">
          <div className="cd-card-top">
            <div>
              <p className="cd-kicker">Up next</p>
              <h2>Next step</h2>
            </div>
          </div>
          {nextStep ? (
            <p>{nextStep}</p>
          ) : (
            <p className="cd-hint">The next step will show here once this order is moving.</p>
          )}
        </article>
      </div>
    </div>
  );
};
