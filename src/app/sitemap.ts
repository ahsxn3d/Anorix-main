import type { MetadataRoute } from 'next';

const BASE = 'https://anorix.dev';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const paths = ['/', '/work', '/demos/orb-lab', '/demos/magic-lens', '/demos/glass-studio', '/pricing', '/about', '/faq', '/contact', '/privacy', '/terms', '/refunds'];
  return paths.map((path) => ({
    url: `${BASE}${path === '/' ? '' : path}`,
    lastModified: now,
    changeFrequency: path === '/' ? 'weekly' : 'monthly',
    priority: path === '/' ? 1 : 0.7,
  }));
}
