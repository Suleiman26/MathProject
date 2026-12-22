/* Shared by the "תרגול נוסף" types about right triangles (qtypes tri-3-1-*, 3-2-*, 3-3-*): the whole-number triples and ONE exact
   right triangle, any letters, any turn. Pure, no React. The figure kit: src/components/geo/geo-core.js. Tests: ./tri-testkit.mjs */

/** vertex letters, by turns */
export const SETS = ['ABC', 'KLM', 'DEF', 'PQR'];
/** [leg, leg, hypotenuse], hypotenuse up to 30 */
export const TRIPLES = [[3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25], [18, 24, 30], [5, 12, 13], [10, 24, 26], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
/** 20-21-29 looks like an isosceles triangle: only where both legs are printed */
export const CLEAR_TRIPLES = TRIPLES.filter(([a]) => a !== 20);

/** a side's name, its letters in order: ('M', 'K') → 'KM' */
export const side = (a, b) => [a, b].sort().join('');
export const sideId = (a, b) => `s:${side(a, b)}`;

const DEG = 180 / Math.PI;
const spin = ([x, y], t) => { const c = Math.cos(t / DEG), s = Math.sin(t / DEG), k = (v) => Math.round(v * 1e9) / 1e9; return [k(x * c - y * s), k(x * s + y * c)]; };
const corners = (lp, lq, turn) => [[0, 0], [lp, 0], [0, lq]].map((p) => spin(p, turn));
/** the turns (degrees) in which the triangle is drawn large on a 288 × 200 stage: legs flat / upright, or the hypotenuse flat;
    onlyFlat = only the last two (with the height to the hypotenuse: it stands upright and its number is clear of the legs) */
export function turnsFor(lp, lq, onlyFlat = false) {
  const flat = -Math.atan2(lq, -lp) * DEG;                 // the hypotenuse at the bottom
  const all = (onlyFlat ? [flat, flat + 180] : [0, 90, 180, 270, flat, flat + 180]).map((turn) => {
    const P = corners(lp, lq, turn), w = (i) => Math.max(...P.map((p) => p[i])) - Math.min(...P.map((p) => p[i]));
    return { turn, s: Math.min(228 / w(0), 140 / w(1)) };
  });
  const best = Math.max(...all.map((x) => x.s));
  return all.filter((x) => x.s >= 0.7 * best).map((x) => x.turn);
}

/** r = the letter at the right angle, p / q = the other two; legs = [length of rp, length of rq]; turn in degrees.
    marks: { rp, rq, pq, rh } → more on that side: { value } | { ask } (geo-core sides). altitude: the height to the hypotenuse, its foot is
    the unnamed point _H (rh = the height itself). id 't' = the triangle. */
export function rightFig({ r, p, q, legs: [lp, lq], turn = 0, marks = {}, altitude = false }) {
  const [R, P, Q] = corners(lp, lq, turn), c2 = lp * lp + lq * lq, k = (lp * lp) / c2;
  const ends = { rp: [r, p], rq: [r, q], pq: [p, q], rh: [r, '_H'] };
  return {
    points: { [r]: R, [p]: P, [q]: Q, ...(altitude ? { _H: [P[0] + (Q[0] - P[0]) * k, P[1] + (Q[1] - P[1]) * k] } : {}) },
    polys: [{ id: 't', pts: [r, p, q] }],
    segs: altitude ? [{ a: r, b: '_H', kind: 'helper' }] : [],
    sides: Object.entries(marks).map(([k2, m]) => ({ a: ends[k2][0], b: ends[k2][1], ...m })),
    angles: [{ v: r, a: p, b: q, right: true }, ...(altitude ? [{ v: '_H', a: r, b: q, right: true }] : [])],
  };
}

/* ── the words the length types share (tri-3-3-i, 3-2-a) ── */
export const SAY = {
  half: 'זה שטח המלבן השלם, והמשולש הוא חצי ממנו',
  noHyp: 'השטח הוא מכפלת שני הניצבים חלקי [[2]], והיתר אינו ניצב',
  area: 'השטח הוא מכפלת שני הניצבים חלקי [[2]]',
  positive: 'אורך ושטח הם מספרים גדולים מ-[[0]]',
  perim: 'ההיקף הוא סכום שלוש הצלעות',
};
const eq = (a, b) => Math.abs(a - b) < 1e-6;
/** a wrong area v of the right triangle a, b, c */
export function areaMsg(v, [a, b, c]) {
  if (v <= 0) return SAY.positive;
  if (eq(v, a * b)) return SAY.half;
  if ([a * c, b * c].some((x) => eq(v, x) || eq(v, x / 2))) return SAY.noHyp;
  if (eq(v, a + b + c)) return `זה ההיקף. ${SAY.area}`;
  return SAY.area;
}
