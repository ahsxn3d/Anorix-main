import React from 'react';
import { seoMetadata } from '@/lib/cms';
import { LegalPage } from '@/views/LegalPage';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export async function generateMetadata() { return seoMetadata('/privacy'); }

export default function PrivacyPage() {
  return (
    <LegalPage
      kicker="Privacy"
      title="Privacy commitments."
      accent="commitments."
      intro="How I treat the information you share with this studio. I am Ahsan. I read the messages myself."
      updated="Nov 25, 2026"
      sections={[
        {
          title: 'What I collect',
          body: [
            'If you use the contact brief form, I collect the name, email, company, project type, budget, timeline, and message you choose to send, plus the page you came from if it is included. That is so I can reply and, if we work together, do the work.',
          ],
        },
        {
          title: 'What the site stores in your browser',
          body: [
            'The site does not set sales or advertising cookies. It does use a few keys in your browser so the site can remember a preference during your visit:',
            'localStorage: ah-theme (colour theme), and anx-country if a checkout country picker is opened.',
            'sessionStorage: ah-intro-seen (so the intro is not replayed in the same visit) and the sound choice you make on the intro.',
          ],
        },
        {
          title: 'How it is used',
          body: [
            'I use a brief only to reply, send a quote, and deliver a project we agreed. I do not sell your information, and I will not add you to a mailing list unless you ask.',
          ],
        },
        {
          title: 'How to reach me',
          body: [
            'Questions about your data: ahsxn3d@gmail.com, or the contact form.',
          ],
        },
      ]}
    />
  );
}
