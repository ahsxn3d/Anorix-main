import React from 'react';
import type { Metadata } from 'next';
import { LegalPage } from '@/views/LegalPage';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Refund & Milestone Policy | Anorix Studio',
  description: 'Clear 50/50 milestone billing, deposit terms, and refund commitments for Anorix Studio projects.',
};

export default function RefundsPage() {
  return (
    <LegalPage
      kicker="Refunds & Milestones"
      title="Clear 50/50 milestones."
      accent="milestones."
      intro="How deposits, milestone approvals, cancellations, and refunds work on every fixed-quote project at Anorix Studio."
      updated="Dec 22, 2026"
      sections={[
        {
          title: '50/50 milestone structure',
          body: [
            'Every fixed-scope project is split into two equal milestones: 50% upfront to lock your studio slot and start production, and 50% upon final staging approval before production launch and full code handover.',
            'For larger custom systems, milestones may be split into three written phases in your quote before any payment is made.',
          ],
        },
        {
          title: 'Before work begins',
          body: [
            'Nothing is charged when you submit a brief or request a quote. If you pay the initial 50% deposit and cancel before design or engineering work has started, you receive a full refund minus any non-refundable payment processor fees.',
          ],
        },
        {
          title: 'Once production is underway',
          body: [
            'You receive live preview links throughout the build so you can review progress openly. If you choose to pause or cancel mid-project, the initial deposit covers the design, architecture, and engineering time already delivered, and any completed assets are handed over cleanly.',
            'The final 50% milestone is only billed once you review the staging build against the agreed written scope.',
          ],
        },
        {
          title: 'Care plans & recurring work',
          body: [
            'Monthly Care plans can be paused or cancelled before the next billing cycle with zero lock-in. Already-completed monthly cycles are non-refundable.',
          ],
        },
        {
          title: 'Disputes & direct resolution',
          body: [
            'If something in a delivered milestone does not match the agreed scope, I fix it directly at no extra charge before final sign-off. Reach me anytime through the contact form.',
          ],
        },
      ]}
    />
  );
}
