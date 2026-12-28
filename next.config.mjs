import { existsSync } from 'node:fs';

// Optional auth page background: public/auth/bg.(webp|jpg). Missing file falls back to the CSS ribbon background. Restart dev after adding one.
const authImg = (name) => ['webp', 'jpg'].map((ext) => `/auth/${name}.${ext}`).find((p) => existsSync(new URL(`./public${p}`, import.meta.url))) || '';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  env: { AUTH_BG_IMG: authImg('bg') },
  allowedDevOrigins: ['127.0.0.1', 'localhost'],
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: '/deployments', destination: '/work', permanent: true },
      { source: '/ustad', destination: '/platforms/ustad-ji', permanent: false },
      { source: '/ustad-ji', destination: '/platforms/ustad-ji', permanent: false },
      { source: '/ustadji', destination: '/platforms/ustad-ji', permanent: false },
      { source: '/science', destination: '/platforms/science', permanent: false },
      { source: '/silicon', destination: '/platforms/silicon', permanent: false },
      { source: '/operator', destination: '/platforms/operator', permanent: false },
      { source: '/helm', destination: '/platforms/operator', permanent: false },
    ];
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    minimumCacheTTL: 2678400,
    // Only for sandboxed QA machines whose DNS maps public hosts to 198.18.x (fake-IP proxy).
    // Never set in production; the default (false) keeps Next's SSRF guard on.
    dangerouslyAllowLocalIP: process.env.ANORIX_QA_FAKE_IP_DNS === '1',
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
};

export default nextConfig;
