/* qtype tri-3-10-e "הבסיס על סרגל": the base of an isosceles triangle lies on a number line. Place M (the foot of the altitude) between B and C,
   then C from B and M, then the length of that base. Pure, no React; the number line: src/components/line/. */
import { bag, deckOf, pick } from '../../equations-advanced/more-kit.js';
import { checkBoxes } from '../../statistics/num-check.js';
import { points } from '../../../components/line/line-core.js';
import { ISO_LETTERS } from './cev.js';
import { apart, span } from './b5-kit.js';

export const TEXT = {
  title: 'הבסיס על סרגל', label1: '1. אמצע הבסיס', label2: '2. הקצה השני', label3: '3. אורך הבסיס',
  lesson: 'הגובה לבסיס מגיע לאמצע הבסיס, ולכן [[M]] נמצאת במרחק שווה משני הקצוות',
};
export const STEP = 0.5, WIDE = 24, FREE = 3, UNIT = 240 / WIDE;
/** the row of the base over the axis, and the height of the drawing (px) */
export const LIFT = 22, ROOM = 62;
/** [the left end, half of the base]; whole = every number whole */
const ALL = span(1, 30).flatMap((h2) => span(2, 40).map((p2) => [p2 / 2, h2 / 2])).filter(([p, h]) => h >= 2.5 && h <= 7.5 && p + 2 * h <= 26);
const whole = ([p, h]) => Number.isInteger(p) && Number.isInteger(h);
export const POOL = { whole: ALL.filter(whole), half: ALL.filter((x) => !whole(x)) };
/** the axes on which the given places and the answer have FREE units on both sides and the answer is neither in the middle nor near an end */
export const axesFor = (lo, hi, ans) => span(0, 12).map((min) => [min, min + WIDE]).filter(([a, b]) => lo - a >= FREE && b - hi >= FREE && apart(a, b, ans, 0.14));

/** the height of the drawn triangle over a base of `base` units: the apex never looks like 90°, no leg like the base or like its half */
export function tallFor(base) {
  const w = base * UNIT;
  return [64, 60, 56, 52, 68, 48, 72].find((h) => {
    const leg = Math.hypot(w / 2, h), apex = 2 * Math.atan(w / 2 / h) * 180 / Math.PI, far = (p, q) => Math.abs(p - q) / Math.max(p, q) >= 0.08;
    return h <= ROOM + 4 && (apex < 84 || apex > 96) && far(leg, w) && far(h, w / 2);
  });
}
/** all [left end, half, start of the axis] by the place of the answer on the axis: 'mid' = M, 'low' / 'high' = the left / right end; every place as often */
const TABLE = {};
function choose(r, kind, what) {
  const id = kind + what;
  if (!TABLE[id]) {
    TABLE[id] = new Map();
    for (const [p, h] of POOL[kind]) { const a = p + { low: 0, mid: h, high: 2 * h }[what]; if (tallFor(2 * h)) for (const [min] of axesFor(p, p + 2 * h, a)) TABLE[id].set(a - min, [...(TABLE[id].get(a - min) || []), [p, h, min]]); }
  }
  return pick(r, TABLE[id].get(pick(r, [...TABLE[id].keys()])));
}
const line = ([min, max]) => ({ min, max, step: STEP, ends: 1, dots: 'full', parts: 'none', nudge: true, room: ROOM, lift: LIFT });
const N = (n) => `[[${n}]]`;

export function makeCard(r, kind, key) {
  const [a, b, c, m] = pick(r, ISO_LETTERS), pool = POOL[kind];
  const [p1, h1, min1] = choose(r, kind, 'mid'), turn = r() < 0.5; let two; do two = choose(r, kind, turn ? 'low' : 'high'); while (two[1] === h1);
  const one = [p1, h1], [, , min2] = two;
  // step 1: the ends by turns left and right; step 2: B on the left, or (turn) on the right
  const flip = r() < 0.5, B1 = flip ? one[0] + 2 * one[1] : one[0], C1 = flip ? one[0] : one[0] + 2 * one[1], M1 = one[0] + one[1];
  const M2 = two[0] + two[1], B2 = turn ? two[0] + 2 * two[1] : two[0], C2 = 2 * M2 - B2, half = two[1], base = 2 * half;
  const check1 = (v) => {
    if (v === M1) return { ok: true };
    const [x, y] = [Math.abs(v - B1), Math.abs(v - C1)];
    return { msg: v === one[1] ? `[[${v}]] הוא המרחק מ-${N(b)} עד ${N(m)}, ולא המקום של ${N(m)}` : `מ-${N(b)} יש [[${x}]], ומ-${N(c)} יש [[${y}]]`, mark: { x: v } };
  };
  const check2 = (v) => {
    if (v === C2) return { ok: true };
    if (v === M2) return { msg: `כאן נמצאת כבר ${N(m)}, אמצע הבסיס`, mark: { x: v } };
    if (v === half) return { msg: `[[${v}]] הוא המרחק מ-${N(b)} עד ${N(m)}, ולא המקום של ${N(c)}`, mark: { x: v } };
    if ((v < M2) === (B2 < M2)) return { msg: `${N(b)} ו-${N(c)} צריכות להיות משני הצדדים של ${N(m)}`, mark: { x: v } };
    return { msg: `מ-${N(b)} עד ${N(m)} יש [[${half}]], ומ-${N(m)} עד הנקודה שלכם יש [[${Math.abs(v - M2)}]]`, mark: { x: v } };
  };
  const m3 = (v) => {
    if (v <= 0) return 'אורך הוא מספר גדול מ-[[0]]';
    if (v === half) return `זה רק חצי מהבסיס, מ-${N(b)} עד ${N(m)}`;
    if (v === C2) return `[[${v}]] הוא המקום של ${N(c)}, ולא אורך הבסיס`;
    if (v === B2 + C2) return 'חיברתם את המקומות. מרחק בין שתי נקודות מוצאים בחיסור';
    return `הבסיס הוא פעמיים המרחק מ-${N(b)} עד ${N(m)}`;
  };
  const BC = [b, c].sort().join('');
  return {
    key, kind, l: [a, b, c, m], one: { b: B1, c: C1, m: M1, tall: tallFor(2 * one[1]) }, two: { b: B2, c: C2, m: M2, tall: tallFor(base) }, half, base, sig: `${B1},${C1},${B2},${M2}`,
    text: `משולש [[${[a, b, c].join('')}]] שווה שוקיים ([[${a}${b} = ${a}${c}]]). הבסיס [[${BC}]] מונח על ציר, והגובה לבסיס הוא [[${a}${m}]]`,
    line1: line([min1, min1 + WIDE]), line2: line([min2, min2 + WIDE]),
    ask1: `הקודקודים הם במקומות [[${b} = ${B1}]] ו-[[${c} = ${C1}]], סמנו את המקום של ${N(m)}`,
    ask2: `במשולש אחר [[${b} = ${B2}]] ו-[[${m} = ${M2}]], סמנו את המקום של ${N(c)}`,
    check1, check2, answer1: points(M1), answer2: points(C2),
    solved1: `מ-${N(m)} יש [[${one[1]}]] לכל צד`, solved2: `מ-${N(m)} יש [[${half}]] לכל צד`,
    ask3: `מה אורך הבסיס [[${BC}]] של המשולש השני?`, rows3: [{ name: 'אורך הבסיס', unit: '' }],
    check3: (vals) => checkBoxes([base], vals, (i, v) => m3(v), ['אורך']), solved3: `אורך הבסיס: [[2 * ${half} = ${base}]]`,
  };
}
/** what is drawn over the axis, in px. given = the points that stand from the start; all = the finished triangle. toX, y = the number line's own */
export function drawn(l, t, given, { toX, y, all }) {
  const [a, b, c, m] = l, X = { [b]: toX(t.b), [c]: toX(t.c), [m]: toX(t.m) }, top = [X[m], y - t.tall], lines = [], mark = [];
  const has = (n) => all || given.includes(n), pts = [b, c, m].filter(has);
  if (has(m)) {                                             // the altitude is known as soon as its foot is
    lines.push([top, [X[m], y], 'helper']);
    for (const n of [b, c]) if (has(n)) lines.push([top, [X[n], y], 'main'], [[X[n], y], [X[m], y], 'main']);
    const d = Math.sign((has(b) ? X[b] : X[c]) - X[m]) * 9; mark.push(`M${X[m] + d} ${y}v-9h${-d}`);
  }
  // each letter stands beside its own dashed line down to the axis, on the outer side; M on the side of the end that is asked
  const outer = (n) => (n === m ? Math.sign(X[c] - X[m]) : Math.sign(X[n] - X[m]));
  return { lines, mark, letters: [...pts.map((n) => ({ n, x: X[n] + outer(n) * 10, y: y + 20 })), ...(has(m) ? [{ n: a, x: top[0], y: top[1] - 12 }] : [])], dots: pts.map((n) => [X[n], y]) };
}
export const KINDS = ['whole', 'half'];
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS, [2, 1]), makeCard, 'br');
