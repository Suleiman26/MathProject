/* Reads the truth back for the tests of batch A2 (isosceles basics): from the names, the printed numbers and the drawn points only. Not shipped. */
import assert from 'node:assert/strict';
import { len, maths } from './tri-testkit.mjs';

export const RAD = Math.PI / 180;
/** 'KLM' → KL, KM, LM; the corner opposite a side */
export const sides3 = (n) => [n[0] + n[1], n[0] + n[2], n[1] + n[2]];
export const opposite = (n, s) => [...n].find((x) => !s.includes(x));
/** the angles written under the corners: { K: 40, … } (an open one: null) */
export const written = (corners) => Object.fromEntries(corners.map((c) => { const p = maths(c.text)[0], m = p.match(/∢([A-Z])(?: = ([\d.]+)°)?$/); assert.equal(m[2] ? +m[2] : null, c.d); return [m[1], c.d]; }));
/** drawn lengths equal? */
export const same = (fig, s, t) => Math.abs(len(fig, s) / len(fig, t) - 1) < 1e-6;
/** the pairs of equal sides of a drawn triangle, as 'KL = LM' */
export const equalPairs = (fig, n) => { const s = sides3(n); return [[0, 1], [0, 2], [1, 2]].filter(([i, j]) => same(fig, s[i], s[j])).map(([i, j]) => `${s[i]} = ${s[j]}`); };
/** the best a rule can do that never reads the maths: rules = { name: (card) → the key it taps } → prints and returns the shares */
export function blind(what, cards, right, rules, max) {
  const out = Object.entries(rules).map(([k, f]) => [k, cards.filter((c) => f(c) === right(c)).length / cards.length]);
  console.log(`blind ${what}: ${out.map(([k, v]) => `${k} ${(100 * v).toFixed(0)}%`).join(' · ')}`);
  for (const [k, v] of out) assert.ok(v <= max, `${what}: "${k}" wins ${v.toFixed(2)}`);
  return Object.fromEntries(out);
}
export const strip = (t) => t.replace(/\[\[|\]\]/g, '');
export const longest = (opts) => opts.reduce((a, o) => (strip(o.text).length > strip(a.text).length ? o : a)).key;
export const shortest = (opts) => opts.reduce((a, o) => (strip(o.text).length < strip(a.text).length ? o : a)).key;
