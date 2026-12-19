/* "כמה פעמים היא פוגשת את ציר x?" (qtypes pp-2-1-b), chapter "2. הזזות של פרבולה", group "הזזה אנכית".
   A drawn parabola that crosses the x-axis twice is moved up (∪) or down (∩) by d. Step 1: type the y of its
   lowest (∪) / highest (∩) point after the move. Step 2: how many common points with the x-axis now (2 / 1 / 0).
   Chapter 2 never says "קודקוד" (board #140, parabola-shifts.js): always "הנקודה הנמוכה / הגבוהה ביותר".
   Bases (whole roots): ∪ x^2 − 4, x^2 − 1, ½x^2 − 2 moved up; ∩ −x^2 + 4, −x^2 + 1, −½x^2 + 2 moved down.
   m = |y of the turning point|. The answer is drawn first (⅓ each): 2 points 1 ≤ d < m (only m ≥ 2), 1 point d = m,
   none m < d ≤ m + 3. Window fixed x, y [−5, 5]: both pictures (before, and after step 2) use it.
   Pure logic, no React. Tests: ./meet-axis.test.mjs */
import { fq, pt, units, ltr, pick, deckOf } from './pp-kit.js';
import { readNum, same } from '../../statistics/num-check.js';

export const BASES = [
  { a: 1, m: 4 }, { a: 1, m: 1 }, { a: 0.5, m: 2 },
  { a: -1, m: 4 }, { a: -1, m: 1 }, { a: -0.5, m: 2 },
];
export const WIN = { x: [-5, 5], y: [-5, 5] };
export const COUNT_OPTS = [{ key: 2, text: 'שתי נקודות' }, { key: 1, text: 'נקודה אחת' }, { key: 0, text: 'אין נקודות משותפות' }];

export function make(r = Math.random, key = 'm1') {
  const ans = pick(r, [2, 1, 0]);
  const base = pick(r, BASES.filter((b) => ans !== 2 || b.m >= 2));
  const d = ans === 1 ? base.m : ans === 2 ? 1 + Math.floor(r() * (base.m - 1)) : base.m + 1 + Math.floor(r() * 3);
  const up = base.a > 0;
  const c0 = up ? -base.m : base.m;            // y = a·x^2 + c0
  const c1 = up ? c0 + d : c0 - d;             // after the move
  return { key, a: base.a, m: base.m, up, d, c0, c1, ans, sig: `${base.a}|${base.m}|${d}` };
}
export const makeDeck = (r = Math.random) => deckOf(make, r, 'm');

/** the real x where a·x^2 + c = 0 */
export const roots = (a, c) => { const q = -c / a; return q < 0 ? [] : q === 0 ? [0] : [-Math.sqrt(q), Math.sqrt(q)]; };
const P = (it) => (it.up ? 'הנקודה הנמוכה ביותר' : 'הנקודה הגבוהה ביותר');
export const TEXT = { title: 'כמה פעמים פוגשת?', label2: `נקודות משותפות עם ציר ${ltr('x')}`, ask2: 'כמה נקודות משותפות יש לפרבולה החדשה עם ציר [[x]]?' };
export const label1 = (it) => `${it.up ? 'הנקודה הנמוכה' : 'הנקודה הגבוהה'} אחרי ההזזה`;
export const rows = [{ name: `שיעור ה-${ltr('y')}` }];
export const before = (it) => `[[y = ${fq(it.a, 0, it.c0)}]]`;
export const head = (it) => `הפרבולה ${before(it)} חותכת את ציר [[x]] בשתי נקודות. מזיזים אותה ${units(it.d)} ${it.up ? 'למעלה' : 'למטה'}`;
export const ask1 = (it) => `מה שיעור ה-[[y]] של ${P(it)} אחרי ההזזה?`;

export function msgFor(it, v) {
  if (same(v, it.c0)) return `זה שיעור ה-[[y]] של ${P(it)} לפני ההזזה. אחריה היא ${it.up ? 'עולה' : 'יורדת'} ${units(it.d)}`;
  if (same(v, it.up ? it.c0 - it.d : it.c0 + it.d)) return it.up
    ? `בהזזה למעלה שיעור ה-[[y]] של כל נקודה גדל ב-[[${it.d}]]`
    : `בהזזה למטה שיעור ה-[[y]] של כל נקודה קטן ב-[[${it.d}]]`;
  return `${P(it)} של ${before(it)} היא [[${pt(0, it.c0)}]], ואחרי ההזזה היא ${it.up ? 'עולה' : 'יורדת'} ${units(it.d)}`;
}
/** NumStep check: { empty } | { missing, note } | { ok, msgs } */
export function check(it, vals) {
  const s = String(vals[0] || '').trim();
  if (!s) return { empty: true };
  const v = readNum(s);
  if (v === null) return { missing: [0], note: `בתיבה של שיעור ה-${ltr('y')} כתבו מספר בלבד` };
  return same(v, it.c1) ? { ok: [true], msgs: [] } : { ok: [false], msgs: [msgFor(it, v)] };
}
export const solved = (it) => `${P(it)} אחרי ההזזה: [[${pt(0, it.c1)}]]`;

const ABOVE = 'מעל ציר', BELOW = 'מתחת לציר';
/** step 2: the sentence for the right count (wrong and why) */
export function countLine(it) {
  const p = `${P(it)} [[${pt(0, it.c1)}]]`;
  if (it.ans === 1) return `${p} יושבת על ציר [[x]]: הפרבולה נוגעת בציר בנקודה אחת`;
  if (it.ans === 0) return `${p} ${it.up ? ABOVE : BELOW} [[x]]: הפרבולה לא מגיעה לציר`;
  return `${p} ${it.up ? BELOW : ABOVE} [[x]], והפרבולה ${it.up ? 'עולה' : 'יורדת'} משני צדיה: היא חותכת את הציר פעמיים`;
}
export const lesson = (it) => `הזזה אנכית מזיזה את ${P(it)} ${it.up ? 'למעלה' : 'למטה'}, וכך משתנה מספר הנקודות המשותפות עם ציר [[x]]`;

/** the picture: before step 2 is over the original with dots at its roots; after it the moved one */
export function graph(it, moved) {
  const c = moved ? it.c1 : it.c0;
  const pts = roots(it.a, c).map((x) => ({ x, y: 0 }));
  const what = moved ? 'הפרבולה אחרי ההזזה' : 'הפרבולה לפני ההזזה';
  const at = pts.length ? `, פוגשת את ציר x ב-${pts.map((p) => pt(Math.round(p.x * 100) / 100, 0).replace(/-/g, '−')).join(' וב-')}` : ', לא פוגשת את ציר x';
  return { a: it.a, b: 0, c, x: WIN.x, y: WIN.y, points: pts, alt: `${what}: הנקודה ${pt(0, c).replace(/-/g, '−')}${at}` };
}
