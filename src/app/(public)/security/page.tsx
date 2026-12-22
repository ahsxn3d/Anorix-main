import React from 'react';
import { seoMetadata } from '@/lib/cms';
import { LegalPage } from '@/views/LegalPage';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export async function generateMetadata() { return seoMetadata('/security'); }

export default function SecurityPage() {
  return (
    <LegalPage
      kicker="Security"
      title="Security commitments."
      accent="commitments."
      intro="How I intend to protect this site, your messages, and any future Anorix products. Written as commitments, not as a certificate I do not have."
      updated="24 November 2026"
      sections={[
        {
          title: 'What I will not claim',
          body: [
            'I will not list ISO, SOC, or “bank-grade” badges I have not earned. I will not publish a made-up uptime number, a 60fps guarantee, or a penetration-test score I have not actually run.',
            'This page is here so you can see the bar I am holding myself to as Anorix goes live.',
          ],
        },
        {
          title: 'The site',
          body: [
            'When anorix.dev is served in production, it will be over HTTPS. I will keep dependencies reasonably up to date and treat secret keys (email, database, sign-in) as secrets — they will not be committed to the public repo.',
            'The contact form is rate-limited so it cannot be used as an open mail relay. I will not expose a public list of other people’s briefs.',
          ],
        },
        {
          title: 'Your messages',
          body: [
            'A brief you send is meant for me. I will not share it with a marketing list or a random third party. If production email is connected, it will go to my inbox; if a database is connected, access stays limited to me.',
            'I will not ask you for a password or a card number through the public contact form. Payments, when they exist for a project, will go through a proper provider we agree in the quote.',
          ],
        },
        {
          title: 'Future accounts and products',
          body: [
            'If a product later has logins, passwords will be hashed, and that product will have its own security notes before anyone is invited to sign up. This page does not claim those accounts already exist.',
            'A client portal is planned for later. It is not part of this site today, so there is no portal login to harden yet.',
          ],
        },
        {
          title: 'If something goes wrong',
          body: [
            'If you find a security issue on anorix.dev, email ahsxn3d@gmail.com with enough detail for me to reproduce it. I will take it seriously and will not treat a good-faith report as a stunt.',
          ],
        },
      ]}
    />
  );
}
