/* Shared by the three "dot paper" types of batch B2 (qtypes tri-3-4-d, tri-3-1-f, tri-3-7-f): whole-number geometry on the grid of the
   graph step's look 'dots'. Everything that is judged is judged in whole numbers (squares of lengths, dot products). Pure, no React. */
import { tidy } from '../../../components/graph/graph-core.js';

export const WIN = [[0, 10], [0, 8]];                              // 26 px a unit: the plane is 236 px high
export const SPOTS = Array.from({ length: 99 }, (_, i) => [i % 11, Math.floor(i / 11)]);
export const within = ([x, y], by = 0) => x >= by && x <= 10 - by && y >= by && y <= 8 - by;
export const LETTERS = ['ABC', 'KLM', 'DEF', 'PQR'].map((s) => [...s]);
export const N = (s) => `[[${s}]]`;

export const vec = (p, q) => [q[0] - p[0], q[1] - p[1]];
export const dot = ([a, b], [c, d]) => a * c + b * d;
export const cross = ([a, b], [c, d]) => a * d - b * c;
export const sq = (p, q) => dot(vec(p, q), vec(p, q));
export const onLine = (p, a, b) => cross(vec(a, b), vec(a, p)) === 0;
/** the angle at v (degrees) */
export const angleAt = (v, p, q) => { const a = vec(v, p), b = vec(v, q); return Math.atan2(Math.abs(cross(a, b)), dot(a, b)) * 180 / Math.PI; };
/** "77°"; an angle that is not right never reads 90° */
export const degText = (x, right = false) => { const r = Math.round(x); return `${r === 90 && !right ? Math.round(x * 10) / 10 : r}°`; };
/** "AB = 5", "AC ≈ 4.12": a length from its square */
export const lenText = (name, s) => { const r = Math.sqrt(s); return Number.isInteger(r) ? `${name} = ${r}` : `${name} ≈ ${Math.round(r * 100) / 100}`; };

export const point = (at, name) => ({ kind: 'point', at, name });
export const poly = (tone, pts, close = true) => ({ kind: 'poly', close, tone, pts });
export const dash = (tone, pts) => ({ kind: 'poly', dash: true, tone, pts });
/** the small square of a right angle at v, between the directions of p and q */
export function square(v, p, q, k = 0.42) {
  const u = (t) => { const d = vec(v, t), n = Math.hypot(...d); return [(d[0] / n) * k, (d[1] / n) * k]; }, a = u(p), b = u(q);
  return poly('mark', [[v[0] + a[0], v[1] + a[1]], [v[0] + a[0] + b[0], v[1] + a[1] + b[1]], [v[0] + b[0], v[1] + b[1]]], false);
}
/** the line through a and b from edge to edge of the window */
export function across(a, b) {
  const d = vec(a, b), ts = [[-1e9, 1e9]];
  for (const i of [0, 1]) if (d[i]) ts.push([(WIN[i][0] - a[i]) / d[i], (WIN[i][1] - a[i]) / d[i]].sort((p, q) => p - q));
  const t0 = Math.max(...ts.map((t) => t[0])), t1 = Math.min(...ts.map((t) => t[1])), fix = (v, i) => Math.min(WIN[i][1], Math.max(WIN[i][0], v));
  return [t0, t1].map((t) => [fix(a[0] + t * d[0], 0), fix(a[1] + t * d[1], 1)]);
}
export const fits = (items, pts = []) => tidy(WIN, items, pts, 'off');
