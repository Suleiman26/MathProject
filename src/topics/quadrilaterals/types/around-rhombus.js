/* qtype qd-3-2-d "המלבן שסביב המעוין": the rectangle around a rhombus, its sides as long as the diagonals. The four corner triangles are moved
   into the rhombus and cover it exactly → the area of the rectangle, then of the rhombus. Pure. Screen: ./AroundRhombus.jsx.
   No numbers on the drawing: every side of the rectangle has a letter in its middle, and "8 C" side by side reads as one thing.
   A corner triangle turned half a turn covers the quarter beside it; without a turn it covers the opposite quarter: both are right. */
import { pick } from '../../equations-advanced/more-kit.js';
import { checkNums, deck, rhomb } from './qd-kit.js';
import { cm, CM2 } from './measures.js';
import { mistake } from './story-kit.js';
import { layout } from '../../../components/geo/geo-core.js';
import { lowH } from './pieces-kit.js';

export const TEXT = {
  title: 'המלבן שסביב המעוין', label1: '1. שטח המלבן', label2: '2. שטח המעוין', turn: 'חצי סיבוב', move: 'להזיז את המשולש', rest: 'להזיז גם את שלושת האחרים',
  say0: 'סובבו את המשולש הכהה חצי סיבוב, וגררו אותו אל תוך המעוין',
  say1: 'גררו את המשולש הכהה אל תוך המעוין, כך שיכסה בדיוק רבע ממנו',
  say2: 'עוד לא. גררו את המשולש אל המסגרת המקווקוות',
  say3: 'המשולש כיסה בדיוק רבע מהמעוין',
  lesson: 'ארבעת המשולשים מכסים בדיוק את המעוין. לכן שטח המעוין הוא חצי משטח המלבן: מכפלת האלכסונים חלקי [[2]]',
};
export const PAD = [28, 25];
/** [AC (standing), BD (lying)]: 4-12, different, an even product; left out: a rhombus within 6° of a square, a tall one over 1.5 : 1,
    and 6 with 12: there the area of the rhombus equals the perimeter of the rectangle */
export const LIST = [];
for (let ac = 4; ac <= 12; ac++) for (let bd = 4; bd <= 12; bd++) if (ac * bd % 2 === 0 && Math.max(ac, bd) / Math.min(ac, bd) > 1.111 && ac <= 1.5 * bd && ac * bd !== 4 * (ac + bd)) LIST.push([ac, bd]);
const WIDE = LIST.filter(([ac, bd]) => ac < bd), TALL = LIST.filter(([ac, bd]) => ac > bd);
const SIGNS = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
/** the corner triangle i (its right angle first), the quarter beside it, the opposite quarter; the middle of the rhombus is [0, 0] */
export function corner(i, ac, bd) {
  const [x, y] = [SIGNS[i][0] * bd / 2, SIGNS[i][1] * ac / 2];
  return { tri: [[x, y], [0, y], [x, 0]], near: [[0, 0], [x, 0], [0, y]], far: [[0, 0], [-x, 0], [0, -y]] };
}
const mid = (P) => P.reduce((m, q) => [m[0] + q[0] / 3, m[1] + q[1] / 3], [0, 0]);
/** the pose that puts the triangle into its quarter: turned → beside it, not turned → opposite */
export function into(c, turn) { const a = mid(c.tri), b = mid(turn ? c.near : c.far); return { turn, d: [b[0] - a[0], b[1] - a[1]] }; }
export function figOf(ac, bd) {
  const f = rhomb({ p: ac / 2, q: bd / 2 }, { diag: ['AC', 'BD'], marks: 'none' }), x = bd / 2, y = ac / 2;
  return {
    ...f, points: { A: [0, y], B: [x, 0], C: [0, -y], D: [-x, 0], _a: [x, y], _b: [x, -y], _c: [-x, -y], _d: [-x, y] }, hide: ['_a', '_b', '_c', '_d'],
    segs: [...f.segs, ...[['_d', 'A'], ['A', '_a'], ['_a', 'B'], ['B', '_b'], ['_b', 'C'], ['C', '_c'], ['_c', 'D'], ['D', '_d']].map(([a, b]) => ({ a, b, kind: 'main' }))],
  };
}
/** the stage a card is drawn on: a triangle that is turned in its corner is kept inside it */
export const stageOf = (c) => layout(c.fig, { H: c.H, pad: PAD });
export function makeCard(r, kind, key) {
  const his = kind === 'his', [ac, bd] = his ? [6, 8] : pick(r, kind === 'tall' ? TALL : WIDE), S = ac * bd, i = his ? 0 : Math.floor(r() * 4), fig = figOf(ac, bd);
  const c = { key, kind, ac, bd, S, i, fig, H: lowH(fig, PAD, 200), sig: `${ac},${bd}` };
  c.corners = [0, 1, 2, 3].map((k) => corner(k, ac, bd)); c.slots = c.corners.map((x, k) => ({ id: String(k), pts: x.near }));
  c.text = `במעוין האלכסון [[AC]] הוא ${cm(ac)}, והאלכסון [[BD]] הוא ${cm(bd)}. צלעות המלבן מקבילות לאלכסונים. מה שטח המלבן, ומה שטח המעוין?`;
  c.label = `מעוין ABCD בתוך מלבן. האלכסון AC ${ac} סנטימטרים, האלכסון BD ${bd} סנטימטרים`;
  c.check1 = checkNums(c, 1, {
    answers: [S], names: [{ t: 'שטח המלבן', m: true }],
    msg: (k, v) => mistake(v, [
      [S / 4, 'צלעות המלבן הן האלכסונים השלמים, לא חצאים שלהם'], [2 * (ac + bd), 'זה ההיקף של המלבן. מחפשים שטח'], [ac + bd, 'חיברתם את האלכסונים. בשטח של מלבן כופלים צלע בצלע'],
      [S / 2, 'בשטח של מלבן כופלים צלע בצלע, בלי לחלק'],
    ], 'הצלעות של המלבן ארוכות בדיוק כמו האלכסונים. השטח שלו הוא צלע כפול צלע'),
  });
  c.check2 = checkNums(c, 2, {
    answers: [S / 2], names: [{ t: 'שטח המעוין', m: true }],
    msg: (k, v) => mistake(v, [
      [S, 'המשולשים כיסו את המעוין, ולכן המלבן גדול ממנו'], [S / 4, 'חילקתם לארבע. המלבן בנוי מהמעוין ומארבעה משולשים שמכסים אותו'], [2 * S, 'המעוין נמצא בתוך המלבן, ולכן השטח שלו קטן יותר'],
    ], 'המלבן בנוי מהמעוין ומארבעה משולשים, והם מכסים אותו בדיוק'),
  });
  c.done1 = `[[${bd} · ${ac} = ${S}]], ושטח המלבן הוא [[${S}]]\u00a0${CM2}`;
  c.done2 = `[[${S} : 2 = ${S / 2}]], ושטח המעוין הוא [[${S / 2}]]\u00a0${CM2}`;
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['wide', 'tall'], weights: [2, 1], make: makeCard, prefix: 'ar' });
