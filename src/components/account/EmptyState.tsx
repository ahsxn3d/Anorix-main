import React from 'react';
import { Btn } from '@/components/v6/r3/ui';

export const EmptyState: React.FC<{
  title: string;
  body: string;
  action?: { href: string; label: string; nori?: string };
  nori?: string;
}> = ({ title, body, action, nori }) => (
  <div className="cd-empty ax-glass" data-nori={nori}>
    <h2>{title}</h2>
    <p>{body}</p>
    {action ? (
      <span data-nori={action.nori || 'cd-brief'} className="cd-nori">
        <Btn href={action.href} label={action.label} variant="cream" size="sm" />
      </span>
    ) : null}
  </div>
);

export const SectionHead: React.FC<{ title: string; lede?: string }> = ({ title, lede }) => (
  <header className="cd-pagehead">
    <h1>{title}</h1>
    {lede ? <p>{lede}</p> : null}
  </header>
);
