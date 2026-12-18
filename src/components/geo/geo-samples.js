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

/** isosceles ABC (AB = AC) with the altitude AD to the base: half the apex angle (∢BAD) shown, a base angle asked.
    (The altitude splits the apex, so a whole-apex value would read as a half: honestyIssues forbids it.) */
export function isoAltitude(r) {
  let apex = 2 * r.int(36, 55);                                   // even apex → whole halves; half ≥ 36° leaves room for its value
  while (off(apex)) apex = 2 * r.int(36, 55);                       // never looks right (apex ≥ 72: never equilateral)
  const base = (180 - apex) / 2;
  const h = 1 / Math.tan((apex / 2) * RAD), P = { A: [0, h * 3], B: [-3, 0], C: [3, 0], D: [0, 0] };
  const leg = r.int(5, 19), half = r.int(3, Math.max(4, leg - 1));
  return { points: P, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], segs: [{ a: 'A', b: 'D', kind: 'helper' }],
    sides: [{ a: 'A', b: 'B', ticks: 1, value: String(leg) }, { a: 'A', b: 'C', ticks: 1 }, { a: 'B', b: 'D', ticks: 2, value: String(half) }, { a: 'D', b: 'C', ticks: 2 }],
    angles: [{ v: 'A', a: 'B', b: 'D', value: deg(apex / 2) }, { v: 'B', a: 'A', b: 'C', ask: true }, { v: 'D', a: 'A', b: 'C', right: true }],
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

/** a convex quadrilateral from four whole angles (sum 360) */
export function quadAngles(r) {
  for (;;) {
    const A = r.int(55, 135), B = r.int(55, 135), D = r.int(55, 135), C = 360 - A - B - D;
    if (C < 55 || C > 140 || [A, B, C, D].some(off)) continue;
    const pA = [0, 0], pB = [6, 0], pD = polar(pA, r.int(35, 60) / 10, A);
    const pC = meet(pB, 180 - B, pD, A - (180 - D));
    if (!pC) continue;
    const P = [pA, pB, pC, pD];
    if (!sidesOk(P) || len(pB, pC) < 2.6 || len(pC, pD) < 2.6) continue;   // short sides crowd two corners' values
    const ask = r.int(0, 3), vals = roundToSum(interiorAngles(P), 360);
    const names = ['A', 'B', 'C', 'D'];
    return { points: { A: pA, B: pB, C: pC, D: pD }, polys: [{ id: 'q', pts: names }],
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
      angles: [{ v: 'H', a: 'D', b: 'B', right: true }], allow: ['AB=DC', 'AD=BC'] };   // equal by the chevrons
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
      angles: [{ v: 'O', a: 'C', b: 'D', right: true }] };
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

/** kite TRBL (TR = TL, BR = BL), the side angle asked */
export function kite(r) {
  for (;;) {
    const w = r.int(2, 4), up = r.int(15, 30) / 10, down = r.int(35, 60) / 10;
    const P = { T: [0, up], R: [w, 0], B: [0, -down], L: [-w, 0] };
    const ang = interiorAngles([P.T, P.R, P.B, P.L]);
    if (ang.some(off) || ang[2] < 46 || near(len(P.T, P.R), len(P.B, P.R))) continue;   // a narrow tail has no room inside for its value
    const vals = roundToSum(ang, 360);
    return { points: P, polys: [{ id: 'k', pts: ['T', 'R', 'B', 'L'] }],
      sides: [{ a: 'T', b: 'R', ticks: 1 }, { a: 'T', b: 'L', ticks: 1 }, { a: 'B', b: 'R', ticks: 2 }, { a: 'B', b: 'L', ticks: 2 }],
      angles: [{ v: 'T', a: 'L', b: 'R', value: deg(vals[0]) }, { v: 'B', a: 'R', b: 'L', value: deg(vals[2]) }, { v: 'L', a: 'B', b: 'T', ask: true }] };
  }
}

/* ── the longest expression of every equation idea, on its own figure ───── */
/* Each set has a WHOLE solution (`x`) and the figure is drawn to those values, so every mark and every length is true.
   They are label-width test beds, not the exercises: each EQ idea writes its own generator. */
export const EQ_LONGEST = {
  'tri-2-1-h': { sides: ['12x − 15', '12x − 15', '13x + 18'], x: [6, 7, 8] },          // 57/57/96 … 81/81/122
  'tri-3-5-b': { leg: 'x', base: '18', x: [14, 15, 16] },                              // perimeter 46 … 50
  'tri-3-8-g': { base: 'x + 20°', top: 'x', x: [35] },                                  // 55° + 35° = 90°
  'tri-3-10-i': { halves: ['12x + 15', '13x − 18'], x: [33] },                          // 411 = 411
  'tri-3-11-h': { side: '12x + 15', x: [3, 4, 5] },
  'qd-0-1-a': { angles: ['12x − 5°', '12x + 40°', 'x + 130°', '2x + 60°'], x: [5] },     // A 55 + B 100 + C 135 + D 70 = 360
  'qd-2-2-c': { sides: ['12x + 13', '13x − 12'], x: [4, 5, 6] },                        // 61×40 … 85×66
  'qd-3-4-g': { d1: '16', d2: 'x', x: [9, 10, 12] },
  'qd-5-1-g': { angles: ['12x + 25°', '13x − 20°'], x: [7] },                           // 109 + 71 = 180
  'qd-6-1-g': { angles: ['12x + 10°', '13x − 50°', '7x'], x: [10] },                    // 130 + 80 + 80 + 70 = 360
};

/** the value of an expression like '12x − 15' or 'x + 20°' at x */
export function evalExpr(e, x) {
  const t = String(e).replace(/°/g, '').replace(/−/g, '-').replace(/\s+/g, '');
  const m = t.match(/^(\d*)x([+-]\d+)?$/);
  if (m) return (m[1] ? +m[1] : 1) * x + (m[2] ? +m[2] : 0);
  if (/^\d+$/.test(t)) return +t;
  throw new Error(`cannot read ${e}`);
}

/** a figure that carries the idea's longest expressions, drawn to scale for one whole x (proportions vary with the seed) */
export function exprFig(id, r) {
  const E = EQ_LONGEST[id], x = r.pick(E.x), v = (e) => evalExpr(e, x);
  const k = 1 + r.int(-3, 3) / 20;                                     // overall size only: the shape stays true
  const T = (pts) => Object.fromEntries(Object.entries(pts).map(([n, p]) => [n, [p[0] * k, p[1] * k]]));
  switch (id) {
    case 'tri-2-1-h': { const leg = v(E.sides[0]), base = v(E.sides[2]), P = T({ A: [0, 0], B: [base, 0], C: [base / 2, Math.sqrt(leg * leg - base * base / 4)] });
      return { x, points: P, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], sides: [{ a: 'A', b: 'C', expr: E.sides[0], ticks: 1 }, { a: 'B', b: 'C', expr: E.sides[1], ticks: 1 }, { a: 'A', b: 'B', expr: E.sides[2] }] }; }
    case 'tri-3-5-b': { const leg = x, base = 18, P = T({ A: [0, Math.sqrt(leg * leg - 81)], B: [-9, 0], C: [9, 0] });
      return { x, points: P, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], sides: [{ a: 'A', b: 'B', expr: E.leg, ticks: 1 }, { a: 'A', b: 'C', expr: E.leg, ticks: 1 }, { a: 'B', b: 'C', value: E.base }], base }; }
    case 'tri-3-8-g': { const P = T({ A: [0, 3 * Math.tan(v(E.base) * RAD)], B: [-3, 0], C: [3, 0], D: [0, 0] });
      return { x, points: P, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], segs: [{ a: 'A', b: 'D', kind: 'helper' }],
        sides: [{ a: 'A', b: 'B', ticks: 1 }, { a: 'A', b: 'C', ticks: 1 }],
        angles: [{ v: 'B', a: 'A', b: 'C', expr: E.base }, { v: 'A', a: 'B', b: 'D', expr: E.top }, { v: 'D', a: 'A', b: 'C', right: true }] }; }
    case 'tri-3-10-i': { const P = T({ A: [0, 2.5], B: [-3.4, 0], C: [3.4, 0], M: [0, 0] });
      return { x, points: P, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], segs: [{ a: 'A', b: 'M', kind: 'helper' }],
        sides: [{ a: 'A', b: 'B', ticks: 1 }, { a: 'A', b: 'C', ticks: 1 }, { a: 'B', b: 'M', expr: E.halves[0], ticks: 2 }, { a: 'M', b: 'C', expr: E.halves[1], ticks: 2 }],
        angles: [{ v: 'M', a: 'A', b: 'C', right: true }] }; }
    case 'tri-3-11-h': { const s3 = Math.sqrt(3), P = T({ A: [0, 0], B: [6, 0], C: [3, 3 * s3] });
      return { x, points: P, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], sides: [{ a: 'A', b: 'B', expr: E.side, ticks: 1 }, { a: 'B', b: 'C', expr: E.side, ticks: 1 }, { a: 'C', b: 'A', expr: E.side, ticks: 1 }] }; }
    case 'qd-0-1-a': { const [a, b, c] = E.angles.map(v), hBC = 180 - b, hCD = hBC + 180 - c, hDA = hCD + 180 - (360 - a - b - c);
      const A = [0, 0], B = [6.5, 0], C = polar(B, 3.5, hBC), D = meet(A, hDA - 180, C, hCD) || polar(A, 3, a);
      const P = T({ A, B, C, D });
      return { x, points: P, polys: [{ id: 'q', pts: ['A', 'B', 'C', 'D'] }], angles: polyAngles({ points: P }, ['A', 'B', 'C', 'D']).map((q, i) => ({ ...q, expr: E.angles[i] })) }; }
    case 'qd-2-2-c': { const P = T({ A: [0, 0], B: [v(E.sides[0]) / 10, 0], C: [v(E.sides[0]) / 10, v(E.sides[1]) / 10], D: [0, v(E.sides[1]) / 10] });
      return { x, points: P, polys: [{ id: 'q', pts: ['A', 'B', 'C', 'D'] }], sides: [{ a: 'A', b: 'B', expr: E.sides[0] }, { a: 'B', b: 'C', expr: E.sides[1] }],
        angles: ['A', 'B', 'C', 'D'].map((q, i, n) => ({ v: q, a: n[(i + 3) % 4], b: n[(i + 1) % 4], right: true })), allow: ['AB=CD', 'BC=DA'] }; }
    case 'qd-3-4-g': { const p = 16, q = x, P = T({ A: [-p, 0], B: [0, -q], C: [p, 0], D: [0, q], O: [0, 0] });
      return { x, points: P, polys: [{ id: 'q', pts: ['A', 'B', 'C', 'D'] }], segs: [{ a: 'A', b: 'C', kind: 'helper' }, { a: 'B', b: 'D', kind: 'helper' }],
        sides: [{ a: 'A', b: 'B', ticks: 1 }, { a: 'B', b: 'C', ticks: 1 }, { a: 'C', b: 'D', ticks: 1 }, { a: 'D', b: 'A', ticks: 1 }, { a: 'A', b: 'O', value: E.d1 }, { a: 'O', b: 'D', expr: E.d2 }],
        angles: [{ v: 'O', a: 'C', b: 'D', right: true }] }; }
    case 'qd-5-1-g': { const a = v(E.angles[0]), h = 4.6, D = [h / Math.tan(a * RAD), h], C = [8 - h / Math.tan(55 * RAD), h];
      const P = T({ A: [0, 0], B: [8, 0], C, D });
      return { x, points: P, polys: [{ id: 'q', pts: ['A', 'B', 'C', 'D'] }], sides: [{ a: 'A', b: 'B', par: 1 }, { a: 'D', b: 'C', par: 1 }],
        angles: [{ v: 'A', a: 'B', b: 'D', expr: E.angles[0] }, { v: 'D', a: 'A', b: 'C', expr: E.angles[1] }] }; }
    case 'qd-6-1-g': { const t = v(E.angles[0]), b = v(E.angles[2]), w = 3, P = T({ T: [0, w / Math.tan(t / 2 * RAD)], R: [w, 0], B: [0, -w / Math.tan(b / 2 * RAD)], L: [-w, 0] });
      return { x, points: P, polys: [{ id: 'k', pts: ['T', 'R', 'B', 'L'] }],
        sides: [{ a: 'T', b: 'R', ticks: 1 }, { a: 'T', b: 'L', ticks: 1 }, { a: 'B', b: 'R', ticks: 2 }, { a: 'B', b: 'L', ticks: 2 }],
        angles: [{ v: 'T', a: 'L', b: 'R', expr: E.angles[0] }, { v: 'B', a: 'R', b: 'L', expr: E.angles[2] }, { v: 'R', a: 'T', b: 'B', expr: E.angles[1] }, { v: 'L', a: 'B', b: 'T', expr: E.angles[1] }] }; }
    default: throw new Error(`no figure for ${id}`);
  }
}

export const FAMILIES = { triAngles, triSides, isoAltitude, obtuseOutside, rightHypAlt, quadAngles, reflexQuad, parallelogram, rhombus, trapezoid, kite };
export { rng };
