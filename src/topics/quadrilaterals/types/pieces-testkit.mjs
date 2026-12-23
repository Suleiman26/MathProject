/* Test helpers of the "pieces" types (qtypes batch P1; not shipped to the page). Everything from the points alone. */
import assert from 'node:assert/strict';
import { layout } from '../../../components/geo/geo-core.js';
import { put, boundPose, EDGE } from './pieces-kit.js';

export const signed = (P) => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + (p[0] * q[1] - q[0] * p[1]) / 2; }, 0);
export const area = (P) => Math.abs(signed(P));
const ccw = (P) => (signed(P) < 0 ? [...P].reverse() : P);
/** the common part of two convex shapes (Sutherland-Hodgman) → its area */
export function common(P, Q) {
  let out = ccw(P); const C = ccw(Q);
  for (let i = 0; i < C.length && out.length; i++) {
    const a = C[i], b = C[(i + 1) % C.length], side = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), next = [];
    out.forEach((p, k) => { const q = out[(k + 1) % out.length], s = side(p), t = side(q); if (s >= 0) next.push(p); if ((s > 0 && t < 0) || (s < 0 && t > 0)) next.push([p[0] + ((q[0] - p[0]) * s) / (s - t), p[1] + ((q[1] - p[1]) * s) / (s - t)]); });
    out = next;
  }
  return out.length > 2 ? area(out) : 0;
}
/** the pieces cover the (convex) shape exactly: each lies inside it, no two overlap, and the areas add up */
export function covers(shape, pieces, eps = 1e-9) {
  const S = area(shape);
  pieces.forEach((p, i) => {
    assert.ok(Math.abs(common(p, shape) - area(p)) < eps, `piece ${i} sticks out`);
    for (let k = i + 1; k < pieces.length; k++) assert.ok(common(p, pieces[k]) < eps, `pieces ${i} and ${k} overlap`);
  });
  assert.ok(Math.abs(pieces.reduce((s, p) => s + area(p), 0) - S) < eps, 'a gap');
}
export const stage = (fig, H, pad) => layout(fig, { H, pad });
/** the place is inside the stage already: nothing pushes the piece back */
export function inStage(L, pts, pose) { assert.deepEqual(boundPose(L, pts, pose), pose, `outside the stage (${EDGE}px)`); return put(pts, pose); }
