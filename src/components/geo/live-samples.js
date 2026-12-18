/* Live figures of the K0b dev sheet (src/dev/GeoKitLive.jsx) and of its tests (interact-core.test.mjs): the SAME
   builders, so what the tests drag is what the sheet shows. Pure. Not exercises of the site. */
import { shoelace2, sqLen, angleDeg } from './geo-core.js';
import { livePoly } from './interact-core.js';

/* 1. a triangle on dot paper, one vertex dragged on whole points: whole angles that sum to 180, exact marks */
export const LAT = {
  frame: [[0, 0], [9, 6]],
  box: [[0, 0], [9, 6]],
  start: { A: [1, 1], B: [8, 1], C: [3, 5] },
};
/** a vertex position is allowed when the triangle stays a real one: area ≥ 2 (whole units²), sides ≥ 2, angles ≥ 12° */
export function latOk(P) {
  const [A, B, C] = [P.A, P.B, P.C];
  if (Math.abs(shoelace2([A, B, C])) < 4) return false;
  if ([sqLen(A, B), sqLen(B, C), sqLen(C, A)].some((q) => q < 4)) return false;
  return [angleDeg(B, A, C), angleDeg(A, B, C), angleDeg(A, C, B)].every((d) => d >= 12);
}
export function latFig(P) { return livePoly(P, ['A', 'B', 'C'], { frame: LAT.frame, id: 't', grid: true }); }

/* 2. D slides along BC of the locked 13-14-15 triangle (tri-3-7-e): steps of 0.5, magnets at the foot of the
   altitude (BD = 5), the bisector (6.5) and the median (7); a right-angle mark only when AD ⊥ BC exactly */
export const ISO_D = {
  P: { B: [0, 0], C: [14, 0], A: [5, 12] },
  line: { kind: 'line', a: [0.5, 0], b: [13.5, 0], step: 0.5 },
  magnets: [{ id: 'foot', p: [5, 0] }, { id: 'bis', p: [6.5, 0] }, { id: 'mid', p: [7, 0] }],
  frame: [[0, 0], [14, 12]],
};
export function isoDFig(dx) {
  const D = [dx, 0];
  const right = dx === ISO_D.P.A[0];
  return {
    points: { ...ISO_D.P, D }, frame: ISO_D.frame, handles: ['D'],
    polys: [{ id: 't', pts: ['A', 'B', 'C'] }],
    segs: [{ a: 'A', b: 'D', kind: 'helper' }],
    sides: [{ a: 'A', b: 'B', value: '13' }, { a: 'A', b: 'C', value: '15' }],
    angles: right ? [{ id: 'aD', v: 'D', a: 'C', b: 'A', right: true }] : [],
  };
}
/** the read-out of D: BD, DC (halves), and the two angles at A as "equal / not equal" (one decimal, never checked) */
export function isoDRead(dx) {
  const { A, B, C } = ISO_D.P, D = [dx, 0];
  const l = angleDeg(B, A, D), r = angleDeg(D, A, C);
  const fmt = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1));
  return { BD: fmt(dx), DC: fmt(14 - dx), BAD: l.toFixed(1), DAC: r.toFixed(1), same: dx === 6.5 };
}

/* 3. fold an isosceles triangle along its altitude AM: drag B straight onto C (the flap ABM turns over the line AM;
   the moving corner IS the image of B, so the drawing is the true fold at every step) */
export const FOLD = { P: { A: [0, 8], M: [0, 0], C: [5, 0] }, from: [-5, 0], to: [5, 0], frame: [[-5, 0], [5, 8]] };
export function foldFig(bx) {
  const atC = Math.abs(bx - FOLD.to[0]) < 1e-9, atM = Math.abs(bx) < 0.75, atStart = Math.abs(bx - FOLD.from[0]) < 1e-9;
  const B = atC || atM ? '_B' : 'B';
  return {
    points: { ...FOLD.P, [B]: [bx, 0] }, frame: FOLD.frame, hide: ['_B'], handles: [B],
    polys: [{ id: 'half', pts: ['A', 'M', 'C'] }],
    regions: atM ? [] : [{ id: 'flap', pts: ['A', B, 'M'] }],
    segs: [{ a: 'A', b: B, kind: 'main', id: 's:flapAB' }, ...(atM ? [] : [{ a: B, b: 'M', kind: 'main', id: 's:flapBM' }])],
    // equal ticks only where they are true in the drawing: before the fold (AB = AC) and once B lies on C;
    // mid-fold the flap is seen slanted, so its drawn AB is shorter and carries no tick
    sides: atStart ? [{ a: 'A', b: 'C', ticks: 1 }, { a: 'A', b: B, ticks: 1 }] : atC ? [{ a: 'A', b: 'C', ticks: 1 }] : [],
    angles: [{ id: 'aM', v: 'M', a: 'C', b: 'A', right: true }],
  };
}

/* 4. a slider sets the apex of an isosceles triangle (tri-2-1-e): steps of 1°, so the base angles are whole or .5
   (44.5° is exact; the smallest whole obtuse apex, 91°, is reachable); the
   right-angle square at exactly 90°, all three sides ticked at exactly 60° (equilateral). Every angle is printed,
   and in a triangle equal angles ⇔ equal sides, so its side lengths are told as well (honesty `shown`). */
export const APEX = { min: 30, max: 128, step: 1,   // above 128 a base angle like 25.5° has no room inside (K0a placer)
  frame: [[-6, 0], [6, 6]], magnets: [60, 90] };
export function apexFig(apex) {
  const t = (apex / 2) * Math.PI / 180, b = (180 - apex) / 2;
  const eq = apex === 60;
  return {
    points: { A: [0, 6 * Math.cos(t)], B: [-6 * Math.sin(t), 0], C: [6 * Math.sin(t), 0] }, frame: APEX.frame,
    polys: [{ id: 't', pts: ['A', 'B', 'C'] }],
    sides: [{ a: 'A', b: 'B', ticks: 1 }, { a: 'A', b: 'C', ticks: 1 }, ...(eq ? [{ a: 'B', b: 'C', ticks: 1 }] : [])],
    angles: [
      apex === 90 ? { id: 'aA', v: 'A', a: 'B', b: 'C', right: true } : { id: 'aA', v: 'A', a: 'B', b: 'C', value: `${apex}°` },
      { id: 'aB', v: 'B', a: 'C', b: 'A', value: `${b}°` }, { id: 'aC', v: 'C', a: 'A', b: 'B', value: `${b}°` },
    ],
  };
}
export const APEX_SHOWN = ['A', 'B', 'C', 'AB', 'BC', 'CA'];
