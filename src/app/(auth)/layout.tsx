import React from 'react';
import { interTight, instrumentSerif } from '@/components/site/fonts';
import { AuthBoot } from '@/views/AuthBoot';
import { OrbBuddy } from '@/components/orb/OrbBuddy';
import { NEX_ENABLED } from '@/config/flags';
import '@/components/site/site.css';
import '@/components/v6/r3.css'; // the site's shared button language (r3-btn)

// Sign-in, sign-up and password pages stand alone (no site header, footer or intro) (Nex is parked for Operation 1, see config/flags.ts).
export const dynamic = 'force-dynamic';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`ah-site ${interTight.variable} ${instrumentSerif.variable}`}>
      <AuthBoot />
      <main className="ah-main">{children}</main>
      {NEX_ENABLED ? <OrbBuddy /> : null}
    </div>
  );
}
