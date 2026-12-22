import React from 'react';
import Link from 'next/link';
import type { QuoteView } from '@/lib/quote-requests';

export const EstimateHistory: React.FC<{ quotes: QuoteView[] }> = ({ quotes }) => {
  if (!quotes.length) return null;
  return (
    <div className="cd-briefs cd-estimates">
      <h2 className="cd-brief-section">Estimates and quotes</h2>
      <ol className="cd-brief-list">
        {quotes.map((q) => (
          <li key={q.id} className="cd-card ax-glass cd-brief-item">
            <div className="cd-brief-top">
              <p className="cd-brief-status">{q.statusLabel}</p>
              <p className="cd-brief-date">{q.createdLabel}</p>
            </div>
            <h3 className="cd-brief-pkg">{q.intentLabel}</h3>
            <p className="cd-brief-body">{q.rangeLabel}{q.quoteLabel ? ` · Final quote ${q.quoteLabel}` : ''}{q.offerLabel ? ` · Your offer ${q.offerLabel}` : ''}</p>
            {q.path ? <p className="cd-brief-date" style={{ marginTop: 10 }}><Link href={q.path}>Open pinned estimate</Link></p> : null}
          </li>
        ))}
      </ol>
    </div>
  );
};
