/* Figure families of the geometry ideas (qtypes geometry plan v2), drawn FROM their numbers. Used by the placer
   tests (every family × 300 seeds → 0 text collisions, 0 honesty issues) and by the /dev/geokit sheet.
   They are test beds for the kit, not exercises: each pilot idea (P0) writes its own generator on these shapes.
   EQ_LONGEST: the longest expression label of every equation idea (EQ engine, 10 ideas), drawn on its own figure. */
import { roundToSum, interiorAngles, polyAngles, rng } from './geo-core.js';

const RAD = Math.PI / 180;
const deg = (n) => `${n}°`;
const off = (d) => d >= 84 && d <= 96;                    // near-right: only exactly 90 (and then marked)
const polar = (p, len, a) => [p[0] + len * Math.cos(a * RAD), p[1] + len * Math.sin(a * RAD)];
function meet(p, a1, q, a2) {                              // ray p (angle a1) ∩ ray q (angle a2), both forward
  const d1 = [Math.cos(a1 * RAD), Math.sin(a1 * RAD)], d2 = [Math.cos(a2 * RAD), Math.sin(a2 * RAD)];
  const den = d1[0] * d2[1] - d1[1] * d2[0];
  if (Math.abs(den) < 1e-9) return null;
  const w = [q[0] - p[0], q[1] - p[1]];
  const t = (w[0] * d2[1] - w[1] * d2[0]) / den, u = (w[0] * d1[1] - w[1] * d1[0]) / den;
  return t > 0 && u > 0 ? [p[0] + t * d1[0], p[1] + t * d1[1]] : null;
}
const near = (x, y) => Math.abs(x - y) / Math.max(x, y) < 0.08;
const len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const sidesOk = (P) => { const L = P.map((p, i) => len(p, P[(i + 1) % P.length])); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (near(L[i], L[j])) return false; return true; };

/** a triangle from its three whole angles (all shown, one asked) */
export function triAngles(r) {
  for (;;) {
    const a = r.int(30, 110), b = r.int(30, 110), c = 180 - a - b;
    if (c < 30 || [a, b, c].some(off) || [a, b, c].some((x) => x > 125)) continue;
    const base = 6, C = polar([0, 0], base * Math.sin(b * RAD) / Math.sin(c * RAD), a);
    const P = { A: [0, 0], B: [base, 0], C };
    if (!sidesOk([P.A, P.B, P.C])) continue;
    const ask = r.int(0, 2), names = ['A', 'B', 'C'], vals = [a, b, c];
    return { points: P, polys: [{ id: 't', pts: names }],
      angles: polyAngles({ points: P }, names).map((x, i) => (i === ask ? { ...x, ask: true } : { ...x, value: deg(vals[i]) })) };
  }
}

/** a triangle from three whole sides (all shown, one asked) */
export function triSides(r) {
  for (;;) {
    const a = r.int(4, 15), b = r.int(4, 15), c = r.int(4, 15);
    if (a + b <= c + 1 || a + c <= b + 1 || b + c <= a + 1 || near(a, b) || near(a, c) || near(b, c)) continue;
    const cosA = (b * b + c * c - a * a) / (2 * b * c), P = { A: [0, 0], B: [c, 0], C: [b * cosA, b * Math.sqrt(1 - cosA * cosA)] };
    const ang = interiorAngles([P.A, P.B, P.C]);
    if (ang.some(off) || ang.some((x) => x < 22)) continue;
    const ask = r.int(0, 2);
    const sides = [['B', 'C', a], ['A', 'C', b], ['A', 'B', c]].map(([p, q, v], i) => (i === ask ? { a: p, b: q, ask: true } : { a: p, b: q, value: String(v) }));
    return { points: P, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], sides };
  }
}

/** isosceles ABC (AB = AC) with the altitude AD to the base: apex angle shown, a base angle asked */
export function isoAltitude(r) {
  let apex = 2 * r.int(18, 62);                                   // even apex → whole base angles
  while ((apex >= 52 && apex <= 68) || off(apex)) apex = 2 * r.int(18, 62);   // never looks equilateral / right
  const base = (180 - apex) / 2;
  const h = 1 / Math.tan((apex / 2) * RAD), P = { A: [0, h * 3], B: [-3, 0], C: [3, 0], D: [0, 0] };
  const leg = r.int(5, 19), half = r.int(3, Math.max(4, leg - 1));
  return { points: P, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], segs: [{ a: 'A', b: 'D', kind: 'helper' }],
    sides: [{ a: 'A', b: 'B', ticks: 1, value: String(leg) }, { a: 'A', b: 'C', ticks: 1 }, { a: 'B', b: 'D', ticks: 2, value: String(half) }, { a: 'D', b: 'C', ticks: 2 }],
    angles: [{ v: 'A', a: 'B', b: 'C', value: deg(apex) }, { v: 'B', a: 'A', b: 'C', ask: true }, { v: 'D', a: 'A', b: 'C', right: true }],
    base };
}

/** obtuse ABC (∢B > 90°) and the altitude from A to BC's extension, outside the triangle (dashed) */
export function obtuseOutside(r) {
  for (;;) {
    const b = r.int(105, 140), a = r.int(20, 180 - b - 20), c = 180 - a - b;
    const BC = r.int(4, 7), AB = BC * Math.sin(c * RAD) / Math.sin(a * RAD);
    const B = [0, 0], C = [BC, 0], A = polar(B, AB, b), H = [A[0], 0];
    if (!sidesOk([A, B, C]) || AB < 2) continue;
    return { points: { A, B, C, H }, polys: [{ id: 't', pts: ['A', 'B', 'C'] }],
      segs: [{ a: 'H', b: 'B', kind: 'ext' }, { a: 'A', b: 'H', kind: 'ext' }],
      sides: [{ a: 'B', b: 'C', value: String(BC * 2) }, { a: 'A', b: 'H', ask: true }],
      angles: [{ v: 'B', a: 'A', b: 'C', value: deg(b) }, { v: 'H', a: 'A', b: 'B', right: true }] };
  }
}

/** right triangle (legs of a Pythagorean triple) with the altitude to the hypotenuse */
export function rightHypAlt(r) {
  const [p, q] = r.pick([[3, 4], [4, 3], [8, 15], [15, 8]]);   // not 5-12-13, 7-24-25: a leg ≈ the hypotenuse (dishonest)
  const k = r.int(1, 3), A = [0, q], B = [p, 0], C = [0, 0];
  const t = (p * p) / (p * p + q * q), D = [B[0] + (A[0] - B[0]) * t, B[1] + (A[1] - B[1]) * t];
  if (Math.max(p, q) / Math.min(p, q) > 2.6) return rightHypAlt(r);
  return { points: { A, B, C, D }, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], segs: [{ a: 'C', b: 'D', kind: 'helper' }],
    sides: [{ a: 'A', b: 'C', value: String(q * k) }, { a: 'B', b: 'C', value: String(p * k) }, { a: 'A', b: 'B', ask: true }],
    angles: [{ v: 'C', a: 'A', b: 'B', right: true }, { v: 'D', a: 'C', b: 'B', right: true }] };
}

/** a convex quadrilateral from four whole angles (sum 360), its diagonal AC */
export function quadAngles(r) {
  for (;;) {
    const A = r.int(55, 135), B = r.int(55, 135), D = r.int(55, 135), C = 360 - A - B - D;
    if (C < 55 || C > 140 || [A, B, C, D].some(off)) continue;
    const pA = [0, 0], pB = [6, 0], pD = polar(pA, r.int(35, 60) / 10, A);
    const pC = meet(pB, 180 - B, pD, A - (180 - D));
    if (!pC) continue;
    const P = [pA, pB, pC, pD];
    if (!sidesOk(P) || len(pB, pC) < 2 || len(pC, pD) < 2) continue;
    const ask = r.int(0, 3), vals = roundToSum(interiorAngles(P), 360);
    const names = ['A', 'B', 'C', 'D'];
    return { points: { A: pA, B: pB, C: pC, D: pD }, polys: [{ id: 'q', pts: names }], segs: [{ a: 'A', b: 'C', kind: 'helper' }],
      angles: polyAngles({ points: { A: pA, B: pB, C: pC, D: pD } }, names).map((x, i) => (i === ask ? { ...x, ask: true } : { ...x, value: deg(vals[i]) })) };
  }
}

/** a concave quadrilateral (a dart): the reflex angle at C is asked, the others shown (whole, sum 360) */
export function reflexQuad(r) {
  for (;;) {
    const A = [0, 0], B = [r.int(55, 75) / 10, r.int(-5, 8) / 10], D = [r.int(5, 20) / 10, r.int(50, 64) / 10];
    const C = [(A[0] + B[0] + D[0]) / 3 + r.int(4, 14) / 10, (A[1] + B[1] + D[1]) / 3 + r.int(2, 12) / 10];
    const P = [A, B, C, D], ang = interiorAngles(P);
    if (!(ang[2] > 195 && ang[2] < 300) || ang.some((x, i) => i !== 2 && (x < 22 || off(x))) || !sidesOk(P)) continue;
    const vals = roundToSum(ang, 360);
    return { points: { A, B, C, D }, polys: [{ id: 'q', pts: ['A', 'B', 'C', 'D'] }],
      angles: polyAngles({ points: { A, B, C, D } }, ['A', 'B', 'C', 'D']).map((x, i) => (i === 2 ? { ...x, ask: true } : { ...x, value: deg(vals[i]) })),
      reflexAt: 'C', reflexDeg: vals[2] };
  }
}

/** parallelogram ABCD with the height DH to AB (inside), parallel chevrons */
export function parallelogram(r) {
  for (;;) {
    const b = r.int(5, 8), dx = r.int(1, 3), h = r.int(25, 45) / 10;
    const P = { A: [0, 0], B: [b, 0], C: [b + dx, h], D: [dx, h], H: [dx, 0] };
    if (near(b, len(P.A, P.D)) || off(interiorAngles([P.A, P.B, P.C, P.D])[0])) continue;   // opposite sides are equal by the chevrons
    return { points: P, polys: [{ id: 'q', pts: ['A', 'B', 'C', 'D'] }], segs: [{ a: 'D', b: 'H', kind: 'helper' }],
      sides: [{ a: 'A', b: 'B', par: 1, value: String(b * 2) }, { a: 'D', b: 'C', par: 1 }, { a: 'A', b: 'D', par: 2, value: String(r.int(5, 11)) }, { a: 'B', b: 'C', par: 2 }, { a: 'D', b: 'H', ask: true }],
      angles: [{ v: 'H', a: 'D', b: 'B', right: true }], allow: ['q'] };
  }
}

/** rhombus with its diagonals (right angle at O), half diagonals shown, the side asked */
export function rhombus(r) {
  for (;;) {
    const p = r.int(2, 6), q = r.int(2, 6);
    if (p === q || near(p, q)) continue;
    const P = { A: [-p, 0], B: [0, -q], C: [p, 0], D: [0, q], O: [0, 0] };
    return { points: P, polys: [{ id: 'q', pts: ['A', 'B', 'C', 'D'] }], segs: [{ a: 'A', b: 'C', kind: 'helper' }, { a: 'B', b: 'D', kind: 'helper' }],
      sides: [{ a: 'A', b: 'B', ticks: 1, ask: true }, { a: 'B', b: 'C', ticks: 1 }, { a: 'C', b: 'D', ticks: 1 }, { a: 'D', b: 'A', ticks: 1 },
        { a: 'A', b: 'O', value: String(p * 2) }, { a: 'O', b: 'D', value: String(q * 2) }],
      angles: [{ v: 'O', a: 'C', b: 'D', right: true }], allow: ['q'] };
  }
}

/** trapezoid ABCD (AB ∥ DC) with the height DH, an angle asked */
export function trapezoid(r) {
  for (;;) {
    const b = r.int(6, 9), top = r.int(2, b - 2), dx = r.int(1, b - top - 1), h = r.int(25, 40) / 10;
    const P = { A: [0, 0], B: [b, 0], C: [dx + top, h], D: [dx, h], H: [dx, 0] };
    const ang = interiorAngles([P.A, P.B, P.C, P.D]);
    if (!sidesOk([P.A, P.B, P.C, P.D]) || ang.some(off)) continue;
    const vals = roundToSum(ang, 360);
    return { points: P, polys: [{ id: 'q', pts: ['A', 'B', 'C', 'D'] }], segs: [{ a: 'D', b: 'H', kind: 'helper' }],
      sides: [{ a: 'A', b: 'B', par: 1, value: String(b * 2) }, { a: 'D', b: 'C', par: 1, value: String(top * 2) }, { a: 'D', b: 'H', value: String(Math.round(h * 2)) }],
      angles: [{ v: 'A', a: 'B', b: 'D', value: deg(vals[0]) }, { v: 'B', a: 'C', b: 'A', ask: true }, { v: 'H', a: 'D', b: 'B', right: true }] };
  }
}

/** kite TRBL (TR = TL, BR = BL) with its diagonals, the side angle asked */
export function kite(r) {
  for (;;) {
    const w = r.int(2, 4), up = r.int(15, 30) / 10, down = r.int(35, 60) / 10;
    const P = { T: [0, up], R: [w, 0], B: [0, -down], L: [-w, 0], O: [0, 0] };
    const ang = interiorAngles([P.T, P.R, P.B, P.L]);
    if (ang.some(off) || ang[2] < 46 || near(len(P.T, P.R), len(P.B, P.R))) continue;   // a narrow tail has no room inside for its value
    const vals = roundToSum(ang, 360);
    return { points: P, polys: [{ id: 'k', pts: ['T', 'R', 'B', 'L'] }], segs: [{ a: 'T', b: 'B', kind: 'helper' }, { a: 'L', b: 'R', kind: 'helper' }],
      sides: [{ a: 'T', b: 'R', ticks: 1 }, { a: 'T', b: 'L', ticks: 1 }, { a: 'B', b: 'R', ticks: 2 }, { a: 'B', b: 'L', ticks: 2 }],
      angles: [{ v: 'T', a: 'L', b: 'R', value: deg(vals[0]) }, { v: 'B', a: 'R', b: 'L', value: deg(vals[2]) }, { v: 'L', a: 'B', b: 'T', ask: true }, { v: 'O', a: 'R', b: 'T', right: true }] };
  }
}

/* ── the longest expression of every equation idea, on its own figure ───── */
export const EQ_LONGEST = {
  'tri-2-1-h': { sides: ['12x − 15', '12x − 15', '13x + 18'] },        // sides as expressions + perimeter
  'tri-3-5-b': { leg: 'x', base: '18' },                               // perimeter + base → the leg
  'tri-3-8-g': { base: 'x + 25°', top: 'x' },                          // base angle vs altitude–leg angle
  'tri-3-10-i': { halves: ['12x + 15', '13x − 18'] },                  // the base halves BM, MC
  'tri-3-11-h': { side: '12x + 15' },                                  // equilateral side
  'qd-0-1-a': { angles: ['12x + 30°', 'x + 135°', '12x − 30°', '2x + 15°'] },
  'qd-2-2-c': { sides: ['12x + 13', '13x − 12'] },
  'qd-3-4-g': { d1: '16', d2: 'x' },
  'qd-5-1-g': { angles: ['12x + 15°', '13x − 15°'] },
  'qd-6-1-g': { angles: ['12x + 10°', '13x − 20°', '3x'] },
};

/** a figure that carries the idea's longest expressions (proportions vary with the seed) */
export function exprFig(id, r) {
  const E = EQ_LONGEST[id];
  const j = () => r.int(-4, 4) / 10;
  switch (id) {
    case 'tri-2-1-h': { const P = { A: [0, 0], B: [7 + j(), 0], C: [2.4 + j(), 4.6 + j()] };
      return { points: P, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], sides: [{ a: 'A', b: 'C', expr: E.sides[0], ticks: 1 }, { a: 'B', b: 'C', expr: E.sides[1], ticks: 1 }, { a: 'A', b: 'B', expr: E.sides[2] }], allow: ['t'] }; }
    case 'tri-3-5-b': { const P = { A: [0, 4 + j()], B: [-3, 0], C: [3, 0] };
      return { points: P, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], sides: [{ a: 'A', b: 'B', expr: E.leg, ticks: 1 }, { a: 'A', b: 'C', expr: E.leg, ticks: 1 }, { a: 'B', b: 'C', value: E.base }], allow: ['t'] }; }
    case 'tri-3-8-g': { const P = { A: [0, 4.2 + j()], B: [-3, 0], C: [3, 0], D: [0, 0] };
      return { points: P, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], segs: [{ a: 'A', b: 'D', kind: 'helper' }],
        sides: [{ a: 'A', b: 'B', ticks: 1 }, { a: 'A', b: 'C', ticks: 1 }],
        angles: [{ v: 'B', a: 'A', b: 'C', expr: E.base }, { v: 'A', a: 'B', b: 'D', expr: E.top }, { v: 'D', a: 'A', b: 'C', right: true }], allow: ['t'] }; }
    case 'tri-3-10-i': { const P = { A: [0, 2.5 + j()], B: [-3.4, 0], C: [3.4, 0], M: [0, 0] };
      return { points: P, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], segs: [{ a: 'A', b: 'M', kind: 'helper' }],
        sides: [{ a: 'A', b: 'B', ticks: 1 }, { a: 'A', b: 'C', ticks: 1 }, { a: 'B', b: 'M', expr: E.halves[0] }, { a: 'M', b: 'C', expr: E.halves[1] }],
        angles: [{ v: 'M', a: 'A', b: 'C', right: true }], allow: ['t'] }; }
    case 'tri-3-11-h': { const s3 = Math.sqrt(3), P = { A: [0, 0], B: [6, 0], C: [3, 3 * s3] };
      return { points: P, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], sides: [{ a: 'A', b: 'B', expr: E.side, ticks: 1 }, { a: 'B', b: 'C', expr: E.side, ticks: 1 }, { a: 'C', b: 'A', expr: E.side, ticks: 1 }], allow: ['t'] }; }
    case 'qd-0-1-a': { const D = polar([0, 0], 4.4 + j(), 72), P = { A: [0, 0], B: [6.6, 0], C: meet([6.6, 0], 72, D, -4), D };
      return { points: P, polys: [{ id: 'q', pts: ['A', 'B', 'C', 'D'] }], angles: polyAngles({ points: P }, ['A', 'B', 'C', 'D']).map((x, i) => ({ ...x, expr: E.angles[i] })), allow: ['q'] }; }
    case 'qd-2-2-c': { const P = { A: [0, 0], B: [7 + j(), 0], C: [7, 3.4], D: [0, 3.4] };
      P.C = [P.B[0], 3.4];
      return { points: P, polys: [{ id: 'q', pts: ['A', 'B', 'C', 'D'] }], sides: [{ a: 'A', b: 'B', expr: E.sides[0] }, { a: 'B', b: 'C', expr: E.sides[1] }],
        angles: ['A', 'B', 'C', 'D'].map((v, i, n) => ({ v, a: n[(i + 3) % 4], b: n[(i + 1) % 4], right: true })), allow: ['q'] }; }
    case 'qd-3-4-g': { const P = { A: [-4, 0], B: [0, -2.6], C: [4, 0], D: [0, 2.6], O: [0, 0] };
      return { points: P, polys: [{ id: 'q', pts: ['A', 'B', 'C', 'D'] }], segs: [{ a: 'A', b: 'C', kind: 'helper' }, { a: 'B', b: 'D', kind: 'helper' }],
        sides: [{ a: 'A', b: 'B', ticks: 1 }, { a: 'B', b: 'C', ticks: 1 }, { a: 'C', b: 'D', ticks: 1 }, { a: 'D', b: 'A', ticks: 1 }, { a: 'A', b: 'O', value: E.d1 }, { a: 'O', b: 'D', expr: E.d2 }],
        angles: [{ v: 'O', a: 'C', b: 'D', right: true }], allow: ['q'] }; }
    case 'qd-5-1-g': { const P = { A: [0, 0], B: [8, 0], C: [6 + j(), 3.4], D: [1.4 + j(), 3.4] };
      return { points: P, polys: [{ id: 'q', pts: ['A', 'B', 'C', 'D'] }], sides: [{ a: 'A', b: 'B', par: 1 }, { a: 'D', b: 'C', par: 1 }],
        angles: [{ v: 'A', a: 'B', b: 'D', expr: E.angles[0] }, { v: 'D', a: 'A', b: 'C', expr: E.angles[1] }], allow: ['q'] }; }
    case 'qd-6-1-g': { const P = { T: [0, 1.2 + j() / 2], R: [3, 0], B: [0, -4.4], L: [-3, 0] };
      return { points: P, polys: [{ id: 'k', pts: ['T', 'R', 'B', 'L'] }], segs: [{ a: 'T', b: 'B', kind: 'helper' }],
        sides: [{ a: 'T', b: 'R', ticks: 1 }, { a: 'T', b: 'L', ticks: 1 }, { a: 'B', b: 'R', ticks: 2 }, { a: 'B', b: 'L', ticks: 2 }],
        angles: [{ v: 'T', a: 'L', b: 'R', expr: E.angles[0] }, { v: 'B', a: 'R', b: 'L', expr: E.angles[2] }, { v: 'R', a: 'T', b: 'B', expr: E.angles[1] }, { v: 'L', a: 'B', b: 'T', expr: E.angles[1] }], allow: ['k'] }; }
    default: throw new Error(`no figure for ${id}`);
  }
}

export const FAMILIES = { triAngles, triSides, isoAltitude, obtuseOutside, rightHypAlt, quadAngles, reflexQuad, parallelogram, rhombus, trapezoid, kite };
export { rng };
