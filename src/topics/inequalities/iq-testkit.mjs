/* test helpers of the inequalities qtypes (not shipped to the page): the SHOWN text is parsed and checked by itself,
   independently of the generators. */
import assert from 'node:assert/strict';
import { fx, lint, pieces } from '../equations-advanced/more-testkit.mjs';
import { seeded } from './iq-kit.js';
export { fx, lint, pieces, seeded };

const OPS = { '<': (a, b) => a < b, '<=': (a, b) => a <= b, '>': (a, b) => a > b, '>=': (a, b) => a >= b };
/** "[[-2 < x <= 3]]", "[[x < 0]] או [[x > 3]]", "[[x^2 - 9 < 0]]" → (x) => is it true for x */
export function sat(text) {
  const parts = String(text).split(' או ').map((s) => {
    const t = s.replace(/\[\[|\]\]/g, '').split(/\s*(<=|>=|<|>)\s*/);
    assert.ok(t.length === 3 || t.length === 5, s);
    const sides = t.filter((_, i) => i % 2 === 0).map((q) => fx(q)), ops = t.filter((_, i) => i % 2);
    const r9 = (v) => Math.round(v * 1e9) / 1e9;   // 30 + 25 * 8.8 is not exactly 250
    return (x) => ops.every((o, i) => OPS[o](r9(sides[i](x)), r9(sides[i + 1](x))));
  });
  return (x) => parts.some((f) => f(x));
}
export const HALVES = Array.from({ length: 81 }, (_, i) => -20 + i / 2);
export const setOf = (f, xs = HALVES) => xs.filter(f).join();
/** drawn length of a math piece: powers raised, <= is one sign */
export const drawn = (p) => p.replace(/<=|>=/g, '≤').replace(/\^/g, '').length;
/** a Hebrew prefix with a dash is never right before a minus ("ו-[[-2]]" reads as two dashes) */
export const noDashMinus = (texts) => texts.forEach((t) => assert.doesNotMatch(t, /[ובלמ]-(\[\[)?[-−]/, t));
/** the house rules on every shown text (maxPiece: card heads may be longer) */
export function clean(texts, maxPiece = 18) {
  for (const t of texts) {
    assert.deepEqual(lint(t), [], t);
    assert.doesNotMatch(t, /\d\.\d{4,}|--|״.*\[\[.*\]\].*״$/, t);
    for (const p of pieces(t)) assert.ok(drawn(p) <= maxPiece, `${drawn(p)}: ${p}`);
  }
}
export const cardsOf = (makeDeck) => (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
export const near = (got, want, tol, name) => assert.ok(Math.abs(got - want) <= tol, `${name}: ${got} (want ${want})`);
export const pct = (v) => `${(100 * v).toFixed(1)}%`;
export function noRepeat(cs) { for (let i = 1; i < cs.length; i++) assert.notEqual(cs[i].sig, cs[i - 1].sig); assert.equal(new Set(cs.map((c) => c.key)).size, cs.length); }
export function fixedEarly(cards, tests, within = 8) { for (let seed = 1; seed < 60; seed++) { const cs = cards(seed, within); for (const t of tests) assert.ok(cs.some(t), `seed ${seed}: ${t}`); } }
