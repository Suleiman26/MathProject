/* "באיזה רביע?" (qtypes lf-1-1-d), tab "תרגול נוסף" of chapter "1. קריאת נקודות" (sort plan 2026-12-21). Six points, no
   graph, FOUR boxes (his six do not fit a phone), two kinds of round 1 : 1:
     QUAD  the four quadrants, laid out as on the plane (II I over III IV); one may stay empty; at least one point in II / IV;
     AXES  II, on the y axis, on the x axis, IV; 3 or 4 points on an axis.
   Whole numbers ±1..±9, never (0, 0). Traps: x and y swapped (II ↔ IV, axis ↔ axis); "0 first → on the x axis".
   A reason says the directions, never the box. Pure logic, no React. Tests: node --test src/topics/linear-function/which-quadrant.test.mjs */
import { ri, pick, shuffle } from './more-kit.js';
import { firstThen } from '../../components/sort/sort-core.js';

export const TEXT = {
  title: 'באיזה רביע?',
  label: 'מיון הנקודות',
  ask: 'איפה נמצאת כל נקודה? מיינו לפי הסימנים, בלי גרף',
  lesson: 'הסימן של [[x]] אומר ימינה או שמאלה, הסימן של [[y]] אומר למעלה או למטה. [[0]] אומר שהנקודה על ציר',
};
const T = { I: 'רביע [[I]]', II: 'רביע [[II]]', III: 'רביע [[III]]', IV: 'רביע [[IV]]', X: 'על ציר [[x]]', Y: 'על ציר [[y]]' };
/** left to right, top row first */
export const LAYOUT = { QUAD: ['II', 'I', 'III', 'IV'], AXES: ['II', 'Y', 'X', 'IV'] };
export const boxesOf = (kind) => LAYOUT[kind].map((id) => ({ id, title: T[id] }));

export const boxAt = (x, y) => (y === 0 ? 'X' : x === 0 ? 'Y' : x > 0 ? (y > 0 ? 'I' : 'IV') : y > 0 ? 'II' : 'III');
const sg = (v) => (v > 0 ? '+' : v < 0 ? '-' : '0');
export const card = (x, y) => ({ math: `(${x}, ${y})`, x, y, box: boxAt(x, y), note: `[[(${sg(x)}, ${sg(y)})]]` });
const round = (kind, pts) => ({ kind, cards: pts.map(([x, y], i) => ({ ...card(x, y), id: `k${i}` })), sig: `${kind}${pts.map(String).sort().join('|')}` });
const at = (r, box) => {
  const a = ri(r, 1, 9), b = ri(r, 1, 9), s = pick(r, [-1, 1]);
  return { I: [a, b], II: [-a, b], III: [-a, -b], IV: [a, -b], X: [s * a, 0], Y: [0, s * a] }[box];
};
export function make(r = Math.random) {
  const kind = r() < 0.5 ? 'QUAD' : 'AXES';
  for (;;) {
    const axes = ri(r, 3, 4);
    const where = Array.from({ length: 6 }, (_, i) => (kind === 'QUAD' ? pick(r, LAYOUT.QUAD) : i < axes ? pick(r, ['X', 'Y']) : pick(r, ['II', 'IV'])));
    const n = LAYOUT[kind].map((b) => where.filter((w) => w === b).length);
    if (Math.max(...n) > 3 || n.filter((v) => !v).length > 1 || !(where.includes('II') || where.includes('IV'))) continue;
    const pts = where.map((b) => at(r, b));
    if (new Set(pts.map(String)).size < 6) continue;
    return round(kind, shuffle(r, pts));
  }
}
/** Sulaiman's six points, split into the two kinds of round and filled up */
export const FIRST = [
  round('QUAD', [[3, -2], [-1, -1], [-2, 6], [4, 1], [-5, -3], [7, -4]]),
  round('AXES', [[-4, 0], [0, 5], [3, -2], [-2, 6], [0, -7], [8, 0]]),
];

export function why(c, said) {
  if (c.box === 'Y') return 'שיעור ה-[[x]] הוא [[0]]: לא זזים ימינה או שמאלה, רק למעלה או למטה';
  if (c.box === 'X') return 'שיעור ה-[[y]] הוא [[0]]: לא זזים למעלה או למטה, רק ימינה או שמאלה';
  const word = (v) => (v > 0 ? 'חיובי' : 'שלילי');
  const dir = `שיעור ה-[[x]] ${word(c.x)} ושיעור ה-[[y]] ${word(c.y)}: ${c.x > 0 ? 'ימינה' : 'שמאלה'} ו${c.y > 0 ? 'למעלה' : 'למטה'}`;
  return said === 'X' || said === 'Y' ? `אין כאן שיעור [[0]], ולכן לא על ציר. ${dir}` : dir;
}
export const spec = (it) => ({ cards: it.cards, boxes: boxesOf(it.kind), why, ltr: true });
export const deck = (deal) => firstThen(FIRST, deal);
