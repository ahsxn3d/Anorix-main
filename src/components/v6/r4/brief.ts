/**
 * Shared brief model for the pricing calculator and the contact form.
 * Money only comes from src/config/pricing-calculator.ts. Everything else is TBD
 * until Ahsan fills those ranges in. The card must never invent a number.
 */
import type { Tier } from '../../../lib/pricing';
import {
  type CalcIntent,
  RANGE_EMPTY_COPY,
  calculatorPricing,
  formatRange,
  rushPercentBounds,
  suggestPackageId,
} from '../../../config/pricing-calculator';
import {
  computeEstimate,
  formatCentsRange,
  type EstimateResult,
} from '../../../lib/estimate-engine';

export type Opt = { v: string; l: string; s?: string };
export type { CalcIntent };

export const SITE_TYPES: (Opt & { suggest?: string[]; pages?: number })[] = [
  { v: 'portfolio', l: 'Portfolio', s: 'Show your work', suggest: ['anim', 'seo'], pages: 4 },
  { v: 'business', l: 'Business site', s: 'Services + trust', suggest: ['seo', 'forms', 'analytics'], pages: 6 },
  { v: 'landing', l: 'Landing page', s: 'One page, one goal', suggest: ['anim', 'forms', 'analytics'], pages: 1 },
  { v: 'ecommerce', l: 'E-commerce', s: 'Sell online', suggest: ['cms', 'pay', 'auth', 'seo'], pages: 10 },
  { v: 'saas', l: 'SaaS site', s: 'Product + pricing', suggest: ['auth', 'pay', 'analytics', 'anim'], pages: 8 },
  { v: 'blog', l: 'Blog / content', s: 'Write and publish', suggest: ['cms', 'blog', 'seo'], pages: 5 },
  { v: 'booking', l: 'Booking site', s: 'Take appointments', suggest: ['booking', 'forms', 'seo'], pages: 5 },
  { v: 'webapp', l: 'Web app', s: 'Dashboards, logins', suggest: ['auth', 'cms', 'analytics'], pages: 10 },
];

/** `priceKey` maps to a calculatorPricing.features id; inc = covered in the package; no key = TBD. */
export const FEATURES: (Opt & { priceKey?: string; inc?: boolean })[] = [
  { v: 'cms', l: 'CMS / admin', priceKey: 'cms' },
  { v: 'auth', l: 'Accounts & sign-in', priceKey: 'auth' },
  { v: 'pay', l: 'Payments', priceKey: 'pay' },
  { v: 'booking', l: 'Booking / calendar', priceKey: 'booking' },
  { v: 'blog', l: 'Blog', priceKey: 'blog' },
  { v: 'i18n', l: 'Multilingual', priceKey: 'i18n' },
  { v: 'anim', l: 'Scroll animations', inc: true },
  { v: '3d', l: 'Live 3D scenes', priceKey: 'render' },
  { v: 'seo', l: 'SEO setup', inc: true },
  { v: 'analytics', l: 'Analytics', inc: true },
  { v: 'forms', l: 'Forms', inc: true },
];

export const STACKS: Opt[] = [
  { v: 'next', l: 'Next.js', s: 'My default' },
  { v: 'react', l: 'React (SPA)' },
  { v: 'framer', l: 'Framer' },
  { v: 'wp', l: 'WordPress / headless' },
  { v: 'any', l: 'You pick' },
];
export const DESIGN: Opt[] = [
  { v: 'clean', l: 'Clean & simple', s: 'Type-led, fast' },
  { v: 'custom', l: 'Fully custom', s: 'Unique layouts' },
  { v: 'signature', l: 'Signature motion', s: 'Scroll stories, 3D' },
];
export const TIMELINE: Opt[] = [
  { v: 'flex', l: 'Flexible', s: 'No rush' },
  { v: 'standard', l: 'Standard', s: 'Package timeline' },
  { v: 'rush', l: 'Rush', s: 'Quoted if needed' },
];

/** Legacy budget keys still accepted from old ?b= links. */
export const BUDGET: Opt[] = [
  { v: 'guidance', l: 'Need guidance' },
  { v: 'around-standard', l: 'Around Standard' },
  { v: 'around-pro', l: 'Around Pro' },
  { v: 'around-premium', l: 'Around Premium' },
  { v: 'custom', l: 'Custom / larger' },
  { v: 'unsure', l: 'Need guidance' },
  { v: 'u1', l: 'Need guidance' },
  { v: '1-3', l: 'Around Standard' },
  { v: '3-7', l: 'Around Pro' },
  { v: '7+', l: 'Around Premium' },
];

export function budgetComfortOptions(tiers: Tier[]): Opt[] {
  return [
    { v: 'guidance', l: 'Need guidance' },
    ...tiers.map((t) => ({ v: `around-${t.id}`, l: `Around ${t.name}` })),
    { v: 'custom', l: 'Custom / larger' },
  ];
}

export const EXTRAS: Opt[] = [
  { v: 'copy', l: 'Copywriting' },
  { v: 'brand', l: 'Logo / brand' },
  { v: 'migrate', l: 'Content migration' },
  { v: 'hosting', l: 'Hosting & domain setup' },
  { v: 'care', l: 'Monthly care plan' },
  { v: 'shoot', l: '3D product renders' },
];

export const INTENTS: (Opt & { v: CalcIntent; hint: string })[] = [
  { v: 'estimate', l: 'Get an estimate', hint: 'A range to think over, not a fixed price.' },
  { v: 'quote', l: 'Get a final quote', hint: 'One fixed price for this scope, in writing.' },
  { v: 'offer', l: 'Make an offer', hint: 'Suggest your own number for this brief.' },
];

export interface BriefState {
  type: string;
  packageId: string;
  pages: number;
  sections: number;
  feats: string[];
  scenes: number;
  stack: string;
  design: string;
  timeline: string;
  budget: string;
  extras: string[];
  intent: '' | CalcIntent;
  offerAmount: string;
  name: string;
  email: string;
  phone: string;
  company: string;
}

export const EMPTY: BriefState = {
  type: '',
  packageId: '',
  pages: 5,
  sections: 5,
  feats: [],
  scenes: 1,
  stack: '',
  design: '',
  timeline: '',
  budget: '',
  extras: [],
  intent: '',
  offerAmount: '',
  name: '',
  email: '',
  phone: '',
  company: '',
};

const lab = (list: Opt[], v: string) => list.find((o) => o.v === v)?.l || '';

export function packageLabel(id: string, tiers: Tier[]): string {
  if (!id) return '';
  if (id === 'custom') return 'Custom';
  return tiers.find((t) => t.id === id)?.name || id;
}

export function price(b: BriefState, tiers: Tier[]): EstimateResult & {
  packageName: string;
  suggestedPackage: string;
  recap: { label: string; value: string }[];
} {
  const suggested = suggestPackageId({
    pages: b.pages,
    feats: b.feats,
    scenes: b.feats.includes('3d') ? b.scenes : 0,
  });
  const packageId = b.packageId || '';
  const result = computeEstimate(
    {
      packageId,
      pages: b.pages,
      feats: b.feats,
      scenes: b.scenes,
      extras: b.extras,
      stack: b.stack,
      design: b.design,
      timeline: b.timeline,
    },
    (id) => packageLabel(id, tiers),
  );
  const name = packageId
    ? packageLabel(packageId, tiers)
    : packageLabel(suggested, tiers);
  const recap: { label: string; value: string }[] = [];
  if (b.type) recap.push({ label: 'Type', value: lab(SITE_TYPES, b.type) });
  recap.push({
    label: 'Package',
    value: packageId ? packageLabel(packageId, tiers) : ('Suggested: ' + packageLabel(suggested, tiers)),
  });
  recap.push({
    label: 'Scope',
    value: b.pages + ' page' + (b.pages > 1 ? 's' : '') + ', ' + b.sections + ' section' + (b.sections > 1 ? 's' : '') + ' each',
  });
  if (b.feats.length) {
    recap.push({
      label: 'Features',
      value: FEATURES.filter((f) => b.feats.includes(f.v)).map((f) => f.l).join(', '),
    });
  }
  if (b.extras.length) {
    recap.push({
      label: 'Add-ons',
      value: EXTRAS.filter((e) => b.extras.includes(e.v)).map((e) => e.l).join(', '),
    });
  }
  if (b.intent) recap.push({ label: 'Request', value: INTENTS.find((i) => i.v === b.intent)?.l || b.intent });
  return {
    ...result,
    packageName: name,
    suggestedPackage: packageLabel(suggested, tiers),
    recap,
  };
}

export function summary(b: BriefState, tiers: Tier[]) {
  const p = price(b, tiers);
  const L: string[] = [];
  if (b.type) L.push(`Type: ${lab(SITE_TYPES, b.type)}`);
  if (b.packageId) L.push(`Package: ${packageLabel(b.packageId, tiers)}`);
  else if (p.suggestedPackage) L.push(`Suggested package: ${p.suggestedPackage}`);
  L.push(`Scope: ${b.pages} page${b.pages > 1 ? 's' : ''}, about ${b.sections} sections each${b.feats.includes('3d') && b.scenes ? `, ${b.scenes} live 3D scene${b.scenes > 1 ? 's' : ''}` : ''}`);
  if (b.feats.length) L.push(`Features: ${FEATURES.filter((f) => b.feats.includes(f.v)).map((f) => f.l).join(', ')}`);
  if (b.stack) L.push(`Stack: ${lab(STACKS, b.stack)}`);
  if (b.design) L.push(`Design: ${lab(DESIGN, b.design)}`);
  if (b.timeline) L.push(`Timeline: ${lab(TIMELINE, b.timeline)}`);
  if (b.budget) L.push(`Budget: ${lab(budgetComfortOptions(tiers), b.budget) || lab(BUDGET, b.budget)}`);
  if (b.extras.length) L.push(`Add-ons: ${EXTRAS.filter((e) => b.extras.includes(e.v)).map((e) => e.l).join(', ')}`);
  if (b.intent) L.push(`Request: ${INTENTS.find((i) => i.v === b.intent)?.l || b.intent}`);
  if (b.intent === 'offer' && b.offerAmount.trim()) L.push(`Offer: ${b.offerAmount.trim()}`);
  const rangeText = formatCentsRange(p.minCents, p.maxCents);
  if (p.ready && rangeText) {
    L.push(`Estimate range: ${rangeText}${p.partial ? ' (partial — some lines still TBD)' : ''} — an estimate, not a fixed quote`);
  } else {
    L.push(`Estimate range: ${RANGE_EMPTY_COPY}`);
  }
  return L.join('\n');
}

export function featureTag(f: (typeof FEATURES)[number]): string {
  if (f.inc) return 'included';
  if (f.priceKey) {
    const range = f.priceKey === 'render'
      ? calculatorPricing.features.render
      : calculatorPricing.features[f.priceKey];
    const text = formatRange(range);
    if (text) return f.priceKey === 'render' ? `${text}/scene` : text;
  }
  return 'TBD';
}

export function extraTag(id: string): string {
  const text = formatRange(calculatorPricing.addons[id]);
  if (!text) return "TBD";
  if (id === "care") return `${text}/mo`;
  return text;
}

export function timelineTag(v: string): string | undefined {
  if (v !== 'rush') return undefined;
  const bounds = rushPercentBounds(calculatorPricing.rushPercent);
  if (!bounds) return undefined;
  if (bounds.min === bounds.max) return `+${bounds.min}%`;
  return `+${bounds.min}% – +${bounds.max}%`;
}

export const encode = (b: BriefState) => JSON.stringify(b);
export function decode(s: string | null): BriefState | null {
  if (!s) return null;
  try {
    const o = JSON.parse(s);
    const n = (v: unknown, d: number, lo: number, hi: number) => (typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : d);
    const str = (v: unknown) => (typeof v === 'string' ? v.slice(0, 80) : '');
    const arr = (v: unknown) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, 20) : []);
    const intentRaw = str(o.intent);
    const intent: BriefState['intent'] = intentRaw === 'estimate' || intentRaw === 'quote' || intentRaw === 'offer' ? intentRaw : '';
    return {
      type: str(o.type),
      packageId: str(o.packageId),
      pages: n(o.pages, 5, 1, 30),
      sections: n(o.sections, 5, 1, 15),
      feats: arr(o.feats),
      scenes: n(o.scenes, 1, 1, 6),
      stack: str(o.stack),
      design: str(o.design),
      timeline: str(o.timeline),
      budget: str(o.budget),
      extras: arr(o.extras),
      intent,
      offerAmount: str(o.offerAmount),
      name: str(o.name),
      email: str(o.email),
      phone: str(o.phone),
      company: str(o.company),
    };
  } catch { return null; }
}
