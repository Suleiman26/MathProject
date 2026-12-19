/* "טבלה שזזה" (qtypes pp-2-1-c), chapter "2. הזזות של פרבולה", group "הזזה אנכית" (plan-parabola-practice-2.md,
   Fable plan review). A table of values of y = ax^2 (a ∈ {1, −1, 2}, x = s…s+4, s ∈ {−3, −2, −1}); the parabola is moved
   d ∈ ±{1…6} up / down. Step 1: type the 5 values of y = ax^2 + d (by value). Step 2: a point OUTSIDE the table,
   (X, aX^2) with X ∈ ±{4, 5} (a = 2: ±4): which point is on the moved parabola? 2×2 options (which coordinate moves ×
   which way); exactly one lies on the new curve (Fable MUST: (X ± d, Y) would only at |d| = 7 or 9; tested).
   Chapter 2 never says "קודקוד" (board #140). Pure logic, no React. Tests: ./shift-table.test.mjs */
import { fq, pt, units, ltr, pick, shuffle, deckOf, readRows } from './pp-kit.js';
import { same } from '../../statistics/num-check.js';
import { num } from '../../new/core.js';

export const TEXT = {
  title: 'טבלה שזזה', label1: 'הערכים אחרי ההזזה', label2: 'נקודה מחוץ לטבלה',
  lesson: 'הזזה למעלה או למטה משנה רק את ה-[[y]], ובאותה כמות בכל נקודה',
  xMoved: 'בהזזה למעלה או למטה שיעור ה-[[x]] לא משתנה: זז רק ה-[[y]]',
};
const tm = (v) => num(v).replace('-', '−');          // a true minus outside [[ ]]

export function make(r = Math.random, key = 's1') {
  const a = pick(r, [1, -1, 2]);
  const d = (r() < 0.5 ? 1 : -1) * (1 + Math.floor(r() * 6));
  const s = pick(r, [-3, -2, -1]);
  const xs = [0, 1, 2, 3, 4].map((i) => s + i);
  const base = xs.map((x) => a * x * x);
  const vals = base.map((v) => v + d);
  const X = (r() < 0.5 ? 1 : -1) * (a === 2 ? 4 : pick(r, [4, 5]));
  const Y = a * X * X;
  const opts = shuffle(r, [
    { key: 'right', p: [X, Y + d] },
    { key: 'way', p: [X, Y - d] },
    { key: 'xr', p: [X + d, Y] },
    { key: 'xl', p: [X - d, Y] },
  ]).map((o) => ({ ...o, text: `[[${pt(o.p[0], o.p[1])}]]` }));
  return { key, a, d, s, xs, base, vals, X, Y, opts, sig: `${a}|${d}|${s}|${X}` };
}
export const makeDeck = (r = Math.random) => deckOf(make, r, 's');

export const oldF = (it) => `y = ${fq(it.a, 0, 0)}`;
export const newF = (it) => `y = ${fq(it.a, 0, it.d)}`;
export const NAMES = (it) => it.xs.map((x) => `ב-${ltr(`x = ${tm(x)}`)}`);
export const rows = (it) => NAMES(it).map((name) => ({ name }));
export const head1 = (it) => `הנה ערכים של הפרבולה [[${oldF(it)}]]:`;
export const head2 = (it) => `מזיזים אותה ${units(Math.abs(it.d))} ${it.d > 0 ? 'למעלה' : 'למטה'} ומקבלים [[${newF(it)}]]`;
export const ask1 = (it) => `השלימו את הערכים של [[${newF(it)}]]:`;
export const cap2 = (it) => `הערכים של [[${newF(it)}]]`;

/** line 2 for a wrong value v typed at x (first that fits; Fable SHOULD: a fixed order when two kinds meet) */
export function kindLine(it, x, v) {
  const { a, d } = it;
  if (same(v, a * x * x)) return `[[${num(v)}]] הוא הערך לפני ההזזה`;
  if (a === -1 && same(v, x * x + d)) return 'בנוסחה יש מינוס לפני [[x^2]]';
  if (a === 2 && same(v, x * x + d)) return 'בנוסחה יש [[2]] לפני [[x^2]]';
  if (same(v, a * x * x - d)) return d > 0 ? `[[+ ${d}]] מגדיל כל ערך, לא מקטין` : `[[- ${-d}]] מקטין כל ערך, לא מגדיל`;
  return null;
}
/** NumStep check: { empty } | { missing, note } | { ok, msgs } (≤ 2 lines, both about the first wrong row) */
export function check(it, vals) {
  const rd = readRows(vals, NAMES(it).map((n) => `הערך ${n}`));
  if (!rd.nums) return rd;
  const ok = rd.nums.map((v, i) => same(v, it.vals[i]));
  const i = ok.indexOf(false);
  if (i < 0) return { ok, msgs: [] };
  const x = it.xs[i];
  const msgs = [`הציבו [[x = ${num(x)}]] בנוסחה [[${newF(it)}]]`];
  const k = kindLine(it, x, rd.nums[i]);
  if (k) msgs.push(k);
  return { ok, msgs };
}
export const solved = (it) => `הערכים: [[${it.vals.map(num).join(', ')}]]`;

export const ask2 = (it) => `הנקודה [[${pt(it.X, it.Y)}]] נמצאת על [[${oldF(it)}]], מחוץ לטבלה. איזו נקודה נמצאת על [[${newF(it)}]]?`;
export function wrong2(it, said) {
  if (said === 'xr' || said === 'xl') return TEXT.xMoved;
  const d = it.d;
  return d > 0
    ? `ב-[[${newF(it)}]] מוסיפים [[${d}]] לכל ערך של [[${oldF(it)}]]`
    : `ב-[[${newF(it)}]] מחסירים [[${-d}]] מכל ערך של [[${oldF(it)}]]`;
}
export const why2 = (it) => (it.d > 0
  ? `[[${num(it.Y)} + ${it.d} = ${num(it.Y + it.d)}]]: כל ערך גדל ב-[[${it.d}]], בכל נקודה`
  : `[[${num(it.Y)} - ${-it.d} = ${num(it.Y + it.d)}]]: כל ערך קטן ב-[[${-it.d}]], בכל נקודה`);
