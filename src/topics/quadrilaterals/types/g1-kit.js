/* Shared by the four dot-paper types of batch G1 (qtypes qd-4-1-d, qd-6-1-e, qd-2-1-e, qd-6-2-e). The paper is the graph step's look 'dots'
   (src/components/graph/GraphStep.jsx); the whole-number geometry comes from the triangles' dots.js. Everything that is judged is judged in whole
   numbers. Pure, no React. Screen parts: ./g1-ui.jsx. Tests: ./g1-testkit.mjs */
import { WIN, SPOTS, N, across, angleAt, cross, dash, dot, fits, onLine, point, poly, sq, square, vec, within } from '../../triangles/types/dots.js';

export { WIN, SPOTS, N, across, angleAt, cross, dash, dot, fits, onLine, point, poly, sq, square, vec, within };
export const CM = 'ס"מ', CM2 = 'סמ"ר';
/** the side of one square of the paper, said once in every type that measures */
export const UNIT = `הצלע של כל משבצת היא ${N(1)} ${CM}`;
export const same = (p, q) => p[0] === q[0] && p[1] === q[1];
export const plus = (p, v) => [p[0] + v[0], p[1] + v[1]];
/** a step of [dx, dy] in words: "[[4]] ימינה ו-[[3]] למעלה" */
export function walk([dx, dy]) {
  const x = dx && `${N(Math.abs(dx))} ${dx > 0 ? 'ימינה' : 'שמאלה'}`, y = dy && `${N(Math.abs(dy))} ${dy > 0 ? 'למעלה' : 'למטה'}`;
  return x && y ? `${x} ו-${y}` : x || y;
}
/** twice the area of a polygon (whole) */
export const area2 = (pts) => Math.abs(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - p[1] * q[0]; }, 0));
/** do the segments ab and cd cut each other (a common end or a touch does not count) */
export function cuts(a, b, c, d) {
  const s = (p, q, r) => Math.sign(cross(vec(p, q), vec(p, r)));
  return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0;
}
/** the arc of the angle at v between p and q, as a short line of points (r in units) */
export function arc(v, p, q, r = 0.72) {
  const a = Math.atan2(p[1] - v[1], p[0] - v[0]); let d = Math.atan2(q[1] - v[1], q[0] - v[0]) - a;
  if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
  return poly('mark', Array.from({ length: 13 }, (_, i) => [v[0] + r * Math.cos(a + (d * i) / 12), v[1] + r * Math.sin(a + (d * i) / 12)]), false);
}
/** an angle that is not marked must not look like a right angle */
export const clear90 = (x) => Math.abs(x - 90) >= 7;
/** the outline of a wrong figure: red, with one ✕ on it (the place of the ✕ is looked for along the sides too, not only at the corners) */
export function wrongShape(pts) {
  const fine = pts.flatMap((p, i) => { const q = pts[(i + 1) % pts.length]; return [0, 1, 2, 3, 4, 5].map((k) => [p[0] + ((q[0] - p[0]) * k) / 6, p[1] + ((q[1] - p[1]) * k) / 6]); });
  return { kind: 'poly', close: true, tone: 'bad', pts: fine };
}
/** the whole figure is judged, not one of its points: no ✕ on a point, wrongShape() draws it */
export const whole = (msg) => ({ msg, bad: { p: null, i: -1 } });
