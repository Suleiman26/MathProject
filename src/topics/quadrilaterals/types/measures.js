/* Shared by the quadrilaterals "measures" types (qtypes batch Q2: qd-1-3-g, 1-2-b, 2-2-b, 3-2-a, 4-2-a, 4-3-a). Pure: no React.
   Kit: ./qd-kit.js. Screen parts: ./measures-ui.jsx, src/styles/qt-qd-measures.css (prefix qdm-). */
import { sideId, angId, fitH } from './qd-kit.js';
import { layout } from '../../../components/geo/geo-core.js';

export const CM = 'ס"מ', CM2 = 'סמ"ר';
export const cm = (v) => `[[${v}]]\u00a0${CM}`;
export const cm2 = (v) => `[[${v}]]\u00a0${CM2}`;
export const near = (a, b) => Math.abs(a - b) < 1e-6;
/** a number as the student reads it: 4.800000001 → 4.8 */
export const n1 = (v) => Number(v.toFixed(6));
/** A height that is laid out from the start and drawn only later (nothing moves when it comes): the states of its line, of its
    right-angle mark and of the dashed part of the side. from 'D', foot '_H', side 'BC'. Its number: veil hide '|D_H'. */
export const offHeight = (from, foot, side) => Object.fromEntries([sideId(from + foot), sideId(side[0] + foot), sideId(side[1] + foot), angId(`h:${foot}`)].map((id) => [id, 'qdm-off']));
/** a height that reads at a glance (no text check sees these): its foot stands px clear of both ends of its side, or it looks like a line
    to the corner; and its number stands inside the figure, or it reads as the length of the slanted side it slid past. side = 'BC' */
export function heightClear(fig, max, from, foot, side, px = 10) {
  const L = layout(fig, { H: fitH(fig, max) }), F = L.pts[foot], p = L.polys[0].pts, id = sideId(from + foot);
  const t = L.texts.find((x) => x.for === id), turn = t && p.map((a, i) => { const b = p[(i + 1) % p.length]; return Math.sign((b[0] - a[0]) * (t.y - a[1]) - (b[1] - a[1]) * (t.x - a[0])); });
  return [...side].every((n) => Math.hypot(F[0] - L.pts[n][0], F[1] - L.pts[n][1]) >= px) && !!t && turn.every((x) => x === turn[0]);
}
