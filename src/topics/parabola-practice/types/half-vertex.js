/* "קודקוד שאינו שלם" (qtypes pp-5-1-a), chapter "5. קודקוד ממשוואה" (plan-parabola-practice-4.md + Fable plan review:
   own row reader, k ≠ h, "כמעט" by the printed values).
   y = ax^2 + bx + c with a ∈ {1 (35%), −1 (25%), 2 (20%), −2 (20%)}; a = ±1: b ∈ ±{1, 3, 5, 7} (h a half, k in quarters);
   a = ±2: b ∈ ±{2, 6, 10} (h a half, k in halves); c ∈ −9…9, |k| ≤ 20, k ≠ h. So h and k are never whole.
   Step 1: h = −b / 2a (own message: vxMsg's fallback "a whole number" is false here). Step 2: k = y(h).
   Reader: decimals are the main way (his example 1.5, −0.25); a plain fraction "3/2", "-1/4" is accepted for keyboards;
   "1 1/2" is rejected (readNum strips spaces: it would read 11/2). Pure logic, no React. Tests: ./half-vertex.test.mjs */
import { fq, ltr, pick, deckOf } from './pp-kit.js';
import { VX, vxRows, yOf } from './vertex-x.js';
import { withFixed } from '../../equations-advanced/more-kit.js';
import { readNum, same } from '../../statistics/num-check.js';
import { num, signed } from '../../new/core.js';

export const TEXT = {
  title: 'קודקוד שאינו שלם', label1: VX.label, label2: `ה-${ltr('y')} של הקודקוד`,
  ask1: VX.ask, ask2: 'מהו ה-[[y]] של הקודקוד?',
  lesson: 'גם כשהקודקוד לא שלם: [[x = {-b|2a}]], ומציבים אותו במשוואה. חצי בריבוע הוא רבע: [[0.5^2 = 0.25]]',
};
export const rows1 = vxRows;
export const rows2 = [{ name: ltr('y =') }];

/** a number or a plain fraction ("3/2", "-1/4", "3/-2"); anything else with a space or "/" → null (Fable's reader) */
export function readHalf(s) {
  const t = String(s == null ? '' : s).trim().replace(/[−–]/g, '-').replace(/^\+/, '');
  const f = /^(-?\d+)\s*\/\s*(-?\d+)$/.exec(t);
  if (f) { const d = Number(f[2]); return d === 0 ? null : Number(f[1]) / d; }
  if (/[\s/ ]/.test(t)) return null;
  return readNum(t);
}
/** readRows of ./pp-kit.js with readHalf: { empty } | { missing, note } | { nums } */
export function readRowsHalf(vals, names) {
  const txt = vals.map((v) => String(v == null ? '' : v).trim());
  if (txt.every((t) => !t)) return { empty: true };
  const nums = txt.map(readHalf);
  const missing = nums.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
  if (!missing.length) return { nums };
  const what = names[missing[0]];
  return { missing, note: missing.every((i) => !txt[i]) ? `השלימו גם את ${what}` : `בתיבה של ${what} כתבו מספר בלבד` };
}

function card(key, a, b, c) {
  const h = -b / (2 * a);
  return { key, a, b, c, h, k: yOf({ a, b, c }, h), sig: `${a}|${b}|${c}` };
}
export function make(r = Math.random, key = 'v1') {
  const u = r();
  const a = u < 0.35 ? 1 : u < 0.6 ? -1 : u < 0.8 ? 2 : -2;
  const b = (r() < 0.5 ? 1 : -1) * pick(r, Math.abs(a) === 1 ? [1, 3, 5, 7] : [2, 6, 10]);
  for (;;) {
    const c = Math.floor(r() * 19) - 9;
    const it = card(key, a, b, c);
    if (Math.abs(it.k) <= 20 && !same(it.k, it.h)) return it;
  }
}
export const FIXED = [(key) => card(key, 1, -3, 2)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(make, r, 'v'), FIXED);

export const head = (it) => `מצאו את הקודקוד של הפרבולה [[y = ${fq(it.a, it.b, it.c)}]]`;

/** step 1: the lines for a wrong t */
export function msg1(it, t) {
  const y1 = num(yOf(it, t - 1)), y2 = num(yOf(it, t + 1));
  if (y1 === y2) return ['כמעט: כתבו את המספר המדויק'];
  const out = [`אם הקודקוד ב-[[x = ${num(t)}]], אז ב-[[x = ${num(t - 1)}]] וב-[[x = ${num(t + 1)}]] יש אותו ערך. אבל שם [[${y1}]] ו-[[${y2}]]`];
  const { a, b, h } = it;
  if (same(t, -h)) out.push('שימו לב למינוס בנוסחה [[x = {-b|2a}]]');
  else if (same(t, 2 * h)) out.push('במכנה יש [[2a]]');
  else if (Math.abs(a) !== 1 && same(t, -b / 2)) out.push('גם [[a]] נמצא בנוסחה');
  else if (Number.isInteger(t) && same(Math.abs(t - h), 0.5)) out.push('ה-[[x]] של הקודקוד לא חייב להיות מספר שלם');
  return out;
}
export function check1(it, vals) {
  const rd = readRowsHalf(vals, [`ה-${ltr('x')} של הקודקוד`]);
  if (!rd.nums) return rd;
  return same(rd.nums[0], it.h) ? { ok: [true], msgs: [] } : { ok: [false], msgs: msg1(it, rd.nums[0]) };
}
export const solved1 = (it) => `הקודקוד ב-[[x = ${num(it.h)}]]`;

const X = (x) => (x < 0 ? `(${num(x)})` : num(x));
/** "1·1.5^2 - 3·1.5 + 2" (a always written, a negative x in brackets) */
export const subst = (it, x) => `${num(it.a)}·${X(x)}^2 ${signed(it.b)}·${X(x)}${it.c === 0 ? '' : ` ${signed(it.c)}`}`;
/** step 2: the line for a wrong t (first that fits) */
export function msg2(it, t) {
  const { a, b, c, h } = it;
  if (same(t, yOf(it, h - 0.5))) return `הציבו את ה-[[x]] המדויק, [[${num(h)}]]`;   // = y(h + ½)
  if (h < 0 && same(t, -a * h * h + b * h + c)) return `[[(${num(h)})^2]] הוא מספר חיובי`;
  if (same(t, 2 * a * h + b * h + c)) return `[[${X(h)}^2]] הוא [[${num(h)}]] כפול [[${num(h)}]], לא כפול [[2]]`;
  if (Math.abs(a) === 2 && same(t, h * h + b * h + c)) return `גם [[${num(a)}]] שלפני [[x^2]] נכנס לחישוב`;
  if (same(t, c)) return `[[${num(c)}]] הוא הערך כאשר [[x = 0]]`;
  if (same(t, h)) return `[[${num(h)}]] הוא ה-[[x]] של הקודקוד: הציבו אותו במשוואה`;
  return `הציבו [[x = ${num(h)}]] במשוואה: [[${subst(it, h)}]]`;
}
export function check2(it, vals) {
  const rd = readRowsHalf(vals, [`ה-${ltr('y')} של הקודקוד`]);
  if (!rd.nums) return rd;
  return same(rd.nums[0], it.k) ? { ok: [true], msgs: [] } : { ok: [false], msgs: [msg2(it, rd.nums[0])] };
}
export const solved2 = (it) => `הקודקוד: [[(${num(it.h)}, ${num(it.k)})]]`;
