'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { softNavigate } from './navigate';
import { Btn } from '../v6/r3/ui';
import './custom-scope-card.css';

/**
 * Single centered dark-gradient Custom scope card shared by / and /pricing.
 * Passes the user's typed scope cleanly into /contact?package=custom&scope=...
 */
export const CustomScopeCard: React.FC = () => {
  const router = useRouter();
  const [scope, setScope] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = new URLSearchParams({ package: 'custom' });
    if (scope.trim()) {
      q.set('scope', scope.trim());
      q.set('msg', scope.trim());
    }
    softNavigate(`/contact?${q.toString()}`, (h) => router.push(h));
  };

  return (
    <div className="ax-custom-wrap" data-r>
      <article className="ax-custom-card">
        <div className="ax-custom-eyebrow">+ Custom scope</div>
        <h3 className="ax-custom-title">
          Have your own scope or <em>budget?</em>
        </h3>
        <p className="ax-custom-sub">
          Your own mix of pages, features, or timeline — tell me what you need and get one fixed quote before you pay.
        </p>
        <p className="ax-custom-sub">$490 5-day Sprint / Custom Mini-Tools · $99–$150/mo Care Plan</p>
        <form className="ax-custom-form" onSubmit={handleSubmit}>
          <input
            type="text"
            className="ax-custom-input"
            value={scope}
            onChange={(e) => setScope(e.target.value)}
            placeholder="e.g. 5-page SaaS site + dashboard, $4k–$8k..."
            aria-label="Describe your custom project scope or budget"
          />
          <div className="ax-custom-cta">
            <Btn type="submit" label="Ask for a quote" variant="ghost" size="lg" arrow cursor="Quote" />
          </div>
        </form>
      </article>
    </div>
  );
};
