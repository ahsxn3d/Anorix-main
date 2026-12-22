'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { EmptyState, SectionHead } from './EmptyState';
import { AccountSelect } from './AccountSelect';
import { ORDER_STEPS } from './OrderDetail';

export type OrderRowData = {
  id: string;
  title?: string | null;
  packageName?: string | null;
  statusLabel?: string | null;
  updatedLabel?: string | null;
  step?: string | null;
};

const FILTERS: { value: string; label: string }[] = [
  { value: 'all', label: 'All orders' },
  { value: 'brief', label: ORDER_STEPS[0] },
  { value: 'quote', label: ORDER_STEPS[1] },
  { value: 'paid', label: ORDER_STEPS[2] },
  { value: 'build', label: ORDER_STEPS[3] },
  { value: 'review', label: ORDER_STEPS[4] },
  { value: 'delivered', label: ORDER_STEPS[5] },
];

export const OrderRow: React.FC<{
  href: string;
  title?: string | null;
  packageName?: string | null;
  statusLabel?: string | null;
  updatedLabel?: string | null;
}> = ({ href, title, packageName, statusLabel, updatedLabel }) => (
  <Link href={href} className="cd-order-row ax-glass" data-nori="cd-orders-view">
    <span className="cd-order-row-main">
      <span className="cd-order-row-title">{title || 'Order'}</span>
    </span>
    <span className="cd-order-row-cell">
      <span className="cd-kicker">Package</span>
      <span>{packageName || '—'}</span>
    </span>
    <span className="cd-order-row-cell">
      <span className="cd-kicker">Status</span>
      <span>{statusLabel || '—'}</span>
    </span>
    <span className="cd-order-row-cell">
      <span className="cd-kicker">Updated</span>
      <span>{updatedLabel || '—'}</span>
    </span>
  </Link>
);

export const OrderList: React.FC<{
  orders?: OrderRowData[] | null;
  preview?: boolean;
}> = ({ orders, preview }) => {
  const rows = orders ?? [];
  const [filter, setFilter] = useState('all');
  const visible = useMemo(
    () => (filter === 'all' ? rows : rows.filter((row) => row.step === filter)),
    [rows, filter],
  );
  const showLayout = !!preview && rows.length === 0;
  const filteredEmpty = rows.length > 0 && visible.length === 0;

  return (
    <div className="cd-orders">
      <SectionHead
        title="Orders"
        lede="Work you have started with Anorix will show up here, with its stage on the tracker."
      />
      <div className="cd-toolbar">
        <label className="cd-kicker" htmlFor="cd-order-filter">Status</label>
        <AccountSelect
          id="cd-order-filter"
          variant="pill"
          value={filter}
          onChange={setFilter}
          options={FILTERS}
          aria-label="Filter orders by status"
          data-nori="cd-filter"
        />
      </div>
      {visible.length ? (
        <ul className="cd-order-list">
          {visible.map((row) => (
            <li key={row.id}>
              <OrderRow
                href={`/account/orders/${row.id}`}
                title={row.title}
                packageName={row.packageName}
                statusLabel={row.statusLabel}
                updatedLabel={row.updatedLabel}
              />
            </li>
          ))}
        </ul>
      ) : filteredEmpty ? (
        <EmptyState
          nori="cd-empty-orders"
          title="No orders in this stage"
          body="Nothing is on this stage right now. Pick another status, or view all orders."
        />
      ) : showLayout ? (
        <ul className="cd-order-list">
          <li>
            <OrderRow href="/account/orders/preview" title="Order" />
          </li>
        </ul>
      ) : (
        <EmptyState
          nori="cd-empty-orders"
          title="No orders yet"
          body="When a brief is in, the order and its stages will live on this page."
          action={{ href: '/account/brief', label: 'Start a brief', nori: 'cd-brief' }}
        />
      )}
    </div>
  );
};
