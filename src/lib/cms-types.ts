export type ServiceItem = { title: string; description: string; points: string[] };

export type HomeHero = {
  headline: string;
  rotatingWords: string[];
  subline: string;
  badge: string;
  primaryCta: string;
  secondaryCta: string;
  trust: string[];
  footLeft: string;
  footCue: string;
  footRight: string;
};

export type SiteLink = { label: string; url: string };

export type PublicConfig = {
  brandName?: string;
  contactEmail: string;
  whatsApp: string;
  socialLinks: SiteLink[];
  otherSites?: SiteLink[];
  /** Personal portfolio (ahsan.dev). Empty until that site is deployed. */
  portfolioUrl?: string;
};
