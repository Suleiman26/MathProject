/* Shared by the tests of the five parabola types on the graph step. */
import assert from 'node:assert/strict';
import { lint } from '../../../components/sort/sort-testkit.mjs';
export { checkGraph } from '../../../components/graph/graph-testkit.mjs';
export { lint };
export const pts = (s) => [...String(s).matchAll(/\((-?\d+), (-?\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]);
/** "y = -2x^2 - 8x + 6" as the student reads it → a function */
export function fnOf(text) {
  const js = text.replace(/^y = /, '').replace(/-x/g, '-1*x').replace(/(\d)x/g, '$1*x').replace(/x\^2/g, 'X').replace(/x/g, '(x)').replace(/X/g, '(x*x)').replace(/^-1\*\(x\*x\)/, '-1*(x*x)');
  return new Function('x', `return ${js}`);
}
/** the first card once among the first 9, never the same card twice in a row, every key new */
export function deckOk(makeDeck, rng, sig) {
  for (let s = 1; s <= 30; s++) {
    const d = makeDeck(rng(s * 7919)); let last = null, at = -1; const keys = new Set();
    for (let i = 0; i < 40; i++) { const it = d(); assert.notEqual(it.sig, last); last = it.sig; keys.add(it.key); if (at < 0 && it.sig === sig) at = i; }
    assert.ok(at >= 0 && at <= 9, `his card at ${at}`); assert.equal(keys.size, 40);
  }
}
/** every text of a step of number boxes: right in, right out; every wrong v in a range gets messages that pass the rules */
export const lintAll = (list) => list.flat().forEach((t) => lint(t));
export const msgsOk = (r) => { assert.ok(r.msgs.length); r.msgs.forEach((m) => lint(m, { fb: true })); lint(r.msgs.join(' '), { fb: true }); };
/** messages of the step "the cut with the y axis" (graph-kit.js cutMsg) */
export const cutTruth = (f, b) => (m, q) => {
  if (/המקדם/.test(m)) return q[0] === 0 && q[1] === b;
  if (/לא יוצא/.test(m)) return q[0] === 0 && m.includes(`לא יוצא [[${q[1]}]]`) && f(0) !== q[1];
  if (/תמיד/.test(m)) return q[0] !== 0 && m.includes(`הוא [[${q[0]}]]`);
  return q[1] === 0 && q[0] !== 0;
};
