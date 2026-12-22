import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { CalculatorPricing, CalculatorSelection } from '../config/pricing-calculator';
import { RANGE_EMPTY_COPY } from '../config/pricing-calculator';
import {
  computeEstimate,
  formatCentsRange,
  parseOfferToCents,
  usdToCents,
} from '../lib/estimate-engine';

const priced: CalculatorPricing = {
  packages: {
    standard: { min: 1000, max: 2000 },
    pro: { min: 3000, max: 5000 },
    premium: { min: 7000, max: 12000 },
    custom: null,
  },
  extraPage: { min: 100, max: 150 },
  features: {
    cms: { min: 200, max: 400 },
    auth: { min: 150, max: 300 },
    pay: { min: 400, max: 800 },
    booking: null,
    blog: { min: 100, max: 200 },
    i18n: { min: 200, max: 400 },
    render: { min: 500, max: 900 },
  },
  addons: {
    copy: { min: 200, max: 400 },
    brand: null,
    migrate: { min: 150, max: 250 },
    hosting: { min: 80, max: 120 },
    care: { min: 50, max: 100 },
    shoot: { min: 300, max: 600 },
  },
  customStack: { min: 250, max: 500 },
  signatureDesign: { min: 400, max: 800 },
  rushPercent: 25,
};

const baseSel = (over: Partial<CalculatorSelection> = {}): CalculatorSelection => ({
  packageId: 'standard',
  pages: 5,
  feats: [],
  scenes: 1,
  extras: [],
  stack: 'next',
  design: 'clean',
  timeline: 'standard',
  ...over,
});

const unset: CalculatorPricing = {
  packages: { standard: null, pro: null, premium: null, custom: null },
  extraPage: null,
  features: { cms: null, auth: null, pay: null, booking: null, blog: null, i18n: null, render: null },
  addons: { copy: null, brand: null, migrate: null, hosting: null, care: null, shoot: null },
  customStack: null,
  signatureDesign: null,
  rushPercent: null,
};

describe('computeEstimate', () => {
  it('does not invent numbers when every config line is null', () => {
    const r = computeEstimate(baseSel({ feats: ['cms'], extras: ['copy'], timeline: 'rush' }), undefined, unset);
    assert.equal(r.ready, false);
    assert.equal(r.minCents, null);
    assert.equal(r.maxCents, null);
    assert.equal(r.emptyCopy, RANGE_EMPTY_COPY);
    assert.equal(formatCentsRange(r.minCents, r.maxCents), null);
    for (const line of r.lines) {
      if (!line.included) {
        assert.equal(line.minCents, null);
        assert.equal(line.maxCents, null);
        assert.equal(line.skipped, true);
      }
    }
  });

  it('shows the empty copy when the package base is null, even if add-ons are priced', () => {
    const r = computeEstimate(baseSel({ extras: ['copy'] }), undefined, {
      ...priced,
      packages: { ...priced.packages, standard: null },
    });
    assert.equal(r.ready, false);
    assert.equal(r.minCents, null);
    assert.equal(r.maxCents, null);
    assert.equal(r.emptyCopy, RANGE_EMPTY_COPY);
    assert.equal(r.partial, true);
    const copy = r.lines.find((l) => l.id === 'addon-copy');
    assert.equal(copy?.minCents, usdToCents(200));
    assert.equal(copy?.maxCents, usdToCents(400));
  });

  it('shows the empty copy when no package is selected', () => {
    const r = computeEstimate(baseSel({ packageId: '', extras: ['copy'] }), undefined, priced);
    assert.equal(r.ready, false);
    assert.equal(r.emptyCopy, RANGE_EMPTY_COPY);
    assert.equal(r.minCents, null);
  });

  it('computes base cents when only the package is priced', () => {
    const r = computeEstimate(baseSel(), undefined, priced);
    assert.equal(r.ready, true);
    assert.equal(r.partial, false);
    assert.equal(r.minCents, usdToCents(1000));
    assert.equal(r.maxCents, usdToCents(2000));
    assert.equal(formatCentsRange(r.minCents, r.maxCents), '$1,000 – $2,000');
    assert.equal(r.emptyCopy, null);
  });

  it('skips null add-on lines, marks partial, and totals only priced lines', () => {
    const r = computeEstimate(baseSel({ extras: ['copy', 'brand'] }), undefined, priced);
    assert.equal(r.ready, true);
    assert.equal(r.partial, true);
    const brand = r.lines.find((l) => l.id === 'addon-brand');
    assert.equal(brand?.skipped, true);
    assert.equal(brand?.minCents, null);
    const copy = r.lines.find((l) => l.id === 'addon-copy');
    assert.equal(copy?.skipped, false);
    assert.equal(r.minCents, usdToCents(1000 + 200));
    assert.equal(r.maxCents, usdToCents(2000 + 400));
  });

  it('scales extra pages and feature ranges into cents', () => {
    const r = computeEstimate(baseSel({ pages: 7, feats: ['cms'] }), undefined, priced);
    // standard includes 5 pages, 2 extra
    assert.equal(r.minCents, usdToCents(1000 + 100 * 2 + 200));
    assert.equal(r.maxCents, usdToCents(2000 + 150 * 2 + 400));
  });

  it('applies rush percent only when rushPercent is set', () => {
    const r = computeEstimate(baseSel({ timeline: 'rush', extras: ['copy'] }), undefined, priced);
    const subMin = 1000 + 200;
    const subMax = 2000 + 400;
    assert.equal(r.minCents, usdToCents(subMin) + Math.round(usdToCents(subMin) * 0.25));
    // applyPercent rounds USD then we convert; stay consistent with calculatorRange
    // calculatorRange: applyPercent on USD: Math.round(sub * 0.25) then add
    const rushMin = Math.round(subMin * 0.25);
    const rushMax = Math.round(subMax * 0.25);
    assert.equal(r.minCents, usdToCents(subMin + rushMin));
    assert.equal(r.maxCents, usdToCents(subMax + rushMax));
  });


  it('widens the total when rush is a min/max percent range', () => {
    const r = computeEstimate(baseSel({ timeline: 'rush' }), undefined, {
      ...priced,
      rushPercent: { min: 25, max: 50 },
    });
    const subMin = 1000;
    const subMax = 2000;
    const rushMin = Math.round(subMin * 0.25);
    const rushMax = Math.round(subMax * 0.50);
    assert.equal(r.minCents, usdToCents(subMin + rushMin));
    assert.equal(r.maxCents, usdToCents(subMax + rushMax));
    const rush = r.lines.find((l) => l.id === 'rush');
    assert.equal(rush?.skipped, false);
    assert.equal(rush?.minCents, usdToCents(rushMin));
    assert.equal(rush?.maxCents, usdToCents(rushMax));
    assert.equal(r.partial, false);
  });

  it('skips rush from the total when rushPercent is null', () => {
    const r = computeEstimate(baseSel({ timeline: 'rush' }), undefined, { ...priced, rushPercent: null });
    assert.equal(r.ready, true);
    assert.equal(r.partial, true);
    assert.equal(r.minCents, usdToCents(1000));
    assert.equal(r.maxCents, usdToCents(2000));
    const rush = r.lines.find((l) => l.id === 'rush');
    assert.equal(rush?.skipped, true);
  });

  it('adds custom stack and signature design when selected', () => {
    const r = computeEstimate(baseSel({ stack: 'framer', design: 'signature' }), undefined, priced);
    assert.equal(r.minCents, usdToCents(1000 + 250 + 400));
    assert.equal(r.maxCents, usdToCents(2000 + 500 + 800));
  });

  it('is stable: the same selection and snapshot always produce the same cents', () => {
    const sel = baseSel({ pages: 8, feats: ['cms', 'pay'], extras: ['care'], timeline: 'rush', stack: 'wp' });
    const a = computeEstimate(sel, undefined, priced);
    const b = computeEstimate(sel, undefined, priced);
    assert.deepEqual(a, b);
    assert.equal(a.ready, true);
  });
});

describe('parseOfferToCents', () => {
  it('parses dollar strings to cents and rejects junk', () => {
    assert.equal(parseOfferToCents('$1,200'), 120000);
    assert.equal(parseOfferToCents('  99.5 '), 9950);
    assert.equal(parseOfferToCents(''), null);
    assert.equal(parseOfferToCents('free'), null);
    assert.equal(parseOfferToCents('0'), null);
  });
});
