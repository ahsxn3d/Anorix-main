'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { softNavigate } from '@/components/site/navigate';
import { Page, DeploymentProduct, ReviewItem, HeroContent, FAQItem } from '../types';
import { PixelBand } from '../components/home5/PixelBand';
import { Faq } from '../components/home5/Faq';
import { useReveal } from '../components/home5/useReveal';
import { Hero, Services, WorkRow, Plans, Brief } from '../components/v6/r3/Home';
import { PlatformsBand } from '../components/v6/PlatformsBand';
import { ScrollPhaseRail, HOME_PHASES } from '../components/site/ScrollPhaseRail';
import { HeroMarquee } from '../components/site/HeroMarquee';
import { ScrollLineReel } from '../components/site/ScrollLineReel';
import { StudioHero } from '../components/site/StudioHero';
import { HeroVariantSwitch, type HeroVariant } from '../components/site/HeroVariantSwitch';
import '../components/site/hero-variants.css';
import { sound } from '../utils/audio';
import { type Tier } from '../lib/pricing';
import type { HomeHero, ServiceItem, PublicConfig } from '../lib/cms-types';
import type { Platform } from '../data/platforms';

import '../components/home/home-system.css';
import '../components/home/home.css';
import './home-upgrade.css';
import '../components/home5/home5.css';

interface HomePageProps {
  setCurrentPage?: (page: Page) => void;
  onSelectProduct?: (product: DeploymentProduct) => void;
  products: DeploymentProduct[];
  reviews?: ReviewItem[];
  tiers: Tier[];
  faqs: FAQItem[];
  heroContent?: HeroContent;
  headlineLine1?: string;
  headlineLine2?: string;
  headlineLine3?: string;
  bioSubtext?: string;
  isLoaded?: boolean;
  hero?: HomeHero;
  services?: ServiceItem[];
  site?: PublicConfig;
  platforms?: Platform[];
  heroVariant?: HeroVariant;
}

export const HomePage: React.FC<HomePageProps> = ({ products, tiers, faqs, heroContent, headlineLine1, headlineLine2, bioSubtext, hero, services, site, platforms = [], heroVariant = 'ribbon' }) => {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const [variant, setVariant] = useState<HeroVariant>(heroVariant);
  useReveal(root);

  useEffect(() => {
    const query = new URLSearchParams(window.location.search).get('hero');
    const next: HeroVariant = query === 'abhay' ? 'abhay' : query === 'ribbon' ? 'ribbon' : heroVariant;
    setVariant(next);
    document.documentElement.dataset.axHero = next;
    window.dispatchEvent(new Event('ah:hero-variant'));
    return () => { delete document.documentElement.dataset.axHero; };
  }, [heroVariant]);

  const chooseHero = (next: HeroVariant) => {
    setVariant(next);
    document.documentElement.dataset.axHero = next;
    const url = new URL(window.location.href);
    url.searchParams.set('hero', next);
    window.history.replaceState(null, '', url);
    window.requestAnimationFrame(() => window.dispatchEvent(new Event('ah:hero-variant')));
  };

  const go = (href: string) => { sound.playPageSwitch(); softNavigate(href, (h) => router.push(h)); };
  const line1 = hero?.headline || headlineLine1 || heroContent?.headlineLine1 || heroContent?.mainHeading || 'Sites that feel';
  const line2 = (hero?.rotatingWords && hero.rotatingWords[0]) || headlineLine2 || heroContent?.headlineLine2 || 'alive.';
  const sub = hero?.subline || bioSubtext || heroContent?.subheading || heroContent?.subtitle || heroContent?.bioSubtext
    || 'I design and build fast, custom websites with motion and 3D for founders and small teams. Remote, worldwide.';

  const hasPlatforms = platforms.some((p) => p.visible === true);

  return (
    <div ref={root} className="ah-home r3-home">
      <ScrollPhaseRail phases={HOME_PHASES} label="Homepage sections" />
      {variant === 'abhay' ? <StudioHero /> : <Hero line1={line1} line2={line2} sub={sub} hero={hero} />}
      <HeroVariantSwitch variant={variant} onChange={chooseHero} />
      <ScrollLineReel />
      <HeroMarquee />
      <Services items={services} />
      {hasPlatforms ? (
        <>
          <PixelBand dir="in" />
          <PlatformsBand items={platforms} />
          <PixelBand dir="out" />
        </>
      ) : null}
      <WorkRow items={products || []} total={products?.length || 0} />
      <PixelBand dir="in" />
      <Plans tiers={tiers} />
      <Faq faqs={faqs || []} onAll={() => go('/faq')} onAsk={() => go('/contact')} />
      <PixelBand dir="out" />
      <Brief email={site?.contactEmail} whatsApp={site?.whatsApp} />
    </div>
  );
};

export default HomePage;
