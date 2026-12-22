/* Heights in a figure, shared by the geometry types (first used by quadrilaterals qd-4-3-a, qd-4-2-a). Pure: no React.
   A height here is a segment from a corner to an unnamed foot ("_H") on a side: segs { a: 'D', b: '_H', kind: 'helper' }, its number on
   sides { a: 'D', b: '_H', value }, its right angle { v: '_H', a: 'D', b: 'C', right: true, id: 'a:h:_H' } (qd-kit.js height() makes all three).
     heightClear  is it read at a glance? A filter for a pool of number sets, and an assert in the tests (no text check of the kit sees this)
     offHeight    a height laid out from the start and drawn only from a later step, so nothing moves when it comes
   Style: .is-later in src/styles/qt-geo-kit.css (every GeoFig has it). Test: height.test.mjs */
import { layout } from './geo-core.js';

const sideId = (a, b) => `s:${[a, b].sort().join('')}`;

/** fig as it is drawn at the height h (px; the h that GeoFig gets, not a maximum); from 'D', foot '_H', side 'BC'. True when
      · the foot stands px clear of both ends of its side (nearer, the height looks like a line to the corner);
      · its number stands inside the main shape (outside, it reads as the length of the slanted side it slid past);
      · the box of the number keeps gap px from every other line (nearer, it reads as the length of that line).
    A height that is outside the shape on purpose is never "clear": do not ask about it here. */
export function heightClear(fig, h, from, foot, side, { px = 10, gap = 4 } = {}) {
  const L = layout(fig, { H: h }), F = L.pts[foot], ring = fig.polys[0].pts, p = ring.map((n) => L.pts[n]), id = sideId(from, foot), t = L.texts.find((x) => x.for === id);
  if (!t || [...side].some((n) => Math.hypot(F[0] - L.pts[n][0], F[1] - L.pts[n][1]) < px)) return false;
  const turn = p.map((a, i) => { const b = p[(i + 1) % p.length]; return Math.sign((b[0] - a[0]) * (t.y - a[1]) - (b[1] - a[1]) * (t.x - a[0])); });
  const far = (q, a, b) => {
    const d = [b[0] - a[0], b[1] - a[1]], k = Math.max(0, Math.min(1, ((q[0] - a[0]) * d[0] + (q[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2)));
    return Math.hypot(q[0] - a[0] - k * d[0], q[1] - a[1] - k * d[1]);
  };
  const box = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [t.x + (x * t.w) / 2, t.y + (y * t.h) / 2]);
  const lines = [...ring.map((n, i) => [n, ring[(i + 1) % ring.length]]), ...(fig.segs || []).map((s) => [s.a, s.b])].filter(([a, b]) => sideId(a, b) !== id);
  return turn.every((x) => x === turn[0]) && lines.every(([a, b]) => box.every((q) => far(q, L.pts[a], L.pts[b]) >= gap));
}

/** the states (GeoFig states) of a height that is not drawn yet: its line, its right-angle square and the dashed part of its side.
    Its number: veil { 's:D_H': 'hide' } beside it. mark = the id of the right angle, when it is not the qd kit's. */
export const offHeight = (from, foot, side, mark = `a:h:${foot}`) =>
  Object.fromEntries([sideId(from, foot), sideId(side[0], foot), sideId(side[1], foot), mark].map((id) => [id, 'later']));
