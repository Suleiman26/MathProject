/* "השביל של הקודקוד" (qtypes pp-1-1-f), chapter "1. השפעת מקדמים" (slider plan 2026-12-21, batch 3 + Fable review).
   A slider that only shows facts: y = ±x^2 + bx + c, b = −4, −2, 0, 2, 4. The parabola moves, its turning point leaves a dot at every
   place, and the table keeps b and the point's x. Step 1 (typed): its x at a b far past the slider's end (b = ±6 … ±12): the rule must be
   seen, not read off. Step 2 (choice): which point of the graph stayed where it was: (0, c).
   Changed: "to which side" is seen on the screen, so it is not asked. The word "קודקוד": his own chapter 1 uses it (the line under his
   graph, tasks 4–6, the summary).
   Cards: opens up / down, c = ±1..±3, b = ±6, ±8, ±10, ±12 (96). The slider starts at one of its ends (dealt).
   The window: 10 × 10, from c, so every turning point and at least 3 units of every parabola are in it and no dot covers a number.
   Pure logic, no React. Tests: ./vertex-trail.test.mjs */
import { fq, pt, ltr, pick, shuffle, deckOf, readRows } from './pp-kit.js';
import { same } from '../../statistics/num-check.js';
import { num, signed } from '../../new/core.js';
import { passed } from '../../../components/slide/slide-core.js';
import { firstThen } from '../../../components/sort/sort-core.js';

export const STOPS = [-4, -2, 0, 2, 4];
export const TEXT = {
  title: 'השביל של הקודקוד',
  slider: `המקדם ${ltr('b')}`,
  table: 'ה-x של הקודקוד לכל b',
  label1: '1. ממשיכים את השביל',
  label2: '2. מה לא זז?',
  lesson: 'כש-[[b]] משתנה הקודקוד זז, אבל החיתוך עם ציר [[y]] נשאר במקום, כי [[c]] לא השתנה',
};
/** the turning point at b */
export const vx = (it, b) => -b / (2 * it.a) || 0;
export const vy = (it, b) => it.c - (b * b) / (4 * it.a);
export const yAt = (it, b, x) => it.a * x * x + b * x + it.c;

export function card(key, a, c, B, start, order = ['stay', 'turn', 'swap', 'zero']) {
  return { key, a, c, B, start, order, X: -B / (2 * a), sig: `${a}|${c}|${B}` };
}
export function make(r = Math.random, key = 'v1') {
  return card(key, pick(r, [1, -1]), pick(r, [-3, -2, -1, 1, 2, 3]), pick(r, [-12, -10, -8, -6, 6, 8, 10, 12]), pick(r, [-4, 4]), shuffle(r, ['stay', 'turn', 'swap', 'zero']));
}
/** his y = x^2 + bx, one up, so that the point that stays is not also on the x axis */
export const FIRST = [card('first1', 1, 1, 10, -4, ['turn', 'swap', 'stay', 'zero'])];
export const makeDeck = (r = Math.random) => firstThen(FIRST, deckOf(make, r, 'v'));

/* the head */
export const head = (it) => `הזיזו את [[b]] ועקבו אחרי הקודקוד של [[y = ${fq(it.a, 0, 0)} + bx ${signed(it.c)}]]`;
export const sliders = (it) => [{ label: TEXT.slider, stops: STOPS, start: it.start }];
export const line = (it, b) => ({ a: `y = ${fq(it.a, 0, 0)}`, hot: `${b < 0 ? '-' : '+'} ${Math.abs(b)}x`, b: signed(it.c) });
export const win = (it) => [[-5, 5], [it.c - 5, it.c + 5]];
/** plain data for SlidePad: b = the slider, far = the furthest place reached; end = the exercise is over */
export function pic(it, { v, far, end }) {
  const dots = passed(STOPS, it.start, far).filter((b) => b !== v && !(end && b === 0)).map((b) => ({ kind: 'point', at: [vx(it, b), vy(it, b)], tone: 'past' }));
  return {
    win: win(it), still: 'left',
    items: [
      ...(end ? [{ kind: 'para', a: -it.a, h: 0, k: it.c, tone: 'help' }] : []),
      { kind: 'para', a: it.a, h: vx(it, v), k: vy(it, v), tone: 'live' }, ...dots,
      ...(end && v === 0 ? [] : [{ kind: 'point', at: [vx(it, v), vy(it, v)], tone: 'live' }]), ...(end ? [{ kind: 'point', at: [0, it.c], tone: 'ok' }] : []),
    ],
    alt: `הפרבולה והקודקוד שלה כאשר b הוא ${v}`.replace('-', '−'),
  };
}
export const trail = (it, far) => { const got = passed(STOPS, it.start, far); return STOPS.map((b) => (got.includes(b) ? { x: b, y: vx(it, b) } : { x: b })); };
export const facts = (it) => (v) => passed(STOPS, it.start, v).map((b) => ({ q: `x of the point at b = ${b}`, value: vx(it, b) }));
export const asks = (it) => [{ q: `x of the point at b = ${it.B}`, value: it.X }];

/* step 1 */
export const ask1 = (it) => `ממשיכים באותו אופן, מעבר למחוון. מה יהיה ה-[[x]] של הקודקוד כאשר [[b = ${it.B}]]?`;
export const rows1 = [{ name: ltr('x =') }];
/** true for every card: the place of the start is always in the table */
export function msg1(it, v) {
  const b = -2 * it.a * v;
  if (Number.isInteger(b) && Math.abs(b) <= 99) return `ב-[[x = ${num(v)}]] הקודקוד נמצא כאשר [[b = ${b || 0}]], ולא כאשר [[b = ${it.B}]]`;
  return `כאשר [[b = ${it.start}]] הקודקוד נמצא ב-[[x = ${vx(it, it.start)}]], ואותו קשר נשמר גם הלאה`;
}
export function check1(it, vals) {
  const r = readRows(vals, [ltr('x')]);
  if (!r.nums) return r;
  return same(r.nums[0], it.X) ? { ok: [true], msgs: [] } : { ok: [false], msgs: [msg1(it, r.nums[0])] };
}
export const solved1 = (it) => `ה-[[x]] של הקודקוד הוא חצי מ-[[b]], ${it.a > 0 ? 'בסימן הפוך' : 'באותו סימן'}: [[x = ${it.X}]]`;

/* step 2 */
export const ask2 = 'איזו נקודה של הפרבולה נשארה במקום בכל המצבים?';
export const opts2 = (it) => it.order.map((key) => ({ key, text: { stay: `[[${pt(0, it.c)}]]`, turn: 'הקודקוד', swap: `[[${pt(it.c, 0)}]]`, zero: '[[(0, 0)]]' }[key] }));
/** a place of the slider where (c, 0) is not on the parabola */
const offAt = (it) => [2, -2, 4].find((b) => yAt(it, b, it.c) !== 0);
export function wrong2(it, said) {
  if (said === 'turn') return `הקודקוד זז: כאשר [[b = 2]] הוא ב-[[x = ${vx(it, 2)}]], וכאשר [[b = -2]] הוא ב-[[x = ${vx(it, -2)}]]`;
  if (said === 'zero') return `ב-[[x = 0]] הגובה הוא תמיד [[${it.c}]], ולא [[0]]`;
  const b = offAt(it);
  return `כאשר [[b = ${b}]] הגובה ב-[[x = ${it.c}]] הוא [[${yAt(it, b, it.c)}]], ולא [[0]]`;
}
export const why2 = (it) => `כשמציבים [[x = 0]] גם [[x^2]] וגם [[bx]] מתאפסים, ונשאר תמיד [[${it.c}]]`;
