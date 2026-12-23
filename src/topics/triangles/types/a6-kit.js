/* Shared by batch A6 of the triangles "תרגול נוסף" types (qtypes tri-1-1-g, 2-1-g, 3-6-a: a chain of angles in one drawing;
   tri-3-1-c, 3-2-c, 3-8-f: stories). Pure, no React. Screen parts: ./a6-kit.jsx */
import { noStop } from '../../equations-advanced/more-kit.js';
import { checkBoxes } from '../../statistics/num-check.js';
import { onceCheck } from '../../statistics/once-check.js';
import { honestyIssues, layout, snugH } from '../../../components/geo/geo-core.js';

export const DEG = 180 / Math.PI;
export const deg = (v) => `${v}°`;
/** the check of a number step: "40°" is read too, the same wrong answer again is only a yellow note, and ONE text a check (the first
    wrong box). names = what a box is called in a note, feminine, without ה */
export function checker(it, step, { answers, names, msg }) {
  const one = (vals) => { const r = noStop(checkBoxes(answers, vals, msg, names)); return r.msgs ? { ...r, msgs: r.msgs.slice(0, 1) } : r; };
  return (vals) => onceCheck(it, step, vals.map((x) => String(x ?? '').replace(/°\s*$/, '')), one);
}
/** an angle's box: its name in a note */
export const angleName = (n) => `זווית [[${n}]]`;

/** the angle at v between the rays to a and b, in degrees */
export function angleOf(P, a, v, b) {
  const p = [P[a][0] - P[v][0], P[a][1] - P[v][1]], q = [P[b][0] - P[v][0], P[b][1] - P[v][1]];
  return Math.atan2(Math.abs(p[0] * q[1] - p[1] * q[0]), p[0] * q[0] + p[1] * q[1]) * DEG;
}
export const lenOf = (P, a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]);
/** every point turned (degrees, counter-clockwise), mirrored first when flip */
export function turned(points, turn, flip = false) {
  const c = Math.cos(turn / DEG), s = Math.sin(turn / DEG), k = (v) => Math.round(v * 1e9) / 1e9;
  return Object.fromEntries(Object.entries(points).map(([n, [x0, y]]) => { const x = flip ? -x0 : x0; return [n, [k(x * c - y * s), k(x * s + y * c)]]; }));
}
/** in every triangle of the drawing (each one is a list of three letters) no two angles and no two sides look equal, and nothing looks like 90°.
    equal = the pairs of sides that ARE equal and say so (['BC=BD']); right = the corners that are exactly 90° (['A']) */
export function plainParts(P, triangles, { equal = [], right = [] } = {}) {
  const key = (a, b) => [a, b].sort().join(''), same = (x, y) => equal.some((e) => { const [p, q] = e.split('=').map((s) => key(s[0], s[1])); return (p === x && q === y) || (p === y && q === x); });
  return triangles.every(([a, b, c]) => {
    const S = [[b, c], [a, c], [a, b]].map(([p, q]) => ({ k: key(p, q), d: lenOf(P, p, q) }));
    const A = [angleOf(P, b, a, c), angleOf(P, a, b, c), angleOf(P, a, c, b)];
    const sq = A.some((x, i) => right.includes([a, b, c][i]) && Math.abs(x - 90) < 1e-6);
    return A.every((x, i) => x < 84 || x > 96 || (sq && Math.abs(x - 90) < 1e-6 && right.includes([a, b, c][i])))
      && [[0, 1], [0, 2], [1, 2]].every(([i, j]) => same(S[i].k, S[j].k) || (Math.abs(A[i] - A[j]) > 3.5 && Math.abs(S[i].d - S[j].d) / Math.max(S[i].d, S[j].d) >= 0.05));
  });
}
/** px between a text and the nearest corner that is not its own, less the way to its own corner: > 0 = it reads as its own angle */
export function ownCorner(L, fig) {
  return fig.angles.filter((g) => g.value && !g.right).every((g) => L.texts.filter((t) => t.for === (g.id || `a:${g.a}${g.v}${g.b}`)).every((t) => {
    const d = (n) => Math.hypot(t.x - L.pts[n][0], t.y - L.pts[n][1]);
    return Object.keys(L.pts).every((n) => n === g.v || n.startsWith('_') || d(n) > d(g.v) + 1);
  }));
}
/** the height of a drawing without a story, or null when a text has no clear place */
export function heightOf(fig, opt = {}, max = 200) {
  if (honestyIssues(fig, opt).length) return null;
  const H = snugH(fig, undefined, { max }), L = layout(fig, { H });
  return L.errors.length || !ownCorner(L, fig) ? null : H;
}
/** the square of side s in the right angle at v (between a and b), as a path over the laid-out drawing L */
export function squarePath(L, v, a, b, s) {
  const V = L.pts[v], u = (n) => { const d = [L.pts[n][0] - V[0], L.pts[n][1] - V[1]], l = Math.hypot(...d); return [(d[0] * s) / l, (d[1] * s) / l]; };
  const p = u(a), q = u(b), f = (x, y) => `${(V[0] + x).toFixed(1)} ${(V[1] + y).toFixed(1)}`;
  return `M${f(...p)}L${f(p[0] + q[0], p[1] + q[1])}L${f(...q)}`;
}
