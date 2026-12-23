/* Test helpers of the qtypes batch T1 (not shipped to the page). Kit: ./t1-kit.js */
import assert from 'node:assert/strict';
import { layout, textErrors } from '../../../components/geo/geo-core.js';
import { tapMeaning } from '../../../components/geo/interact-core.js';
import { ambigOf } from '../../../components/geo/geotap-core.js';
import { seeded } from '../../equations-advanced/more-kit.js';
import { textOk } from './qd-testkit.mjs';

export const cards = (makeDeck, n, seed = 11) => { const next = makeDeck(seeded(seed)); return Array.from({ length: n }, () => next()); };
/** letters on the screen of a text: a maths piece counts as it is read */
export const len = (t) => t.replace(/\[\[|\]\]/g, '').length;
/** a wrong tap's message: clean Hebrew, at most two lines at 375 */
export const short = (t, max = 74) => { textOk(t); assert.ok(len(t) <= max, `${len(t)} letters: ${t}`); };
const swap = (p, v) => [p[1] - v[1], p[0] - v[0]];
/** a tap in the middle of a sector means that sector, and so does a whole finger (39px across):
    every point of it means the sector, or opens the chooser with the sector in it (at the border of two) */
export function sectorTaps(fig, ids, { h, pad, need = 1 }) {
  const L = layout(fig, { H: h, pad });
  for (const id of ids) {
    const r = fig.regions.find((x) => x.id === id), V = L.pts[r.pts[0]], M = L.pts[r.pts[1 + (r.pts.length - 1 >> 1)]];
    const u = [M[0] - V[0], M[1] - V[1]], R = Math.hypot(...u), half = Math.abs(Math.atan2(...swap(L.pts[r.pts[1]], V)) - Math.atan2(...swap(L.pts[r.pts.at(-1)], V))), a = Math.min(half, 2 * Math.PI - half) / 2, d = R / (1 + Math.sin(a));   // the middle of the widest circle in the sector
    for (let w = 0; w < 6.28; w += 0.3) for (const q of [10, 19.5]) { const m = tapMeaning(L, [V[0] + (u[0] / R) * d + q * Math.cos(w), V[1] + (u[1] / R) * d + q * Math.sin(w)], ids, undefined, ambigOf(need)); assert.ok(m.pick === id || (m.choose || []).includes(id), `${id} ${q} ${JSON.stringify(m)}`); }
    for (const k of [0.45, 0.6, 0.8]) assert.equal(tapMeaning(L, [V[0] + (M[0] - V[0]) * k, V[1] + (M[1] - V[1]) * k], ids, undefined, ambigOf(need)).pick, id);
  }
}
/** no text touches a line, another text or the edge of the drawing */
export function clean(fig, h, pad) { const L = layout(fig, { H: h, pad }); assert.deepEqual([...(L.errors || []), ...textErrors(L)], []); return L; }
/** the share of the most frequent value */
export const rate = (list) => { const n = {}; for (const x of list) n[x] = (n[x] || 0) + 1; return Math.max(...Object.values(n)) / list.length; };
/** every non-empty subset */
export const subsets = (l) => Array.from({ length: 2 ** l.length - 1 }, (_, i) => l.filter((_, k) => (i + 1) >> k & 1));
