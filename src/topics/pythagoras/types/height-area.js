/* qtype py-2-1-b "גובה ואז שטח": an isosceles triangle, its equal sides and its base → the height (Pythagoras with HALF the base), then the
   area. Twin of tri-3-3-i. Pure, no React. Test: node --test src/topics/pythagoras/types/height-area.test.mjs */
import { bag, deckOf, pick } from '../../equations-advanced/more-kit.js';
import { checkBoxes, same } from '../../statistics/num-check.js';
import { onceCheck } from '../../statistics/once-check.js';
import { snugH } from '../../../components/geo/geo-core.js';
import { ISO, RIGHT, SAY, placed, roughly, scaleOf, squareOf } from './y1-kit.js';

export const TEXT = {
  title: 'גובה ואז שטח', labels: ['1. הגובה', '2. השטח'], rows: ['הגובה', 'השטח'],
  lesson: `במשולש ${ISO} הגובה לבסיס חוצה את הבסיס. חצי הבסיס, הגובה והשוק הם משולש ${RIGHT}, והשוק היא היתר`,
};
export const TRIPLES = [[3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25], [18, 24, 30], [5, 12, 13], [10, 24, 26], [8, 15, 17], [7, 24, 25], [16, 30, 34]];   // not 20-21-29: its top angle, 93° or 87°, looks right
/** [half the base, height, equal side] */
export const SHAPES = TRIPLES.flatMap(([a, b, c]) => [[a, b, c], [b, a, c]]);
export const SETS = ['ABC', 'KLM', 'DEF', 'PQR'];
export const KINDS = SHAPES.map((s, i) => String(i));

/** apex + base letters; the drawing stands on its base, or lies on its side when that draws it clearly larger (a tall one) */
export function isoFig([m, h, L], [T, P, Q], turn, num) {
  const points = placed({ [T]: [0, h], [P]: [-m, 0], [Q]: [m, 0], _D: [0, 0] }, turn), a = T, value = String(L);
  return {
    points, hide: ['_D'], polys: [{ id: 't', pts: [T, P, Q] }], segs: [{ a: T, b: '_D', kind: 'helper' }], angles: [{ v: '_D', a: T, b: Q, right: true }],
    sides: [{ a, b: P, ticks: 1, ...(num === P ? { value } : {}) }, { a, b: Q, ticks: 1, ...(num === Q ? { value } : {}) }, { a: P, b: Q, value: String(2 * m) }, { a, b: '_D', value: String(h) }],
  };
}
export const turnsOf = ([m, h, L]) => {
  const all = [0, 90, 270].map((turn) => ({ turn, s: scaleOf(isoFig([m, h, L], 'ABC', turn, 'B').points) })), best = Math.max(...all.map((x) => x.s));
  return all.filter((x) => x.s >= 0.85 * best).map((x) => x.turn);
};
export function makeCard(r, kind, key) {
  const shape = SHAPES[Number(kind)], [m, h, L] = shape, l = pick(r, SETS), [T, P, Q] = l, base = 2 * m, S = m * h, fig = isoFig(shape, l, pick(r, turnsOf(shape)), pick(r, [P, Q]));
  return {
    key, kind, m, h, L, base, S, fig, H: snugH(fig), heightId: `s:${[T, '_D'].sort().join('')}`, answers: [h, S], sig: kind,
    text: `במשולש ${ISO} [[${l}]] נתון: השוקיים [[${T}${P} = ${T}${Q} = ${L}]] והבסיס [[${P}${Q} = ${base}]] (בס"מ). מה הגובה לבסיס, ומה השטח?`,
    figLabel: `משולש ${ISO} ${l}, השוקיים ${L}, הבסיס ${base}, והגובה לבסיס`,
    solved: [[`${base} : 2 = ${m}`, `${L}^2 - ${m}^2 = ${h * h}`, `√${h * h} = ${h}`], [`{${base} * ${h}|2} = ${S}`]],
  };
}
export function wrongMsg(it, k, v) {
  const { m, h, L, base, S } = it;
  if (v <= 0) return SAY.positive;
  if (k === 0) {
    if (same(v, h * h)) return squareOf(h * h, 'הגובה');
    if (L > base && (roughly(v, Math.sqrt(L * L - base * base)) || same(v, L * L - base * base))) return 'הגובה חוצה את הבסיס: בניצב יש רק חצי בסיס';
    if ([Math.sqrt(L * L + m * m), Math.sqrt(L * L + base * base)].some((x) => roughly(v, x)) || same(v, L * L + m * m) || same(v, L + m)) return 'השוק היא היתר: מחסרים את הריבועים, ולא מחברים';
    if (same(v, m)) return 'זה חצי הבסיס. עכשיו מחשבים את הגובה';
    if (same(v, L - m) || same(v, Math.abs(L - base))) return SAY.minus;
    if (v >= L) return `השוק [[${L}]] היא היתר, ולכן הגובה קצר ממנה`;
    return `הגובה, חצי הבסיס והשוק הם משולש ${RIGHT}, והשוק היא היתר`;
  }
  if (same(v, base * h)) return SAY.half;
  if (same(v, base * L) || same(v, m * L)) return 'השוק לא מאונכת לבסיס. בשטח כופלים את הבסיס בגובה';
  if (same(v, S / 2)) return 'זה השטח של חצי משולש. קחו את הבסיס השלם';
  if (same(v, 2 * L + base)) return 'זה ההיקף. השטח הוא הבסיס כפול הגובה, חלקי [[2]]';
  return 'השטח הוא הבסיס כפול הגובה, חלקי [[2]]';
}
export const check = (it, k, vals) => onceCheck(it, `s${k}`, vals, (x) => checkBoxes([it.answers[k]], x, (i, v) => wrongMsg(it, k, v), [TEXT.rows[k]]));
/** the student's own equation for the height (components/eqbox/PythSteps.jsx, fixes board #209). Half the base is for the student to see */
export const eqSpec = (it) => ({
  kind: 'leg', known: [it.m, it.L], hidden: [it.m], what: 'הגובה',
  other: (v) => (same(v, it.base) ? 'הגובה חוצה את הבסיס: בניצב יש רק חצי בסיס' : null),
  miss: (v) => (same(v, it.m) ? 'חסר במשוואה הניצב השני: חצי הבסיס' : null),
});
export function makeDeck(r = Math.random) {
  const next = bag(r, KINDS); let last = '', held = null;                   // all 22 before one comes again, none twice in a row
  const draw = () => { let k = held || next(); held = null; if (k === last) { held = k; k = next(); } last = k; return k; };
  return deckOf(r, draw, makeCard, 'ha');
}
