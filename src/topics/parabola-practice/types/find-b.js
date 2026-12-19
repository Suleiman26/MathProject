/* "מצאו את b" (qtypes pp-5-1-c), chapter "5. קודקוד ממשוואה" (plan-parabola-practice-2.md + Fable MUST, SHOULDs).
   y = ax^2 + bx + c with b missing and the vertex x = h given: a ∈ {1, 2, 3, −1, −2, ½}, h ∈ ±{1…5}, b = −2ah (whole),
   c ∈ ±{1…9}. Step 1: type b. Step 2: which of 4 parabolas with ONE other a2 (a2 ∉ {a, −a, 2a, a/2}; ½ only with an
   even h, Fable MUST: every b whole) also has its vertex at x = h: b ∈ {−2·a2·h (right), the step-1 b copied, +2·a2·h,
   −a2·h}, each with its own c ≠ the head's c. Fractions reduced ("-{3|2}", never {6|4}).
   Pure logic, no React. Tests: ./find-b.test.mjs */
import { fq, ltr, pick, shuffle, deckOf, readRows } from './pp-kit.js';
import { same } from '../../statistics/num-check.js';
import { num, signed, fracStr } from '../../new/core.js';

export const AS = [1, 2, 3, -1, -2, 0.5];
export const TEXT = {
  title: 'מצאו את b', label1: `המקדם ${ltr('b')}`, label2: `אותו קודקוד, ${ltr('a')} אחר`,
  lesson: 'ה-[[x]] של הקודקוד הוא [[{-b|2a}]], ולכן [[b]] שווה ל-[[-2a]] כפול ה-[[x]] של הקודקוד',
};
export const rows = [{ name: ltr('b =') }];
const size = (a) => (a === 1 ? '' : a === -1 ? '-' : a === 0.5 ? '{1|2}' : num(a));
const cOf = (r, not) => { for (;;) { const c = (r() < 0.5 ? 1 : -1) * (1 + Math.floor(r() * 9)); if (!not.includes(c)) return c; } };

export function make(r = Math.random, key = 'b1') {
  const a = pick(r, AS);
  const h = (r() < 0.5 ? 1 : -1) * (1 + Math.floor(r() * 5));
  const c = cOf(r, []);
  const b = -2 * a * h;
  const a2s = AS.filter((v) => v !== a && v !== -a && v !== 2 * a && v !== a / 2 && (v !== 0.5 || h % 2 === 0));
  const a2 = pick(r, a2s);
  const cs = [];
  const opts = shuffle(r, [
    { key: 'right', b: -2 * a2 * h },
    { key: 'copy', b },
    { key: 'sign', b: 2 * a2 * h },
    { key: 'half', b: -a2 * h },
  ]).map((o) => {
    const oc = cOf(r, [c, ...cs]);
    cs.push(oc);
    return { ...o, c: oc, text: `[[y = ${fq(a2, o.b, oc)}]]` };
  });
  return { key, a, h, c, b, a2, opts, sig: `${a}|${h}|${c}` };
}
export const makeDeck = (r = Math.random) => deckOf(make, r, 'b');

export const head = (it) => `בפרבולה [[y = ${size(it.a)}x^2 + bx ${signed(it.c)}]] המקדם [[b]] חסר. ה-[[x]] של הקודקוד הוא [[${num(it.h)}]]`;
export const ask1 = 'מהו [[b]]?';
/** the vertex x of ax^2 + tx + …: −t / 2a, reduced (a non-whole t: a decimal) */
export function vx(a, t) {
  if (!Number.isInteger(t)) return num(-t / (2 * a));
  return a === 0.5 ? num(-t) : fracStr(-t, 2 * a);
}
export function msg1(it, t) {
  if (!Number.isInteger(t)) return ['כאן [[b]] הוא מספר שלם'];   // a typed decimal: no rounded vertex x stated as a fact
  const out = [`עם [[b = ${num(t)}]] מקבלים [[x = ${vx(it.a, t)}]], ולא [[${num(it.h)}]]`];
  const { a, h } = it;
  if (same(t, 2 * a * h)) out.push('שימו לב למינוס בנוסחה [[x = {-b|2a}]]');
  else if (a !== 1 && same(t, -2 * h)) out.push('גם [[a]] נמצא בנוסחה');
  else if (same(t, -a * h)) out.push('במכנה יש [[2a]]');
  return out;
}
export function check(it, vals) {
  const rd = readRows(vals, [`המקדם ${ltr('b')}`]);
  if (!rd.nums) return rd;
  return same(rd.nums[0], it.b) ? { ok: [true], msgs: [] } : { ok: [false], msgs: msg1(it, rd.nums[0]) };
}
export const solved = (it) => `[[b = ${num(it.b)}]]`;

export const ask2 = (it) => `באיזו מהפרבולות האלה ה-[[x]] של הקודקוד הוא גם [[${num(it.h)}]]?`;
export function wrong2(it, said) {
  const o = it.opts.find((x) => x.key === said);
  return `ב-[[y = ${fq(it.a2, o.b, o.c)}]] מקבלים [[x = ${vx(it.a2, o.b)}]], ולא [[${num(it.h)}]]`;
}
const f = (v) => (v < 0 ? `(${num(v)})` : v === 0.5 ? '{1|2}' : num(v));   // negative factors in brackets
export const why2 = (it) => `[[b]] תלוי ב-[[a]]: כאן [[b = -2·${f(it.a2)}·${f(it.h)} = ${num(-2 * it.a2 * it.h)}]], ו-[[c]] לא משנה את ה-[[x]] של הקודקוד`;
