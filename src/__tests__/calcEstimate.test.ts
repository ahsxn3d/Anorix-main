import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calcEstimate } from '../lib/calcEstimate';

const opts = {
  'pt-landing': { id: 'pt-landing', label: 'Landing', priceCents: 100000 },
  'es-cms': { id: 'es-cms', label: 'CMS', priceCents: 50000 },
  'ad-copy': { id: 'ad-copy', label: 'Copy', priceCents: null },
  'ad-rush': { id: 'ad-rush', label: 'Rush', priceCents: 2500 }, // 25%
  'ad-micro': { id: 'ad-micro', label: 'Micro', priceCents: 20000 },
};

describe('calcEstimate', () => {
  it('excludes null prices from the total', () => {
    const r = calcEstimate({
      selectedIds: ['pt-landing', 'es-cms', 'ad-copy'],
      optionsById: opts,
    });
    assert.equal(r.unpricedCount, 1);
    assert.equal(r.pricedCount, 2);
    assert.equal(r.subtotalCents, 150000);
    assert.equal(r.totalCents, 150000);
    assert.equal(r.lines.find((l) => l.id === 'ad-copy')?.kind, 'unpriced');
  });

  it('applies rush percent when set', () => {
    const r = calcEstimate({
      selectedIds: ['pt-landing', 'es-cms', 'ad-rush'],
      optionsById: opts,
    });
    assert.equal(r.subtotalCents, 150000);
    assert.equal(r.rushPercent, 25);
    assert.equal(r.rushCents, 37500);
    assert.equal(r.totalCents, 187500);
  });

  it('ignores rush in the total when rush price is null', () => {
    const r = calcEstimate({
      selectedIds: ['pt-landing', 'ad-rush'],
      optionsById: {
        ...opts,
        'ad-rush': { id: 'ad-rush', label: 'Rush', priceCents: null },
      },
    });
    assert.equal(r.totalCents, 100000);
    assert.equal(r.rushCents, 0);
    assert.equal(r.unpricedCount, 1);
  });

  it('returns zero when nothing is priced', () => {
    const r = calcEstimate({
      selectedIds: ['ad-copy'],
      optionsById: opts,
    });
    assert.equal(r.totalCents, 0);
    assert.equal(r.pricedCount, 0);
    assert.equal(r.unpricedCount, 1);
  });
});
