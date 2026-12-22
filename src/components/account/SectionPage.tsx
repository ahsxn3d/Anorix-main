import React from 'react';
import { EmptyState, SectionHead } from './EmptyState';

export const SectionPage: React.FC<{
  title: string;
  lede: string;
  emptyTitle: string;
  emptyBody: string;
  action?: { href: string; label: string; nori?: string };
  toolbar?: React.ReactNode;
  nori?: string;
}> = ({ title, lede, emptyTitle, emptyBody, action, toolbar, nori }) => (
  <div className="cd-section">
    <SectionHead title={title} lede={lede} />
    {toolbar}
    <EmptyState title={emptyTitle} body={emptyBody} action={action} nori={nori} />
  </div>
);
