import React from 'react';
import { seoMetadata } from '@/lib/cms';
import { LegalPage } from '@/views/LegalPage';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export async function generateMetadata() { return seoMetadata('/terms'); }

export default function TermsPage() {
  return (
    <LegalPage
      kicker="Terms"
      title="How a project works."
      accent="works."
      intro="Plain terms for using this site and, if we agree, for working together. A signed quote can add project-specific detail."
      updated="Nov 25, 2026"
      sections={[
        {
          title: 'This website',
          body: [
            'anorix.dev is my studio site. You may read it, share it, and contact me through it. Please do not scrape it in a way that harms the service, or present this site’s design as your own product.',
          ],
        },
        {
          title: 'Fixed quotes',
          body: [
            'A project starts only after we agree a written scope and a fixed price. Prices on the pricing page are starting points, not a contract.',
          ],
        },
        {
          title: 'Code ownership',
          body: [
            'When the work is delivered and paid in full, you own the code and the accounts I handed over, unless the quote says otherwise (for example, a third-party license).',
          ],
        },
        {
          title: 'Revisions',
          body: [
            'Revision rounds are whatever the quote says. Work outside that scope is a new, agreed price.',
          ],
        },
        {
          title: 'No extra promises',
          body: [
            'I do not guarantee search rankings, traffic, revenue, or any particular business result.',
          ],
        },
        {
          title: 'Contact',
          body: [
            'Questions about these terms: ahsxn3d@gmail.com, or the contact form.',
          ],
        },
      ]}
    />
  );
}
