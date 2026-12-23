/* Shared by the "tap the drawing" types of the quadrilaterals chapters (qtypes batch T1: qd-3-1-f, 3-2-f, 4-1-e, 4-2-f, 5-2-f). Pure, no React.
   The tap step: src/components/geo/GeoTap.jsx. Screen parts: ./t1-ui.jsx. Styles: src/styles/qt-qd-t1.css (qdp-). Tests: ./t1-testkit.mjs

   ANGLES AROUND ONE POINT are tapped as SECTORS (regions of the figure), not as kit angles: the ✓ / ✕ of a kit angle stands behind its
   corner, so with four angles around a point it lands in another angle. A sector keeps its badge, its tint and its tap area inside itself. */
import { layout } from '../../../components/geo/geo-core.js';

const DEG = 180 / Math.PI;
const tidy = (v) => Math.round(v * 1e9) / 1e9;
/** the points turned (degrees, counter-clockwise); flip = mirrored first */
export function turned(points, turn, flip = false) {
  const c = Math.cos(turn / DEG), s = Math.sin(turn / DEG);
  return Object.fromEntries(Object.entries(points).map(([n, [x0, y]]) => { const x = flip ? -x0 : x0; return [n, [tidy(x * c - y * s), tidy(x * s + y * c)]]; }));
}
const STEPS = 12;
/** the figure with a tappable sector: the angle a-v-b with the radius R (in the figure's units). Its region id = id */
export function sector(fig, id, [a, v, b], R) {
  const V = fig.points[v], t = (n) => Math.atan2(fig.points[n][1] - V[1], fig.points[n][0] - V[0]);
  let from = t(a), d = t(b) - from; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  const names = Array.from({ length: STEPS + 1 }, (_, i) => `_${id}${i}`), points = { ...fig.points };
  names.forEach((n, i) => { const w = from + (d * i) / STEPS; points[n] = [V[0] + R * Math.cos(w), V[1] + R * Math.sin(w)]; });
  return { ...fig, points, hide: [...(fig.hide || []), ...names], regions: [...(fig.regions || []), { id, pts: [v, ...names] }] };
}
/** a figure with sectors [[id, [a, v, b]], …] whose radius is px on the screen at the height h */
export function withSectors(fig, list, px, h, pad) {
  let s = layout(fig, { H: h, pad }).s, out;
  for (let k = 0; k < 4; k++) { out = list.reduce((f, [id, w]) => sector(f, id, w, px / s), fig); const s2 = layout(out, { H: h, pad }).s; if (Math.abs(s2 - s) < 1e-6) break; s = s2; }
  return out;
}
/** the length on the screen of 'AB' */
export const pxOf = (L, a, b) => Math.hypot(L.pts[a][0] - L.pts[b][0], L.pts[a][1] - L.pts[b][1]);
/** the widest finger that fits in a sector with the radius r and the angle deg (a circle's diameter) */
export const roomIn = (r, deg) => { const k = Math.sin(Math.min(deg, 180) / 2 / DEG); return (2 * r * k) / (1 + k); };
