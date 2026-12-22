/* test helpers of slider batch 2: every message recomputed from the text the student reads (not from the card's own fields) */
import assert from 'node:assert/strict';
import { lint } from '../../components/slide/slide-testkit.mjs';
import { ev, pieces } from './more-testkit.mjs';

export { lint, ev, pieces };
export const near = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a));
/** every maths piece "a = b (= c)" without letters is a true equality; "[[left = right]]" with a letter is left to the type */
export function sums(text) {
  let n = 0;
  for (const p of pieces(text)) {
    if (/[a-wyz]/.test(p.replace(/^x = /, '')) || !p.includes('=')) continue;
    const parts = p.replace(/^x = /, '').split(' = ');
    if (parts.length < 2 || parts.some((q) => /x/.test(q))) continue;
    const v = parts.map((q) => ev(q)); v.forEach((k) => assert.ok(near(k, v[0]), `${p} in ${text}`)); n++;
  }
  return n;
}
/** a counted message: the house rules, the sums, ≤ 40 elements */
export function said(text) { lint(text, { fb: true }); sums(text); return text; }
/** shares of the cards on which a shortcut gives the right answer */
export function shortcuts(cards, rules) {
  return Object.fromEntries(Object.entries(rules).map(([k, f]) => [k, +(cards.filter((c) => f(c)).length / cards.length).toFixed(3)]));
}
export const deal = (makeDeck, r, n) => { const d = makeDeck(r); return Array.from({ length: n }, d); };
export function fresh(cards) { cards.forEach((c, i) => { if (i) { assert.notEqual(c.sig, cards[i - 1].sig); assert.notEqual(c.sig, cards[0].sig); } }); return new Set(cards.map((c) => c.sig)).size; }
