/* "איפה הטעות?" (qtypes pp-5-1-b), chapter "5. קודקוד ממשוואה"; UI ./VertexSlip.jsx.
   A student looks for the vertex, four lines, exactly one wrong: 1 x = {-b|2a} with the numbers (written as in his lesson:
   {-(-8)|2*2}), 2 its value, 3 y with that x put in, 4 its value. Step 1 tap the wrong line, step 2 type the right x and y.
   y = ax^2 + bx + c: a ∈ ±1..±3, h whole ≠ 0, |h| ≤ 6, |b| ≤ 12, |c| ≤ 9 (Fable: line 3 stays on one line at 320px), |k| ≤ 30.
   Kinds (bag 10):
     MINUS 4    line 1: b instead of -b (his own mistake)    A2 1       line 1: a instead of 2a (|a| > 1)
     NEGSQ 3    line 4: (-2)^2 worked out as negative        DIVSIGN 2  line 2: the sign of the quotient turned
   Line 3 is never wrong. NEGSQ needs a negative x, so the other kinds show a negative x on ~61% of their cards (NEG_X, weighed
   so that neither "the x is negative → line 4, else 1" nor "a and b have the same sign → 4, else 1" passes 50%, test). b is positive and negative equally inside every kind (a minus on line 1 says
   nothing). Pure logic, no React. Tests: ./vertex-slip.test.mjs */
import { fq, ltr, pick, deckOf, readRows } from './pp-kit.js';
import { bag, withFixed, par, LINE_TEXT } from '../../equations-advanced/more-kit.js';
import { same } from '../../statistics/num-check.js';
import { num } from '../../new/core.js';

export const TEXT = { title: 'איפה הטעות?', ask2: 'מהו הקודקוד הנכון?' };
export const KINDS = ['MINUS', 'A2', 'NEGSQ', 'DIVSIGN'];
export const WEIGHTS = [4, 1, 3, 2];
const BAD = { MINUS: 1, A2: 1, DIVSIGN: 2, NEGSQ: 4 };
const NEG_X = { MINUS: 0.5, A2: 1, NEGSQ: 1, DIVSIGN: 0.65 };

const y0 = (a, b, c, x) => a * x * x + b * x + c;
/** the substitution line: 2*(-2)^2 - 8*(-2) + 1 */
export function putIn(a, b, c, x) {
  const A = a === 1 ? '' : a === -1 ? '-' : `${a}*`;
  return `${A}${par(x)}^2 ${b < 0 ? '-' : '+'} ${Math.abs(b)}*${par(x)}${c ? ` ${c < 0 ? '-' : '+'} ${Math.abs(c)}` : ''}`;
}
function build(kind, a, h, c, key) {
  const b = -2 * a * h, k = y0(a, b, c, h);
  const x = kind === 'A2' ? 2 * h : kind === 'NEGSQ' ? h : -h;             // the student's x
  const y = kind === 'NEGSQ' ? -a * h * h + b * h + c : y0(a, b, c, x);    // and y
  if (Math.abs(b) > 12 || Math.abs(k) > 30 || Math.abs(y) > 60) return null;
  if ((kind === 'A2' && Math.abs(a) === 1) || (kind === 'NEGSQ' && h > 0)) return null;
  const top = kind === 'MINUS' ? num(b) : b < 0 ? `-(${b})` : `-${b}`;
  return {
    key, kind, a, b, c, h, k, x, y, bad: BAD[kind], sig: `${kind}|${a}|${b}|${c}`, eq: `y = ${fq(a, b, c)}`,
    lines: [`x = {${top}|${kind === 'A2' ? a : `2*${par(a)}`}}`, `x = ${num(x)}`, `y = ${putIn(a, b, c, x)}`, `y = ${num(y)}`],
    why: {
      MINUS: 'בנוסחה כתוב [[-b]], אבל כאן כתבו את [[b]] עצמו',
      A2: 'במכנה של הנוסחה כתוב [[2a]], אבל כאן כתבו רק [[a]]',
      DIVSIGN: 'הסימן של תוצאת החילוק לא נכון',
      NEGSQ: 'מספר שלילי בריבוע הוא מספר חיובי',
    }[kind],
  };
}
/** the cards of a kind, by the sign of the x shown and the sign of b: 'nn', 'np', 'pn', 'pp' (n = negative) */
export function pool(kind) {
  const out = {};
  for (const a of [1, -1, 2, -2, 3, -3]) for (let h = -6; h <= 6; h++) for (let c = -9; c <= 9; c++) {
    const it = h && build(kind, a, h, c, '');
    if (it) { const cell = `${it.x < 0 ? 'n' : 'p'}${it.b < 0 ? 'n' : 'p'}`; (out[cell] = out[cell] || []).push([a, h, c]); }
  }
  return out;
}
const pools = {};
export function make(r = Math.random, kind = 'MINUS', key = 's1') {
  const p = pools[kind] || (pools[kind] = pool(kind));
  const cell = `${r() < NEG_X[kind] ? 'n' : 'p'}${r() < 0.5 ? 'n' : 'p'}`;
  return build(kind, ...pick(r, p[cell]), key);
}
export const FIXED = [(key) => build('MINUS', 2, 2, 1, key)];
export function makeDeck(r = Math.random) {
  const next = bag(r, KINDS, WEIGHTS);
  return withFixed(r, deckOf((q, key) => make(q, next(), key), r, 's'), FIXED);
}

/* step 2 */
export const rows2 = [{ name: ltr('x =') }, { name: ltr('y =') }];
export function msgs2(it, [x, y]) {
  if (same(x, it.x) && same(y, it.y)) return [LINE_TEXT.same];
  if (same(x, it.h)) return ['ה-[[x]] נכון. הציבו אותו שוב במשוואה'];
  const out = [`כאן [[a = ${num(it.a)}]] וגם [[b = ${num(it.b)}]], ומציבים ב-[[x = {-b|2a}]]`];
  if (!same(y, it.k)) out.push('קודם מוצאים את ה-[[x]], ואז מציבים אותו במשוואה');
  return out;
}
export function check2(it, vals) {
  const rd = readRows(vals, [`ה-${ltr('x')} של הקודקוד`, `ה-${ltr('y')} של הקודקוד`]);
  if (!rd.nums) return rd;
  const ok = [same(rd.nums[0], it.h), same(rd.nums[1], it.k)];
  return { ok, msgs: ok.every(Boolean) ? [] : msgs2(it, rd.nums) };
}
export const solved2 = (it) => `הקודקוד: [[(${num(it.h)}, ${num(it.k)})]]`;
export const lesson = (it) => `הדרך הנכונה: [[x = {${it.b < 0 ? `-(${it.b})` : `-${it.b}`}|2*${par(it.a)}} = ${num(it.h)}]], ולכן הקודקוד הוא [[(${num(it.h)}, ${num(it.k)})]]`;
