import React from 'react';
import { getFaqs, getHomeHero, getPlatforms, getPublishedProjects, getServices, getSiteConfig, seoMetadata, getTiers } from '@/lib/cms';
import { HomePage } from '@/views/HomePage';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export async function generateMetadata() { return seoMetadata('/'); }

export default async function PublicHomePage() {
  const [hero, tiers, faqs, products, services, site, platforms] = await Promise.all([
    getHomeHero(),
    getTiers(),
    getFaqs(),
    getPublishedProjects(),
    getServices(),
    getSiteConfig(),
    getPlatforms(),
  ]);
  return <HomePage products={products} reviews={[]} tiers={tiers} faqs={faqs} hero={hero} services={services} site={site} platforms={platforms} isLoaded={true} />;
}
