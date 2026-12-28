import React from 'react';
import { getFaqs, getHomeHero, getPlatforms, getPublishedProjects, getServices, getSiteConfig, seoMetadata, getTiers } from '@/lib/cms';
import { HomePage } from '@/views/HomePage';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export async function generateMetadata() { return seoMetadata('/'); }

export default async function PublicHomePage({
  searchParams,
}: {
  searchParams: Promise<{ hero?: string | string[] }>;
}) {
  const query = await searchParams;
  const rawHero = Array.isArray(query.hero) ? query.hero[0] : query.hero;
  const heroVariant = rawHero === 'abhay' ? 'abhay' : 'ribbon';
  const [hero, tiers, faqs, products, services, site, platforms] = await Promise.all([
    getHomeHero(),
    getTiers(),
    getFaqs(),
    getPublishedProjects(),
    getServices(),
    getSiteConfig(),
    getPlatforms(),
  ]);
  const publicPlatforms = platforms.filter((p) => p.visible === true);
  const publicSite = {
    ...site,
    contactEmail: '',
    otherSites: site.otherSites?.length ? site.otherSites : undefined,
    portfolioUrl: site.portfolioUrl || undefined,
  };
  return <HomePage products={products} tiers={tiers} faqs={faqs} hero={hero} services={services} site={publicSite} platforms={publicPlatforms} isLoaded={true} heroVariant={heroVariant} />;
}
