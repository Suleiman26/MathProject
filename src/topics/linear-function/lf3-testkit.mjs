/* test helpers of the linear-function batch lf-3 types (not shipped to the page) */
import assert from 'node:assert/strict';
import { lint, pieces, ev } from '../equations-advanced/more-testkit.mjs';
export { seeded } from '../equations-advanced/more-kit.js';
export { pieces, ev };
export const N = 4000;
/** the house rules on every shown text: lint + a math piece ≤ 18 signs ({a|b} counts as its wider part), "^" nowhere,
    no raw float (more than 2 decimals) */
export const good = (...texts) => goodAt(18, ...texts);
export function goodAt(max, ...texts) {
  for (const t of texts.flat()) {
    assert.deepEqual(lint(t), [], t);
    assert.ok(!/\^/.test(t), t);
    assert.ok(!/\d\.\d{3,}/.test(t), t);
    for (const p of pieces(t)) {
      const len = p.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, a, b) => (a.length > b.length ? a : b)).length;
      assert.ok(len <= max, `${p} (${len})`);
    }
  }
}
/** "2y = 4x + 6" → { m, b }: solved from the SHOWN text, not from the generator's numbers */
export function lineFromText(s) {
  const [L, R] = s.split('=');
  const f = (side, x, y) => ev(side.replace(/(\d)([xy])/g, '$1*$2').replace(/x/g, `(${x})`).replace(/y/g, `(${y})`));
  const g = (x, y) => f(L, x, y) - f(R, x, y);
  const c = g(0, 0), X = g(1, 0) - c, Y = g(0, 1) - c;
  return { m: -X / Y, b: -c / Y };
}
export const eq = (a, b, note) => assert.ok(Math.abs(a - b) < 1e-9, note || `${a} ≠ ${b}`);
export const pct = (n, all) => (100 * n) / all;
/** the deck deals the fixed card once among the first 8, and never the same card twice in a row */
export function deckOk(deck, FIXED, seeded) {
  for (let s = 1; s <= 40; s++) {
    const d = deck(seeded(s * 7919)); let last = null, at = -1; const keys = new Set();
    for (let i = 0; i < 40; i++) {
      const it = d(); assert.notEqual(it.sig, last); last = it.sig; keys.add(it.key);
      if (at < 0 && it.sig === FIXED.sig) at = i;
    }
    assert.ok(at >= 0 && at <= 9, `fixed at ${at}`); assert.equal(keys.size, 40);
  }
}
