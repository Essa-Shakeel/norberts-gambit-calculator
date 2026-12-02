import { test } from 'node:test';
import assert from 'node:assert/strict';
import { norbertGambit } from '../js/calc.js';

const near = (a, b, tol = 0.005) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);
const base = { cad: 25000, ask: 13.92, bid: 10.01, commission: 9.99, spreadPct: 2.5, mid: 1.39 };

// Hand-worked: floor((25000 - 9.99) / 13.92) = floor(1795.26) = 1795 shares.
// Converted CAD = 1795 x 13.92 + 9.99 = 24996.39, leftover 3.61.
// USD = 1795 x 10.01 - 9.99 = 17957.96.
// Mid cost = 24996.39 - 17957.96 x 1.39 = 34.83. Bank cost = 25000 x 2.5% = 625. Savings = 590.17.
test('default quotes: 1795 DLR, 17,957.96 USD, saves about 590 CAD vs the bank', () => {
  const r = norbertGambit(base);
  assert.equal(r.units, 1795);
  near(r.converted, 24996.39);
  near(r.leftover, 3.61);
  near(r.usd, 17957.96);
  near(r.ngCost, 34.8256);
  near(r.bankCost, 625);
  near(r.savings, 590.1744);
  near(r.effectiveRate, 1.391939, 0.00001);
  assert.equal(r.warning, '');
});

// Hand-worked: with no commission the only cost is the quote gap.
// 1795 x (13.92 - 10.01 x 1.39) = 1795 x 0.0061 = 10.9495.
test('zero commission: cost is just the gap between the ask and the bid at mid', () => {
  const r = norbertGambit({ ...base, commission: 0 });
  near(r.ngCost, 1795 * (13.92 - 10.01 * 1.39), 0.001);
  near(r.ngCost, 10.9495, 0.001);
});

test('bigger amounts save more: savings grow with the amount', () => {
  const small = norbertGambit(base).savings;
  const big = norbertGambit({ ...base, cad: 50000 }).savings;
  assert.ok(big > small, `expected ${big} > ${small}`);
});

// Hand-worked: r = bid x mid / ask = 13.9139 / 13.92 = 0.999562.
// Break-even C = comm x (r + mid) / (spread - (1 - r)) = 9.99 x 2.389562 / (0.025 - 0.000438) = 971.9.
test('break-even amount is about 972 CAD at default quotes', () => {
  near(norbertGambit(base).breakEven, 971.9, 0.1);
});

test('zero amount and tiny amounts give zeros, never NaN', () => {
  for (const cad of [0, 5]) {
    const r = norbertGambit({ ...base, cad });
    assert.equal(r.units, 0);
    assert.equal(r.savings, 0);
    assert.ok(r.warning.length > 0);
    for (const v of Object.values(r)) assert.ok(!Number.isNaN(v), `NaN in ${JSON.stringify(r)}`);
  }
});

test('a zero quote gives a warning and no NaN', () => {
  const r = norbertGambit({ ...base, ask: 0 });
  assert.equal(r.units, 0);
  assert.ok(r.warning.length > 0);
  assert.equal(r.bankCost, 625);
});
