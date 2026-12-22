export type QuoteOpt = {
  id: string;
  group: string;
  label: string;
  description: string;
  priceCents: number | null;
  affectsTime: boolean;
  sort: number;
};

export type IdeaMode = 'merge' | 'pick_one';

export type QuoteFormState = {
  projectType: string | null;
  essentials: string[];
  addons: string[];
  ideas: string[];
  ideaMode: IdeaMode;
  ideaText: string;
  pagesBand: string;
  name: string;
  email: string;
  phone: string;
  contactPref: 'email' | 'whatsapp' | 'call';
  company: string;
  budgetRange: string;
  timeline: string;
  referenceLinks: string;
  attachmentName: string | null;
  primaryGoal: string;
  contentReady: string;
};

export const BUDGETS = [
  'Need guidance',
  'Under package Starter',
  'Around Standard',
  'Around Premium',
  'Custom / larger',
] as const;

export const TIMELINES = ['Flexible', '2–4 weeks', '1–2 months', '3+ months', 'Hard deadline'] as const;
export const GOALS = ['Leads', 'Sales', 'Bookings', 'Credibility', 'Product MVP', 'Other'] as const;
export const CONTENT = ['Ready', 'Partial', 'Need help'] as const;

export const ESSENTIAL_BY_TYPE: Record<string, string[]> = {
  'pt-landing': ['es-responsive', 'es-seo-basic', 'es-analytics', 'es-forms'],
  'pt-multi': ['es-responsive', 'es-seo-basic', 'es-analytics', 'es-forms'],
  'pt-portfolio': ['es-responsive', 'es-seo-basic', 'es-forms'],
  'pt-blog-cms': ['es-responsive', 'es-cms', 'es-seo-basic', 'es-analytics', 'es-forms'],
  'pt-booking': ['es-responsive', 'es-booking', 'es-forms', 'es-seo-basic', 'es-admin'],
  'pt-ecommerce': ['es-responsive', 'es-payments', 'es-catalog-size', 'es-seo-basic', 'es-admin'],
  'pt-saas': ['es-responsive', 'es-auth', 'es-admin', 'es-analytics'],
  'pt-webapp': ['es-responsive', 'es-auth', 'es-admin', 'es-analytics'],
  'pt-redesign': ['es-responsive', 'es-migration', 'es-redirects', 'es-keep-brand'],
  'pt-3d': ['es-responsive', 'es-seo-basic'],
  'pt-demo': ['es-responsive', 'es-seo-basic', 'es-forms'],
  'pt-unsure': ['es-responsive', 'es-seo-basic'],
};

export const ADDON_GROUPS: { key: string; title: string }[] = [
  { key: 'addon_delivery', title: 'Delivery & process' },
  { key: 'addon_content', title: 'Content & brand' },
  { key: 'addon_motion', title: 'Motion, 3D & polish' },
  { key: 'addon_marketing', title: 'Content systems & marketing' },
  { key: 'addon_lead', title: 'Lead & support tools' },
  { key: 'addon_integrations', title: 'Integrations' },
  { key: 'addon_perf', title: 'Performance, SEO, a11y' },
  { key: 'addon_care', title: 'After launch' },
];

export const ESSENTIAL_GROUPS: { key: string; title: string; types?: string[] }[] = [
  { key: 'essential_scale', title: 'Scale & structure' },
  { key: 'essential_commerce', title: 'Commerce & money', types: ['pt-ecommerce', 'pt-saas', 'pt-webapp'] },
  { key: 'essential_accounts', title: 'Accounts & admin', types: ['pt-saas', 'pt-webapp', 'pt-booking', 'pt-ecommerce'] },
  { key: 'essential_booking', title: 'Booking & scheduling', types: ['pt-booking'] },
  { key: 'essential_redesign', title: 'Redesign / migration', types: ['pt-redesign'] },
];
