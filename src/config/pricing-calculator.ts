/**
 * Single source of calculator price ranges.
 *
 * Every value starts as null (TBD) until Ahsan fills it in.
 * The live estimate card must never invent or hard-code numbers.
 * When a selected line has no range, it is listed as TBD and the
 * combined range stays hidden behind the neutral empty state
 * until at least one numeric range is set here.
 *
 * Units are whole USD. The estimate engine converts them to cents.
 * A range may be a single point (min === max).
 */
export type MoneyRange = { min: number; max: number } | null;

export type CalcIntent = "estimate" | "quote" | "offer";

export type CalculatorPricing = {
  /** Starting package ranges, keyed by getTiers() / PricingPlan id. */
  packages: Record<string, MoneyRange>;
  /** Extra page beyond the package include. */
  extraPage: MoneyRange;
  /** Feature id -> range. `render` is per live 3D scene. */
  features: Record<string, MoneyRange>;
  /** Optional add-on id -> range (copy, brand, migrate, hosting, care, shoot). */
  addons: Record<string, MoneyRange>;
  /** Non-default stacks (Framer, WordPress, React SPA, etc.). */
  customStack: MoneyRange;
  /** Signature motion / 3D design level. */
  signatureDesign: MoneyRange;
  /** Rush surcharge as a percent. A single number, or a min/max range (e.g. 25-50). Null = TBD. */
  rushPercent: number | { min: number; max: number } | null;
};

export type RushPercent = CalculatorPricing["rushPercent"];

export function isRushPercentSet(percent: RushPercent): percent is number | { min: number; max: number } {
  if (percent == null) return false;
  if (typeof percent === "number") return Number.isFinite(percent) && percent > 0;
  return Number.isFinite(percent.min) && Number.isFinite(percent.max) && percent.max >= percent.min && percent.min >= 0 && percent.max > 0;
}

export function rushPercentBounds(percent: RushPercent): { min: number; max: number } | null {
  if (!isRushPercentSet(percent)) return null;
  if (typeof percent === "number") return { min: percent, max: percent };
  return { min: percent.min, max: percent.max };
}

export function rushLabel(percent: RushPercent): string {
  const bounds = rushPercentBounds(percent);
  if (!bounds) return "Rush timeline";
  if (bounds.min === bounds.max) return `Rush (+${bounds.min}%)`;
  return `Rush (+${bounds.min}% – +${bounds.max}%)`;
}


/** Live ranges Ahsan has set. Anything still null stays TBD — do not invent a number. */
export const calculatorPricing: CalculatorPricing = {
  packages: {
    standard: { min: 800, max: 2000 },
    pro: { min: 2000, max: 4500 },
    premium: { min: 4500, max: 15000 },
    custom: null,
  },
  extraPage: { min: 80, max: 180 },
  features: {
    cms: null,
    auth: null,
    pay: null,
    booking: null,
    blog: null,
    i18n: null,
    render: { min: 800, max: 3000 },
  },
  addons: {
    copy: null,
    brand: null,
    migrate: null,
    hosting: null,
    care: { min: 29, max: 199 },
    shoot: null,
  },
  customStack: null,
  signatureDesign: null,
  rushPercent: { min: 25, max: 50 },
};

export const RANGE_EMPTY_COPY = "Estimate range appears once pricing is set";

export function isRangeSet(range: MoneyRange): range is { min: number; max: number } {
  return !!range && Number.isFinite(range.min) && Number.isFinite(range.max) && range.max >= range.min;
}

export function formatUsd(amount: number): string {
  return "$" + Math.round(amount).toLocaleString("en-US");
}

export function formatRange(range: MoneyRange): string | null {
  if (!isRangeSet(range)) return null;
  if (range.min === range.max) return formatUsd(range.min);
  return `${formatUsd(range.min)} – ${formatUsd(range.max)}`;
}

export function scaleRange(range: MoneyRange, qty: number): MoneyRange {
  if (!isRangeSet(range) || qty <= 0) return null;
  return { min: range.min * qty, max: range.max * qty };
}

export function addRanges(parts: MoneyRange[]): MoneyRange {
  const set = parts.filter(isRangeSet);
  if (!set.length) return null;
  return {
    min: set.reduce((n, r) => n + r.min, 0),
    max: set.reduce((n, r) => n + r.max, 0),
  };
}

export function applyPercent(range: MoneyRange, percent: RushPercent): MoneyRange {
  if (!isRangeSet(range)) return null;
  const bounds = rushPercentBounds(percent);
  if (!bounds) return null;
  return {
    min: Math.round(range.min * (bounds.min / 100)),
    max: Math.round(range.max * (bounds.max / 100)),
  };
}

export type CalculatorSelection = {
  packageId: string;
  pages: number;
  feats: string[];
  scenes: number;
  extras: string[];
  stack: string;
  design: string;
  timeline: string;
};

export type CalculatorLine = {
  id: string;
  label: string;
  range: MoneyRange;
};

export type CalculatorRangeResult = {
  /** True only when the combined total has a real numeric range. */
  ready: boolean;
  range: MoneyRange;
  lines: CalculatorLine[];
  tbd: string[];
};

const FEATURE_LABELS: Record<string, string> = {
  cms: "CMS / admin",
  auth: "Accounts & sign-in",
  pay: "Payments",
  booking: "Booking / calendar",
  blog: "Blog",
  i18n: "Multilingual",
  render: "Live 3D scenes",
};

const ADDON_LABELS: Record<string, string> = {
  copy: "Copywriting",
  brand: "Logo / brand",
  migrate: "Content migration",
  hosting: "Hosting & domain setup",
  care: "Monthly care plan",
  shoot: "3D product renders",
};

/** Pages included in each named package (planning only; not a price). */
export function includedPages(packageId: string): number {
  if (packageId === "standard") return 5;
  if (packageId === "pro") return 12;
  if (packageId === "premium") return 20;
  return 5;
}

export function includedScenes(packageId: string): number {
  if (packageId === "premium") return 2;
  if (packageId === "pro") return 1;
  return 0;
}

/**
 * Suggest a package id from scope, without attaching a price.
 * Used only as a label when the client has not picked a package yet.
 */
export function suggestPackageId(sel: Pick<CalculatorSelection, "pages" | "feats" | "scenes">): string {
  const hasPay = sel.feats.includes("pay");
  const hasCms = sel.feats.includes("cms") || sel.feats.includes("auth");
  const scenes = sel.feats.includes("3d") ? sel.scenes : 0;
  if (hasPay || sel.pages > 12 || scenes > 2) return "premium";
  if (hasCms || sel.pages > 5 || scenes > 0) return "pro";
  return "standard";
}

export function calculatorRange(
  sel: CalculatorSelection,
  packageName: (id: string) => string,
  pricing: CalculatorPricing = calculatorPricing,
): CalculatorRangeResult {
  const cfg = pricing;
  const lines: CalculatorLine[] = [];
  const tbd: string[] = [];
  const priced: MoneyRange[] = [];

  const packageId = sel.packageId || "";
  if (packageId) {
    const range = cfg.packages[packageId] ?? null;
    const label = `${packageName(packageId)} base`;
    lines.push({ id: `pkg-${packageId}`, label, range });
    if (isRangeSet(range)) priced.push(range);
    else tbd.push(label);
  }

  const incPages = includedPages(packageId || suggestPackageId(sel));
  const extraPages = Math.max(0, sel.pages - incPages);
  if (extraPages) {
    const range = scaleRange(cfg.extraPage, extraPages);
    const label = `${extraPages} extra page${extraPages > 1 ? "s" : ""}`;
    lines.push({ id: "extra-pages", label, range });
    if (isRangeSet(range)) priced.push(range);
    else tbd.push(label);
  }

  const featKey: Record<string, string> = {
    cms: "cms",
    auth: "auth",
    pay: "pay",
    booking: "booking",
    blog: "blog",
    i18n: "i18n",
    "3d": "render",
  };
  for (const f of sel.feats) {
    const key = featKey[f];
    if (!key) continue;
    const label = key === "render"
      ? `${FEATURE_LABELS.render}${sel.scenes > 1 ? ` × ${sel.scenes}` : ""}`
      : FEATURE_LABELS[key] || key;
    const inc = key === "render" ? Math.max(0, sel.scenes - includedScenes(packageId || suggestPackageId(sel))) : 1;
    if (key === "render" && inc <= 0) {
      lines.push({ id: `feat-${key}`, label: `${FEATURE_LABELS.render} (in package)`, range: { min: 0, max: 0 } });
      continue;
    }
    const raw = cfg.features[key] ?? null;
    const range = key === "render" ? scaleRange(raw, inc) : raw;
    lines.push({ id: `feat-${key}`, label, range });
    if (isRangeSet(range)) priced.push(range);
    else tbd.push(label);
  }

  if (sel.stack && sel.stack !== "next" && sel.stack !== "any") {
    const label = "Custom stack";
    lines.push({ id: "stack", label, range: cfg.customStack });
    if (isRangeSet(cfg.customStack)) priced.push(cfg.customStack);
    else tbd.push(label);
  }
  if (sel.design === "signature") {
    const label = "Signature motion design";
    lines.push({ id: "design", label, range: cfg.signatureDesign });
    if (isRangeSet(cfg.signatureDesign)) priced.push(cfg.signatureDesign);
    else tbd.push(label);
  }

  for (const e of sel.extras) {
    const label = ADDON_LABELS[e] || e;
    const range = cfg.addons[e] ?? null;
    lines.push({ id: `addon-${e}`, label, range });
    if (isRangeSet(range)) priced.push(range);
    else tbd.push(label);
  }

  let range = addRanges(priced);
  if (sel.timeline === "rush") {
    const rush = applyPercent(range, cfg.rushPercent);
    const label = rushLabel(cfg.rushPercent);
    lines.push({ id: "rush", label, range: rush });
    if (isRangeSet(rush)) {
      priced.push(rush);
      range = addRanges(priced);
    } else {
      tbd.push(label);
    }
  }

  // A $0 "included" line is not a real range for the empty-state check.
  const displayLines = lines.map((l) => (
    l.range && l.range.min === 0 && l.range.max === 0
      ? l
      : l
  ));

  return {
    ready: isRangeSet(range),
    range,
    lines: displayLines,
    tbd,
  };
}

export function rangeLineText(line: CalculatorLine): string {
  if (line.range && line.range.min === 0 && line.range.max === 0) return "Included";
  return formatRange(line.range) || "TBD";
}
