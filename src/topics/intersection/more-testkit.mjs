/* test helpers of the intersection qtypes (not shipped to the page): the shown math text is read back as a function
   (../equations-advanced/more-testkit.mjs), so the tests check what the student SEES, not the generators' numbers. */
import assert from 'node:assert/strict';
import { seeded } from '../equations-advanced/more-kit.js';
import { fx, lint, pieces } from '../equations-advanced/more-testkit.mjs';
export { fx, lint, pieces, seeded };

/** 'y = 1 - 4x' / 'y + 3x = 5' → y as a function of x */
export function yOf(text) {
  const [l, r] = text.split(' = ');
  const L = fx(l === 'y' ? '0' : l.replace(/^y /, '0 ')), R = fx(r);
  return (x) => R(x) - L(x);
}
/** the house rules on a shown text; every math piece ≤ max characters ("^" is not drawn) */
export function ok(t, max = 18) {
  assert.deepEqual(lint(t), [], t);
  for (const p of pieces(t)) {
    assert.ok(p.replace(/[\^{}]/g, '').length <= max, `too long: ${p}`);
    assert.doesNotMatch(p, /\d\.\d{3}/, p);
    assert.doesNotMatch(p, /[א-ת]/, p);
  }
}
export const cards = (makeDeck, seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
export const pc = (a, n) => (100 * a) / n;
/** a fixed card comes among the first 8 of every deck; no card twice in a row; keys differ */
export function deckRules(makeDeck, sigs) {
  for (let s = 1; s < 60; s++) {
    const cs = cards(makeDeck, s, 60);
    for (const g of sigs) assert.ok(cs.slice(0, 10).some((it) => it.sig === g), `fixed card ${g}`);
    for (let i = 1; i < cs.length; i++) assert.notEqual(cs[i].sig, cs[i - 1].sig);
    assert.equal(new Set(cs.map((c) => c.key)).size, cs.length);
  }
}
