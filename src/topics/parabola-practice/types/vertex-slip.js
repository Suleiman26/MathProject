/* "איפה הטעות?" (qtypes pp-5-1-b), chapter "5. קודקוד ממשוואה"; UI ./VertexSlip.jsx.
   A student looks for the vertex, four lines, exactly one wrong: 1 x = {-b|2a} with the numbers (written as in his lesson:
   {-(-8)|2*2}), 2 its value, 3 y with that x put in, 4 its value. Step 1 tap the wrong line, step 2 type the right x and y.
   y = ax^2 + bx + c: a ∈ ±1..±3, h whole ≠ 0, |h| ≤ 6, |b| ≤ 12, |c| ≤ 9 (Fable: line 3 stays on one line at 320px), |k| ≤ 30.
   Every line is the wrong one equally often (lineDeck). Kinds, with their weights inside the line:
     1  MINUS 3    b instead of -b (his own mistake)         A2 1       a instead of 2a (|a| > 1)
     2  DIVSIGN    the sign of the quotient turned
     3  NOSQ 1     the square forgotten: 2*3 - 8*3 + 1       LOSTNEG 1  x = -2 put in the second place without its minus
     4  NEGSQ 2    (-2)^2 worked out as negative             ORDER 1    2*3^2 worked out as (2*3)^2 (|a| > 1)
   A2, LOSTNEG and NEGSQ need a negative x, so the other kinds are weighed (NEG_X) until every line shows a negative x on
   ~2/3 of its cards: the sign of x says nothing about the line. b is positive and negative equally inside every kind (a minus on
   line 1 says nothing). Pure logic, no React. Tests: ./vertex-slip.test.mjs */
import { fq, ltr, pick, readRows } from './pp-kit.js';
import { lineDeck, par, LINE_TEXT } from '../../equations-advanced/more-kit.js';
import { same } from '../../statistics/num-check.js';
import { num } from '../../new/core.js';

export const TEXT = { title: 'איפה הטעות?', ask2: 'מהו הקודקוד הנכון?' };
export const LINES = { 1: { MINUS: 3, A2: 1 }, 2: { DIVSIGN: 1 }, 3: { NOSQ: 1, LOSTNEG: 1 }, 4: { NEGSQ: 2, ORDER: 1 } };
const BAD = { MINUS: 1, A2: 1, DIVSIGN: 2, NOSQ: 3, LOSTNEG: 3, NEGSQ: 4, ORDER: 4 };
const NEG_X = { MINUS: 0.55, A2: 1, DIVSIGN: 0.66, NOSQ: 0.33, LOSTNEG: 1, NEGSQ: 1, ORDER: 0 };
const X_RIGHT = ['NOSQ', 'LOSTNEG', 'NEGSQ', 'ORDER'];                      // the student's x is still the right one

const y0 = (a, b, c, x) => a * x * x + b * x + c;
/** the substitution line: 2*(-2)^2 - 8*(-2) + 1; slip NOSQ: 2*(-2) - 8*(-2) + 1, LOSTNEG: 2*(-2)^2 - 8*2 + 1 */
export function putIn(a, b, c, x, slip) {
  const A = a === 1 ? '' : a === -1 ? '-' : `${a}*`;
  return `${A}${par(x)}${slip === 'NOSQ' ? '' : '^2'} ${b < 0 ? '-' : '+'} ${Math.abs(b)}*${par(slip === 'LOSTNEG' ? -x : x)}${c ? ` ${c < 0 ? '-' : '+'} ${Math.abs(c)}` : ''}`;
}
function build(kind, a, h, c, key) {
  const b = -2 * a * h, k = y0(a, b, c, h);
  const x = kind === 'A2' ? 2 * h : X_RIGHT.includes(kind) ? h : -h;       // the student's x
  const y = {                                                              // and y
    NOSQ: a * h + b * h + c, LOSTNEG: a * h * h - b * h + c, NEGSQ: -a * h * h + b * h + c, ORDER: a * a * h * h + b * h + c,
  }[kind] ?? y0(a, b, c, x);
  if (Math.abs(b) > 12 || Math.abs(k) > 30 || Math.abs(y) > 60) return null;
  if ((kind === 'A2' && Math.abs(a) === 1) || (['NEGSQ', 'LOSTNEG'].includes(kind) && h > 0)) return null;
  if ((kind === 'ORDER' && Math.abs(a) === 1) || (x === h && y === k)) return null;
  const top = kind === 'MINUS' ? num(b) : b < 0 ? `-(${b})` : `-${b}`;
  return {
    key, kind, a, b, c, h, k, x, y, bad: BAD[kind], sig: `${kind}|${a}|${b}|${c}`, eq: `y = ${fq(a, b, c)}`,
    lines: [`x = {${top}|${kind === 'A2' ? a : `2*${par(a)}`}}`, `x = ${num(x)}`, `y = ${putIn(a, b, c, x, kind)}`, `y = ${num(y)}`],
    why: {
      MINUS: 'בנוסחה כתוב [[-b]], אבל כאן כתבו את [[b]] עצמו',
      A2: 'במכנה של הנוסחה כתוב [[2a]], אבל כאן כתבו רק [[a]]',
      DIVSIGN: 'הסימן של תוצאת החילוק לא נכון',
      NOSQ: 'במשוואה כתוב [[x^2]], אבל בהצבה הריבוע נשכח',
      LOSTNEG: 'את [[x]] מציבים בשני המקומות עם המינוס שלו, ובאחד מהם המינוס נשכח',
      NEGSQ: 'מספר שלילי בריבוע הוא מספר חיובי',
      ORDER: 'קודם מעלים בריבוע, ורק אחר כך כופלים במספר שלפניו',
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
export const makeDeck = (r = Math.random) => lineDeck(r, LINES, make, 's', { line: 1, card: (key) => build('MINUS', 2, 2, 1, key) });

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
