/* Proofs v3: figures. Pure. Content authors write a short spec; `figure()` turns it into the old engine's format
   (src/topics/proofs/figure-core.js: points, segs, lines, angles, tris), so its layout, marks and hit shapes are reused.

   figure({ points:{ A:[0,4], … },            maths coordinates, y up
            draw:['AOB', 'COD', 'AC', 'BD'],    paths: 'AOB' = AO + OB on one straight line; 'ABCA' = a polygon
            tris:['AOC', 'BOD'],                the triangles of the proof (tappable, tinted on a congruence)
            angles:['AOD'],                     extra tappable angles (every triangle corner is one already)
            long:['AB'] })                      whole segments that have points on them (D on AB), tappable as one */
import { angKey } from '../../proofs/core.js';

function collinear(P) {
  if (new Set(P.map(String)).size < P.length) return false;                         // a closed path (ABCA) is a polygon
  const a = P[0], b = P[P.length - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return P.every((p) => Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) < 1e-9 * (1 + l * l));
}

export function figure(spec) {
  const points = spec.points;
  const segs = [], lines = [];
  const addSeg = (a, b) => { const k = [a, b].sort().join(''); if (!segs.some((s) => [...s].sort().join('') === k)) segs.push(a + b); };
  for (const path of spec.draw || []) {
    const P = [...path];
    for (let i = 0; i + 1 < P.length; i++) addSeg(P[i], P[i + 1]);
    if (P.length >= 3 && collinear(P.map((q) => points[q]))) lines.push(P);      // a straight path is one line; a polygon is not
  }
  for (const l of spec.lines || []) lines.push([...l]);
  // a whole segment over points on it (AB over D): drawn already by its pieces, made tappable on its own too
  for (const sg of spec.long || []) addSeg(sg[0], sg[1]);
  const tris = (spec.tris || []).map((t) => [...t]);
  const fig = { points, segs, plain: [...(spec.plain || [])], lines, tris, angles: [] };
  const seen = new Set();
  const addAng = (a) => { const k = angKey(fig, a); if (!seen.has(k)) { seen.add(k); fig.angles.push(a); } };
  for (const t of tris) for (let i = 0; i < 3; i++) addAng({ v: t[i], r: [t[(i + 1) % 3], t[(i + 2) % 3]] });
  for (const n of spec.angles || []) addAng({ v: n[1], r: [n[0], n[2]] });
  if (spec.scale) fig.scale = spec.scale;
  return fig;
}

/** The figure turned and/or mirrored (a new drawing of the same problem): angle `deg` about the centre, `flip` = mirror
    in the vertical axis first. Lengths and angles do not change, so every claim that held still holds. */
export function turned(fig, deg = 0, flip = false) {
  const names = Object.keys(fig.points), P = fig.points;
  const cx = names.reduce((s, n) => s + P[n][0], 0) / names.length, cy = names.reduce((s, n) => s + P[n][1], 0) / names.length;
  const t = (deg * Math.PI) / 180, co = Math.cos(t), si = Math.sin(t);
  const points = {};
  for (const n of names) {
    let x = P[n][0] - cx; const y = P[n][1] - cy;
    if (flip) x = -x;
    points[n] = [+(cx + x * co - y * si).toFixed(9), +(cy + x * si + y * co).toFixed(9)];
  }
  return { ...fig, points };
}

/** The figure with every point renamed (map: old letter → new letter). */
export function renamed(fig, map) {
  const r = (s) => [...s].map((q) => map[q] || q).join('');
  const points = {};
  for (const [n, p] of Object.entries(fig.points)) points[map[n] || n] = p;
  return {
    ...fig, points,
    segs: fig.segs.map(r), plain: (fig.plain || []).map(r),
    lines: fig.lines.map((l) => l.map((q) => map[q] || q)), tris: fig.tris.map((t) => t.map((q) => map[q] || q)),
    angles: fig.angles.map((a) => ({ v: map[a.v] || a.v, r: a.r.map((q) => map[q] || q) })),
  };
}
