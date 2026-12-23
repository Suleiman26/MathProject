/* Shared by batch A5 (congruence: qtypes tri-4-1-a, 4-1-c, 4-1-g): the parts of two triangles whose letters stand in the MATCHING order, and
   one drawing of both, side by side, exact and in one scale. Pure, no React. Screen parts: ./a5-kit.jsx. Tests: ./a5-testkit.mjs
   A part by place: 's01' = the side between the first and the second letter, 'a2' = the angle at the third one. */
import { pick, shuffle } from '../../equations-advanced/more-kit.js';
import { layout } from '../../../components/geo/geo-core.js';
import { plain } from './a2-kit.js';

export const CM = 'ס"מ';
export const THEOREMS = ['צ.צ.צ', 'צ.ז.צ', 'ז.צ.ז', 'ז.ז.צ', 'צ.צ.ז'];      // his five names (congruence-bank.js), as tri-4-1-f writes them
/** letters of the two triangles */
export const PAIRS = [['ABC', 'DEF'], ['KLM', 'PQR'], ['ABC', 'KLM'], ['DEF', 'PQR']];
export const SIDES = ['s01', 's02', 's12'], ANGLES = ['a0', 'a1', 'a2'];
/** L = the letters in the matching order ('FDE') · the name of a part there: 's01' → 'FD', 'a2' → '∢E' */
export const nameOf = (L, el) => (el[0] === 's' ? L[+el[1]] + L[+el[2]] : `∢${L[+el[1]]}`);
export const eqOf = (L1, L2, el) => `${nameOf(L1, el)} = ${nameOf(L2, el)}`;
export const sideBy = (i, j) => `s${Math.min(i, j)}${Math.max(i, j)}`;
export const facing = (el) => (el[0] === 's' ? `a${3 - el[1] - el[2]}` : sideBy(...[0, 1, 2].filter((i) => i !== +el[1])));

const RAD = Math.PI / 180, r9 = (v) => Math.round(v * 1e9) / 1e9;
/** whole angles that may be drawn: nothing in the triangle looks equal or right and is not */
export const SHAPES = [];
for (let a = 30; a <= 120; a++) for (let b = 30; b <= 120; b++) { const c = 180 - a - b; if (c >= 30 && ![a, b, c].includes(90) && Math.min(Math.abs(a - b), Math.abs(b - c), Math.abs(a - c)) >= 5 && plain([a, b, c])) SHAPES.push([a, b, c]); }
/** the angles of the triangle whose sides are a, b, c (each angle facing its side) */
export function anglesOf([a, b, c]) {
  const at = (x, y, z) => Math.acos((y * y + z * z - x * x) / (2 * y * z)) / RAD;
  return [at(a, b, c), at(b, c, a), at(c, a, b)];
}
const spin = ([x, y], t) => { const c = Math.cos(t * RAD), s = Math.sin(t * RAD); return [x * c - y * s, x * s + y * c]; };
const box = (P) => [0, 1].map((k) => [Math.min(...P.map((p) => p[k])), Math.max(...P.map((p) => p[k]))]);
/** the three corners: angles by place, size = the diameter of the circle around it (side = size · sin of the angle facing it) */
function cornersOf([a, b, c], size, turn, mirror) {
  const P = [[0, 0], [size * Math.sin(c * RAD), 0], [size * Math.sin(b * RAD) * Math.cos(a * RAD), size * Math.sin(b * RAD) * Math.sin(a * RAD)]];
  return P.map((p) => spin(mirror ? [-p[0], p[1]] : p, turn));
}
const flat = (angs, mirror) => { const P = cornersOf(angs, 1, 0, mirror); return [[0, 1], [1, 2], [0, 2]].map(([i, j]) => -Math.atan2(P[j][1] - P[i][1], P[j][0] - P[i][0]) / RAD); };
/** a drawing of two triangles. tris: [{ L: 'ABC', angs: [three, by place], size, marks: { s01: { ticks | value }, a1: { arcs | value } } }] × 2.
    Each lies on one of its sides or a little turned, the second one never as the first; the largest drawing of a handful is taken.
    → { fig, h } (h: one of the heights GeoFig takes, as low as the drawing allows) */
export function pairFig(r, tris, { tilt = [0, 0, 20, -20, 35], hs = [136, 168, 200, 240], least = 0.8 } = {}) {
  const make = () => {
    const how = tris.map((t, k) => { const mirror = k ? r() < 0.5 : false; return { mirror, turn: pick(r, flat(t.angs, mirror)) + pick(r, [0, 180]) + (k ? pick(r, tilt) : 0) }; });
    const P = tris.map((t, k) => cornersOf(t.angs, t.size || 1, how[k].turn, how[k].mirror)), B = P.map(box), w = B.map((b) => b[0][1] - b[0][0]), hh = B.map((b) => b[1][1] - b[1][0]);
    const gap = 0.24 * (w[0] + w[1]);
    return { P, B, w, hh, gap, s: Math.min(228 / (w[0] + w[1] + gap), 132 / Math.max(...hh)) };
  };
  const all = Array.from({ length: 24 }, make).sort((a, b) => b.s - a.s), best = all[0].s, L1 = [...tris[0].L, ...tris[1].L];
  const good = shuffle(r, all.filter((x) => x.s >= least * best)), rest = all.filter((x) => x.s < least * best);
  for (const x of [...good, ...rest]) for (const h of hs) {
    const pts = {}, inner = tris.map((t, k) => { const at = k ? x.w[0] + x.gap : 0, up = -(x.B[k][1][0] + x.B[k][1][1]) / 2; return x.P[k].map((p, i) => { const q = [r9(p[0] - x.B[k][0][0] + at), r9(p[1] + up)]; pts[t.L[i]] = q; return q; }); });
    const cen = [0, 1].map((k) => L1.reduce((n, l) => n + pts[l][k], 0) / 6);
    const fig = {
      points: pts, polys: tris.map((t, k) => ({ id: `t${k + 1}`, pts: [...t.L] })), segs: [],
      sides: tris.flatMap((t, k) => Object.entries(t.marks || {}).filter(([el]) => el[0] === 's').map(([el, m]) => {
        const i = +el[1], j = +el[2], p = inner[k][i], q = inner[k][j], o = inner[k][3 - i - j], mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], n = [p[1] - q[1], q[0] - p[0]];
        const to = (z) => Math.sign(n[0] * (z[0] - mid[0]) + n[1] * (z[1] - mid[1]));
        return { a: t.L[i], b: t.L[j], ...m, ...(m.value && to(o) !== to(cen) ? { side: 'in' } : {}) };      // a number stands outside its OWN triangle
      })),
      angles: tris.flatMap((t) => Object.entries(t.marks || {}).filter(([el]) => el[0] === 'a').map(([el, m]) => { const i = +el[1], [j, k] = [0, 1, 2].filter((z) => z !== i); return { v: t.L[i], a: t.L[j], b: t.L[k], ...m }; })),
    };
    const L = layout(fig, { H: h });
    if (L.errors.length) continue;
    const X = Object.values(L.pts).map((p) => p[0]), wide = Math.max(...X) - Math.min(...X);
    if (h === hs.at(-1) || wide >= Math.min(214, 0.97 * x.s * (x.w[0] + x.w[1] + x.gap))) return { fig, h };      // a low stage never makes the drawing smaller
  }
  return null;
}
/** the marks of equal parts: sides get 1, 2, 3 ticks and angles 1, 2, 3 arcs, by the order of the facts */
export function marksOf(els) {
  const n = { s: 0, a: 0 };
  return Object.fromEntries(els.map((el) => { n[el[0]] += 1; return [el, el[0] === 's' ? { ticks: n.s } : { arcs: n.a }]; }));
}
/** an equality, read aloud */
export const say = (eq) => eq.replace(' = ∢', ' שווה לזווית ').replace('∢', 'זווית ').replace(' = ', ' שווה ל-');
