export type EstimateOption = {
  id: string;
  label: string;
  priceCents: number | null;
  /** When true and id is a rush addon, treated as percent of subtotal if priceCents is 1..10000 meaning basis points? */
  affectsTime?: boolean;
};

export type CalcEstimateInput = {
  /** Selected option ids in display order */
  selectedIds: string[];
  /** Lookup by id */
  optionsById: Record<string, EstimateOption>;
  /**
   * Rush option ids that apply a percent surcharge when their priceCents is set.
   * Convention: priceCents on a rush option = percent * 100 (e.g. 2500 = 25%).
   * If rush priceCents is null, rush is quote-on-request (no numeric add).
   * If rush has a normal absolute price (>= 10000 cents typically), treat as absolute.
   * Rule used in tests: if option id includes 'rush' OR is listed in rushIds,
   * and 0 < priceCents <= 10000, interpret as percent in basis points (priceCents/100 %).
   */
  rushIds?: string[];
};

export type CalcEstimateResult = {
  /** Sum of absolute priced lines only (before rush %) */
  subtotalCents: number;
  /** Rush percent applied (0 if none) */
  rushPercent: number;
  /** Rush amount in cents (0 if none / null) */
  rushCents: number;
  /** subtotal + rush */
  totalCents: number;
  /** Count of selected options with a set (non-null) price that contributed as absolute */
  pricedCount: number;
  /** Count of selected options with null price (excluded from total) */
  unpricedCount: number;
  lines: { id: string; label: string; priceCents: number | null; kind: 'absolute' | 'percent' | 'unpriced' }[];
};

function isRushPercent(id: string, priceCents: number, rushIds: string[]): boolean {
  const flagged = rushIds.includes(id) || id.includes('rush');
  return flagged && priceCents > 0 && priceCents <= 10000;
}

/** Pure live estimate: null prices excluded; rush % applied when set. */
export function calcEstimate(input: CalcEstimateInput): CalcEstimateResult {
  const rushIds = input.rushIds ?? ['ad-rush'];
  const lines: CalcEstimateResult['lines'] = [];
  let subtotal = 0;
  let pricedCount = 0;
  let unpricedCount = 0;
  let rushPercent = 0;
  let rushLine: { id: string; label: string; priceCents: number } | null = null;

  for (const id of input.selectedIds) {
    const o = input.optionsById[id];
    if (!o) continue;
    if (o.priceCents == null) {
      unpricedCount++;
      lines.push({ id, label: o.label, priceCents: null, kind: 'unpriced' });
      continue;
    }
    if (isRushPercent(id, o.priceCents, rushIds)) {
      rushPercent += o.priceCents / 100;
      rushLine = { id, label: o.label, priceCents: o.priceCents };
      lines.push({ id, label: o.label, priceCents: o.priceCents, kind: 'percent' });
      pricedCount++;
      continue;
    }
    subtotal += o.priceCents;
    pricedCount++;
    lines.push({ id, label: o.label, priceCents: o.priceCents, kind: 'absolute' });
  }

  const rushCents = rushPercent > 0 ? Math.round(subtotal * (rushPercent / 100)) : 0;
  return {
    subtotalCents: subtotal,
    rushPercent,
    rushCents,
    totalCents: subtotal + rushCents,
    pricedCount,
    unpricedCount,
    lines,
  };
}

export function formatEstimateMoney(cents: number | null | undefined): string {
  if (cents == null) return 'Quote on request';
  return '$' + (cents / 100).toLocaleString('en-US', { maximumFractionDigits: 0 });
}
