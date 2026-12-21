/* "מי מעל מי?" (qtypes ix-3-2-a "איפה אחת מעל השנייה?"), tab "תרגול נוסף" of chapter "3. פרבולה–פרבולה".
   Two parabolas f, g that meet at whole p < q: type the two meeting x's, type both values at a test point between
   them, then pick the whole region where one is above the other. The graph comes only after the last answer.
   Pure logic. Tests: ./who-above.test.mjs
   Card: leading coefficients (1,-1) (2,1) (1,-2) (2,-1) and swaps; f - g = D(x - p)(x - q); p, q in -4..5, q - p ≥ 2;
   |b| ≤ 8, |c| ≤ 20; test t strictly between p and q, 0 only when nothing else is there. Asked "f above g" or
   "g above f" 50/50 → "between" is right on half of the cards. */
import { ri, pick, shuffle, rootBoxes } from '../equations-advanced/more-kit.js';
import { num, poly } from '../new/core.js';
import { at, checkBoxes, makeDeckOf } from './more-kit.js';

export const TEXT = {
  title: 'מי מעל מי?',
  label1: 'איפה הגרפים נפגשים?',
  label2: 'בדיקת נקודה',
  label3: 'התחום',
  intro1: 'באילו ערכי [[x]] הגרפים נפגשים?',
  lesson: 'בין שתי נקודות החיתוך פונקציה אחת מעל השנייה, ומחוץ להן הסדר מתהפך. לכן מספיק לבדוק נקודה אחת',
};
const LEAD = [[1, -1], [2, 1], [1, -2], [2, -1], [-1, 1], [1, 2], [-2, 1], [-1, 2]];
const KINDS = ['between', 'outside'];

function card(f, g, p, q, t, kind, order, key) {
  const fUp = at(f, t) > at(g, t);                       // f is the higher one between p and q
  const askF = kind === 'between' ? fUp : !fUp;
  return { key, f, g, p, q, t, kind, order, up: askF ? 'f' : 'g', low: askF ? 'g' : 'f', ft: at(f, t), gt: at(g, t), sig: `${f}|${g}` };
}
export function make(r, kind, key) {
  for (;;) {
    const [a1, a2] = pick(r, LEAD), D = a1 - a2;
    const p = ri(r, -4, 3), q = ri(r, p + 2, 5);
    const g = [a2, ri(r, -6, 6), ri(r, -12, 12)];
    const f = [a1, g[1] - D * (p + q), g[2] + D * p * q];
    if ([f, g].some((c) => Math.abs(c[1]) > 8 || Math.abs(c[2]) > 20)) continue;
    if (Math.abs(at(f, p)) > 40 || Math.abs(at(f, q)) > 40) continue;
    const ts = []; for (let x = p + 1; x < q; x++) if (x !== 0) ts.push(x);
    const t = ts.length ? pick(r, ts) : 0;
    return card(f, g, p, q, t, kind, shuffle(r, ['between', 'outside', 'left', 'right']), key);
  }
}
// his example: f = x^2, g = -x^2 + 8, "g above f" → -2 < x < 2
export const FIXED = [(key) => card([1, 0, 0], [-1, 0, 8], -2, 2, 1, 'between', ['left', 'between', 'right', 'outside'], key)];
export const makeDeck = (r = Math.random) => makeDeckOf(r, KINDS, [1, 1], make, 'wa', FIXED);

export const heads = (it) => [`[[f(x) = ${poly(it.f)}]]`, `[[g(x) = ${poly(it.g)}]]`];
const val = (it, n, x) => at(it[n], x);

/* step 1 (any order) */
export const rows1 = () => [{ name: 'x =', unit: '' }, { name: 'x =', unit: '' }];
const apart = (it, v) => `[[f(${num(v)}) = ${num(val(it, 'f', v))}]] אבל [[g(${num(v)}) = ${num(val(it, 'g', v))}]], ולכן הגרפים לא נפגשים שם`;
export const check1 = (it, vals) => rootBoxes([it.p, it.q], vals, () => 0, 0, ['ערך הראשון', 'ערך השני'], (i, v) => apart(it, v));
export const solved1 = (it) => `הגרפים נפגשים ב-[[x = ${it.p}]] וב-[[x = ${it.q}]]`;

/* step 2 */
export const intro2 = (it) => `נבדוק נקודה ביניהן: הציבו [[x = ${it.t}]]`;
export const rows2 = (it) => [{ name: `f(${it.t}) =`, unit: '' }, { name: `g(${it.t}) =`, unit: '' }];
export function msg2(it, i, v, all) {
  if (all[0] === it.gt && all[1] === it.ft) return 'החלפתם בין [[f]] ל-[[g]]';
  const [a, b, c] = i ? it.g : it.f;
  if (a < 0 && it.t !== 0 && v === -a * it.t ** 2 + b * it.t + c) return `ב-[[${i ? 'g' : 'f'}]] קודם מעלים בריבוע, ואז כופלים במקדם השלילי`;
  return `הציבו [[x = ${it.t}]] בכל אחת מהפונקציות`;
}
export const check2 = (it, vals) => checkBoxes([it.ft, it.gt], vals, (i, v, all) => msg2(it, i, v, all), [`[[f(${it.t})]]`, `[[g(${it.t})]]`]);
export const solved2 = (it) => `[[f(${it.t}) = ${it.ft}]] וגם [[g(${it.t}) = ${it.gt}]]`;

/* step 3 */
export const ask3 = (it) => `מהו כל התחום שבו [[${it.up}]] מעל [[${it.low}]]?`;
export const optText = (it, k) => ({
  between: `[[${it.p} < x < ${it.q}]]`,
  outside: `[[x < ${it.p}]] או [[${it.q} < x]]`,
  left: `[[x < ${it.p}]]`,
  right: `[[${it.q} < x]]`,
}[k]);
export const opts3 = (it) => it.order.map((k) => ({ key: k, text: optText(it, k) }));
export function msg3(it, k) {
  if (it.kind === 'outside' && k !== 'between') return `זה נכון גם בצד השני: ב-[[x = ${k === 'left' ? it.q + 1 : it.p - 1}]] גם [[${it.up}]] מעל [[${it.low}]]`;
  if (it.kind === 'between' && k !== 'outside') return `ב-[[x = ${k === 'left' ? it.p - 1 : it.q + 1}]] הסדר הפוך: [[${it.low}]] מעל [[${it.up}]]`;
  return `בדקתם את [[x = ${it.t}]]: שם [[${it.kind === 'between' ? it.up : it.low}]] מעל [[${it.kind === 'between' ? it.low : it.up}]]`;
}
export const why3 = (it) => (it.kind === 'between'
  ? `בין הנקודות [[${it.up}]] מעל [[${it.low}]], ומחוץ להן הסדר מתהפך`
  : `בין הנקודות [[${it.low}]] מעל [[${it.up}]], ומחוץ להן הסדר מתהפך`);

/** the window of the end graph: { x: [from, to], y: [from, to], uy (px of one y unit), ty (step of the y numbers), bands } */
export function graphOf(it) {
  const x = [Math.min(it.p - 2, -1), Math.max(it.q + 2, 1)];
  const ys = [0]; for (let v = it.p - 1; v <= it.q + 1; v++) ys.push(val(it, 'f', v), val(it, 'g', v));
  for (const c of [it.f, it.g]) { const top = -c[1] / (2 * c[0]); if (top > x[0] && top < x[1]) ys.push(at(c, top)); }   // never cut off a vertex
  const lo = Math.min(...ys), hi = Math.max(...ys), ty = [1, 2, 5, 10, 20].find((s) => (hi - lo) / s <= 9) || 40;
  const y = [Math.floor(lo / ty) * ty, Math.ceil(hi / ty) * ty];
  return { x, y, ty, uy: 230 / (y[1] - y[0]), bands: it.kind === 'between' ? [[it.p, it.q]] : [[x[0], it.p], [it.q, x[1]]] };
}
export const caption = (it) => `הצבוע: התחום שבו [[${it.up}]] מעל [[${it.low}]]`;
