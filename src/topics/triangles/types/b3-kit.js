/* Shared by the "tap the drawing" types of batch B3 (qtypes tri-3-1-d, 3-5-e, 3-2-f, 1-1-e, 3-11-e, 4-1-f). Pure, no React.
   The tap step: src/components/geo/GeoTap.jsx. Tests: ./b3-testkit.mjs */
import { BADGE_R, badgeErrors, layout } from '../../../components/geo/geo-core.js';
import { side } from './right.js';

const DEG = 180 / Math.PI;
const tidy = (v) => Math.round(v * 1e9) / 1e9;
/** a segment of the drawing with an id of its own. tag 's' = the kit's id ('s:AB'). Another tag in the next question on the SAME drawing:
    its lines are new parts, so the ✓ of the question before does not stay on them */
export const segId = (ab, tag = 's') => `${tag}:${side(ab[0], ab[1])}`;
export const seg = (ab, kind = 'main', tag = 's') => ({ a: ab[0], b: ab[1], kind, id: segId(ab, tag) });
/** 's:AB' → 'AB' */
export const nameOf = (id) => id.slice(id.indexOf(':') + 1);
export const target = (ab, tag = 's') => ({ id: segId(ab, tag), name: side(ab[0], ab[1]) });
export const byName = (list) => [...list].sort((x, y) => (x.name < y.name ? -1 : 1));

/** every point turned (degrees, counter-clockwise) and, with flip, mirrored first */
export function turned(points, turn, flip = false) {
  const c = Math.cos(turn / DEG), s = Math.sin(turn / DEG);
  return Object.fromEntries(Object.entries(points).map(([n, [x0, y]]) => { const x = flip ? -x0 : x0; return [n, [tidy(x * c - y * s), tidy(x * s + y * c)]]; }));
}
/** the triangle with whole angles at p and q: p at 0, q at (1, 0), the third corner above */
export function cornersOf(p, q) {
  const len = Math.sin(q / DEG) / Math.sin((p + q) / DEG);
  return [[0, 0], [1, 0], [len * Math.cos(p / DEG), len * Math.sin(p / DEG)]];
}
/** three angles that suggest nothing: none looks like 90° (84–96), no two sides within 8% */
export const plain = (angs) => {
  const s = angs.map((a) => Math.sin(a / DEG));
  return angs.every((a) => a < 84 || a > 96) && s.every((x, i) => s.every((y, j) => i === j || Math.abs(x - y) / Math.max(x, y) >= 0.082));
};
/** the length on the screen of 'AB' */
export const pxOf = (L, ab) => { const [p, q] = [L.pts[ab[0]], L.pts[ab[1]]]; return Math.hypot(p[0] - q[0], p[1] - q[1]); };
/** one height for ALL drawings of a question (they follow each other in the same place): the lowest at which every text has its place, every
    part to tap is `min` px long, and the drawing is (almost) as big as at the highest. null = none */
export function heightFor(figs, { hs = [168, 200, 240], pad, parts = [], min = 50, share = 0.94, also } = {}) {
  const top = Math.max(...hs), big = layout(figs[0], { H: top, pad }).s;
  return hs.find((H) => figs.every((f) => {
    const L = layout(f, { H, pad });
    return !L.errors.length && L.s >= share * big && parts.every((ab) => pxOf(L, ab) >= min) && (!also || also(L));
  })) || null;
}

/** the ✓ / ✕ of a tapped angle: INSIDE the angle, just past its arc (the kit puts it on the far side of the corner, where it
    can stand beside another line or in another angle). null = no clear place, the kit's own one stays */
export function insideSpot(L, id) {
  const an = L.angles.find((a) => a.id === id);
  if (!an) return null;
  // on the bisector, or a little beside it (up to 14°: the narrowest half angle here is 18°)
  for (const t of [0, 0.12, -0.12, 0.24, -0.24]) {
    const c = Math.cos(t), s = Math.sin(t), u = [an.bis[0] * c - an.bis[1] * s, an.bis[0] * s + an.bis[1] * c];
    for (let d = an.outer + BADGE_R + 2; d <= an.outer + 60; d += 2) { const p = [an.v[0] + u[0] * d, an.v[1] + u[1] * d]; if (!badgeErrors(L, p).length) return p; }
  }
  return null;
}
