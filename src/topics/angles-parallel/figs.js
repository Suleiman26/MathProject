/* Fixes board #104 (Abed: "vary the shape of the exercises, of the lines themselves; show several ways"):
   the geometry, numbering, label layout and exercise generators of the angles-parallel practice tabs.
   Pure JavaScript (no React), so `node --test src/topics/angles-parallel/figs.test.mjs` can run it.

   Figures are drawn TO SCALE: an exercise first picks the angle value, then builds lines whose angles
   really are that value (within readable limits: 35°–145°, never 85°–95°), at a random rotation.

   Numbering (the same rule as the explain drawings, kept after any rotation / mirroring):
   - two crossing lines: angle 1 is the one that contains "straight up", then 2, 3, 4 go clockwise
     (so 1–3 and 2–4 are vertical, neighbours are adjacent);
   - two parallels + a transversal: crossing 1 is the upper one (the left one when they are level).
     At each crossing the angles go counter-clockwise, starting between the parallel's "forward"
     direction and the transversal's end away from crossing 2: 1–4 at crossing 1, 5–8 at crossing 2
     with the same directions (∢5 is "the same corner" as ∢1), so k and k+4 are corresponding, 3·5 / 4·6 alternate inside, 1·7 / 2·8 alternate outside,
     3·6 / 4·5 co-interior — whatever the direction of the lines.
   Geometry is in maths coordinates (y up, angles counter-clockwise from +x, in degrees), like kit.jsx. */

const D2R = Math.PI / 180;
export const dirv = (a) => [Math.cos(a * D2R), Math.sin(a * D2R)];
export const norm360 = (a) => ((a % 360) + 360) % 360;
export const angOf = (x, y) => norm360(Math.atan2(y, x) / D2R);
const add = (p, q, k = 1) => [p[0] + k * q[0], p[1] + k * q[1]];
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
const dot = (p, q) => p[0] * q[0] + p[1] * q[1];
const cross = (p, q) => p[0] * q[1] - p[1] * q[0];
const len = (p) => Math.hypot(p[0], p[1]);
const unit = (p) => { const l = len(p); return [p[0] / l, p[1] / l]; };

export const rint = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
export const rpick = (rng, arr) => arr[Math.floor(rng() * arr.length)];

/* ───────── readable values ───────── */
export const MIN_ANG = 35, MAX_ANG = 145;
export const drawable = (v) => Number.isInteger(v) && v >= MIN_ANG && v <= MAX_ANG && !(v >= 85 && v <= 95);
export function niceAngle(rng) {
  let v;
  do v = rint(rng, MIN_ANG, MAX_ANG); while (!drawable(v));
  return v;
}

/* ───────── the relations (same pairs as the topic's RELATIONS / REL_MAP) ───────── */
export const PAIRS = {
  vertical: [[0, 2], [1, 3]],
  adjacent: [[0, 1], [1, 2], [2, 3], [3, 0]],
  alternate: [[2, 4], [3, 5], [0, 6], [1, 7]],
  corresponding: [[0, 4], [1, 5], [2, 6], [3, 7]],
  cointerior: [[2, 5], [3, 4]],
};
export const RULE = { vertical: 'equal', adjacent: 'sum180', alternate: 'equal', corresponding: 'equal', cointerior: 'sum180' };
export const REL_LABEL = { vertical: 'קודקודיות', adjacent: 'צמודות', alternate: 'מתחלפות', corresponding: 'מתאימות', cointerior: 'חד-צדדיות' };
export const KIND_OF = { vertical: 'two', adjacent: 'two', alternate: 'par', corresponding: 'par', cointerior: 'par' };
/** The relation of a numbered pair in a parallels figure (null for pairs the topic does not teach, e.g. 1·8). */
export function relationOfPair(i, j) {
  for (const k of Object.keys(PAIRS)) {
    const ps = k === 'vertical' || k === 'adjacent' ? [...PAIRS[k], ...PAIRS[k].map(([a, b]) => [a + 4, b + 4])] : PAIRS[k];
    if (ps.some(([a, b]) => (a === i && b === j) || (a === j && b === i))) return k;
  }
  return null;
}

/* ───────── geometry builders ───────── */
/** Two lines crossing at O. `theta1`: direction of the first line, `phi`: the angle from it to the second. */
export function buildTwo(theta1, phi, opts = {}) {
  const L = opts.L || 108;
  const ends = [
    { a: norm360(theta1), line: 0, letter: 'A' },
    { a: norm360(theta1 + 180), line: 0, letter: 'B' },
    { a: norm360(theta1 + phi), line: 1, letter: 'C' },
    { a: norm360(theta1 + phi + 180), line: 1, letter: 'D' },
  ].sort((p, q) => p.a - q.a);
  const ccw = ends.map((r, k) => {
    const nx = ends[(k + 1) % 4];
    let e = nx.a;
    if (e <= r.a) e += 360;
    return { v: 0, s: r.a, e, size: e - r.a, rays: [r.letter, nx.letter] };
  });
  const contains = (g, a) => { let x = a; while (x < g.s) x += 360; return x < g.e; };
  const top = ccw.findIndex((g) => contains(g, 90.001));
  const regions = [0, 1, 2, 3].map((j) => ccw[(top - j + 8) % 4]);
  const O = [0, 0];
  const lines = [0, 1].map((i) => {
    const a = i === 0 ? theta1 : theta1 + phi;
    const d = dirv(a);
    return { p: add(O, d, -L), q: add(O, d, L), role: i === 0 ? 'a' : 'b', ends: i === 0 ? ['B', 'A'] : ['D', 'C'] };
  });
  return { kind: 'two', vertices: [O], vertexNames: ['O'], regions, lines, parallels: [], meta: { theta1, phi } };
}

/** Two parallels (direction `alpha`) cut by a transversal at angle `phi` from them. d = their distance. */
export function buildPar(alpha, phi, opts = {}) {
  const d = opts.d || 96, E = opts.E || 68, T = opts.T || 50;
  const u0 = dirv(alpha), n = dirv(alpha + 90), w = dirv(alpha + phi);
  const nw = dot(n, w);
  const M = [n[0] * d / 2, n[1] * d / 2];
  const Ca = add(M, w, -(d / 2) / nw), Cb = add(M, w, (d / 2) / nw);
  const Pa = [0, 0], Pb = [n[0] * d, n[1] * d];
  const aFirst = Math.abs(Ca[1] - Cb[1]) < 8 ? Ca[0] < Cb[0] : Ca[1] > Cb[1];
  const [C1, C2, P1, P2] = aFirst ? [Ca, Cb, Pa, Pb] : [Cb, Ca, Pb, Pa];
  const t = unit(sub(C2, C1));
  let u = u0;
  if (norm360(angOf(-t[0], -t[1]) - angOf(u[0], u[1])) >= 180) u = [-u[0], -u[1]];
  const Au = angOf(u[0], u[1]);
  const sig = norm360(angOf(-t[0], -t[1]) - Au);
  const mk = (v) => [
    { v, s: Au, e: Au + sig },
    { v, s: Au + sig, e: Au + 180 },
    { v, s: Au + 180, e: Au + 180 + sig },
    { v, s: Au + 180 + sig, e: Au + 360 },
  ];
  /* ray letters: line 1 = AB (A toward -u), line 2 = CD (C toward -u), transversal E beyond G, F beyond H.
     (the names are swapped at random so that A is not always on the same side) */
  const flip = !!opts.flipNames;
  const [Lm1, Lp1, Lm2, Lp2] = flip ? ['B', 'A', 'D', 'C'] : ['A', 'B', 'C', 'D'];
  const rayNames = [
    [[Lp1, 'E'], ['E', Lm1], [Lm1, 'H'], ['H', Lp1]],
    [[Lp2, 'G'], ['G', Lm2], [Lm2, 'F'], ['F', Lp2]],
  ];
  const regions = [...mk(0), ...mk(1)].map((g, i) => ({ ...g, size: g.e - g.s, rays: rayNames[g.v][i % 4] }));
  const q1 = dot(C1, u), q2 = dot(C2, u);
  const lo = Math.min(q1, q2) - E, hi = Math.max(q1, q2) + E;
  const lines = [
    { p: add(P1, u, lo), q: add(P1, u, hi), role: 'par', ends: [Lm1, Lp1] },
    { p: add(P2, u, lo), q: add(P2, u, hi), role: 'par', ends: [Lm2, Lp2] },
    { p: add(C1, t, -T), q: add(C2, t, T), role: 'trans', ends: ['E', 'F'] },
  ];
  return {
    kind: 'par', vertices: [C1, C2], vertexNames: ['G', 'H'], regions, lines,
    parallels: [0, 1], u, t, meta: { alpha, phi, d },
  };
}

/** Three-letter name of an angle ("AGE"): the first ray's letter in alphabetical order, vertex in the middle. */
export function angleName(fig, i) {
  const g = fig.regions[i];
  const [a, b] = [...g.rays].sort();
  return a + fig.vertexNames[g.v] + b;
}

/* ───────── random orientations ───────── */
function pickAlpha(rng, avoidCls) {
  const classes = ['H', 'H', 'S+', 'S-', 'S+', 'S-', 'V', 'V', 'T+', 'T-'];
  let c;
  do c = rpick(rng, classes); while (c === avoidCls);
  const a = c === 'H' ? 0 : c === 'V' ? 90 : c === 'S+' ? rint(rng, 12, 32) : c === 'S-' ? -rint(rng, 12, 32) : c === 'T+' ? rint(rng, 55, 70) : -rint(rng, 55, 70);
  return { a, cls: c };
}
function pickTheta(rng, avoidCls) {
  let cls, a;
  do {
    a = rng() < 0.25 ? 0 : rint(rng, 0, 179);
    cls = 'R' + Math.floor(norm360(a) / 30) % 6;
  } while (cls === avoidCls);
  return { a, cls };
}

/* ───────── label layout ───────── */
export const FS = { num: 13, val: 14, letter: 14.5 };
const CHARW = (c) => (/[0-9]/.test(c) ? 0.6 : c === '°' ? 0.42 : c === ' ' ? 0.27 : /[()]/.test(c) ? 0.36 : /[+\-−=]/.test(c) ? 0.62 : c === 'x' ? 0.56 : c === '?' ? 0.6 : /[A-Z]/.test(c) ? 0.7 : 0.62);
export const textW = (s, fs) => [...String(s)].reduce((w, c) => w + CHARW(c) * fs, 0);

function segPointDist(p, a, b) {
  const ab = sub(b, a), ap = sub(p, a);
  const t = Math.max(0, Math.min(1, dot(ap, ab) / dot(ab, ab)));
  return len(sub(p, add(a, ab, t)));
}
function segSegIntersect(a, b, c, d) {
  const d1 = cross(sub(b, a), sub(c, a)), d2 = cross(sub(b, a), sub(d, a));
  const d3 = cross(sub(d, c), sub(a, c)), d4 = cross(sub(d, c), sub(b, c));
  return d1 * d2 < 0 && d3 * d4 < 0;
}
const boxCorners = (b) => [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]];
function pointInBox(p, b) { return p[0] >= b.x0 && p[0] <= b.x1 && p[1] >= b.y0 && p[1] <= b.y1; }
/** distance between a segment and an axis-aligned box (0 when they touch) */
export function segBoxDist(a, b, box) {
  if (pointInBox(a, box) || pointInBox(b, box)) return 0;
  const cs = boxCorners(box);
  for (let k = 0; k < 4; k++) if (segSegIntersect(a, b, cs[k], cs[(k + 1) % 4])) return 0;
  let m = Infinity;
  for (let k = 0; k < 4; k++) {
    m = Math.min(m, segPointDist(cs[k], a, b), segPointDist(a, cs[k], cs[(k + 1) % 4]), segPointDist(b, cs[k], cs[(k + 1) % 4]));
  }
  return m;
}
function boxBoxGap(p, q) {
  const dx = Math.max(p.x0 - q.x1, q.x0 - p.x1, 0), dy = Math.max(p.y0 - q.y1, q.y0 - p.y1, 0);
  return dx > 0 || dy > 0 ? Math.hypot(dx, dy) : -Math.min(p.x1 - q.x0, q.x1 - p.x0, p.y1 - q.y0, q.y1 - p.y0);
}
const circBox = (x, y, r) => ({ x0: x - r, y0: y - r, x1: x + r, y1: y + r, circ: { x, y, r } });
function itemGap(p, q) {
  if (p.circ && q.circ) return Math.hypot(p.circ.x - q.circ.x, p.circ.y - q.circ.y) - p.circ.r - q.circ.r;
  if (p.circ || q.circ) {
    const c = p.circ || q.circ, b = p.circ ? q : p;
    const dx = Math.max(b.x0 - c.x, 0, c.x - b.x1), dy = Math.max(b.y0 - c.y, 0, c.y - b.y1);
    return Math.hypot(dx, dy) - c.r;
  }
  return boxBoxGap(p, q);
}
function itemSegDist(it, s) {
  if (it.circ) return segPointDist([it.circ.x, it.circ.y], s.p, s.q) - it.circ.r;
  return segBoxDist(s.p, s.q, it);
}
/** is the whole box inside the angle's wedge, at least m away from both of its rays? */
function boxInWedge(box, V, g, m) {
  if (g.size >= 180) return false;
  const ds = dirv(g.s), de = dirv(g.e);
  return boxCorners(box).every((c) => { const p = sub(c, V); return cross(ds, p) >= m && cross(p, de) >= m; });
}
function distToBox(V, b) {
  const dx = Math.max(b.x0 - V[0], 0, V[0] - b.x1), dy = Math.max(b.y0 - V[1], 0, V[1] - b.y1);
  return Math.hypot(dx, dy);
}

/**
 * Place every label of a figure. spec:
 *   marked: { [idx]: 'hl' | 'sel' }   angles drawn filled with a bold arc
 *   values: { [idx]: '65°' | '?' | '(2x + 10)°' }   written inside that angle, beside its number
 *   numbers: 'all' | 'marked' | 'none'
 *   names: true → letters at the line ends and the crossing points (named-points style)
 * Returns screen-ready data (y down) plus `ok` (every value inside its own angle, close to it, figure not too big).
 */
export function layoutFig(fig, spec = {}) {
  const marked = spec.marked || {}, values = spec.values || {};
  const numbers = spec.numbers || 'all';
  const ARC = fig.kind === 'two' ? 30 : 24;
  const segs = fig.lines.map((l) => ({ p: l.p, q: l.q }));
  const occ = [];
  const out = { marks: [], badges: [], vals: [], letters: [], ticks: [], problems: [] };
  const LINE_M = 3.5, ITEM_M = 3;
  const clear = (it, ownSegsOk) => segs.every((s) => itemSegDist(it, s) >= LINE_M) && occ.every((o) => itemGap(it, o) >= ITEM_M);

  /* parallel chevrons, near the "forward" end of each parallel (fixed, placed first) */
  for (const li of fig.parallels) {
    const l = fig.lines[li];
    const dir = unit(sub(l.q, l.p));
    const at = add(l.q, dir, -24);
    const ang = angOf(dir[0], dir[1]);
    out.ticks.push({ x: at[0], y: at[1], a: ang });
    occ.push(circBox(at[0], at[1], 8));
  }
  /* letters at the line ends */
  if (spec.names) {
    for (const l of fig.lines) {
      const dir = unit(sub(l.q, l.p));
      for (const [pt, sgn, name] of [[l.p, -1, l.ends[0]], [l.q, 1, l.ends[1]]]) {
        const c = add(pt, dir, sgn * 13);
        out.letters.push({ x: c[0], y: c[1], t: name });
        occ.push(circBox(c[0], c[1], 8.5));
      }
    }
    /* the crossing points' letters, in a free angle close to the vertex */
    fig.vertices.forEach((V, vi) => {
      const free = fig.regions.map((g, i) => ({ g, i })).filter(({ g, i }) => g.v === vi && !(i in marked) && !(i in values)).sort((a, b) => b.g.size - a.g.size);
      let placed = false;
      for (const { g } of free) {
        const mid = (g.s + g.e) / 2;
        for (let r = Math.max(14, 12 / Math.sin((g.size / 2) * D2R)); r < 60 && !placed; r += 2) {
          const c = add(V, dirv(mid), r);
          const it = circBox(c[0], c[1], 8.5);
          if (clear(it)) { out.letters.push({ x: c[0], y: c[1], t: fig.vertexNames[vi] }); occ.push(it); placed = true; }
        }
        if (placed) break;
      }
      if (!placed) out.problems.push('vertex letter ' + fig.vertexNames[vi]);
    });
  }
  const order = fig.regions.map((g, i) => i).sort((a, b) => (b in marked) - (a in marked) || (b in values) - (a in values));
  /* marked angles: sector + arc */
  for (const i of order) {
    const g = fig.regions[i], V = fig.vertices[g.v];
    if (i in marked) out.marks.push({ x: V[0], y: V[1], r: ARC, s: g.s, e: g.e, col: marked[i] });
  }
  /* an angle's number: on its bisector, just clear of the arc and of both sides */
  const placeNumber = (i) => {
    const g = fig.regions[i], V = fig.vertices[g.v], mid = (g.s + g.e) / 2;
    const isM = i in marked;
    const rad = isM ? 10 : 7.5;
    const r0 = Math.max(isM ? ARC + 13 : ARC + 6, (rad + 4) / Math.sin((g.size / 2) * D2R));
    for (let r = r0; r < r0 + 64; r += 2) {
      for (const lam of [0, 8, -8, 16, -16, 24, -24]) {
        const c = add(add(V, dirv(mid), r), dirv(mid + 90), lam);
        const it = circBox(c[0], c[1], rad);
        /* and clearly nearer its own crossing than the other one */
        if (fig.vertices.some((W, wi) => wi !== g.v && len(sub(c, W)) < len(sub(c, V)) * 1.25 + 8)) continue;
        if ((lam === 0 || boxInWedge(it, V, g, 2)) && clear(it)) { out.badges.push({ x: c[0], y: c[1], n: i + 1, marked: isM, col: marked[i] || 'hl' }); occ.push(it); return; }
      }
    }
    out.problems.push('number ' + (i + 1));
  };
  const showNum = (i) => numbers === 'all' || (numbers === 'marked' && i in marked);
  /* order: the marked numbers, then the values beside them, then the quiet numbers of the other angles */
  order.filter((i) => i in marked && showNum(i)).forEach(placeNumber);
  /* values: inside their own angle, outward from (or beside) the number */
  for (const i of order) {
    if (!(i in values)) continue;
    const g = fig.regions[i], V = fig.vertices[g.v], mid = (g.s + g.e) / 2;
    const text = values[i], ask = text === '?';
    const w = ask ? 21 : textW(text, FS.val) + 5, h = ask ? 21 : FS.val * 1.3;
    const bis = dirv(mid), perp = dirv(mid + 90);
    const rMin = ARC + 4;
    let best = null;
    for (let r = rMin; r < rMin + 96 && !best; r += 2) {
      for (const lam of [0, 6, -6, 12, -12, 18, -18, 26, -26, 34, -34]) {
        const c = add(add(V, bis, r), perp, lam);
        const box = { x0: c[0] - w / 2, y0: c[1] - h / 2, x1: c[0] + w / 2, y1: c[1] + h / 2 };
        if (distToBox(V, box) < ARC + 4) continue;
        if (!boxInWedge(box, V, g, 4)) continue;
        if (!clear(box)) continue;
        /* clearly closer to its own crossing than to the other one, so it never reads as the other's */
        if (fig.vertices.some((W, wi) => wi !== g.v && (distToBox(W, box) < distToBox(V, box) * 1.2 + 6 || len(sub(c, W)) < len(sub(c, V)) + 10))) continue;
        best = { box, c, r };
        break;
      }
    }
    if (!best) { out.problems.push('value of ' + (i + 1)); continue; }
    if (best.r - rMin > 70 || len(sub(best.c, V)) > 112) out.problems.push('value far ' + (i + 1));
    occ.push(best.box);
    out.vals.push({ x: best.c[0], y: best.c[1], w, h, text, ask, col: marked[i] || 'hl', i });
  }
  order.filter((i) => !(i in marked) && showNum(i)).forEach(placeNumber);
  /* bounding box (maths coords), then flip to screen coords */
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const grow = (x, y, r = 0) => { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); };
  segs.forEach((s) => { grow(s.p[0], s.p[1], 2); grow(s.q[0], s.q[1], 2); });
  occ.forEach((o) => { grow(o.x0, o.y0); grow(o.x1, o.y1); });
  const PAD = 6;
  const vb = { x: x0 - PAD, y: -(y1 + PAD), w: x1 - x0 + 2 * PAD, h: y1 - y0 + 2 * PAD };
  const MAXW = 336, MAXH = 340;
  if (vb.w > MAXW) out.problems.push('too wide ' + Math.round(vb.w));
  if (vb.h > MAXH) out.problems.push('too tall ' + Math.round(vb.h));
  const S = (p) => [p[0], -p[1]];
  return {
    ok: out.problems.length === 0,
    problems: out.problems,
    vb,
    kind: fig.kind,
    lines: fig.lines.map((l) => ({ p: S(l.p), q: S(l.q), role: l.role })),
    vertices: fig.vertices.map(S),
    marks: out.marks.map((m) => ({ ...m, y: -m.y })),
    badges: out.badges.map((b) => ({ ...b, y: -b.y })),
    vals: out.vals.map((v) => ({ ...v, y: -v.y })),
    letters: out.letters.map((l) => ({ ...l, y: -l.y })),
    ticks: out.ticks.map((t) => ({ ...t, y: -t.y })),
  };
}

/* ───────── a figure in which angle `idx` measures `value` ───────── */
/**
 * kind: 'two' | 'par'. Builds random orientations until angle idx is `value`, and the labels in
 * `specOf(fig)` fit well (inside their angles, figure not too big). avoidCls: the previous figure's
 * orientation class, so two exercises in a row never look alike.
 */
export function figureFor(kind, idx, value, rng, specOf, avoidCls, maxTries = 400) {
  for (let tries = 0; tries < maxTries; tries++) {
    const phi = rng() < 0.5 ? value : 180 - value;
    const scale = tries < 200 ? 1 : 0.88;
    /* long expressions in a narrow angle between the parallels need more room: move the parallels apart */
    const wide = tries < maxTries / 3 ? 1 : tries < (2 * maxTries) / 3 ? 1.22 : 1.4;
    let fig, cls;
    if (kind === 'two') {
      const th = pickTheta(rng, avoidCls);
      cls = th.cls;
      fig = buildTwo(th.a, phi, { L: 108 * scale });
    } else {
      const al = pickAlpha(rng, avoidCls);
      cls = al.cls;
      fig = buildPar(al.a, phi, { d: 96 * scale * wide, E: (68 * scale) / wide, T: 50 * scale, flipNames: rng() < 0.5 });
    }
    if (Math.abs(fig.regions[idx].size - value) > 1e-6) continue;
    /* two lines: no line (almost) upright, so "∢1 = the top angle" is never in doubt */
    if (kind === 'two' && fig.lines.some((l) => { const a = norm360(angOf(l.q[0] - l.p[0], l.q[1] - l.p[1])) % 180; return Math.abs(a - 90) < 9; })) continue;
    fig.regions.forEach((g) => { g.val = Math.round(g.size); });
    const spec = specOf(fig);
    const lay = layoutFig(fig, spec);
    if (!lay.ok) continue;
    return { fig, lay, spec, cls };
  }
  throw new Error(`no figure for ${kind} idx=${idx} value=${value}`);
}

/* ───────── exercise generators (every one returns its figure, the task and the answer) ───────── */
const valStr = (v) => v + '°';
export function labelOf(fig, style, i) { return style === 'named' ? angleName(fig, i) : String(i + 1); }

/** numeric: one angle given, its partner asked (style 'num' = numbered angles, 'named' = letters). */
export function genNumeric(rel, style, rng = Math.random, avoid) {
  const pair = rpick(rng, PAIRS[rel]);
  const swap = rng() < 0.5;
  const givenIdx = swap ? pair[1] : pair[0], askIdx = swap ? pair[0] : pair[1];
  const v = niceAngle(rng);
  const kind = KIND_OF[rel];
  const specOf = () => ({ marked: { [givenIdx]: 'hl', [askIdx]: 'hl' }, values: { [givenIdx]: valStr(v), [askIdx]: '?' }, numbers: style === 'named' ? 'none' : 'all', names: style === 'named' });
  const F = figureFor(kind, givenIdx, v, rng, specOf, avoid);
  return { type: 'numeric', style, rel, rule: RULE[rel], kind, pair, givenIdx, askIdx, givenVal: v, askVal: F.fig.regions[askIdx].val, ...F, name: (i) => labelOf(F.fig, style, i) };
}

/** find all: one angle given, several angles asked (two lines: the other 3; parallels: the other crossing's 4, or all 7). */
export function genFindAll(kind, rng = Math.random, avoid, all7 = false) {
  const n = kind === 'two' ? 4 : 8;
  const givenIdx = rint(rng, 0, n - 1);
  const v = niceAngle(rng);
  let asked;
  if (kind === 'two' || all7) asked = [...Array(n).keys()].filter((i) => i !== givenIdx);
  else { const other = givenIdx < 4 ? 4 : 0; asked = [0, 1, 2, 3].map((k) => other + k); }
  const specOf = () => ({ marked: { [givenIdx]: 'hl' }, values: { [givenIdx]: valStr(v) }, numbers: 'all' });
  const F = figureFor(kind, givenIdx, v, rng, specOf, avoid);
  return { type: 'findall', style: 'num', kind, givenIdx, givenVal: v, asked, answers: asked.map((i) => F.fig.regions[i].val), ...F, name: (i) => String(i + 1) };
}

/**
 * Board #115 (Sulaiman: "we practise vertical angles here, don't ask about anything else"): the
 * "fill several" exercise inside a relation chapter asks ONLY angles that follow from that chapter's
 * relation. Every asked angle is the partner of a given angle (vertical: ∢1, ∢2 given → ∢3, ∢4;
 * adjacent: one angle → its two neighbours; parallels: one angle of two pairs → their partners).
 * When two angles are given they always differ (one acute, one obtuse), so neither is a hint.
 */
export function genRelationAll(rel, rng = Math.random, avoid) {
  const kind = KIND_OF[rel];
  let givens, asked, pairs;
  if (rel === 'adjacent') {
    const g = rint(rng, 0, 3);
    givens = [g];
    asked = [(g + 1) % 4, (g + 3) % 4];
    pairs = asked.map((a) => [g, a]);
  } else {
    for (;;) {
      const ps = PAIRS[rel].slice();
      const i = rint(rng, 0, ps.length - 1);
      let j = rint(rng, 0, ps.length - 2); if (j >= i) j++;
      pairs = [ps[i], ps[j]].map((p) => (rng() < 0.5 ? [p[1], p[0]] : p));
      givens = pairs.map((p) => p[0]);
      /* angles of equal parity are equal: give one of each */
      if (givens[0] % 2 !== givens[1] % 2) break;
    }
    asked = pairs.map((p) => p[1]);
  }
  const v = niceAngle(rng);
  const specOf = (fig) => ({ marked: Object.fromEntries(givens.map((g) => [g, 'hl'])), values: Object.fromEntries(givens.map((g) => [g, valStr(fig.regions[g].val)])), numbers: 'all' });
  const F = figureFor(kind, givens[0], v, rng, specOf, avoid);
  const gv = givens.map((g) => ({ idx: g, val: F.fig.regions[g].val }));
  return { type: 'findall', style: 'num', kind, rel, pairs, givens: gv, givenIdx: givens[0], givenVal: gv[0].val, asked, answers: asked.map((i) => F.fig.regions[i].val), ...F, name: (i) => String(i + 1) };
}

/** identify the relation of a marked pair in a parallels figure (style 'num' or 'named'). */
export function genIdentify(style, rng = Math.random, avoid, keys) {
  const key = rpick(rng, keys);
  const pair = key.split(',').map(Number);
  const v = niceAngle(rng);
  const specOf = () => ({ marked: { [pair[0]]: 'hl', [pair[1]]: 'hl' }, numbers: style === 'named' ? 'none' : 'all', names: style === 'named' });
  const F = figureFor('par', pair[0], v, rng, specOf, avoid);
  return { type: 'identify', style, pair, rel: relationOfPair(pair[0], pair[1]), ...F, name: (i) => labelOf(F.fig, style, i) };
}

/**
 * true / false: "∢a = 70°, so ∢b = 70°, because they are alternate angles". A false claim always names a
 * relation with the other rule, so its conclusion is wrong too (never "right number, wrong reason").
 */
export function genTrueFalse(rng = Math.random, avoid, keys) {
  const key = rpick(rng, keys);
  const pair = key.split(',').map(Number);
  const rel = relationOfPair(pair[0], pair[1]);
  const swap = rng() < 0.5;
  const givenIdx = swap ? pair[1] : pair[0], askIdx = swap ? pair[0] : pair[1];
  const v = niceAngle(rng);
  const truth = rng() < 0.5;
  const sameCrossing = Math.floor(pair[0] / 4) === Math.floor(pair[1] / 4);
  const pool = (sameCrossing ? ['vertical', 'adjacent'] : ['corresponding', 'alternate', 'cointerior']).filter((k) => RULE[k] !== RULE[rel]);
  const fallback = Object.keys(RULE).filter((k) => RULE[k] !== RULE[rel]);
  const claimRel = truth ? rel : rpick(rng, pool.length ? pool : fallback);
  const claimVal = RULE[claimRel] === 'equal' ? v : 180 - v;
  const specOf = () => ({ marked: { [givenIdx]: 'hl', [askIdx]: 'hl' }, values: { [givenIdx]: valStr(v) }, numbers: 'all' });
  const F = figureFor('par', givenIdx, v, rng, specOf, avoid);
  const actual = F.fig.regions[askIdx].val;
  return { type: 'truefalse', style: 'num', pair, rel, givenIdx, askIdx, givenVal: v, claimRel, claimVal, actualVal: actual, truth: claimVal === actual && claimRel === rel, ...F, name: (i) => String(i + 1) };
}

/** equation: the topic's generated expressions, drawn to scale (both angles equal their value at x0). */
export function eqFigure(kind, pair, expr1, expr2, style, rng = Math.random, avoid) {
  const fmt = (e) => { let s = e.a === 1 ? 'x' : e.a === -1 ? '-x' : e.a + 'x'; if (e.b > 0) s += ' + ' + e.b; else if (e.b < 0) s += ' - ' + -e.b; return `(${s})°`; };
  const specOf = () => ({ marked: { [pair[0]]: 'hl', [pair[1]]: 'hl' }, values: { [pair[0]]: fmt(expr1), [pair[1]]: fmt(expr2) }, numbers: style === 'named' ? 'none' : 'all', names: style === 'named' });
  const F = figureFor(kind, pair[0], expr1.val, rng, specOf, avoid, 160);
  return { ...F, style, name: (i) => labelOf(F.fig, style, i) };
}
/** an equation exercise with its figure: gen() is the topic's generator; when its expressions cannot be
    written inside their angles (a long "(3x - 23)°" in a narrow top angle), it draws new values. */
export function eqWithFigure(kind, gen, style, rng = Math.random, avoid) {
  for (;;) {
    const d = gen();
    try { return { ...d, ...eqFigure(kind, d.pair, d.expr1, d.expr2, style, rng, avoid) }; } catch (e) { /* new values */ }
  }
}

/** a seeded random source, for tests */
export function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
