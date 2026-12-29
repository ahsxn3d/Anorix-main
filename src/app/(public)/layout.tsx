import React from 'react';
import { PublicShell } from '@/components/PublicShell';
import { getPublishedProjects, getSiteConfig } from '@/lib/cms';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [site, projects] = await Promise.all([getSiteConfig(), getPublishedProjects()]);
  const publicSite = {
    ...site,
    contactEmail: '',
    otherSites: site.otherSites?.length ? site.otherSites : undefined,
    portfolioUrl: site.portfolioUrl || undefined,
  };
  return <PublicShell site={publicSite} projects={projects.slice(0, 5)}>{children}</PublicShell>;
}
