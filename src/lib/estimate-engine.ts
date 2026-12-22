/**
 * Shared estimate engine for the pricing calculator.
 *
 * Client and server call the same pure function so they always agree.
 * The server recomputes on submit and never trusts client-supplied totals.
 *
 * Amounts come only from a CalculatorPricing snapshot (default: the live
 * config). Null lines are skipped and the estimate is marked partial.
 * If the package base is missing or still TBD, no total is shown — only
 * the neutral empty copy. This function never invents a number.
 */
import {
  type CalculatorPricing,
  type CalculatorSelection,
  RANGE_EMPTY_COPY,
  calculatorPricing,
  calculatorRange,
  isRangeSet,
} from '../config/pricing-calculator';

/** Bump when the meaning of stored estimate snapshots changes. */
export const PRICING_CONFIG_VERSION = 1;

export type EstimateLine = {
  id: string;
  label: string;
  minCents: number | null;
  maxCents: number | null;
  skipped: boolean;
  included: boolean;
};

export type EstimateResult = {
  ready: boolean;
  partial: boolean;
  emptyCopy: string | null;
  minCents: number | null;
  maxCents: number | null;
  lines: EstimateLine[];
  tbd: string[];
  pricingConfigVersion: number;
};

export function usdToCents(usd: number): number {
  return Math.round(usd * 100);
}

export function formatCentsRange(minCents: number | null, maxCents: number | null): string | null {
  if (minCents == null || maxCents == null) return null;
  if (!Number.isFinite(minCents) || !Number.isFinite(maxCents) || maxCents < minCents) return null;
  const a = Math.round(minCents / 100);
  const b = Math.round(maxCents / 100);
  const fmt = (n: number) => '$' + n.toLocaleString('en-US');
  return a === b ? fmt(a) : `${fmt(a)} – ${fmt(b)}`;
}

export function defaultPackageName(id: string): string {
  if (id === 'custom') return 'Custom';
  if (id === 'standard') return 'Standard';
  if (id === 'pro') return 'Pro';
  if (id === 'premium') return 'Premium';
  return id || 'Package';
}

export function parseOfferToCents(raw: string): number | null {
  const t = (raw || '').trim().replace(/[$,\s]/g, '');
  if (!t) return null;
  const n = Number(t);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(n * 100);
}

export function computeEstimate(
  sel: CalculatorSelection,
  packageName: (id: string) => string = defaultPackageName,
  pricing: CalculatorPricing = calculatorPricing,
  version: number = PRICING_CONFIG_VERSION,
): EstimateResult {
  const raw = calculatorRange(sel, packageName, pricing);
  const packageId = sel.packageId || '';
  const base = packageId ? (pricing.packages[packageId] ?? null) : null;
  const baseSet = Boolean(packageId) && isRangeSet(base);

  const lines: EstimateLine[] = raw.lines.map((l) => {
    const included = !!(l.range && l.range.min === 0 && l.range.max === 0);
    const set = isRangeSet(l.range) && !included;
    return {
      id: l.id,
      label: l.label,
      minCents: set || included ? usdToCents(l.range!.min) : null,
      maxCents: set || included ? usdToCents(l.range!.max) : null,
      skipped: !set && !included,
      included,
    };
  });

  const partial = lines.some((l) => l.skipped);

  if (!baseSet) {
    return {
      ready: false,
      partial,
      emptyCopy: RANGE_EMPTY_COPY,
      minCents: null,
      maxCents: null,
      lines,
      tbd: raw.tbd,
      pricingConfigVersion: version,
    };
  }

  const rangeCents = isRangeSet(raw.range)
    ? { min: usdToCents(raw.range.min), max: usdToCents(raw.range.max) }
    : null;

  return {
    ready: !!rangeCents,
    partial,
    emptyCopy: rangeCents ? null : RANGE_EMPTY_COPY,
    minCents: rangeCents?.min ?? null,
    maxCents: rangeCents?.max ?? null,
    lines,
    tbd: raw.tbd,
    pricingConfigVersion: version,
  };
}
