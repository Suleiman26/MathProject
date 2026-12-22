/* The geometry kit's pure core (qtypes geometry plan v2 §3, batch K0a; prefix gk-). No React, no window.
   A FORK of the pure parts of src/topics/proofs/figure-core.js (label gap search, hit shapes, marks, partsNear,
   label errors) with NO import from src/topics/proofs/ (the hidden proofs section stays untouched and is never
   shipped with triangles / quadrilaterals / pythagoras). The one shared import is the vector maths of geo.js.

   A FIGURE (maths coordinates, y up; every number comes from the exercise, nothing is a hidden float):
     points:  { A:[0,0], B:[6,0], _H:[2,0] }       a name starting with "_" is an UNNAMED point (a foot, a grid dot:
                                                      drawn as a small dot, never lettered)
     polys:   [{ id, pts:['A','B','C'] }]           main shapes: closed, main lines (2.4 ink)
     segs:    [{ a, b, kind, id }]                   kind 'main' | 'helper' (altitude, median, diagonal: 1.6 solid)
                                                      | 'ext' (extensions, things outside the shape: dashed 5 4)
     sides:   [{ a, b, ticks, par, value, ask, expr }]   marks / texts ON a segment (ticks = equal marks, par =
                                                      parallel chevrons); value: '6' | expr: '2x + 1' | ask: '?'
     angles:  [{ v, a, b, arcs, right, reflex, value, expr, ask, sector }]   the angle a-v-b; the small one unless
                                                      reflex (or use polyAngles() to get the interior one, reflex
                                                      when it is); right = the 9px square
              wide: true = the WHOLE angle over a line that splits it: no text of its own, a bigger arc (r 30 or more) that GeoFig draws
              only while it is asked (veil) or has a state; right + value: the square, and "90°" beside it
     regions: [{ id, pts:[...3+ names] }]            tintable / tappable areas (tint by state)
     circles: [{ c:'O', r }]  arcs: [{ c:'O', r, from, to }]   (degrees, counter-clockwise, maths)
     grid:    true                                   dot paper: the lattice of whole points (one unit ≥ 22px)
     notes:   [{ at:'A', text:'קיר', dir:[0,1] }]    free texts (story drawings), placed like the others
     frame:   [[x0, y0], [x1, y1]]                   K0b live figures: a fixed frame (with a fixed pad: never rescales)
     handles: ['C']                                  K0b: points with a drag handle (their letters keep clear of it)
     body:    false | ['t']                          the light body fill (P0): by default every OUTER polygon gets it, unless the
                                                      figure has regions (they are the task) or a layer under it (a story)
   layout option under(L) → [{ id?, d?, cls?, segs:[[[x,y],[x,y]], …] }]: drawings UNDER the figure, in screen pixels, made from the
   finished lines (L.pts, L.lines). Their segs are obstacles of the placer like any line. They never carry a number or a state.
   layout(fig, { W:288, H:200|240|288 }) → L, everything in screen pixels of a `0 0 W H` viewBox.
   THE ONE TEXT PLACER: every text (letters → values → "?" → expressions → notes, in that order) goes through ONE
   search against every segment (sides, altitudes, diagonals, extensions), every arc / circle / mark and every text
   placed before it. textErrors(L) lists anything still wrong (tests: 0 for every generator × 300 seeds). */
import { add, sub, mul, dot, unit, dist, distPointSeg } from '../../topics/new/chapters/geometry/geo.js';

export const STAGE_W = 288;
export const STAGE_H = [200, 240, 288];
export const SIZE = { letter: 15, value: 14, ask: 16, expr: 13, note: 13 };
const ORDER = { letter: 0, value: 1, ask: 2, expr: 3, note: 4 };
export const ARC_R = 18, ARC_STEP = 4, SQUARE = 9, TICK_HALF = 6, TICK_GAP = 4.6, CHEV = 7;
const ARC_TIER = 2 * ARC_STEP + 3;
export const WIDE_R = 30;        // a whole angle over the line that splits it: its arc runs outside the arcs of the parts (one tier outside the outermost)
const HIT_W = 22, PULL_BUSY = 28, PULL = 12, WEDGE = 30;
export const CLEAR = 2.5;        // air between a text's box and any line
const TEXT_AIR = 2;              // air between two texts
const DOT_R = 2.6;
export const ASK_FAR = 22;       // a side's "?": its middle is at most this far from the side
export const SEL_R = 60;         // a selected angle's hatched wedge
export const HALO_W = 10, HALO_TRIM = 12;  // focus: a halo 10 wide with round ends, over 7px before each corner
export const BADGE_R = 9, BADGE_OFF = 14;  // ✓ / ✕: its radius, and its distance from a side

/* ── small maths ─────────────────────────────────────────────────────────── */
export const cross = (p, q) => p[0] * q[1] - p[1] * q[0];
const r1 = (n) => Math.round(n * 10) / 10;
const rot = (d, t) => [d[0] * Math.cos(t) - d[1] * Math.sin(t), d[0] * Math.sin(t) + d[1] * Math.cos(t)];
const reach = (w, h, d) => Math.abs(d[0]) * w / 2 + Math.abs(d[1]) * h / 2;
const angleBetween = (p, q) => Math.acos(Math.max(-1, Math.min(1, dot(p, q))));
const bisector = (u1, u2) => { const b = add(u1, u2); return Math.hypot(b[0], b[1]) < 1e-9 ? [-u1[1], u1[0]] : unit(b); };
export const isUnnamed = (n) => String(n).startsWith('_');

/* ── integers (exact checks: compare squared whole numbers, never floats) ── */
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
export const idot = (p, q) => p[0] * q[0] + p[1] * q[1];
/** squared length between two whole points (a whole number) */
export const sqLen = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
/** twice the signed area (shoelace): a whole number for whole points; > 0 counter-clockwise (maths) */
export const shoelace2 = (pts) => pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
/** values → whole numbers that keep their total (largest remainder; ties to the earlier one) */
export function roundToSum(values, total = Math.round(values.reduce((s, v) => s + v, 0))) {
  const fl = values.map(Math.floor);
  let left = total - fl.reduce((s, v) => s + v, 0);
  const order = values.map((v, i) => [v - Math.floor(v), i]).sort((x, y) => (y[0] - x[0]) || (x[1] - y[1]));
  const out = fl.slice();
  for (let k = 0; left > 0 && k < order.length; k++, left--) out[order[k][1]] += 1;
  return out;
}

/* ── angles (maths coordinates) ──────────────────────────────────────────── */
const DEG = 180 / Math.PI;
/** the angle a-v-b in degrees, 0..180 */
export function angleDeg(a, v, b) { const p = sub(a, v), q = sub(b, v); return Math.atan2(Math.abs(cross(p, q)), dot(p, q)) * DEG; }
/** the interior angles of a polygon (degrees, 0..360: a reflex one is > 180), by its orientation */
export function interiorAngles(pts) {
  const ccw = shoelace2(pts) > 0, n = pts.length;
  return pts.map((v, i) => {
    const p = pts[(i + n - 1) % n], q = pts[(i + 1) % n];
    const ap = Math.atan2(p[1] - v[1], p[0] - v[0]), aq = Math.atan2(q[1] - v[1], q[0] - v[0]);
    let d = (ccw ? ap - aq : aq - ap) * DEG;
    while (d < 0) d += 360;
    while (d >= 360) d -= 360;
    return d;
  });
}
/** angle specs for every vertex of a polygon (names), interior side; reflex where it is */
export function polyAngles(fig, names, extra = {}) {
  const P = names.map((n) => fig.points[n]), ang = interiorAngles(P), k = names.length;
  return names.map((v, i) => ({ v, a: names[(i + k - 1) % k], b: names[(i + 1) % k], reflex: ang[i] > 180, deg: ang[i], ...(extra[v] || {}) }));
}

/* ── region transforms (fold / turn / flip / slide) ───────────────────────── */
export function reflectPt(p, a, b) {
  const d = unit(sub(b, a)), w = sub(p, a), t = dot(w, d), foot = add(a, mul(d, t));
  return sub(mul(foot, 2), p);
}
export function turnPt(p, c, deg) { const t = deg / DEG; return add(c, rot(sub(p, c), t)); }
export const shiftPt = (p, v) => add(p, v);
/** T = { kind:'reflect', a, b } | { kind:'turn', c, deg } | { kind:'shift', v }; t in 0..1 = how far (a fold shows
    the mirror image squashed across the line by cos(πt), like a page turning; t = 1 is the full image) */
export function transformPt(p, T, t = 1) {
  if (T.kind === 'turn') return turnPt(p, T.c, T.deg * t);
  if (T.kind === 'shift') return add(p, mul(T.v, t));
  const d = unit(sub(T.b, T.a)), w = sub(p, T.a), along = dot(w, d), foot = add(T.a, mul(d, along));
  return add(foot, mul(sub(p, foot), Math.cos(Math.PI * t)));
}
export const transformPts = (pts, T, t = 1) => pts.map((p) => transformPt(p, T, t));

/* ── paths ───────────────────────────────────────────────────────────────── */
/** an arc around v from direction u1 to u2 (screen): the small one, or the big one when `big` */
export function arcPath(v, u1, u2, r, big = false) {
  const a = add(v, mul(u1, r)), b = add(v, mul(u2, r)), cw = cross(u1, u2) > 0;
  const sweep = big ? (cw ? 0 : 1) : (cw ? 1 : 0);
  return `M${r1(a[0])} ${r1(a[1])}A${r} ${r} 0 ${big ? 1 : 0} ${sweep} ${r1(b[0])} ${r1(b[1])}`;
}
export function sectorPath(v, u1, u2, r, big = false) { return `${arcPath(v, u1, u2, r, big)}L${r1(v[0])} ${r1(v[1])}Z`; }
export function circlePath(c, r) { return `M${r1(c[0] - r)} ${r1(c[1])}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`; }
/** points along an arc (screen) for collision tests: from direction u1 turning to u2 the small or big way */
function arcPoly(v, u1, u2, r, big, n = 14) {
  const a1 = Math.atan2(u1[1], u1[0]);
  let sw = angleBetween(u1, u2);
  if (big) sw = 2 * Math.PI - sw;
  const dirSign = (cross(u1, u2) > 0) !== big ? 1 : -1;
  const out = [];
  for (let i = 0; i <= n; i++) { const t = a1 + dirSign * sw * i / n; out.push([v[0] + r * Math.cos(t), v[1] + r * Math.sin(t)]); }
  return out;
}

/* ── text boxes ──────────────────────────────────────────────────────────── */
const EM = { digit: 0.6, upper: 0.68, wide: 0.86, x: 0.54, lower: 0.54, deg: 0.42, space: 0.27, op: 0.62, minus: 0.7, dash: 0.4, q: 0.54, par: 0.34, dot: 0.3, sym: 0.78 };
function emOf(ch) {
  if (/[0-9]/.test(ch)) return EM.digit;
  if (/[MW]/.test(ch)) return EM.wide;
  if (/[A-Z]/.test(ch)) return EM.upper;
  if (ch === 'x' || ch === 'y') return EM.x;
  if (/[a-z]/.test(ch)) return EM.lower;
  if (ch === '°') return EM.deg;
  if (ch === ' ' || ch === ' ' || ch === ' ' || ch === ' ') return EM.space;
  if (ch === '−') return EM.minus;
  if ('+=<>×÷'.includes(ch)) return EM.op;
  if (ch === '-') return EM.dash;
  if (ch === '?') return EM.q;
  if ('()[]'.includes(ch)) return EM.par;
  if ('·.,:'.includes(ch)) return EM.dot;
  if ('∢△√∥⊥'.includes(ch)) return EM.sym;
  return 0.72; // Hebrew and anything else: generous
}
/** the box of a text (w × h, px) at a font size: a little generous, so the real glyphs always sit inside */
export function textBox(s, size) {
  const w = [...String(s)].reduce((t, ch) => t + emOf(ch) * size, 0) + 2;
  return { w: Math.max(w, size * 0.62), h: size * 0.96 };
}

const boxOf = (l) => [l.x - l.w / 2, l.y - l.h / 2, l.x + l.w / 2, l.y + l.h / 2];
const inBox = (p, b, e = 0) => p[0] > b[0] - e && p[0] < b[2] + e && p[1] > b[1] - e && p[1] < b[3] + e;
function segsCross(a, b, c, d) {
  const d1 = cross(sub(b, a), sub(c, a)), d2 = cross(sub(b, a), sub(d, a)), d3 = cross(sub(d, c), sub(a, c)), d4 = cross(sub(d, c), sub(b, c));
  return d1 * d2 < 0 && d3 * d4 < 0;
}
/** the distance between a segment and a box (0 when they touch or cross) */
export function segBoxDist(a, b, box) {
  if (inBox(a, box) || inBox(b, box)) return 0;
  const C = [[box[0], box[1]], [box[2], box[1]], [box[2], box[3]], [box[0], box[3]]];
  for (let i = 0; i < 4; i++) if (segsCross(a, b, C[i], C[(i + 1) % 4])) return 0;
  const pb = (p) => Math.hypot(Math.max(box[0] - p[0], 0, p[0] - box[2]), Math.max(box[1] - p[1], 0, p[1] - box[3]));
  return Math.min(...C.map((c) => distPointSeg(c, a, b)), pb(a), pb(b));
}
const boxesMeet = (p, q, e = 0) => p[0] - e < q[2] && q[0] - e < p[2] && p[1] - e < q[3] && q[1] - e < p[3];

/** everything wrong with one text box against the layout and the texts placed before it */
function errorsOf(L, l, others) {
  const out = [], b = boxOf(l);
  if (b[0] < 1 || b[1] < 1 || b[2] > L.W - 1 || b[3] > L.H - 1) out.push(`${l.kind} "${l.text}" leaves the view`);
  for (const o of L.obs) if (segBoxDist(o.a, o.b, b) < CLEAR) out.push(`${l.kind} "${l.text}" on ${o.id}`);
  for (const d of L.dots) if (inBox(d.c, b, DOT_R + 1)) out.push(`${l.kind} "${l.text}" covers point ${d.id}`);
  for (const o of others) if (o !== l && boxesMeet(b, boxOf(o), TEXT_AIR)) out.push(`${l.kind} "${l.text}" meets "${o.text}"`);
  return out;
}
/** everything wrong with the texts: on a line / arc / mark, outside the view, over a point, on another text */
export function textErrors(L) { return L.texts.flatMap((l, i) => errorsOf(L, l, L.texts.slice(0, i))); }

/* ── layout ──────────────────────────────────────────────────────────────── */
const sameRay = (p, q) => dot(p, q) > 1 - 1e-9;

/** maths ↔ screen with a layout's fit (y up in maths, down on screen) */
export const toScreen = (L, p) => [L.fit.ox + (p[0] - L.fit.x0) * L.fit.s, L.fit.oy + (L.fit.y1 - p[1]) * L.fit.s];
export const toMath = (L, q) => [L.fit.x0 + (q[0] - L.fit.ox) / L.fit.s, L.fit.y1 - (q[1] - L.fit.oy) / L.fit.s];
export function layout(fig, opt = {}) {
  const W = opt.W || STAGE_W, H = opt.H || 240;
  for (const pad of opt.pad ? [opt.pad] : [30, 36, 42, 50]) {
    const L = build(fig, W, H, pad, opt.under);
    if (!L.errors.length || opt.pad) return L;
    if (pad === 50) return L;
  }
  return null;
}

function fitScale(fig, W, H, pad) {
  const names = Object.keys(fig.points), raw = fig.points;
  const ext = [];
  for (const n of names) ext.push(raw[n]);
  if (fig.frame) ext.push(...fig.frame);                 // a live figure: a FIXED frame, so a drag never rescales it
  for (const c of fig.circles || []) { const o = raw[c.c]; ext.push([o[0] - c.r, o[1] - c.r], [o[0] + c.r, o[1] + c.r]); }
  for (const c of fig.arcs || []) { const o = raw[c.c]; ext.push([o[0] - c.r, o[1] - c.r], [o[0] + c.r, o[1] + c.r]); }
  const xs = ext.map((p) => p[0]), ys = ext.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const bw = Math.max(x1 - x0, 1e-9), bh = Math.max(y1 - y0, 1e-9);
  const px = Array.isArray(pad) ? pad[0] : pad, py = Array.isArray(pad) ? pad[1] : pad;
  let s = Math.min((W - 2 * px) / bw, (H - 2 * py) / bh);
  if (fig.grid) s = Math.floor(s);                         // whole pixels per unit: the dots stay crisp
  const ox = (W - bw * s) / 2, oy = (H - bh * s) / 2;
  const to = (p) => [ox + (p[0] - x0) * s, oy + (y1 - p[1]) * s];
  return { s, to, x0, y0, x1, y1, ox, oy };
}

const onEdge = (p, pts) => pts.some((q, i) => distPointSeg(p, q, pts[(i + 1) % pts.length]) < 0.5);
function build(fig, W, H, pad, under) {
  const { s, to, x0, y1, ox, oy } = fitScale(fig, W, H, pad);
  const pts = {};
  for (const n of Object.keys(fig.points)) pts[n] = to(fig.points[n]);
  const L = { W, H, s, pts, lines: [], polys: [], regions: [], angles: [], marks: { ticks: [], squares: [], arcs: [], chevrons: [] },
    circles: [], arcsC: [], dots: [], texts: [], hits: [], obs: [], gridDots: [], errors: [] };
  L.fit = { s, x0, y1, ox, oy };                           // maths ↔ screen (K0b: handles, taps, pieces)

  // dot paper
  if (fig.grid) {
    const gx0 = Math.ceil(x0 - ox / s), gx1 = Math.floor(x0 + (W - ox) / s), gy0 = Math.ceil(y1 - (H - oy) / s), gy1 = Math.floor(y1 + oy / s);
    for (let gx = gx0; gx <= gx1; gx++) for (let gy = gy0; gy <= gy1; gy++) { const p = to([gx, gy]); if (p[0] > 3 && p[0] < W - 3 && p[1] > 3 && p[1] < H - 3) L.gridDots.push(p); }
    L.unit = s;
  }

  // lines: polygons (main), then segments
  const addLine = (a, b, kind, id) => {
    const ln = { id: id || `s:${[a, b].sort().join('')}`, n: [a, b], a: pts[a], b: pts[b], kind };
    L.lines.push(ln);
    L.obs.push({ id: ln.id, a: ln.a, b: ln.b });
    return ln;
  };
  for (const pg of fig.polys || []) {
    L.polys.push({ id: pg.id, n: pg.pts, pts: pg.pts.map((q) => pts[q]) });
    pg.pts.forEach((q, i) => addLine(q, pg.pts[(i + 1) % pg.pts.length], 'main'));
  }
  for (const sg of fig.segs || []) addLine(sg.a, sg.b, sg.kind || 'main', sg.id);
  for (const rg of fig.regions || []) L.regions.push({ id: rg.id, n: rg.pts, pts: rg.pts.map((q) => pts[q]), c: mul(rg.pts.map((q) => pts[q]).reduce(add, [0, 0]), 1 / rg.pts.length) });

  // unnamed points: small dots (feet, grid points of the exercise)
  for (const n of Object.keys(pts)) if (isUnnamed(n) && !(fig.hide || []).includes(n)) L.dots.push({ id: n, c: pts[n] });

  // K0b: a dragged point's handle (visible r 9, pressed r 11) is an obstacle, so its letter never sits under it
  for (const n of fig.handles || []) {
    if (!pts[n]) continue;
    const ring = arcPoly(pts[n], [1, 0], [1, 0], 12, true, 16);
    for (let i = 0; i < ring.length - 1; i++) L.obs.push({ id: `hd:${n}`, a: ring[i], b: ring[i + 1] });
  }

  // circles and free arcs (maths degrees, counter-clockwise → screen)
  for (const c of fig.circles || []) {
    const o = pts[c.c], r = c.r * s;
    L.circles.push({ id: c.id || `c:${c.c}`, c: o, r, d: circlePath(o, r), kind: c.kind || 'main' });
    const poly = arcPoly(o, [1, 0], [1, 0], r, true, 36);
    for (let i = 0; i < poly.length - 1; i++) L.obs.push({ id: c.id || `c:${c.c}`, a: poly[i], b: poly[i + 1] });
  }
  for (const c of fig.arcs || []) {
    const o = pts[c.c], r = c.r * s, u1 = [Math.cos(c.from / DEG), -Math.sin(c.from / DEG)], u2 = [Math.cos(c.to / DEG), -Math.sin(c.to / DEG)];
    let sw = (c.to - c.from) % 360; if (sw < 0) sw += 360;
    const big = sw > 180;
    // counter-clockwise in maths = clockwise on screen: the small arc from u1 to u2 is the right one when sw <= 180
    const d = arcPath(o, u1, u2, r, big);
    L.arcsC.push({ id: c.id || `arc:${c.c}`, d, kind: c.kind || 'ext' });
    const poly = arcPoly(o, u1, u2, r, big, 24);
    for (let i = 0; i < poly.length - 1; i++) L.obs.push({ id: c.id || `arc:${c.c}`, a: poly[i], b: poly[i + 1] });
  }

  // a story prop laid ALONG a segment (the ladder on the hypotenuse): the line stays its centre, its rails are obstacles
  L.props = [];
  for (const pr of fig.props || []) {
    const p = pts[pr.along[0]], q = pts[pr.along[1]];
    const foot = p[1] >= q[1] ? p : q, top = foot === p ? q : p, dir = unit(sub(top, foot)), n = [-dir[1], dir[0]];
    const len = dist(p, q) * (pr.fill || 0.94), w = pr.w || 20, c = add(mul(add(p, q), 0.5), mul([-dir[1], dir[0]], pr.shift || 0));
    const tilt = Math.atan(((pr.tilt || 0) * w) / len);           // the picture's own lean, after it is stretched
    L.props.push({ src: pr.src, cx: c[0], cy: c[1], len, w, deg: (Math.atan2(dir[0], -dir[1]) - tilt) * DEG });
    for (const k of [-1, 1]) { const o = mul(n, (k * w) / 2); L.obs.push({ id: 'prop', a: add(add(c, mul(dir, -len / 2)), o), b: add(add(c, mul(dir, len / 2)), o) }); }
  }

  // angles: arcs (tiers when two angles share a ray at one vertex), sectors, squares
  const angles = (fig.angles || []).map((a, i) => {
    const v = pts[a.v], u1 = unit(sub(pts[a.a], v)), u2 = unit(sub(pts[a.b], v));
    const big = !!a.reflex;
    let bis = bisector(u1, u2);
    if (big) bis = mul(bis, -1);
    const id = a.id || `a:${a.a}${a.v}${a.b}`;
    return { id, spec: a, vn: a.v, v, u1, u2, big, bis, r: ARC_R, wide: big ? 2 * Math.PI - angleBetween(u1, u2) : angleBetween(u1, u2), i };
  });
  // two angles beside each other keep the same radius (equal halves look equal); one INSIDE the other gets its own tier
  const apart = (a, b) => angleBetween(a.bis, b.bis) > Math.max(a.wide, b.wide) / 2 - 1e-6 && !a.big && !b.big;
  const touch = (a, b) => a !== b && !a.spec.wide && !b.spec.wide && !apart(a, b) && a.vn === b.vn && (sameRay(a.u1, b.u1) || sameRay(a.u1, b.u2) || sameRay(a.u2, b.u1) || sameRay(a.u2, b.u2));
  const tier = new Map();
  for (const a of [...angles].sort((x, y) => y.wide - x.wide)) {
    const taken = new Set(angles.filter((b) => touch(a, b) && tier.has(b.id)).map((b) => tier.get(b.id)));
    tier.set(a.id, taken.has(0) ? (taken.has(1) ? 2 : 1) : 0);
  }
  const arcsOf = (sp) => (sp.right ? 0 : Math.max(sp.arcs || 0, sp.value || sp.expr || sp.ask ? 1 : 0));
  const outerOf = (b) => ARC_R + (tier.get(b.id) || 0) * ARC_TIER + ARC_STEP * Math.max(0, arcsOf(b.spec) - 1);
  const wideR = (a) => Math.max(WIDE_R, ...angles.filter((b) => b.vn === a.vn && !b.spec.wide).map((b) => outerOf(b) + ARC_TIER));
  for (const a of angles) {
    const sp = a.spec, r0 = sp.wide ? wideR(a) : ARC_R + (tier.get(a.id) || 0) * ARC_TIER;
    a.r = r0;
    const n = arcsOf(sp);
    a.arcD = [];
    a.outer = r0;
    if (sp.right) {
      const q1 = add(a.v, mul(a.u1, SQUARE)), q2 = add(a.v, mul(a.u2, SQUARE)), q = add(q1, mul(a.u2, SQUARE));
      const d = `M${r1(q1[0])} ${r1(q1[1])}L${r1(q[0])} ${r1(q[1])}L${r1(q2[0])} ${r1(q2[1])}`;
      L.marks.squares.push({ id: a.id, d });
      L.obs.push({ id: `${a.id}:sq`, a: q1, b: q }, { id: `${a.id}:sq`, a: q, b: q2 });
      a.outer = SQUARE * Math.SQRT2;
    }
    for (let k = 0; k < n; k++) {
      const r = r0 + ARC_STEP * k;
      a.arcD.push(arcPath(a.v, a.u1, a.u2, r, a.big));
      L.marks.arcs.push({ id: a.id, d: arcPath(a.v, a.u1, a.u2, r, a.big) });
      const poly = arcPoly(a.v, a.u1, a.u2, r, a.big, 12);
      for (let j = 0; j < poly.length - 1; j++) L.obs.push({ id: `${a.id}:arc`, a: poly[j], b: poly[j + 1] });
      a.outer = r;
    }
    if (sp.wide || (sp.right && (sp.value || sp.ask))) {      // an arc that is drawn only sometimes: the texts keep clear of it always
      const poly = arcPoly(a.v, a.u1, a.u2, r0, a.big, 12);
      for (let j = 0; j < poly.length - 1; j++) L.obs.push({ id: `${a.id}:arc`, a: poly[j], b: poly[j + 1] });
      if (!sp.wide) a.outer = Math.max(a.outer, r0);
    }
    a.sector = sectorPath(a.v, a.u1, a.u2, Math.max(r0, a.outer), a.big);
    a.d = arcPath(a.v, a.u1, a.u2, r0, a.big);
    L.angles.push(a);
  }

  // side marks: equal ticks, parallel chevrons
  for (const sd of fig.sides || []) {
    const a = pts[sd.a], b = pts[sd.b], d = unit(sub(b, a)), nn = [-d[1], d[0]];
    const id = `s:${[sd.a, sd.b].sort().join('')}`;
    if (sd.ticks) {
      const m = mul(add(a, b), 0.5);
      for (let i = 0; i < sd.ticks; i++) {
        const c = add(m, mul(d, (i - (sd.ticks - 1) / 2) * TICK_GAP));
        const p = add(c, mul(nn, TICK_HALF)), q = sub(c, mul(nn, TICK_HALF));
        L.marks.ticks.push({ id, x1: r1(p[0]), y1: r1(p[1]), x2: r1(q[0]), y2: r1(q[1]) });
        L.obs.push({ id: `${id}:tick`, a: p, b: q });
      }
    }
    if (sd.par) {
      const at = sd.ticks ? 0.3 : 0.5, base = add(a, mul(sub(b, a), at));
      for (let i = 0; i < sd.par; i++) {
        const tip = add(base, mul(d, (i - (sd.par - 1) / 2) * 5 + CHEV / 2));
        const back = sub(tip, mul(d, CHEV * 0.8));
        const p = add(back, mul(nn, CHEV * 0.62)), q = sub(back, mul(nn, CHEV * 0.62));
        L.marks.chevrons.push({ id, d: `M${r1(p[0])} ${r1(p[1])}L${r1(tip[0])} ${r1(tip[1])}L${r1(q[0])} ${r1(q[1])}` });
        L.obs.push({ id: `${id}:par`, a: p, b: tip }, { id: `${id}:par`, a: tip, b: q });
      }
    }
  }

  // hit shapes (for taps, K0b): a wide line pulled back from busy ends, a wedge, a region's fill
  const degree = (n) => L.lines.filter((g) => g.n.includes(n)).length + L.angles.filter((a) => a.vn === n).length;
  for (const g of L.lines) {
    if (g.kind === 'ext') continue;
    const d = unit(sub(g.b, g.a)), len = dist(g.a, g.b);
    let ca = degree(g.n[0]) >= 3 ? PULL_BUSY : PULL, cb = degree(g.n[1]) >= 3 ? PULL_BUSY : PULL;
    if (ca + cb > len - 8) { const k = Math.max(0, len - 8) / (ca + cb); ca *= k; cb *= k; }
    const a = add(g.a, mul(d, ca)), b = sub(g.b, mul(d, cb));
    L.hits.push({ id: g.id, kind: 'seg', shape: 'line', x1: r1(a[0]), y1: r1(a[1]), x2: r1(b[0]), y2: r1(b[1]), w: HIT_W, c: mul(add(g.a, g.b), 0.5) });
  }
  for (const a of L.angles) L.hits.push({ id: a.id, kind: 'ang', shape: 'wedge', d: sectorPath(a.v, a.u1, a.u2, WEDGE, a.big), c: add(a.v, mul(a.bis, ARC_R)) });
  for (const r of L.regions) L.hits.push({ id: r.id, kind: 'region', shape: 'poly', pts: r.pts, c: r.c });

  // the layer under the figure (story context): drawn first, and every text and badge keeps clear of it
  L.under = under ? under(L).map((u, i) => ({ id: `u:${u.id || i}`, d: u.d || null, cls: u.cls || '', segs: u.segs || [] })) : [];
  for (const u of L.under) for (const [a, b] of u.segs) L.obs.push({ id: u.id, a, b });
  const outer = (pg) => !L.polys.some((o) => o !== pg && Math.abs(shoelace2(o.pts)) > Math.abs(shoelace2(pg.pts)) + 1e-6 && pg.pts.every((q) => inPoly(q, o.pts) || onEdge(q, o.pts)));
  for (const pg of L.polys) pg.body = Array.isArray(fig.body) ? fig.body.includes(pg.id) : fig.body !== false && !L.regions.length && (fig.body === true || !L.under.length) && outer(pg);

  placeTexts(L, fig);
  L.errors = textErrors(L);
  return L;
}

/* ── THE text placer ─────────────────────────────────────────────────────── */
// a shape's centre, to know which side of a segment is "outside"
function centreOf(L, fig) {
  const named = Object.keys(L.pts).filter((n) => !isUnnamed(n));
  const use = (fig.polys && fig.polys.length) ? fig.polys.flatMap((p) => p.pts) : named;
  return mul(use.map((n) => L.pts[n]).reduce(add, [0, 0]), 1 / Math.max(1, use.length));
}
// every direction leaving a point along a drawn line (also through it, when it lies inside a segment)
function dirsAt(L, P) {
  const out = [];
  for (const o of L.lines) {
    const da = dist(P, o.a), db = dist(P, o.b);
    if (da < 0.5) out.push(unit(sub(o.b, o.a)));
    else if (db < 0.5) out.push(unit(sub(o.a, o.b)));
    else if (distPointSeg(P, o.a, o.b) < 0.5) { out.push(unit(sub(o.a, P)), unit(sub(o.b, P))); }
  }
  return out;
}
function preferredDir(L, P, centre, mine) {
  const dirs = dirsAt(L, P);
  if (!dirs.length) { const d = sub(P, centre); return Math.hypot(d[0], d[1]) < 1e-6 ? [0, -1] : unit(d); }
  const at = dirs.map((d) => Math.atan2(d[1], d[0])).sort((x, y) => x - y);
  const gaps = at.map((a, i) => { const b = i + 1 < at.length ? at[i + 1] : at[0] + 2 * Math.PI; return [a, b - a]; });
  const holds = ([a, w]) => mine.some((m) => { let t = m - a; while (t < 0) t += 2 * Math.PI; while (t >= 2 * Math.PI) t -= 2 * Math.PI; return t < w; });
  gaps.sort((g, h) => (holds(g) - holds(h)) || (h[1] - g[1]));
  const [a, w] = gaps[0], m = a + w / 2;
  return [Math.cos(m), Math.sin(m)];
}

function placeOne(L, item) {
  let best = null, bestErr = Infinity;
  for (const c of item.cands()) {
    const l = { kind: item.kind, text: item.text, size: item.size, x: c[0], y: c[1], w: item.w, h: item.h, for: item.for };
    // an angle's text stays nearer its own vertex than any other vertex that carries an angle text (never ambiguous)
    const e = errorsOf(L, l, L.texts).length + (item.near && !item.near(c) ? 0.5 : 0);
    if (e < bestErr) { best = l; bestErr = e; }
    if (!e) break;
  }
  L.texts.push(best);
}

function placeTexts(L, fig) {
  const centre = centreOf(L, fig);
  const items = [];
  // letters
  for (const n of Object.keys(L.pts)) {
    if (isUnnamed(n) || (fig.hide || []).includes(n)) continue;
    const P = L.pts[n], size = SIZE.letter, { w, h } = textBox(n, size);
    const mine = L.angles.filter((a) => a.vn === n).map((a) => Math.atan2(a.bis[1], a.bis[0]));
    items.push({ kind: 'letter', text: n, size, w, h, for: n, cands: function* () {
      const pref = preferredDir(L, P, centre, mine);
      for (const gap of [4, 7, 10, 14, 19, 25, 32]) {
        for (const turn of [0, 20, -20, 40, -40, 60, -60, 80, -80, 100, -100, 120, -120, 140, -140, 160, -160, 180]) {
          const d = rot(pref, turn * Math.PI / 180), k = reach(w, h, d) + gap;
          yield [P[0] + d[0] * k, P[1] + d[1] * k];
        }
      }
    } });
  }
  // texts on sides
  for (const sd of fig.sides || []) {
    const text = sd.ask ? (sd.ask === true ? '?' : sd.ask) : sd.expr || sd.value;
    if (text == null || text === '') continue;
    const kind = sd.ask ? 'ask' : sd.expr ? 'expr' : 'value', size = SIZE[kind], { w, h } = textBox(text, size);
    const a = L.pts[sd.a], b = L.pts[sd.b], d = unit(sub(b, a));
    let nn = [-d[1], d[0]];
    const mid = mul(add(a, b), 0.5);
    if (sd.side === 'in' ? dot(nn, sub(centre, mid)) < 0 : dot(nn, sub(centre, mid)) > 0) nn = mul(nn, -1);
    items.push({ kind, text: String(text), size, w, h, for: `s:${[sd.a, sd.b].sort().join('')}`, cands: function* () {
      for (const side of [1, -1]) {
        const n2 = mul(nn, side);
        for (const gap of [6, 9, 13, 18, 24]) {
          for (const t of [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74, 0.18, 0.82]) {
            const at = add(a, mul(sub(b, a), t));
            const k = reach(w, h, n2) + gap;
            if (kind === 'ask' && k > ASK_FAR) continue;     // a "?" stays by its side: it slides along it, never drifts off
            yield [at[0] + n2[0] * k, at[1] + n2[1] * k];
          }
        }
      }
    } });
  }
  // texts in angles
  for (const an of L.angles) {
    const sp = an.spec;
    const text = sp.ask ? (sp.ask === true ? '?' : sp.ask) : sp.expr || sp.value;
    if (text == null || text === '') continue;
    const kind = sp.ask ? 'ask' : sp.expr ? 'expr' : 'value', size = SIZE[kind], { w, h } = textBox(text, size);
    const rivals = L.angles.filter((o) => o.vn !== an.vn && (o.spec.value || o.spec.expr || o.spec.ask)).map((o) => o.v);
    const near = (c) => rivals.every((q) => dist(c, an.v) <= dist(c, q) - 6);
    items.push({ kind, text: String(text), size, w, h, for: an.id, near, cands: function* () {
      // the wedge, and its parts when drawn lines leave the vertex inside it (an altitude splits the apex angle:
      // the text then sits in one part, still inside the angle and its arc)
      const a0 = Math.atan2(an.u1[1], an.u1[0]), sgn = ((cross(an.u1, an.u2) > 0) !== an.big) ? 1 : -1;
      const within = (u) => { let t = sgn * (Math.atan2(u[1], u[0]) - a0); while (t <= 1e-6) t += 2 * Math.PI; while (t > 2 * Math.PI) t -= 2 * Math.PI; return t < an.wide - 1e-6 ? t : null; };
      const cuts = [0, ...dirsAt(L, an.v).map(within).filter((t) => t !== null).sort((x, y) => x - y), an.wide];
      const parts = cuts.slice(1).map((t, i) => [cuts[i], t]).sort((x, y) => (y[1] - y[0]) - (x[1] - x[0]));
      for (let extra = 5; extra <= 96; extra += 4) {
        for (const [t0, t1] of parts) {
          const half = (t1 - t0) / 2, mid = t0 + half;
          for (const f of [0, 0.25, -0.25, 0.5, -0.5, 0.7, -0.7]) {
            const t = a0 + sgn * (mid + f * half), d = [Math.cos(t), Math.sin(t)], k = an.outer + extra + reach(w, h, d);
            yield [an.v[0] + d[0] * k, an.v[1] + d[1] * k];
          }
        }
      }
    } });
  }
  // notes (story drawings)
  for (const nt of fig.notes || []) {
    const size = SIZE.note, { w, h } = textBox(nt.text, size), P = L.pts[nt.at];
    items.push({ kind: 'note', text: nt.text, size, w, h, for: nt.at, cands: function* () {
      const pref = unit([nt.dir ? nt.dir[0] : 0, nt.dir ? -nt.dir[1] : 1]);
      for (const gap of [6, 10, 15, 21, 28, 36]) {
        for (const turn of [0, 20, -20, 40, -40, 70, -70, 110, -110, 150, -150, 180]) {
          const d = rot(pref, turn * Math.PI / 180), k = reach(w, h, d) + gap;
          yield [P[0] + d[0] * k, P[1] + d[1] * k];
        }
      }
    } });
  }
  items.sort((x, y) => ORDER[x.kind] - ORDER[y.kind]);
  for (const it of items) placeOne(L, it);
}

/* ── marks + parts near a tap (fork of figure-core) ───────────────────────── */
function inPoly(p, pts) {
  let ins = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j];
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) ins = !ins;
  }
  return ins;
}
export { inPoly };
/** the parts near a tap, nearest first (2 or more → the chooser); a region only when no side or angle is near */
export function partsNear(L, p, r = 22) {
  const c = [];
  for (const g of L.lines) { if (g.kind === 'ext') continue; const d = distPointSeg(p, g.a, g.b); if (d <= r) c.push([g.id, d]); }
  for (const a of L.angles) {
    const dv = dist(p, a.v);
    if (dv > WEDGE + r / 2) continue;
    if (dv < 1e-6) { c.push([a.id, 0]); continue; }
    const w = unit(sub(p, a.v));
    const inSmall = angleBetween(a.u1, w) + angleBetween(w, a.u2) <= angleBetween(a.u1, a.u2) + 0.05;
    if (inSmall !== a.big) c.push([a.id, Math.max(0, dv - WEDGE)]);
  }
  if (!c.length) for (const g of L.regions) if (inPoly(p, g.pts)) c.push([g.id, 0]);
  return [...new Map(c.sort((x, y) => x[1] - y[1]).map((x) => [x[0], x])).keys()];
}
/** where a part's ✓ / ✕ badge sits */
export function anchorOf(L, id) {
  const ln = L.lines.find((g) => g.id === id);
  if (ln) return mul(add(ln.a, ln.b), 0.5);
  const an = L.angles.find((a) => a.id === id);
  if (an) return add(an.v, mul(an.bis, an.outer + 4));
  const rg = L.regions.find((g) => g.id === id);
  if (rg) return rg.c;
  if (L.pts[id]) return L.pts[id];
  return null;
}

/* ── honesty: the drawing never suggests what is not marked, and every mark is true ─ */
/** Both directions, on every figure:
    · unmarked near-equal sides (< 8 % apart) and unmarked near-right angles (84°–96°) of every polygon. `allow` names
      the pairs that are equal BY DEFINITION and so need no tick, e.g. ['AB=CD', 'BC=DA'] in a parallelogram;
    · marks that lie: sides with the same tick count not equal (> 1 %), sides with the same chevron count not parallel,
      angles MARKED with the same arc count (`arcs`, 1 too) not equal (> 0.5°), a right-angle mark that is not 90°;
    · a value / expression / "?" of an angle that a drawn line from its vertex splits in two: wherever it sits, it would
      read as one of the halves (a whole angle with a diagonal through it is an authoring error: mark the half). */
export function honestyIssues(fig, opt = {}) {
  const out = [], P0 = fig.points, allow = opt.allow || [];
  // K0b live figures: `shown` = the parts whose TRUE measure is printed on screen right now (the read-out under the
  // stage: 'AB' sides, 'A' vertices). A printed number tells the truth, so such a part never "suggests" by its look;
  // every mark must still be true (ticks only when exactly equal, the square only when exactly 90°).
  const shown = new Set((opt.shown || []).map((x) => (x.length === 2 ? [...x].sort().join('') : x)));
  const pairKey = (a, b) => [a, b].sort().join('');
  const allowed = (a1, b1, a2, b2) => allow.some((x) => {
    const [p, q] = String(x).split('=');
    if (!q) return false;
    const k1 = pairKey(a1, b1), k2 = pairKey(a2, b2), m1 = pairKey(p[0], p[1]), m2 = pairKey(q[0], q[1]);
    return (k1 === m1 && k2 === m2) || (k1 === m2 && k2 === m1);
  });
  // three right-angle marks in a quadrilateral make it a rectangle: its opposite sides are equal by the marks, no tick needed
  const rightAt = (v) => (fig.angles || []).some((a) => a.v === v && a.right);
  const rectPair = (pg, i, j) => pg.pts.length === 4 && j - i === 2 && pg.pts.filter(rightAt).length >= 3;
  const ticksOf = (a, b) => { const s = (fig.sides || []).find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a)); return s ? s.ticks || 0 : 0; };
  for (const pg of fig.polys || []) {
    const P = pg.pts.map((n) => P0[n]), k = P.length;
    const sides = P.map((p, i) => [pg.pts[i], pg.pts[(i + 1) % k], dist(p, P[(i + 1) % k])]);
    for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) {
      const [a1, b1, l1] = sides[i], [a2, b2, l2] = sides[j];
      const near = Math.abs(l1 - l2) / Math.max(l1, l2) < 0.08;
      const t1 = ticksOf(a1, b1), t2 = ticksOf(a2, b2);
      const printed = shown.has(pairKey(a1, b1)) && shown.has(pairKey(a2, b2));
      if (near && !printed && !(t1 && t1 === t2) && !allowed(a1, b1, a2, b2) && !rectPair(pg, i, j)) out.push(`${pg.id}: ${a1}${b1} ≈ ${a2}${b2} unmarked`);
    }
    const ang = interiorAngles(P);
    ang.forEach((d, i) => {
      if (d < 84 || d > 96) return;
      const v = pg.pts[i];
      const marked = (fig.angles || []).some((a) => a.v === v && a.right) || shown.has(v);
      if (!marked) out.push(`${pg.id}: ∢${v} = ${d.toFixed(1)}° looks right unmarked`);
    });
  }
  // marks that lie
  const groups = (key) => { const g = {}; for (const sd of fig.sides || []) if (sd[key]) (g[sd[key]] = g[sd[key]] || []).push(sd); return Object.values(g); };
  for (const g of groups('ticks')) {
    const ls = g.map((sd) => dist(P0[sd.a], P0[sd.b])), lo = Math.min(...ls), hi = Math.max(...ls);
    if ((hi - lo) / hi > 0.01) out.push(`ticks say ${g.map((sd) => sd.a + sd.b).join(' = ')} but they are ${ls.map((x) => x.toFixed(2)).join(' / ')}`);
  }
  for (const g of groups('par')) {
    const ds = g.map((sd) => unit(sub(P0[sd.b], P0[sd.a])));
    if (ds.some((d) => Math.abs(cross(d, ds[0])) > 0.01)) out.push(`chevrons say ${g.map((sd) => sd.a + sd.b).join(' ∥ ')} but they are not parallel`);
  }
  const measure = (a) => {
    const v = P0[a.v], u1 = unit(sub(P0[a.a], v)), u2 = unit(sub(P0[a.b], v));
    const d = Math.acos(Math.max(-1, Math.min(1, dot(u1, u2)))) * DEG;
    return a.big || fig.reflexAt === a.v && !a.right ? 360 - d : d;
  };
  const arcG = {};
  for (const a of fig.angles || []) if (a.arcs) (arcG[a.arcs] = arcG[a.arcs] || []).push(a);
  for (const g of Object.values(arcG)) {
    const ms = g.map(measure);
    if (Math.max(...ms) - Math.min(...ms) > 0.5) out.push(`arcs say ${g.map((a) => '∢' + a.v).join(' = ')} but they are ${ms.map((x) => x.toFixed(1)).join(' / ')}`);
  }
  for (const a of fig.angles || []) if (a.right && Math.abs(measure(a) - 90) > 0.01) out.push(`∢${a.v} is marked right but is ${measure(a).toFixed(1)}°`);
  // a labelled angle split by a drawn line from its vertex
  const drawn = [];
  for (const pg of fig.polys || []) pg.pts.forEach((n, i) => drawn.push([n, pg.pts[(i + 1) % pg.pts.length]]));
  for (const sg of fig.segs || []) drawn.push([sg.a, sg.b]);
  for (const a of fig.angles || []) {
    if (a.right || !(a.value || a.expr || a.ask)) continue;
    const v = P0[a.v], u1 = unit(sub(P0[a.a], v)), u2 = unit(sub(P0[a.b], v));
    const big = a.big || fig.reflexAt === a.v;
    const full = Math.acos(Math.max(-1, Math.min(1, dot(u1, u2))));
    for (const [p, q] of drawn) {
      const o = p === a.v ? q : q === a.v ? p : null;
      if (!o || o === a.a || o === a.b) continue;
      const w = unit(sub(P0[o], v));
      const t1 = Math.acos(Math.max(-1, Math.min(1, dot(u1, w)))), t2 = Math.acos(Math.max(-1, Math.min(1, dot(u2, w))));
      const inside = Math.abs(t1 + t2 - full) < 1e-6 && t1 > 0.017 && t2 > 0.017;
      if (big ? !inside && t1 > 0.017 && t2 > 0.017 : inside) out.push(`∢${a.v} (${a.a}${a.v}${a.b}) carries a label but ${a.v}${o} splits it`);
    }
  }
  return out;
}

/* ── where a ✓ / ✕ badge goes: beside its part, OFF the figure, by the same rules as every text ───────────── */
export function badgeErrors(L, p, R = BADGE_R) {
  const out = [], e = R + 2;
  if (p[0] < e || p[1] < e || p[0] > L.W - e || p[1] > L.H - e) out.push('badge leaves the view');
  for (const o of L.obs) if (distPointSeg(p, o.a, o.b) < e) out.push(`badge on ${o.id}`);
  for (const d of L.dots) if (dist(p, d.c) < e + DOT_R) out.push(`badge covers point ${d.id}`);
  for (const t of L.texts) { const b = boxOf(t); if (Math.hypot(Math.max(b[0] - p[0], 0, p[0] - b[2]), Math.max(b[1] - p[1], 0, p[1] - b[3])) < e - 0.5) out.push(`badge meets "${t.text}"`); }
  return out;
}
export function badgeSpot(L, id) {
  const free = (p, outside) => !badgeErrors(L, p).length && (!outside || L.polys.every((pg) => !inPoly(p, pg.pts)));
  const all = Object.values(L.pts), cen = mul(all.reduce((s, p) => add(s, p), [0, 0]), 1 / Math.max(all.length, 1));
  const cands = [];
  const rot = (d, t) => [d[0] * Math.cos(t) - d[1] * Math.sin(t), d[0] * Math.sin(t) + d[1] * Math.cos(t)];
  const an = L.angles.find((a) => a.id === id), ln = L.lines.find((g) => g.id === id), pg = L.polys.find((g) => g.id === id);
  if (an) {
    const o = mul(an.bis, -1);
    for (const d of [17, 22, 28, 35, 44]) for (const t of [0, 0.45, -0.45, 0.9, -0.9, 1.35, -1.35]) cands.push(add(an.v, mul(rot(o, t), d)));
  } else if (ln) {
    const m = mul(add(ln.a, ln.b), 0.5), dir = unit(sub(ln.b, ln.a));
    let n = [-dir[1], dir[0]];
    if (dot(n, sub(m, cen)) < 0) n = mul(n, -1);
    const lg = dist(ln.a, ln.b);
    for (const d of [BADGE_OFF, 18, 23, 30]) for (const f of [0, 0.08, -0.08, 0.15, -0.15, 0.22, -0.22, 0.3, -0.3]) cands.push(add(add(m, mul(dir, f * lg)), mul(n, d)));
    for (const d of [15, 20, 26]) for (const f of [0, 0.15, -0.15, 0.3, -0.3, 0.42, -0.42]) cands.push(add(add(m, mul(dir, f * lg)), mul(n, -d)));
    for (const d of [15, 20]) for (const f of [0.42, -0.42]) cands.push(add(add(m, mul(dir, f * lg)), mul(n, d)));
  } else if (pg) {
    const c = mul(pg.pts.reduce((s, p) => add(s, p), [0, 0]), 1 / pg.pts.length);
    for (const d of [16, 22, 30, 40]) pg.pts.forEach((p, i) => {
      const q = pg.pts[(i + 1) % pg.pts.length], m = mul(add(p, q), 0.5), dir = unit(sub(q, p));
      let n = [-dir[1], dir[0]];
      if (dot(n, sub(m, c)) < 0) n = mul(n, -1);
      for (const f of [0, 0.25, -0.25]) cands.push(add(add(m, mul(sub(q, p), f)), mul(n, d)));
      cands.push(add(p, mul(unit(sub(p, c)), d + 8)));
    });
    for (const f of [0, 0.2, 0.35]) for (let i = 0; i < 8; i++) cands.push(add(c, mul([Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)], f * 60)));
  } else {
    const at = anchorOf(L, id);
    if (!at) return null;
    for (const d of [0, 14, 22, 30]) for (let i = 0; i < (d ? 8 : 1); i++) cands.push(add(at, [d * Math.cos(i * Math.PI / 4), d * Math.sin(i * Math.PI / 4)]));
  }
  const at = anchorOf(L, id) || cen;                       // last resort: a ring around the part
  for (const d of [24, 32, 42, 54]) for (let i = 0; i < 16; i++) cands.push(add(at, [d * Math.cos(i * Math.PI / 8), d * Math.sin(i * Math.PI / 8)]));
  return cands.find((p) => free(p, true)) || cands.find((p) => free(p, false)) || cands[0];
}

/* ── numbers win: which texts stand on a halo, a hatch or a tint (they get a solid white plate behind them) ───── */
/** a line's focus halo: [a, b] trimmed at both corners, so it never runs under a letter or a corner's arc */
export function haloEnds(ln) {
  const d = unit(sub(ln.b, ln.a)), t = Math.min(HALO_TRIM, dist(ln.a, ln.b) / 4);
  return [add(ln.a, mul(d, t)), sub(ln.b, mul(d, t))];
}
const boxMeetsPoly = (b, pts) => pts.some((p) => inBox(p, b)) || inPoly([(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], pts)
  || pts.some((p, i) => segBoxDist(p, pts[(i + 1) % pts.length], b) === 0);
/** the indexes (in L.texts) of the texts that touch one of them; states as GeoFig gets them. The light body fill is not a tint */
export function plateTexts(L, states = {}) {
  const bands = [], areas = [];
  const wedge = (a, r) => [a.v, ...arcPoly(a.v, a.u1, a.u2, r, a.big, 14)];
  for (const g of L.lines) if (states[g.id] === 'focus') bands.push([haloEnds(g)]);
  for (const a of L.angles) {
    const s = states[a.id];
    if (s === 'focus') { const q = arcPoly(a.v, a.u1, a.u2, a.r, a.big, 12); bands.push(q.slice(1).map((p, i) => [q[i], p])); }
    else if (s === 'selected') areas.push(wedge(a, SEL_R));
    else if (s === 'ok' || s === 'bad' || s === 'ask' || (a.spec.ask && !s)) areas.push(wedge(a, Math.max(a.r, a.outer)));
  }
  for (const g of [...L.polys, ...L.regions]) if (['ok', 'bad', 'selected'].includes(states[g.id])) areas.push(g.pts);
  const out = [];
  L.texts.forEach((t, i) => {
    const b = boxOf(t);
    if (bands.some((segs) => segs.some(([p, q]) => segBoxDist(p, q, b) < HALO_W / 2 + 0.5)) || areas.some((pts) => boxMeetsPoly(b, pts))) out.push(i);
  });
  return out;
}

/* ── the stage height that suits a figure: the smallest of 200 / 240 / 288 that draws it (almost) as big ──── */
export function bestH(fig, W = STAGE_W) {
  const pts = Object.values(fig.points), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const bw = Math.max(...xs) - Math.min(...xs) || 1e-9, bh = Math.max(...ys) - Math.min(...ys) || 1e-9;
  const sc = (H) => Math.min((W - 72) / bw, (H - 72) / bh);
  return STAGE_H.find((H) => sc(H) >= 0.97 * sc(288)) || 288;
}
export const SNUG_H = [136, 168, 200];
/** THE ONE DOOR for a stage's height: the lowest of 136 / 168 / 200 / 240 / 288 under `max` that passes good(H), else `max`
    (the highest of them that is not over it). snugH, the qd kit's fitH and ctx.js fit() all choose through it. */
export function lowestH(max, good) {
  const hs = [...new Set([...SNUG_H, ...STAGE_H])].filter((H) => H <= max), top = hs[hs.length - 1];
  return hs.find((H) => H < top && good(H, top)) || top;
}
/** h = 'snug' (a figure in a card's head or a FillStep): the lowest height that draws it as big as `max` does (200; a tall figure:
    240 or 288) and places every text; `also(H)` = one more condition. From the figure alone, so it never moves inside an exercise;
    two figures side by side: the larger one. A figure with a story under it: ctx.js fit(), never this. */
export function snugH(fig, W = STAGE_W, { max = 200, also, ...opts } = {}) {
  const pts = Object.values(fig.points), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const bw = Math.max(...xs) - Math.min(...xs) || 1e-9, bh = Math.max(...ys) - Math.min(...ys) || 1e-9;
  const sc = (H) => Math.min((W - 72) / bw, (H - 72) / bh);
  return lowestH(max, (H, top) => sc(H) >= 0.97 * sc(top) && !layout(fig, { ...opts, W, H }).errors.length && (!also || also(H)));
}

/* ── seeded random (tests, the dev sheet, generators) ─────────────────────── */
export function rng(seed) {
  let s = seed >>> 0;
  const f = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.int = (a, b) => a + Math.floor(f() * (b - a + 1));
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  return f;
}
