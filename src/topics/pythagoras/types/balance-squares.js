/* qtype py-1-1-d "מאזנים את הריבועים": a triangle on dot paper with a square on every side, its area written inside. AB stands still, C is
   dragged from crossing to crossing until the squares on AC and BC are together as large as the one on AB; then: which angle is at C?
   Everything is whole numbers: area = squared length, right angle = AC² + BC² = AB². Pure, no React. The drag step: src/components/geo/GeoDrag.jsx.
   C stays on its own side of AB (the square on AB lies on the other one), so no two squares ever overlap.
   Test: node --test src/topics/pythagoras/types/balance-squares.test.mjs */
import { bag, deckOf, pick } from '../../equations-advanced/more-kit.js';
import { sqLen } from '../../../components/geo/geo-core.js';
import { RIGHT } from './y1-kit.js';

export const H = 288, PAD = 1, SIZE = 12;                // 12 units inside the stage, half a unit of air around them: one unit = 22px
const N = (s) => `[[${s}]]`;
export const TEXT = {
  title: 'מאזנים את הריבועים', labels: ['1. גוררים את הקודקוד', '2. הזווית'],
  over: `על כל צלע של המשולש ${N('ABC')} בנוי ריבוע, והמספר שבתוכו הוא השטח שלו`,
  ask: `גררו את ${N('C')} כך שהשטחים שעל ${N('AC')} ועל ${N('BC')} יהיו שווים יחד לשטח שעל ${N('AB')}`,
  hint: `גררו את ${N('C')} מנקודה לנקודה, ואחר כך לחצו על "בדיקה"`,
  flat: `הנקודה ${N('C')} נמצאת על הצלע ${N('AB')}, ולכן אין כאן משולש`,
  ask2: `איזו זווית נוצרה ליד ${N('C')}?`,
  // the converse, as a plain sentence and not called a theorem (the same default as py-1-1-b)
  lesson: `כשהשטחים של שני הריבועים שווים יחד לשטח הריבוע השלישי, המשולש ${RIGHT}`,
};
export const OPTS = [{ key: 'acute', text: 'זווית חדה' }, { key: 'right', text: 'זווית ישרה' }, { key: 'obtuse', text: 'זווית קהה' }];

/** AB from (0, 0) and the lowest left corner of the 12 units; C goes below AB */
export const BASES = [{ B: [4, 3], at: [-3, -5] }, { B: [4, 2], at: [-3, -6] }, { B: [5, 0], at: [-4, -7] }, { B: [5, 1], at: [-3, -6] }];
const cross = (p, q) => p[0] * q[1] - p[1] * q[0], sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
/** the eight ways to lay the same drawing on the paper */
export const turned = ([x, y], t) => { const [u, v] = [t & 1 ? -x : x, t & 2 ? -y : y]; return (t & 4 ? [v, u] : [u, v]).map((k) => k + 0); };
/** the square on pq, on the left of p → q (side 1) or on its right (-1) */
export function squareOn(p, q, side) { const d = sub(q, p), n = [-d[1] * side, d[0] * side]; return [p, q, [q[0] + n[0], q[1] + n[1]], [p[0] + n[0], p[1] + n[1]]]; }
export const squares = (b, C) => ({ AB: squareOn(b.A, b.B, b.side), BC: squareOn(b.B, C, b.side), AC: squareOn(C, b.A, b.side) });
export const areas = (b, C) => ({ AC: sqLen(b.A, C), BC: sqLen(b.B, C), AB: sqLen(b.A, b.B) });
export const isFlat = (b, C) => cross(sub(b.B, b.A), sub(C, b.A)) === 0;
export const isRight = (b, C) => { const s = areas(b, C); return !isFlat(b, C) && s.AC + s.BC === s.AB; };

/** one board: AB, the side of its square, the 12 units, and every crossing C may stand on (all three squares stay on the paper) */
export function board(i, t = 0) {
  const { B, at } = BASES[i], A = [0, 0], ends = [at, [at[0] + SIZE, at[1] + SIZE]].map((p) => turned(p, t)), mirrored = !!(t & 1) !== !!(t & 2) !== !!(t & 4);
  const lo = [0, 1].map((k) => Math.min(ends[0][k], ends[1][k])), hi = lo.map((v) => v + SIZE), b = { i, t, A, B: turned(B, t), side: mirrored ? -1 : 1, box: [lo, hi] };
  b.places = [];
  for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) {
    const C = [x, y], out = b.side * cross(sub(b.B, A), C);
    if (out > 0 || (!x && !y) || (x === b.B[0] && y === b.B[1])) continue;
    const a = areas(b, C);                               // on the line AB: only between the two, and not so near one that the handle covers its letter
    if (out === 0 && (a.AC + a.BC > a.AB || Math.min(a.AC, a.BC) === 1)) continue;
    const s = squares(b, C);
    if ([...s.AC, ...s.BC].every((p) => p.every((v, k) => v >= lo[k] && v <= hi[k]))) b.places.push(C);
  }
  b.right = b.places.filter((C) => isRight(b, C));
  return b;
}
export const has = (b, C) => b.places.some((p) => p[0] === C[0] && p[1] === C[1]);
/** a start: a real triangle, never one step (a diagonal one too) beside a right place, the two areas at least 4 off */
export const starts = (b) => b.places.filter((C) => { const s = areas(b, C); return !isFlat(b, C) && Math.abs(s.AC + s.BC - s.AB) >= 4 && b.right.every((q) => sqLen(q, C) > 2); });

export function message(b, C) {
  const s = areas(b, C);
  return `${N(`${s.AC} + ${s.BC} = ${s.AC + s.BC}`)}, והשטח של הריבוע שעל ${N('AB')} הוא ${N(s.AB)}`;
}
export const check = (b, C) => (isFlat(b, C) ? { empty: true, note: TEXT.flat } : isRight(b, C) ? true : { ok: false, msg: message(b, C) });
export const solved = (b, C) => { const s = areas(b, C); return `שני הריבועים שווים יחד לריבוע שעל ${N('AB')}, כי ${N(`${s.AC} + ${s.BC} = ${s.AB}`)}`; };
export const why = `הזווית ליד ${N('C')} ישרה, ${N('∢C = 90°')}`;
export const wrong = (said) => `כאן השטחים שעל ${N('AC')} ועל ${N('BC')} שווים יחד לשטח שעל ${N('AB')}, ובזווית ${said === 'acute' ? 'חדה הם גדולים ממנו' : 'קהה הם קטנים ממנו'}`;

/** what is drawn when C stands here, in maths units (texts: their middle). The letters A and B stand inside the still square, so they never move */
export function scene(b, C, unit = 22) {
  const sq = squares(b, C), s = areas(b, C), mid = (P) => [0, 1].map((k) => (P[0][k] + P[2][k]) / 2);
  const inner = (v, P) => { const j = P.findIndex((p) => p[0] === v[0] && p[1] === v[1]), o = P[(j + 2) % 4], d = sub(o, v), l = Math.hypot(...d), k = 19 / unit / l; return [v[0] + d[0] * k, v[1] + d[1] * k]; };
  const num = (id) => { const m = mid(sq[id]); if (s[id] > 1) return m; const d = sub(m, C), k = 1 + 2.5 / unit / Math.hypot(...d); return [C[0] + d[0] * k, C[1] + d[1] * k]; };   // the smallest square: its number a little away from the handle
  return {
    squares: ['AB', 'AC', 'BC'].map((id) => ({ id, pts: sq[id], area: s[id], at: num(id), size: s[id] > 1 ? 16 : 13 })), tri: [b.A, b.B, C],
    letters: [{ name: 'A', at: inner(b.A, sq.AB) }, { name: 'B', at: inner(b.B, sq.AB) }],
  };
}
/** the props of the drag step */
export function dragProps(c) {
  const { b } = c, [[x0, y0], [x1, y1]] = b.box;
  return {
    label: TEXT.labels[0], over: TEXT.over, ask: TEXT.ask, hint: TEXT.hint, h: H, pad: PAD, start: { C: c.start }, answer: { C: c.answer }, grip: { C: [0, 0] },
    fig: { points: { A: b.A, B: b.B }, hide: ['A', 'B'], grid: true, frame: [[x0 - 0.5, y0 - 0.5], [x1 + 0.5, y1 + 0.5]] }, figLabel: 'משולש ABC על רשת נקודות, ועל כל צלע שלו ריבוע',
    move: { kind: 'lattice', box: b.box }, accept: ({ C }) => has(b, C), check: ({ C }) => check(b, C), solved: ({ C }) => solved(b, C),
    names: { C: 'הקודקוד C' }, valueText: ({ C }) => { const s = areas(b, C); return `שטחי הריבועים: על AC ${s.AC}, על BC ${s.BC}, על AB ${s.AB}`; },
  };
}
export function makeCard(r, i, key) {
  const first = key === 'first', b = board(+i, first ? 0 : Math.floor(r() * 8)), start = first ? [3, -1] : pick(r, starts(b));
  return { key, b, start, answer: pick(r, b.right), sig: `${i}-${b.t}-${start}` };
}
/** the first exercise: his own numbers, 10 and 17 against 25 */
export function makeDeck(r = Math.random) {
  const deal = deckOf(r, bag(r, BASES.map((_, i) => String(i))), makeCard, 'bs'); let first = true;
  return () => { if (first) { first = false; return makeCard(r, 0, 'first'); } return deal(); };
}
