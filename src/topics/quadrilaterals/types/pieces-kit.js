/* Shared by the quadrilaterals "pieces" types (qtypes batch P1: qd-4-2-d, 4-1-f, 3-2-d): one part of a figure that is moved by hand.
   Pure: no React. Screen parts: ./pieces-ui.jsx. Tests: ./pieces-testkit.mjs and the test of each type.
   A piece = its corners in maths units (y up). A pose = { d: [dx, dy] in maths units, turn: degrees about the piece's own middle }. The rules
   of a turn and of a snap are the geometry kit's (src/components/geo/interact-core.js poseApply, dropPiece), so the drawing and the check are one.
     put(pts, pose)             the corners after the pose
     boundPose(L, pts, pose)    the pose, kept so that the whole piece stays inside the stage (EDGE px from its border)
     dropAt(L, pts, pose, slots) → { pose, slot }   let go: within SNAP px of a slot that its corners fill exactly = in it, else where it is
     lowH(fig, pad, max)        the lowest stage (136 … max) that draws a figure with a fixed frame and pad as big as max does
     slotOf(pts, pose, slots)   the slot a pose fills exactly, or null */
import { poseApply, dropPiece } from '../../../components/geo/interact-core.js';
import { layout, lowestH } from '../../../components/geo/geo-core.js';

export const SNAP = 18, EDGE = 5;
export const HOME = { d: [0, 0], turn: 0 };
export const put = (pts, pose) => poseApply(pts, pose);
export function boundPose(L, pts, pose) {
  const q = put(pts, pose), f = L.fit, x = q.map((p) => f.ox + (p[0] - f.x0) * f.s), y = q.map((p) => f.oy + (f.y1 - p[1]) * f.s);
  const off = (lo, hi, size) => (lo < EDGE ? EDGE - lo : hi > size - EDGE ? size - EDGE - hi : 0);
  const dx = off(Math.min(...x), Math.max(...x), L.W), dy = off(Math.min(...y), Math.max(...y), L.H);
  return dx || dy ? { ...pose, d: [pose.d[0] + dx / f.s, pose.d[1] - dy / f.s] } : pose;
}
export function dropAt(L, pts, pose, slots) {
  const r = dropPiece({ pts }, pose, slots, SNAP / L.fit.s);
  return { pose: r.pose, slot: r.slot };
}
/** the slot a pose fills exactly, or null */
export const slotOf = (pts, pose, slots) => dropPiece({ pts }, pose, slots, 1e-6).slot;
export function lowH(fig, pad, max = 200) {
  const s = (H) => layout(fig, { H, pad }).s;
  return lowestH(max, (H, top) => s(H) >= 0.99 * s(top) && !layout(fig, { H, pad }).errors.length);
}
