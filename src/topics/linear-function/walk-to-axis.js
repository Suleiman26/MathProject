/* "צועדים אל ציר y" (qtypes lf-8-1-e), tab "תרגול נוסף" of chapter "8. ישר מ-m ונקודה" (slider plan 2026-12-21 + Fable review).
   A slider that only shows facts: it walks along a line from a far point (x0, y0) three steps towards the y axis, and the table
   keeps every place passed. The axis itself is out of its reach, and the slope is NOT written (Fable; ASK SULAIMAN): it is
   read from how y changes. Step 1 (typed): b, the y at x = 0. Step 2 (typed): y at a point on the other side of the axis.
   Changed: his own point (3, 7) lets the slider walk to the axis and read b, so the point moved away: x0 = ±6, ±8, ±10.
   Cards: m = ±1, ±2, ±3 walked in steps of 1; m = ±0.5, ±1.5 in steps of 2 with x0 = ±10, ±12 (y stays whole; at
   least two steps are always left to the axis); b = ±1..±9,
   |y| ≤ 30. When the exercise is over the slider opens: from the far side, over the axis, to the point.
   Pure logic, no React. Tests: node --test src/topics/linear-function/walk-to-axis.test.mjs */
import { ri, pick, lineFrac, checkNums, short, makeDeck } from './more-kit.js';
import { passed, windowAt, show } from '../../components/slide/slide-core.js';
import { firstThen } from '../../components/sort/sort-core.js';

export const TEXT = {
  title: 'צועדים אל ציר ⁦y⁩',
  slider: 'שיעור ה-⁦x⁩ של הנקודה',
  table: 'הנקודות שעברתם בהן',
  label1: '1. על ציר ⁦y⁩',
  label2: '2. מעבר לציר',
  lesson: 'בצעדים שווים ה-[[y]] משתנה כל פעם באותו מספר, וכשמגיעים ל-[[x = 0]] קוראים את [[b]]',
};
const WALK = 3;
export const yAt = (it, x) => it.m * x + it.b;
/** m, b, the point's x, the far x of step 2; s = the length of one step */
export function card(m, b, x0, x2) {
  const s = Number.isInteger(m) ? 1 : 2;
  return { m, b, x0, x2, s, y0: m * x0 + b, y2: m * x2 + b, sig: `${m},${b},${x0},${x2}` };
}
export function make(r = Math.random) {
  for (;;) {
    const m = pick(r, [-1, 1]) * pick(r, [1, 2, 2, 3, 3, 0.5, 1.5]), half = !Number.isInteger(m);
    const x0 = pick(r, [-1, 1]) * pick(r, half ? [10, 12] : [6, 8, 10]);
    const x2 = -Math.sign(x0) * (half ? 2 * ri(r, 1, 3) : ri(r, 2, 6));
    const it = card(m, pick(r, [-1, 1]) * ri(r, 1, 9), x0, x2);
    if (Math.abs(it.y0) <= 30 && Math.abs(it.y2) <= 30 && it.y0 && it.y2) return it;
  }
}
export const FIRST = card(2, 3, 8, -4);
export const deck = (r = Math.random) => firstThen([FIRST], makeDeck(make, r));

const range = (a, b, s) => { const lo = Math.min(a, b), hi = Math.max(a, b); return Array.from({ length: Math.round((hi - lo) / s) + 1 }, (_, i) => lo + i * s); };
/** the places of the slider: the point and three steps towards the axis; the whole way once the exercise is over */
export const stops = (it, open) => (open ? range(it.x2, it.x0, it.s) : range(it.x0, it.x0 - Math.sign(it.x0) * WALK * it.s, it.s));
export const sliders = (it, open) => [{ label: TEXT.slider, start: it.x0, stops: stops(it, open), ...(open ? { fmt: show } : {}) }];
/** the table: the places passed so far · the axis with "?" until step 1 is over; open: five neighbours around the slider */
export function trail(it, { v, far, known, open }) {
  if (open) return windowAt(stops(it, true), v).map((x) => ({ x, y: yAt(it, x), axis: x === 0 }));
  const all = stops(it), got = passed(all, it.x0, far);
  const walk = all.map((x) => (got.includes(x) ? { x, y: yAt(it, x) } : { x })), axis = { x: 0, axis: true, ...(known ? { y: it.b } : {}) };
  return it.x0 > 0 ? [axis, { gap: true }, ...walk] : [...walk, { gap: true }, axis];
}

const way = (it) => (it.x0 > 0 ? 'שמאלה' : 'ימינה');
export const head = (it) => `הנקודה [[(${it.x0}, ${it.y0})]] נמצאת על ישר. הזיזו אותה לאורך הישר לכיוון ציר [[y]], ועקבו אחרי ה-[[y]] שלה`;
/** "בכל צעד ה-y יורד ב-2" for the walk towards the axis */
export function stepLine(it) {
  const d = -Math.sign(it.x0) * it.m * it.s;
  return `${it.s === 1 ? 'בכל צעד' : 'בכל צעד של [[2]] יחידות'} ה-[[y]] ${d < 0 ? 'יורד' : 'עולה'} ב-[[${Math.abs(d)}]]`;
}
/** where the line really has the height v → "הישר בגובה 5 ב-x = 1", or null when that x is not a short number */
function placeOf(it, v) {
  const x = short((v - it.b) / it.m), h = short(v);
  return x === null || h === null || Math.abs(Number(x)) > 200 ? null : `הישר נמצא בגובה [[${h}]] ב-[[x = ${x}]]`;
}

export const intro1 = 'מה ה-[[y]] כשמגיעים ל-[[x = 0]]? זה ה-[[b]] ב-[[y = mx + b]]';
export const rows1 = () => [{ name: 'b =', unit: '' }];
export function msg1(it, v) {
  if (Math.abs(v - (it.y0 + it.m * it.x0)) < 1e-9) return `כשהולכים ${way(it)}, לכיוון הציר, ${stepLine(it)}`;
  const p = placeOf(it, v);
  return p ? `${p}, ועל הציר [[x = 0]]` : `${stepLine(it)}: ספרו כמה צעדים נשארו עד [[x = 0]]`;
}
export const check1 = (it, vals) => checkNums([it.b], vals, (i, v) => msg1(it, v), ['[[b]]']);
const eq = (it) => lineFrac(it.m * 2, 2, it.b);
/** the slope as he writes it: 2 · -3 · {3|2} · -{1|2} */
export const slope = (it) => `${it.m < 0 ? '-' : ''}${Number.isInteger(it.m) ? Math.abs(it.m) : `{${Math.abs(it.m) * 2}|2}`}`;
/** line 1 in the direction of the walk, line 2 as x grows: only so is the change the slope (Fable; for half the cards the walk
    goes left, "יורד ב-2" beside y = 2x + 3 would read as m = -2) */
export const solved1 = (it) => [
  `כשהולכים ${way(it)}, ${stepLine(it)}, וב-[[x = 0]] מגיעים ל-[[y = ${it.b}]], ולכן [[b = ${it.b}]]`,
  `כש-[[x]] גדל ב-[[${it.s}]] ה-[[y]] ${it.m > 0 ? 'עולה' : 'יורד'} ב-[[${Math.abs(it.m * it.s)}]], ולכן [[m = ${slope(it)}]] והישר הוא [[${eq(it)}]]`,
];

export const intro2 = (it) => `ממשיכים על אותו ישר אל הצד השני של הציר. מה ה-[[y]] של הנקודה שבה [[x = ${it.x2}]]?`;
export const rows2 = () => [{ name: 'y =', unit: '' }];
export function msg2(it, v) {
  if (Math.abs(v - it.b) < 1e-9) return `[[${it.b}]] הוא הגובה על הציר, ב-[[x = 0]]`;
  const p = placeOf(it, v);
  return p ? `${p}, ולא ב-[[x = ${it.x2}]]` : `בדקו כמה צעדים יש מ-[[x = 0]] עד [[x = ${it.x2}]], ולאיזה כיוון ה-[[y]] משתנה`;
}
export const check2 = (it, vals) => checkNums([it.y2], vals, (i, v) => msg2(it, v), ['[[y]]']);
export const solved2 = (it) => `ב-[[x = ${it.x2}]] הגובה הוא [[${it.y2}]]`;
/** for the test: what every place of the closed slider prints, and what is asked */
export const facts = (it) => (v) => stops(it).filter((x) => passed(stops(it), it.x0, v).includes(x)).map((x) => ({ q: `y at x = ${x}`, value: yAt(it, x) }));
export const asks = (it) => [{ q: 'y at x = 0', value: it.b }, { q: `y at x = ${it.x2}`, value: it.y2 }];
