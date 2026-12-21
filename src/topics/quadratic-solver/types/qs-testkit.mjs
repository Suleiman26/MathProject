/* test helpers of the quadratic-solver qtypes (not shipped to the page) */
import assert from 'node:assert/strict';
import { seeded } from './qs-kit.js';
import { fx, lint, pieces } from '../../equations-advanced/more-testkit.mjs';
export { fx, lint, pieces, seeded };

export const deal = (makeDeck, seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
/** the house rules on one shown text; fb: also "a maths piece is at most 18 characters" (feedback at 320px) */
export function okText(t, fb = false) {
  assert.deepEqual(lint(t), [], t);
  assert.ok(!/\.\d{4,}/.test(t), `raw float: ${t}`);
  assert.ok(!/--|- -|\+ \+/.test(t.replace(/ו-\[\[-/g, '')) || /\(-/.test(t), t);
  if (fb) for (const p of pieces(t)) assert.ok(p.replace(/\^/g, '').length <= 18, `long piece "${p}" in ${t}`);
  return true;
}
/** both sides of a shown equation as functions of x */
export const sidesOf = (eq) => { const [l, r] = eq.split(' = '); return [fx(l), fx(r)]; };
/** whole roots of a shown equation, by scan */
export function scan(eq, from = -120, to = 120) {
  const [l, r] = sidesOf(eq), out = [];
  for (let x = from; x <= to; x++) if (Math.abs(l(x) - r(x)) < 1e-9) out.push(x);
  return out;
}
/** "עם x = v … L … R" numbers recomputed from the shown equation */
export const nums = (t) => pieces(t).map((p) => (/^x = /.test(p) ? Number(p.slice(4)) : Number(p)));
export const share = (cs, f) => cs.filter(f).length / cs.length;
export const near = (v, want, tol = 0.03, what = '') => assert.ok(Math.abs(v - want) <= tol, `${what} ${v} ≠ ${want}`);
export const noRepeat = (cs) => cs.forEach((c, i) => { if (i) assert.notEqual(c.sig, cs[i - 1].sig, c.sig); });
export const keysUnique = (cs) => assert.equal(new Set(cs.map((c) => c.key)).size, cs.length);
/** the fixed cards come among the first 9 of every deck */
export function fixedDealt(makeDeck, test, n = 60) { for (let s = 1; s < n; s++) assert.ok(deal(makeDeck, s, 10).some(test), `seed ${s}`); }
export const srt = (a) => [...a].sort((p, q) => p - q);
export const pct = (v) => `${(100 * v).toFixed(1)}%`;
