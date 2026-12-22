/* "ישר אופקי" (qtypes ix-2-1-e), tab "תרגול נוסף" of chapter "2. ישר–פרבולה" (slider plan 2026-12-21, batch 3 + Fable review).
   Only the equation of a parabola is given. Step 1 (slider = the answer): the height k of a horizontal line that has exactly one common
   point with it = the height of the vertex. The parabola is not drawn before the step is over: its vertex would be read off (Fable MUST 3).
   Step 2 (choice): for which k there are no common points. End: the parabola is there and the line moves freely, with its common points.
   Cards: y = ±x^2 + bx + c, vertex (h, H), h = ±1..±4, H = ±1..±5, h ≠ H (144); k = −6..6, the start is dealt and never right.
   Pure logic, no React. Tests: ./horizontal-line.test.mjs */
import { ri, pick, makeDeck } from '../linear-function/more-kit.js';
import { poly, num } from '../new/core.js';
import { firstThen } from '../../components/sort/sort-core.js';
import { COUNT, countOf, options, rangeMsg } from './slide-kit.js';

export const KMAX = 6;
export const WIN = [[-7, 7], [-7, 7]];
export const TEXT = {
  title: 'ישר אופקי',
  label1: '1. נקודה אחת בדיוק',
  label2: '2. בלי נקודות משותפות',
  slider: 'הגובה ⁦k⁩',
  ask2: 'לאילו ערכי [[k]] אין לישר ולפרבולה נקודות משותפות?',
  lesson: 'ישר אופקי דרך הקודקוד פוגש את הפרבולה בנקודה אחת. מצד אחד שלו יש שתי נקודות, ומהצד השני אין',
};
export function card(a, h, H, start, r = Math.random) {
  const b = -2 * a * h, c = H + a * h * h, none = -a;                     // no common points under the vertex when it opens up
  const other = (h - H) * a > 0 ? h : c;                                 // else k < h would be a true part of the right range
  return { a, h, H, b, c, start, none, limit: H, letter: 'k', ...options(r, 'k', H, none, other), sig: `${a}|${h}|${H}` };
}
const NZ = (n) => Array.from({ length: 2 * n + 1 }, (_, i) => i - n).filter(Boolean);
export const CARDS = [1, -1].flatMap((a) => NZ(4).flatMap((h) => NZ(5).filter((H) => H !== h).map((H) => [a, h, H])));
export function make(r = Math.random) {
  const [a, h, H] = pick(r, CARDS); let start;
  do { start = ri(r, -KMAX, KMAX); } while (start === H);
  return card(a, h, H, start, r);
}
/** his parabola */
export const deck = (r = Math.random) => firstThen([card(1, 2, -1, 3, r)], makeDeck(make, r));

export const count = (it) => countOf(it.H, it.none);
export const yAt = (it, x) => it.a * x * x + it.b * x + it.c;
export const parabola = (it) => `y = ${poly([it.a, it.b, it.c])}`;
const say = (it) => (k) => `לישר [[y = ${k}]] ולפרבולה ${COUNT[count(it)(k)]}`;

/* step 1 */
export const ask1 = (it) => `לפרבולה [[${parabola(it)}]] ולישר [[y = k]] יש נקודה משותפת אחת בדיוק. באיזה גובה הישר? חשבו, ואז הזיזו`;
export const sliders = (it) => [{ label: TEXT.slider, min: -KMAX, max: KMAX, start: it.start }];
export function check1(it, k) {
  if (k === it.H) return { ok: true };
  if (k === it.c) return { msg: `הישר [[y = ${k}]] חותך את הפרבולה על ציר [[y]], ויש להם עוד נקודה משותפת` };
  if (k === it.h) return { msg: `${say(it)(k)}. [[${k}]] הוא ה-[[x]] של הקודקוד` };
  return { msg: say(it)(k) };
}
export const solved1 = (it) => `הקודקוד הוא [[(${it.h}, ${it.H})]], ולכן [[k = ${it.H}]]`;
/** the line above the slider; once the step is over it also says how many common points there are */
export const line = (it) => (k, over) => (over ? `[[y = ${k}]]: ${COUNT[count(it)(k)]}` : { a: 'y =', hot: num(k) });
/** the common points of y = k and the parabola */
export const meets = (it, k) => { const s = Math.sqrt((k - it.H) / it.a); return count(it)(k) ? (s ? [it.h - s, it.h + s] : [it.h]).map((x) => [x, k]) : []; };
/** plain data for SlidePad. Open: only the student's own lines, never the parabola */
export function pic(it, { v, tested, over }) {
  const items = [], keys = [], add = (k, tone) => items.push({ kind: 'line', m: 0, b: k, tone });
  if (tested !== null) { if (tested !== v) add(tested, 'tested'); keys.push({ tone: tested === v ? 'live' : 'tested', text: `[[y = ${tested}]]` }); }
  const tone = over && v === it.H ? 'ok' : 'live';
  if (over) { items.push({ kind: 'para', a: it.a, h: it.h, k: it.H, tone: 'given' }); keys.push({ tone: 'given', text: `[[${parabola(it)}]]` }); }
  add(v, tone);
  if (over) items.push(...meets(it, v).filter(([x]) => Math.abs(x) <= 7).map((at) => ({ kind: 'point', at, tone })));
  return { win: WIN, look: 'ix', items, keys, alt: `מערכת צירים וישר אופקי${over ? ' והפרבולה' : ''}` };
}
export const spec = (it) => ({ sliders: sliders(it), line: line(it), check: (k) => check1(it, k), answer: it.H, solved: solved1(it), pic: (view) => pic(it, view) });

/* step 2 */
export const wrong2 = (it, said) => rangeMsg({ ...it, count: say(it) }, said);
export const why2 = (it) => `הפרבולה פתוחה כלפי ${it.a > 0 ? 'מעלה' : 'מטה'}, והקודקוד הוא הנקודה ${it.a > 0 ? 'הנמוכה' : 'הגבוהה'} ביותר שלה`;
