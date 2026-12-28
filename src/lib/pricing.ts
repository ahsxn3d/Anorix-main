// Package ladder. Starting prices follow the budget bands already on /contact.
// Live values come from PricingPlan in the DB via getTiers(); TIERS is the offline fallback.
export type TierId = 'standard' | 'pro' | 'premium';
export interface Tier { id: TierId; name: string; from: number; weeks: string; pitch: string; includes: string[]; recommended?: boolean; ctaLabel?: string }

export const TIERS: Tier[] = [
  { id: 'standard', name: 'Standard', from: 1000, weeks: '2 to 3 weeks', pitch: 'A sharp, fast site that says one thing well.',
    includes: ['Up to 5 pages', 'Custom design, no templates', 'Scroll motion with GSAP + Lenis', 'Responsive down to 360px', 'Basic SEO and analytics setup', '1 round of revisions per page', '30 days of complimentary post-launch support'] },
  { id: 'pro', name: 'Pro', from: 3000, weeks: '4 to 6 weeks', pitch: 'A full web app with a CMS you can run yourself.',
    includes: ['Everything in Standard', 'Up to 12 pages or app screens', 'CMS or admin dashboard', 'Auth, forms and database', 'One custom 3D hero scene', '2 rounds of revisions', '30 days of complimentary post-launch support'] },
  { id: 'premium', name: 'Premium', from: 7000, weeks: '8+ weeks', pitch: 'Live 3D, custom systems and launch support.',
    includes: ['Everything in Pro', 'Live WebGL / R3F scenes', 'Payments, accounts and dashboards', 'Custom integrations and APIs', 'Performance pass to 60fps', '30 days of complimentary post-launch support'] },
];


export const ADDONS = [
  { id: 'pages', label: 'Extra pages', unit: 150, per: 'page' },
  { id: 'render', label: '3D scene', unit: 900, per: 'scene' },
  { id: 'cms', label: 'CMS / admin', unit: 1200, per: 'once' },
  { id: 'auth', label: 'Accounts & sign-in', unit: 800, per: 'once' },
  { id: 'pay', label: 'Payments', unit: 900, per: 'once' },
  { id: 'i18n', label: 'Second language', unit: 500, per: 'once' },
  { id: 'rush', label: 'Rush timeline', unit: 0.25, per: 'percent' },
] as const;
export type AddonId = (typeof ADDONS)[number]['id'];

export interface Needs { pages: number; renders: number; flags: Partial<Record<AddonId, boolean>> }

export function estimate(n: Needs, tiers: Tier[] = TIERS) {
  const ladder = tiers.length ? tiers : TIERS;
  // pick the lowest tier that already covers the needs
  let tier: Tier = ladder[0];
  if (n.flags.cms || n.flags.auth || n.pages > 5 || n.renders > 0) tier = ladder.find((t) => t.id === 'pro') || ladder[Math.min(1, ladder.length - 1)];
  if (n.flags.pay || n.pages > 12 || n.renders > 2) tier = ladder.find((t) => t.id === 'premium') || ladder[ladder.length - 1];
  const incPages = tier.id === 'standard' ? 5 : tier.id === 'pro' ? 12 : 20;
  const incRenders = tier.id === 'premium' ? 2 : tier.id === 'pro' ? 1 : 0;
  let total = tier.from;
  const lines: { label: string; amount: number }[] = [{ label: `${tier.name} base`, amount: tier.from }];
  const extraPages = Math.max(0, n.pages - incPages);
  if (extraPages) { lines.push({ label: `${extraPages} extra page${extraPages > 1 ? 's' : ''}`, amount: extraPages * 150 }); total += extraPages * 150; }
  const extraR = Math.max(0, n.renders - incRenders);
  if (extraR) { lines.push({ label: `${extraR} extra 3D scene${extraR > 1 ? 's' : ''}`, amount: extraR * 900 }); total += extraR * 900; }
  if (n.flags.i18n) { lines.push({ label: 'Second language', amount: 500 }); total += 500; }
  if (n.flags.rush) { const r = Math.round(total * 0.25); lines.push({ label: 'Rush (+25%)', amount: r }); total += r; }
  return { tier, total, lines };
}

export function fitBudget(budget: number, n: Needs, tiers: Tier[] = TIERS) {
  const e = estimate(n, tiers);
  return { ...e, fits: e.total <= budget, gap: e.total - budget };
}

export const usd = (v: number) => '$' + Math.round(v).toLocaleString('en-US');
