import React from 'react';
import Link from 'next/link';
import { Btn } from '@/components/v6/r3/ui';
import { greetingFor, todayLabel } from './greeting';
import type { AccountPerson } from './AccountShell';
import { FileTree, type FileNode } from './FileTree';
import { ORDER_STEPS, type OrderView } from './OrderDetail';

const RING = 2 * Math.PI * 66;
const STATUS_NORI = 'cd-status';

export const Overview: React.FC<{
  me: AccountPerson;
  currentOrder?: OrderView | null;
  /** True when the client has sent a brief but may not have an order yet. */
  hasBrief?: boolean;
  files?: FileNode[] | null;
}> = ({ me, currentOrder, hasBrief, files }) => {
  const hello = greetingFor(me.name);
  const today = todayLabel();
  const briefOnly = !currentOrder && Boolean(hasBrief);
  const step = typeof currentOrder?.currentStep === 'number' ? currentOrder.currentStep : (briefOnly ? 0 : null);
  const ringLen = step == null ? 0 : ((step + 1) / ORDER_STEPS.length) * RING;
  const projectLabel = currentOrder
    ? (currentOrder.packageName || currentOrder.statusLabel || 'In progress')
    : (briefOnly ? 'Brief received' : 'No project in progress');
  const trackerTitle = currentOrder
    ? (currentOrder.packageName || currentOrder.statusLabel || 'Current order')
    : (briefOnly ? 'Brief received' : 'No orders yet');

  return (
    <div className="cd-over">
      <section className="cd-hero ax-glass" data-nori="cd-hello">
        <div className="cd-hero-copy">
          <p className="cd-kicker">Overview</p>
          <h1 className="cd-hello">{hello}</h1>
          <p className="cd-date">{today}</p>
          <div className="cd-actions">
            <span className="cd-nori" data-nori="cd-brief"><Btn href="/account/brief" label="Start a brief" variant="cream" size="sm" /></span>
            <span className="cd-nori" data-nori="cd-packages-go"><Btn href="/account/packages" label="See packages" variant="ghost" size="sm" /></span>
            <span className="cd-nori" data-nori="cd-meeting-go"><Btn href="/account/meetings" label="Book a meeting" variant="ghost" size="sm" /></span>
            <span className="cd-nori" data-nori="cd-inbox-go"><Btn href="/account/inbox" label="Inbox" variant="ghost" size="sm" /></span>
          </div>
        </div>
      </section>

      <div className="cd-grid">
        <article className="cd-card ax-glass cd-ring-card" data-nori={STATUS_NORI}>
          <p className="cd-kicker">Current project</p>
          <div className="cd-ring-wrap">
            <svg className="cd-ring" viewBox="0 0 160 160" aria-hidden="true">
              <circle className="cd-ring-track" cx="80" cy="80" r="66" />
              <circle className="cd-ring-arc" cx="80" cy="80" r="66" style={{ strokeDasharray: `${ringLen} ${RING}` }} />
            </svg>
            <div className="cd-ring-core">
              <span>{projectLabel}</span>
            </div>
          </div>
          <span className="cd-nori" data-nori={currentOrder ? 'cd-orders-view' : 'cd-brief'}>
            {currentOrder ? (
              <Btn href={`/account/orders/${currentOrder.id}`} label="View order" variant="cream" size="sm" />
            ) : (
              <Btn href="/account/brief" label={briefOnly ? 'View brief' : 'Start a brief'} variant="cream" size="sm" />
            )}
          </span>
        </article>

        <article className="cd-card ax-glass cd-track-card" data-nori={STATUS_NORI}>
          <div className="cd-card-top">
            <div>
              <p className="cd-kicker">Order tracker</p>
              <h2>{trackerTitle}</h2>
            </div>
            <Link href="/account/orders" className="cd-quiet" data-nori="cd-orders-view">View orders</Link>
          </div>
          <ol className="cd-track">
            {ORDER_STEPS.map((s, i) => {
              const done = step != null && i <= step;
              const current = step != null && i === step;
              return (
                <li key={s} className={done ? (current ? 'is-on is-now' : 'is-on') : undefined}>
                  <i aria-hidden="true">{i + 1}</i>
                  <span>{s}</span>
                </li>
              );
            })}
          </ol>
          <p className="cd-hint">
            {briefOnly
              ? 'Your brief is in. The studio will come back with a quote.'
              : 'Stages an order will move through, once one is in.'}
          </p>
        </article>
      </div>

      <article className="cd-card ax-glass cd-tree-card" data-nori="cd-files">
        <div className="cd-card-top">
          <div>
            <p className="cd-kicker">Project structure</p>
            <h2>Files</h2>
          </div>
          <Link href="/account/files" className="cd-quiet" data-nori="cd-files">Open files</Link>
        </div>
        <FileTree compact items={files} />
      </article>
    </div>
  );
};
