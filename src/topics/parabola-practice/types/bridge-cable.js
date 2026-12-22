/* "הכבל של הגשר" (qtypes pp-4-1-f), chapter "4. קודקוד מגרף" (plan-graph.md G2 + Fable SHOULD: the cable is drawn only next to the poles and the
   poles stand at uneven places, so the lowest point is found from "halfway" and the given height, not by looking).
   Poles at x = p and q = p + d (d 4, 6, 8; 0 ≤ p, q ≤ 9), ends at height H = low + drop, low 1..4, drop 2..5, H ≤ 8; m = halfway. low, drop and m
   all different, so no wrong number is right by luck (his own card, m = drop = 4, is the one exception).
     1 mark the lowest point   2 how much lower than the ends   3 the cable is pulled, the lowest point goes up 1 or 2 m: where is it?
   Pure logic, no React. Tests: ./bridge-cable.test.mjs */
import { same as eq } from '../../statistics/num-check.js';
import { withFixed } from '../../equations-advanced/more-kit.js';
import { xy } from '../../../components/graph/graph-core.js';
import { deckOf, pick, readRows } from './pp-kit.js';
import { arc, dot, para, roomy, XY_NAMES } from './graph-kit.js';

export const TEXT = {
  title: 'הכבל של הגשר', label1: 'הנקודה הנמוכה', label2: 'כמה הכבל יורד', label3: 'אחרי המתיחה',
  head: 'כבל של גשר תלוי הוא בצורת פרבולה. בציור רואים אותו רק ליד שני העמודים. כל משבצת היא מטר, וציר [[x]] הוא הכביש',
  ask2: 'בכמה מטרים הנקודה הנמוכה נמצאת מתחת לקצוות של הכבל?',
  lesson: 'הקצוות באותו גובה, ולכן הקודקוד נמצא בדיוק באמצע ביניהם',
};
/** "מטר אחד" / "[[3]] מטרים" */
export const metres = (n) => (n === 1 ? 'מטר אחד' : `[[${n}]] מטרים`);
const and = (n) => (n === 1 ? `ו${metres(n)}` : `ו-${metres(n)}`);
export function card(p, q, low, drop, lift, key) {
  const m = (p + q) / 2, H = low + drop;
  return { key, p, q, m, low, drop, H, lift, a: drop / (m - p) ** 2, h: m, k: low, win: [[-1, 10], [-1, H + 1]], sig: `${p}|${q}|${low}|${drop}|${lift}` };
}
const pole = (x, H) => ({ kind: 'poly', tone: 'pole', pts: [[x, 0], [x, H]] });
const SEEN = 0.2;                                               // the part of the cable that is drawn at each pole
export const given = (it) => {
  const f = para(it), s = SEEN * (it.q - it.p);
  return [pole(it.p, it.H), pole(it.q, it.H), arc(f, it.p, it.p + s, 'given', 20), arc(f, it.q - s, it.q, 'given', 20), dot([it.p, it.H]), dot([it.q, it.H])];
};
export const cable = (it) => [arc(para(it), it.p, it.q, 'ok')];
export function make(r = Math.random, key = 'c1') {
  for (;;) {
    const d = pick(r, [4, 6, 8]), p = pick(r, Array.from({ length: 10 - d }, (_, i) => i)), low = pick(r, [1, 2, 3, 4]), drop = pick(r, [2, 3, 4, 5]);
    const it = card(p, p + d, low, drop, drop > 2 ? pick(r, [1, 2]) : 1, key);
    if (it.H > 8 || new Set([low, drop, it.m]).size < 3) continue;
    if (roomy(it.win, given(it)) && roomy(it.win, [...given(it), ...cable(it)], [[it.m, low]])) return it;
  }
}
export const FIXED = [(key) => card(0, 8, 2, 4, 1, key)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(make, r, 'c'), FIXED);

/* step 1 */
export const ask1 = (it) => `הנקודה הנמוכה של הכבל בגובה ${metres(it.low)}. סמנו אותה`;
export function msg1(it, [x, y]) {
  const at = `[[${xy([x, y])}]]`;
  if (x < it.p || x > it.q) return `${at} לא נמצאת בין שני העמודים`;
  if (x === it.p || x === it.q) return `${at} נמצאת על אחד העמודים, והכבל יורד בין שניהם`;
  if (x !== it.m) return `${at} רחוקה ${metres(x - it.p)} מהעמוד השמאלי ${and(it.q - x)} מהימני, והפרבולה סימטרית`;
  return y < 0 ? `${at} נמצאת מתחת לכביש` : `${at} באמצע בין העמודים, אבל לא בגובה ${metres(it.low)}`;
}
export const step1 = (it) => ({
  label: TEXT.label1, ask: ask1(it), look: 'mini', win: it.win, n: 1, given: given(it), answer: [[it.m, it.low]],
  check: ([p]) => (p[0] === it.m && p[1] === it.low ? { ok: true } : { msg: msg1(it, p), bad: { p, i: 0 } }),
  after: () => cable(it), solved: 'הקודקוד של הכבל נמצא באמצע בין שני העמודים',
});
/* step 2 */
export const rows2 = [{ name: 'ההפרש', unit: 'מטרים' }];
export function msg2(it, v) {
  if (v < 0) return 'כתבו מספר חיובי: כמה מטרים יש בין שני הגבהים';
  if (eq(v, it.low)) return `[[${it.low}]] הוא הגובה של הנקודה הנמוכה מעל הכביש`;
  if (eq(v, it.H)) return `[[${it.H}]] הוא הגובה של הקצוות מעל הכביש`;
  if (eq(v, it.q - it.p)) return `[[${it.q - it.p}]] הוא המרחק בין העמודים, וכאן שואלים על הגובה`;
  if (eq(v, it.m - it.p)) return `[[${it.m - it.p}]] הוא המרחק מעמוד עד האמצע, וכאן שואלים על הגובה`;
  return `הקצוות בגובה [[${it.H}]], והנקודה הנמוכה בגובה [[${it.low}]]`;
}
export function check2(it, vals) {
  const rd = readRows(vals, ['ההפרש']);
  if (!rd.nums) return rd;
  return eq(rd.nums[0], it.drop) ? { ok: [true], msgs: [] } : { ok: [false], msgs: [msg2(it, rd.nums[0])] };
}
export const solved2 = (it) => `הכבל יורד [[${it.H} - ${it.low} = ${it.drop}]] מטרים`;
/* step 3 */
export const ask3 = (it) => `מותחים את הכבל, והנקודה הנמוכה עולה ${it.lift === 1 ? 'במטר אחד' : `ב-${metres(it.lift)}`}. איפה היא עכשיו?`;
export function msg3(it, i, v) {
  if (!i) return eq(v, it.m + it.lift) ? 'הנקודה עולה ישר למעלה, ולכן ה-[[x]] שלה לא משתנה' : 'גם אחרי המתיחה הנקודה הנמוכה באמצע בין העמודים';
  if (eq(v, it.low)) return `[[${it.low}]] הוא הגובה לפני המתיחה`;
  if (v < it.low) return 'הנקודה עולה, ולכן ה-[[y]] שלה גדל';
  if (eq(v, it.drop - it.lift)) return `[[${it.drop - it.lift}]] הוא המרחק מהקצוות, וה-[[y]] הוא הגובה מעל הכביש`;
  return `לפני המתיחה הגובה היה [[${it.low}]], והנקודה עלתה רק ${it.lift === 1 ? 'במטר אחד' : `ב-${metres(it.lift)}`}`;
}
export function check3(it, vals) {
  const rd = readRows(vals, XY_NAMES);
  if (!rd.nums) return rd;
  const want = [it.m, it.low + it.lift], ok = rd.nums.map((v, i) => eq(v, want[i]));
  if (want[0] !== want[1] && eq(rd.nums[0], want[1]) && eq(rd.nums[1], want[0])) return { ok, msgs: ['המספרים החליפו מקום: קודם כמה ימינה, ואחר כך כמה למעלה'] };
  return { ok, msgs: ok.map((o, i) => (o ? null : msg3(it, i, rd.nums[i]))).filter(Boolean) };
}
export const solved3 = (it) => `הנקודה הנמוכה היא עכשיו [[${xy([it.m, it.low + it.lift])}]]`;
