/* Shared by batch A3 of the triangles "תרגול נוסף" types (qtypes tri-3-7-a, 3-7-g, 3-7-h, 3-9-c, 3-10-g, 3-10-h): ONE triangle and ONE
   segment from its vertex to the side in front of it (altitude, median or bisector): scalene (from whole-degree angles) or isosceles.
   The three segments of a scalene triangle never look like each other: apart() measures their feet on the screen.
   Pure, no React. The figure kit: src/components/geo/geo-core.js. Tests: ./cev.test.mjs */
import { pick, ri } from '../../equations-advanced/more-kit.js';
import { honestyIssues, layout, snugH, toScreen } from '../../../components/geo/geo-core.js';
import { points, honest } from './three-segments.js';
import { BASES } from './iso.js';

export const KINDS = ['med', 'alt', 'bis'];
export const NAMES = { med: 'תיכון', alt: 'גובה', bis: 'חוצה זווית' };
/** scalene: [the vertex, the side's two ends, the foot] */
export const LETTERS = [['A', 'B', 'C', 'D'], ['K', 'L', 'N', 'T'], ['P', 'Q', 'R', 'S'], ['D', 'E', 'F', 'G']];
/** isosceles, as in the lesson: the foot is M, the middle of the base */
export const ISO_LETTERS = [['A', 'B', 'C', 'M'], ['K', 'L', 'N', 'M'], ['P', 'Q', 'R', 'M'], ['D', 'E', 'F', 'M']];
export const ISO_BASES = BASES;
export const deg = (v) => `${v}°`;
export const sid = (a, b) => `s:${[a, b].sort().join('')}`;
export const aid = (a, v, b) => `a:${a}${v}${b}`;
/** the line with a number under the whole base (as in the lesson's "אורך הבסיס"): its part id */
export const DIM = 's:_u_v';

const RAD = Math.PI / 180;
const DIM_PX = 27, CAP_PX = 5;
/** the whole base's own line, `off` outside it. P = the points, from b to c, outside = the unit vector away from the vertex */
function dimOf(P, v, b, c, mark) {
  const [V, X, Y] = [P[v], P[b], P[c]], d = [Y[0] - X[0], Y[1] - X[1]], len = Math.hypot(...d), u = [d[0] / len, d[1] / len];
  let n = [-u[1], u[0]]; if ((V[0] - X[0]) * n[0] + (V[1] - X[1]) * n[1] > 0) n = [-n[0], -n[1]];
  const all = [V, X, Y], w = (i) => Math.max(...all.map((p) => p[i])) - Math.min(...all.map((p) => p[i]));
  const px = 1 / Math.min(216 / w(0), 104 / w(1)), at = (p, k, e = 0) => [p[0] + n[0] * k * px + u[0] * e * px, p[1] + n[1] * k * px + u[1] * e * px];
  const pts = { _u: at(X, DIM_PX), _v: at(Y, DIM_PX), _u1: at(X, DIM_PX - CAP_PX), _u2: at(X, DIM_PX + CAP_PX), _v1: at(Y, DIM_PX - CAP_PX), _v2: at(Y, DIM_PX + CAP_PX) };
  return { points: pts, hide: Object.keys(pts), segs: [['_u', '_v'], ['_u1', '_u2'], ['_v1', '_v2']].map(([a, z]) => ({ a, b: z, kind: 'ext' })), sides: [{ a: '_u', b: '_v', ...mark }] };
}
/** any triangle v b c with the segment from v to f. P = { v, b, c, f: [x, y] } by the letters; sides / angles / regions: geo-core specs;
    dim = the number of the whole base ({ value } or { ask }) */
export function drawCev(P, [v, b, c, f], { sides = [], angles = [], regions, notes, dim } = {}) {
  const D = dim ? dimOf(P, v, b, c, dim) : { points: {}, hide: [], segs: [], sides: [] };
  return {
    points: { ...P, ...D.points }, hide: [...D.hide, ...Object.keys(P).filter((n) => n.startsWith('_'))],
    polys: [{ id: 't', pts: [v, b, c] }], segs: [{ a: v, b: f, kind: 'helper' }, ...D.segs],
    sides: [...sides, ...D.sides], angles, ...(regions ? { regions, body: true } : {}), ...(notes ? { notes } : {}),
  };
}
/** the marks of the lesson: two equal halves (a tick each), a square at the foot, two equal double arcs */
export function markOf(kind, [v, b, c, f], ticks = 1) {
  if (kind === 'med') return { sides: [{ a: b, b: f, ticks }, { a: f, b: c, ticks }] };
  if (kind === 'alt') return { angles: [{ id: 'sq', v: f, a: v, b: c, right: true }] };
  return { angles: [{ id: aid(b, v, f), v, a: b, b: f, arcs: 2 }, { id: aid(f, v, c), v, a: f, b: c, arcs: 2 }] };
}

/** every angle's number stands inside the triangle: outside, beside a side, it would read as the side's length */
export function inside(L, fig) {
  const T = fig.polys[0].pts.map((n) => L.pts[n]), side = (p, a, b) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), ids = new Set(fig.angles.map((a) => a.id));
  return L.texts.filter((x) => ids.has(x.for)).every((x) => { const s = [0, 1, 2].map((i) => Math.sign(side([x.x, x.y], T[i], T[(i + 1) % 3]))); return s[0] === s[1] && s[1] === s[2]; });
}

/* ── scalene ── */
export const TURNS = [0, 0, 180, 20, 340, 160, 200];
/** the points of the scalene triangle with whole angles B, C, turned; the foot is that of `kind` */
export function scalenePoints({ B, C, turn = 0 }, kind, [v, b, c, f]) {
  const P = points({ B, C, turn });
  return { [v]: P.V, [b]: P.B, [c]: P.C, [f]: P[kind] };
}
/** px between the drawn foot and the feet of the other two segments / the ends of the side; the least each must be */
export const GAPS = { med: { alt: 22, bis: 14 }, alt: { med: 22, bis: 14 }, bis: { alt: 16, med: 12 }, end: 28 };
export function apart(tri, kind, fig, H) {
  const L = layout(fig, { H }), P = points(tri), at = Object.fromEntries(['alt', 'med', 'bis', 'B', 'C'].map((k) => [k, toScreen(L, P[k])]));
  const d = (k) => Math.hypot(at[k][0] - at[kind][0], at[k][1] - at[kind][1]);
  return Object.entries(GAPS[kind]).every(([k, px]) => d(k) >= px) && d('B') >= GAPS.end && d('C') >= GAPS.end;
}
/** a random scalene triangle for `kind`; make(tri, P) → the figure; also(tri), ok(layout) = more conditions */
export function pickScalene(r, kind, letters, make, also = () => true, ok = () => true) {
  for (let k = 0; k < 4000; k++) {
    const tri = { B: ri(r, 24, 80), C: ri(r, 24, 80), turn: 0 }, A = 180 - tri.B - tri.C;
    if (A < 36 || !honest(tri) || (kind === 'bis' && A % 2) || !also(tri)) continue;
    tri.turn = pick(r, TURNS);
    const P = scalenePoints(tri, kind, letters);
    if (!apart(tri, kind, { points: P }, 200)) continue;          // the bare triangle at its largest: a quick no before any text is placed
    const fig = make(tri, P), H = snugH(fig);
    if (!apart(tri, kind, fig, H) || honestyIssues(fig).length) continue;
    const L = layout(fig, { H });
    if (L.errors.length || !inside(L, fig) || !ok(L)) continue;
    return { tri, fig };
  }
  throw new Error(`no scalene triangle for ${kind}`);
}
/* ── isosceles ── */
/** base = the base angle, or ratio = the altitude in half bases; half the base is 1 */
export const isoPoints = ({ base, ratio }, [v, b, c, f], turn = 0) => {
  const h = ratio ?? Math.tan(base * RAD), t = turn * RAD, rot = ([x, y]) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)];
  return { [v]: rot([0, h]), [b]: rot([-1, 0]), [c]: rot([1, 0]), [f]: rot([0, 0]) };
};
export const legTicks = ([v, b, c]) => [{ a: v, b, ticks: 1 }, { a: v, b: c, ticks: 1 }];
/** may an isosceles triangle with this altitude (in half bases) be drawn: base angle 38–70, no apex near 90°, legs not like the base */
export function honestRatio(ratio) {
  const base = Math.atan(ratio) / RAD, apex = 180 - 2 * base, q = 2 * Math.cos(base * RAD);
  return base >= 37 && base <= 70.5 && (apex < 84 || apex > 96) && Math.abs(1 - q) / Math.max(1, q) >= 0.08;
}
/** a drawing whose texts all have a place at the height the page draws it */
export const clean = (fig) => { if (honestyIssues(fig).length) return false; const L = layout(fig, { H: snugH(fig) }); return !L.errors.length && inside(L, fig); };
export const POSITIVE = 'אורך ושטח הם מספרים גדולים מ-[[0]]';
export const eq = (a, b) => Math.abs(a - b) < 1e-6;
