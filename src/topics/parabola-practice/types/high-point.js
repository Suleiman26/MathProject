/* "מנהרה ומזרקה" (qtypes pp-2-3-g), chapter "2. הזזות של פרבולה", group "הזזה משולבת" (plan-parabola-practice-4.md +
   Fable plan review: a = −1 never d = 2p − 1 (height = distance), p ≥ 3 never d = p + 1 ("forgot the square" right by
   luck), p = 4 never d = 2 (= p / 2), fountain p ≤ 4).
   y = a(x − p)^2 + k with k = −a·p^2, so y(0) = 0: the arch / the jet starts on the ground at x = 0. Stories 50 / 50
   (tunnel: a = −1 p ∈ 2…4, a = −2 p = 2; fountain: a = −1 p ∈ 3…4, a = −2 p ∈ 2…3), a = −1 60%.
   Step 1: the highest point (distance p, height k). Step 2: the height at another distance d (d ∈ 1…2p − 1, d ≠ p;
   p ≥ 3: |d − p| ≥ 2 on 2/3 of cards). p = 2 arches keep one lucky slip (d = 1 = p / 2: "ignored the shift"; a = −2,
   d = 3: "forgot the square"): accepted by the review, measured in the test.
   Chapter 2 never says "קודקוד" (board #140). Pure logic, no React. Tests: ./high-point.test.mjs */
import { fv, pick, deckOf, readRows } from './pp-kit.js';
import { withFixed } from '../../equations-advanced/more-kit.js';
import { same } from '../../statistics/num-check.js';
import { num } from '../../new/core.js';

export const WORDS = {
  tunnel: {
    title: 'מנהרה', head: 'גובה התקרה של מנהרה, במטרים, במרחק [[x]] מטרים מהקיר השמאלי:',
    ask1: 'באיזה מרחק מהקיר התקרה הכי גבוהה, ומה הגובה שם?', what: 'גובה התקרה', from: 'מהקיר',
    end: 'שם הקיר השני', after: 'כבר אין תקרה', ruler: 'המרחק נמדד מהקיר, לא מהנקודה הגבוהה',
  },
  fountain: {
    title: 'מזרקה', head: 'הגובה של סילון מים, במטרים, במרחק [[x]] מטרים מהמקום שבו הוא יוצא מהקרקע:',
    ask1: 'באיזה מרחק הסילון הכי גבוה, ומה הגובה שם?', what: 'גובה הסילון', from: 'מהמקום שבו הוא יוצא',
    end: 'שם המים נוחתים', after: 'המים כבר נחתו', ruler: 'המרחק נמדד מהמקום שבו המים יוצאים, לא מהנקודה הגבוהה',
  },
};
export const TEXT = {
  label1: 'הנקודה הגבוהה ביותר', label2: 'הגובה במקום אחר',
  lesson: 'בנוסחה [[y = a(x - p)^2 + k]] עם מינוס לפני הסוגריים, הנקודה הגבוהה ביותר היא כשהסוגריים מתאפסים: במרחק [[p]] ובגובה [[k]], וגובה במקום אחר מקבלים בהצבה',
};
export const rows1 = [{ name: 'המרחק', unit: 'מטרים' }, { name: 'הגובה', unit: 'מטרים' }];
export const rows2 = [{ name: 'הגובה', unit: 'מטרים' }];

export const yOf = (it, x) => it.a * (x - it.p) ** 2 + it.k;
function card(key, story, a, p, d) {
  return { key, story, a, p, k: -a * p * p, d, sig: `${story}|${a}|${p}|${d}` };
}
/** the distances a card may ask about (the review's rules) → [far (|d − p| ≥ 2), near] */
export function dists(a, p) {
  const all = [];
  for (let d = 1; d <= 2 * p - 1; d++) {
    if (d === p || (a === -1 && d === 2 * p - 1) || (p >= 3 && d === p + 1) || (p === 4 && d === 2)) continue;
    all.push(d);
  }
  return [all.filter((d) => Math.abs(d - p) >= 2), all.filter((d) => Math.abs(d - p) < 2)];
}
export function make(r = Math.random, key = 'h1') {
  const story = r() < 0.5 ? 'tunnel' : 'fountain';
  const a = r() < 0.6 ? -1 : -2;
  const p = story === 'tunnel' ? (a === -1 ? pick(r, [2, 3, 4]) : 2) : (a === -1 ? pick(r, [3, 4]) : pick(r, [2, 3]));
  const [far, nearD] = dists(a, p);
  const all = [...far, ...nearD];
  const d = p >= 3 && far.length && nearD.length ? pick(r, r() < 2 / 3 ? far : nearD) : pick(r, all);
  return card(key, story, a, p, d);
}
export const FIXED = [(key) => card(key, 'tunnel', -1, 3, 1)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(make, r, 'h'), FIXED);

const W = (it) => WORDS[it.story];
const lead = (a) => (a === -1 ? '-' : num(a));                      // "-" / "-2" before the brackets
const neg = (it) => `${lead(it.a)}(x - ${num(it.p)})^2`;           // -(x - 3)^2
const mtr = (d) => (d === 1 ? 'מטר אחד' : `[[${num(d)}]] מטרים`);
export const title = (it) => W(it).title;
export const head = (it) => `${W(it).head} [[y = ${fv(it.a, it.p, it.k)}]]`;
export const ask1 = (it) => W(it).ask1;
export const ask2 = (it) => `מה ${W(it).what} במרחק ${mtr(it.d)} ${W(it).from}?`;

export function distLine(it, t) {
  if (t < 0) return 'מרחק לא יכול להיות מספר שלילי';
  if (same(t, 2 * it.p)) return `במרחק [[${num(t)}]] מטרים הגובה [[0]]: ${W(it).end}`;
  if (t > 2 * it.p) return `במרחק [[${num(t)}]] מטרים ${W(it).after}`;
  return `[[${neg(it)}]] הוא [[0]] או שלילי: באיזה [[x]] הוא [[0]]?`;
}
export function heightLine(it, t) {
  if (same(t, it.p)) return `[[${num(it.p)}]] נמצא בתוך הסוגריים, ליד [[x]]: הוא מרחק, לא גובה`;
  if (it.a === -2 && same(t, -2)) return '[[-2]] הוא המספר שלפני הסוגריים, לא גובה';
  if (t > it.k) return `הגובה לא מגיע ל-[[${num(t)}]] מטרים: [[${neg(it)}]] אף פעם לא חיובי`;
  return 'הגובה הכי גדול הוא כשהסוגריים מתאפסים: מה נשאר אז מהנוסחה?';
}
export function check1(it, vals) {
  const rd = readRows(vals, ['המרחק', 'הגובה']);
  if (!rd.nums) return rd;
  const [u, v] = rd.nums;
  const ok = [same(u, it.p), same(v, it.k)];
  const msgs = [];
  if (!ok[0]) msgs.push(distLine(it, u));
  if (!ok[1]) msgs.push(heightLine(it, v));
  return { ok, msgs };
}
export const solved1 = (it) => `הכי גבוה במרחק [[${num(it.p)}]] מטרים, בגובה [[${num(it.k)}]] מטרים`;

/** step 2: the message for a wrong height t (first that fits) */
export function msg2(it, t) {
  const { a, p, k, d } = it;
  if (same(t, k + a * (d - p))) return `את [[${num(d)} - ${num(p)}]] צריך להעלות בריבוע`;
  if (same(t, k - a * (d - p) ** 2)) return a === -1 ? 'לפני הסוגריים יש מינוס' : 'לפני הסוגריים יש [[-2]]';
  if (same(t, k + a * (d + p) ** 2)) return `מציבים [[x = ${num(d)}]]: בתוך הסוגריים [[${num(d)} - ${num(p)}]]`;
  if (same(t, k + a * d * d)) return W(it).ruler;
  if (a === -2 && same(t, k - 4 * (d - p) ** 2)) return 'קודם מעלים בריבוע, ואחר כך כופלים ב-[[-2]]';
  if (same(t, k)) return `[[${num(k)}]] הוא הגובה הכי גדול, רק במרחק [[${num(p)}]] מטרים`;
  return `הציבו [[x = ${num(d)}]] בנוסחה`;
}
export function check2(it, vals) {
  const rd = readRows(vals, ['הגובה']);
  if (!rd.nums) return rd;
  return same(rd.nums[0], yOf(it, it.d)) ? { ok: [true], msgs: [] } : { ok: [false], msgs: [msg2(it, rd.nums[0])] };
}
export const solved2 = (it) => `במרחק ${mtr(it.d)}: [[${lead(it.a)}(${num(it.d)} - ${num(it.p)})^2 + ${num(it.k)} = ${num(yOf(it, it.d))}]] מטרים`;
/** the named slips of step 2 (for the tests: which of them are right by luck on a card) */
export const SLIPS = {
  square: (it) => it.k + it.a * (it.d - it.p), sign: (it) => it.k - it.a * (it.d - it.p) ** 2,
  plus: (it) => it.k + it.a * (it.d + it.p) ** 2, shift: (it) => it.k + it.a * it.d * it.d,
  order: (it) => (it.a === -2 ? it.k - 4 * (it.d - it.p) ** 2 : null), top: (it) => it.k,
};
