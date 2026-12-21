/* "גשר בצורת קשת" (qtypes pp-11-1-c), chapter "11. חקירה מלאה" (plan-parabola-practice-5.md + Fable review 1221-b).
   y = −m·x^2 + m·w·x, metres: the arch starts at x = 0 and ends at x = w; its top is (w/2, m·w²/4); the asked level L is
   reached at x = s and x = w − s. ARCHES: L is never s, w − s, the top's height or w/2 (Fable MUST: an answer box was
   copied from the question where m·s = 1), and the top's x and height differ except on Sulaiman's own card.
   Two stories (bridge / gate). Decimals are written as decimals. Text only, no drawing.
   Step 1: w. Step 2: x and height of the top. Step 3: from which x to which x the height is at least L.
   Fixed card: y = −0.25x^2 + 2x, L = 3. Pure logic, no React. Tests: ./arch-bridge.test.mjs */
import { ltr, pick, deckOf, readRows } from './pp-kit.js';
import { withFixed } from '../../equations-advanced/more-kit.js';
import { same } from '../../statistics/num-check.js';
import { num } from '../../new/core.js';

/** [m, w, s] */
export const ARCHES = [
  [0.25, 8, 2], [0.25, 12, 2], [0.25, 16, 2], [0.25, 16, 6], [0.25, 20, 2], [0.25, 20, 6],
  [0.5, 6, 1], [0.5, 8, 1], [0.5, 8, 3], [0.5, 10, 1], [0.5, 10, 3],
  [0.2, 20, 2], [0.2, 20, 3], [1, 6, 2], [1, 8, 3],
];
export const TEXT = {
  label1: 'הרוחב על הקרקע', label2: 'הנקודה הגבוהה ביותר', label3: 'איפה מספיק גבוה',
  ask2: 'מהי הנקודה הגבוהה ביותר של הקשת?',
  lesson: 'השורשים הם הקצוות של הקשת על הקרקע, והקודקוד הוא הנקודה הגבוהה ביותר. נקודות באותו גובה נמצאות במרחק שווה מהאמצע',
};
const clean = (v) => Math.round(v * 1000) / 1000;
function card(key, story, m, w, s) {
  return { key, story, m, w, s, b: clean(m * w), H: clean(m * w * w / 4), L: clean(m * s * (w - s)), sig: `${story}|${m}|${w}|${s}` };
}
export const make = (r = Math.random, key = 'g1') => card(key, pick(r, ['bridge', 'gate']), ...pick(r, ARCHES));
export const FIXED = [(key) => card(key, 'bridge', 0.25, 8, 2)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(make, r, 'g'), FIXED);

const NAME = { bridge: 'הגשר', gate: 'השער' };
export const head = (it) => `${it.story === 'bridge' ? 'לפניכם גשר' : 'לפניכם שער'} בצורת קשת. הגובה של הקשת במטרים, במרחק [[x]] מטרים מהקצה שלה:`;
export const formula = (it) => `[[y = -${it.m === 1 ? '' : num(it.m)}x^2 + ${num(it.b)}x]]`;
export const title = (it) => `${it.story === 'bridge' ? 'גשר' : 'שער'} בצורת קשת`;
export const height = (it, x) => clean(-it.m * x * x + it.b * x);

export const ask1 = (it) => `מה הרוחב של ${NAME[it.story]} על הקרקע?`;
export const rows1 = [{ name: 'הרוחב', unit: 'מטרים' }];
const EXACT = 'כמעט: כתבו את המספר המדויק';
/** the height at a typed x: { near } (within 0.005 of `target`), or { text } to print, null when it needs more than two
    decimals (never a rounded height shown as exact: x = 0.5 → 1.9375; Fable result review 1221-c) */
function shown(it, t, target) {
  const v = -it.m * t * t + it.m * it.w * t;
  if (Math.abs(v - target) < 0.005) return { near: true };
  return { text: Math.abs(v * 100 - Math.round(v * 100)) < 1e-6 && num(t) === String(Math.round(t * 1e9) / 1e9) ? num(v) : null };
}
export function msg1(it, t) {
  if (same(t, 0)) return 'ב-[[x = 0]] הקשת מתחילה. איפה היא נגמרת?';
  if (t < 0) return 'רוחב לא יכול להיות מספר שלילי';
  if (same(t, it.w / 2)) return `[[${num(t)}]] הוא רק חצי מהדרך, הקשת עוד לא חזרה לקרקע`;
  const v = shown(it, t, 0);
  if (v.near) return EXACT;
  return v.text ? `ב-[[x = ${num(t)}]] הגובה הוא [[${v.text}]] ולא [[0]]` : 'במספר שכתבתם הגובה הוא לא [[0]], והקשת לא על הקרקע';
}
export function check1(it, vals) {
  const rd = readRows(vals, ['הרוחב']);
  if (!rd.nums) return rd;
  return same(rd.nums[0], it.w) ? { ok: [true], msgs: [] } : { ok: [false], msgs: [msg1(it, rd.nums[0])] };
}
export const solved1 = (it) => `הקשת על הקרקע ב-[[x = 0]] וב-[[x = ${it.w}]], והרוחב [[${it.w}]] מטרים`;

export const rows2 = [{ name: ltr('x =') }, { name: 'הגובה', unit: 'מטרים' }];
export function msgX(it, t) {
  if (same(t, 0) || same(t, it.w)) return `ב-[[x = ${num(t)}]] הקשת על הקרקע`;
  const v = shown(it, t, it.H);
  if (v.near) return EXACT;
  return v.text ? `ב-[[x = ${num(t)}]] הגובה הוא [[${v.text}]], ויש נקודה גבוהה יותר` : 'ב-[[x]] שכתבתם הקשת לא הכי גבוהה, יש נקודה גבוהה יותר';
}
export function check2(it, vals) {
  const rd = readRows(vals, [`ה-${ltr('x')}`, 'הגובה']);
  if (!rd.nums) return rd;
  const ok = [same(rd.nums[0], it.w / 2), same(rd.nums[1], it.H)];
  return { ok, msgs: [ok[0] ? null : msgX(it, rd.nums[0]), ok[1] ? null : 'את הגובה מקבלים כשמציבים בנוסחה את ה-[[x]] של הנקודה הגבוהה'].filter(Boolean) };
}
export const solved2 = (it) => `הנקודה הגבוהה ביותר: [[x = ${num(it.w / 2)}]], והגובה שם [[${num(it.H)}]] מטרים`;

export const ask3 = (it) => `באיזה חלק של הקשת הגובה הוא לפחות [[${num(it.L)}]] מטרים?`;
export const rows3 = [{ name: `מ-${ltr('x =')}` }, { name: `עד ${ltr('x =')}` }];
/** i: 0 the "from" box, 1 the "to" box */
export function msg3(it, i, t) {
  if (t < 0) return 'הקשת מתחילה רק ב-[[x = 0]]';
  if (t > it.w && num(t) !== num(it.w)) return `ב-[[x = ${num(t)}]] הקשת כבר נגמרה`;
  if (i === 0 && same(t, it.w - it.s)) return `ב-[[x = ${num(t)}]] החלק הזה נגמר. איפה הוא מתחיל?`;
  if (i === 1 && same(t, it.s)) return `ב-[[x = ${num(t)}]] החלק הזה מתחיל. איפה הוא נגמר?`;
  const v = shown(it, t, it.L);
  if (v.near) return EXACT;
  return v.text ? `ב-[[x = ${num(t)}]] הגובה הוא [[${v.text}]] ולא [[${num(it.L)}]]` : `ב-[[x]] שכתבתם הגובה הוא לא [[${num(it.L)}]] מטרים`;
}
export function check3(it, vals) {
  const rd = readRows(vals, ['ההתחלה', 'הסוף']);
  if (!rd.nums) return rd;
  const [u, v] = rd.nums;
  if (same(u, it.w - it.s) && same(v, it.s)) return { missing: [0], note: 'קודם כותבים את המספר הקטן' };
  const ok = [same(u, it.s), same(v, it.w - it.s)];
  return { ok, msgs: [ok[0] ? null : msg3(it, 0, u), ok[1] ? null : msg3(it, 1, v)].filter((m, i, a) => m && a.indexOf(m) === i) };
}
export const solved3 = (it) => `הגובה הוא לפחות [[${num(it.L)}]] מטרים כאשר [[${it.s} ≤ x ≤ ${it.w - it.s}]]`;
