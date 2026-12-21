/* Shared pure helpers of the inequalities "תרגול נוסף" types (qtypes ineq-*, plan-inequalities-1.md; list: ./more.jsx).
   Relations of x to a number n: lt x < n, le x ≤ n, gt n < x, ge n ≤ x. A final answer is written only with "<" / "≤"
   (Sulaiman's rule, Topic.jsx ieqFinal), so the four options of a number are always the same four texts (relOpts), and
   the four of a double inequality are the four sign pairs (dblOpts): no option gives itself away.
   Pure logic, no React. Tests: node --test src/topics/inequalities/iq-kit.test.mjs */
import { num } from '../new/core.js';
import { ri, pick, shuffle, bag, deckOf, withFixed, seeded, rootBoxes, subMsg, MOVE_SIGN, plus, noStop } from '../equations-advanced/more-kit.js';
import { checkBoxes, readNum, same } from '../statistics/num-check.js';

export { num, ri, pick, shuffle, bag, deckOf, withFixed, seeded, rootBoxes, subMsg, MOVE_SIGN, plus, noStop, checkBoxes, readNum, same };

export const RELS = ['lt', 'le', 'gt', 'ge'];
export const FLIP = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' };
export const isLeft = (rel) => rel === 'lt' || rel === 'le';      // the solutions are to the left of n
export const isClosed = (rel) => rel === 'le' || rel === 'ge';    // n itself is a solution
export const relOf = (left, closed) => (left ? (closed ? 'le' : 'lt') : (closed ? 'ge' : 'gt'));
export const relStr = (rel, n) => ({ lt: `x < ${num(n)}`, le: `x <= ${num(n)}`, gt: `${num(n)} < x`, ge: `${num(n)} <= x` })[rel];
export const holds = (rel, n, x) => ({ lt: x < n, le: x <= n, gt: x > n, ge: x >= n })[rel];
/** l op r, with op one of < <= > >= */
export const holdsOp = (l, op, r) => ({ '<': l < r, '<=': l <= r, '>': l > r, '>=': l >= r })[op];
export const relOpts = (n) => RELS.map((k) => ({ key: k, text: `[[${relStr(k, n)}]]` }));

/** lo < x <= hi; cl / ch: is the end itself included */
export const dblStr = (lo, cl, ch, hi) => `${num(lo)} ${cl ? '<=' : '<'} x ${ch ? '<=' : '<'} ${num(hi)}`;
export const dblKey = (cl, ch) => `${cl ? 'c' : 'o'}${ch ? 'c' : 'o'}`;
export const COMBOS = ['oo', 'oc', 'co', 'cc'];
export const dblOpts = (lo, hi) => COMBOS.map((k) => ({ key: k, text: `[[${dblStr(lo, k[0] === 'c', k[1] === 'c', hi)}]]` }));
export const inDbl = (it, x) => (it.cl ? x >= it.lo : x > it.lo) && (it.ch ? x <= it.hi : x < it.hi);

/** a deck that opens with Sulaiman's own cards, in his order, then `deck` (never the same card twice in a row) */
export function firstFixed(deck, fixed) {
  let n = 0, last = '';
  return () => {
    let it;
    if (n < fixed.length) it = fixed[n](`fixed-${n + 1}`);
    else { it = deck(); for (let t = 0; t < 30 && it.sig === last; t++) it = deck(); }
    n += 1; last = it.sig;
    return it;
  };
}

/** checkBoxes with equal messages shown once and no full stop right after math */
export function boxes(answers, vals, msgFor, names) {
  const r = noStop(checkBoxes(answers, plus(vals), msgFor, names));
  return r.msgs ? { ...r, msgs: [...new Set(r.msgs)] } : r;
}

/** the axis of SegLine: labels lo − 1 … hi + 1 (≤ 9 labels), viewBox 300 wide */
export function segAxis(lo, hi) {
  const from = lo - 1, to = hi + 1, n = to - from, step = Math.min(38, 270 / n);
  const x0 = 150 - (n * step) / 2;
  return { step, ticks: Array.from({ length: n + 1 }, (_, i) => ({ v: from + i, x: x0 + i * step })), at: (v) => x0 + (v - from) * step };
}
/** a number drawn as SVG text: a real minus */
export const axisNum = (n) => num(n).replace('-', '−');
