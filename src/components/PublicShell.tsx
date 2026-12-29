'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { usePathname, useRouter } from 'next/navigation';
import { MenuHeader } from './v6/MenuHeader';
import { StatusBanner } from './site/StatusBanner';
import { Footer } from './Footer';
import { SmoothScroll } from './SmoothScroll';
import { RevealObserver } from './site/RevealObserver';
import { CursorChip } from './site/CursorChip';
import { Intro } from './v6/Intro';
import { ContextMenu } from './site/ContextMenu';
import { SiteCursor } from './v6/SiteCursor';
import { CursorFx } from './v6/CursorFx';
import { SfxLayer } from './v6/SfxLayer';
import { softNavigate } from './site/navigate';
import { interTight, instrumentSerif } from './site/fonts';
import { Page } from '../types';
import type { PublicConfig } from '@/lib/cms-types';
import type { DeploymentProduct } from '@/types';
import { NEX_ENABLED } from '@/config/flags';
import './site/site.css';
import './site/roll.css';
import './site/motion.css';
import './site/platform.css';
import './site/theme.css';
import './v6/v6.css';
import './v6/r3.css';
import './v6/r4.css';
import './site/responsive.css';
import './site/craft.css';

// live 3D orb: homepage hero only, loaded after first paint so it never blocks the intro
const HeroOrb = dynamic(() => import('./morph/HeroOrb').then((m) => m.HeroOrb), { ssr: false });
// night scene, dust, and cloud fly-through: homepage hero only, lazy so the intro stays light
const HeroDepth = dynamic(() => import('./site/HeroDepth').then((m) => m.HeroDepth), { ssr: false });
// Nex, the glass orb buddy + site tour: client only, loaded after first paint
const OrbBuddy = dynamic(() => import('./orb/OrbBuddy').then((m) => m.OrbBuddy), { ssr: false });

export const PublicShell: React.FC<{ children: React.ReactNode; site?: PublicConfig; projects?: DeploymentProduct[] }> = ({ children, site, projects = [] }) => {
  const router = useRouter();
  const path = usePathname() || '/';

  const go = (page: Page) => {
    softNavigate(page === 'home' ? '/' : `/${page}`, (h) => router.push(h));
  };

  return (
    <SmoothScroll disabled={path.startsWith('/account')}>
      <div className={`ah-site ${interTight.variable} ${instrumentSerif.variable}`}>
        <div className="ah-grain" aria-hidden="true" />
        <div className="ah-ambient" aria-hidden="true"><i /><i /><b /></div>
        <StatusBanner />
        {path.startsWith('/account') ? null : <MenuHeader site={site} projects={projects} />}
        <main className="ah-main">{children}</main>
        <Footer setCurrentPage={go} site={site} />
        <RevealObserver />
        <CursorChip />
        <SiteCursor />
        <CursorFx />
        <SfxLayer />
        <ContextMenu />
        {path === '/' ? <HeroDepth /> : null}
        {path === '/' ? <HeroOrb /> : null}
        {NEX_ENABLED ? <OrbBuddy /> : null}
        <Intro />
      </div>
    </SmoothScroll>
  );
};

