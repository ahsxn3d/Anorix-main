import { ACCOUNT_THEME_BOOT } from '@/components/account/theme-boot';
import { THEME_BOOT, INTRO_BOOT } from '@/components/site/theme-boot';
import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { PageTransition } from '@/components/v6/PageTransition';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
  preload: false,
  adjustFontFallback: true,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
  preload: true, // hero labels
});

export const metadata: Metadata = {
  metadataBase: new URL('https://anorix.dev'),
  title: 'Anorix — Custom Websites & 3D',
  description:
    'Anorix is the studio of Ahsan. Custom websites with motion and 3D.',
  keywords: [
    'Anorix',
    'Ahsan',
    'Next.js',
    'Three.js',
    'Web design',
  ],
  authors: [{ name: 'Ahsan' }],
  openGraph: {
    title: 'Anorix — Custom Websites & 3D',
    description: 'Anorix is the studio of Ahsan. Custom websites with motion and 3D.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Anorix — Custom Websites & 3D',
    description: 'Anorix is the studio of Ahsan. Custom websites with motion and 3D.',
  },
  // favicon.ico, icon.svg, apple-icon.png, opengraph-image.jpg and manifest come from app/ file conventions
};

export const viewport: Viewport = {
  themeColor: '#051236',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} dark`}
      suppressHydrationWarning
    >
      <head>
        <script
          // flags JS before first paint so reveal states only hide content when they can also show it
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('ah-js');" + THEME_BOOT + INTRO_BOOT + ACCOUNT_THEME_BOOT }}
        />
      </head>
      <body className="bg-[var(--ah-midnight,#051236)] text-[var(--ah-cream,#fffde2)] antialiased overflow-x-clip min-h-screen">
        {children}
        <PageTransition />
      </body>
    </html>
  );
}

