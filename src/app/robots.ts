import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/account', '/sign-in', '/sign-up', '/api/', '/dashboard', '/helm', '/dev/'],
    },
    sitemap: 'https://anorix.dev/sitemap.xml',
    host: 'https://anorix.dev',
  };
}
