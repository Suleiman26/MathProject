/* The story layer of the geometry kit (batch S1, look: fable-geo-look.md section 1): wall, ladder, trees … drawn FROM the exact figure
   and UNDER it, so the figure stays the exercise. Pure, no React, no words. Tests: node --test src/components/geo/ctx.test.mjs
   Every part, on a real figure: /dev/geoctx (samples: ./ctx-samples.js).

     const under = ctx(wall(['C', 'A'], { window: true }), ladder(['B', 'A']));      // once per card (a new function = a new layout)
     const { fig, h } = fit(figure, under);
     <GeoFig fig={fig} h={h} under={under} />      <CtxLegend chips={under.chips} />

   Rules: at most TWO parts; only what the story names; never tappable, never a state, never a number; on the OUTER side of the
   figure (inside: only tile, frame, tufts, path). Every part is an obstacle of the text placer. Under a story there is no body
   fill. Do not draw dashed extensions too.
   ONE DOOR for the height: a figure with `under` ALWAYS takes fig and h from fit(): const { fig, h, ok } = fit(figure, under). It picks
   136 … 288 and centres the picture with its context; the type's test asserts ok. h="snug" / "auto" are for figures without a story.
   More than one step or a long story: fit(figure, under, { max: 240 }) (or 200) and look at it on a phone with the keypad open.
   Only a figure that MOVES has its own fixed frame + pad + h instead (py-1-1-f), so that nothing rescales.
   Lengths of DIAGONALS (kite, rhombus, screen, park): never as a plain side text, it lands on the crossing or by a side. Use
   diagText(fig, ['A', 'C'], '90', { at: [0.6, 0.95] }): the number stands by its own diagonal, away from the crossing and the sides;
   test it with diagIssues(layout). If it cannot stand clear, the length goes into the text under the drawing.
   A part = f(names, options); names are points of the figure:
     wall([foot, top], { window, floor })   bricks behind an upright side, a little over its top.
                                             window: true = a window whose sill is the top point; the wall runs on around it, so
                                             leave 36px above the point (fig.frame). floor: { from: 'B', len } = a ground line that
                                             runs on from point B, away from the wall (len px, default 20)
     ground([a, b], { ends })               ground line past both ends, ticks only there (never under a measured side); ends: ['a']
     ladder([foot, top])                    the side is rail 1; rail 2 and the rungs stand outside it
     stepLadder([apex, footL, footR])       both sides are ladders, with a small top board
     pole([foot, top])                      a second line and a round cap: a post, a flagpole (the cable is the side itself)
     block([foot, top])                     the raised floor a ramp goes up to
     tufts([names])                         three tufts of grass inside, near the middle, clear of every line
     tile([corner, next, prev], { size })   ONE floor tile at true scale in a corner (size in the units of the figure)
     door([a, b], { at, w })                a door in a wall (plan view): leaf + swing. Its gap is cut by <CtxCuts> (CtxLegend.jsx)
     frame([names], { off })                a window frame: a second line inside
     kiteTail(point)                        a wavy tail with two bows, hanging from a point (give the figure room: 36px)
     trees([names], [corners])              a small tree outside each named corner
     path([a, b])                           a soft path under a line that is already in the figure
     road([a, b])                           a road along the outer side: its far edge and a dashed middle line
     screen([names], { base: [a, b] })      a screen's bezel and its stand under the side `base`
     mark(sample, word)                     draws nothing: a legend chip for a line of the figure itself ('line', 'helper')
   Every part takes { word }: with it the legend row gets a chip { sample, word }. */
import { add, sub, mul, dot, unit, dist, distPointSeg } from '../../topics/new/chapters/geometry/geo.js';
import { layout, lowestH } from './geo-core.js';

const r1 = (n) => Math.round(n * 10) / 10;
const P = (p) => `${r1(p[0])} ${r1(p[1])}`;
const line = (...pts) => `M${pts.map(P).join('L')}`;
const poly = (pts) => `${line(...pts)}Z`;
const edges = (pts, closed = true) => pts.slice(0, closed ? undefined : -1).map((p, i) => [p, pts[(i + 1) % pts.length]]);
const cross = (p, q) => p[0] * q[1] - p[1] * q[0];
const inside = (p, pts) => { let c = false; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c; }); return c; };

const GROUND = 20, TICK = 6, TICK_STEP = 8, WALL = 15, WALL_WIN = 32, BRICK = 10, RAIL = 8, RUNG = 16;
export const WINDOW = [19, 22];

/* the middle of the figure, to know which side of a line is outside */
const middle = (L) => { const c = L.polys.length ? L.polys.flatMap((g) => g.pts) : Object.values(L.pts); return mul(c.reduce(add, [0, 0]), 1 / c.length); };
/* a side a → b: its ends, direction and OUTER normal */
function sideOf(L, [na, nb]) {
  const a = L.pts[na], b = L.pts[nb], d = unit(sub(b, a));
  let n = [-d[1], d[0]];
  // outside = not in the polygon that has this side (a room with a missing corner: its middle may lie on the other side)
  const m = mul(add(a, b), 0.5), at = (k) => add(m, mul(n, k)), host = L.polys.map((g) => g.pts).find((q) => inside(at(2), q) !== inside(at(-2), q));
  if (host ? inside(at(2), host) : dot(n, sub(middle(L), a)) > 0) n = mul(n, -1);
  return { a, b, d, n, len: dist(a, b) };
}
/* a ground line from p along d with its ticks below; it stops at the edge of the view */
function floorBits(L, id, p, d, want) {
  const len = Math.max(0, Math.min(want, (d[0] > 0 ? L.W - 3 - p[0] : p[0] - 3) / Math.max(Math.abs(d[0]), 1e-6)));
  const down = [0, 1], q = add(p, mul(d, len));
  let t = '';
  if (len < 5) return [];
  for (let s = 4; s <= len - 1; s += TICK_STEP) { const o = add(p, mul(d, s)); t += line(o, add(o, [-TICK * 0.7, TICK * 0.7])); }
  const lo = mul(down, TICK * 0.7);
  return [
    { id: `${id}-t`, d: t, cls: 'gcx-thin', segs: [[add(p, lo), add(q, lo)]] },
    { id, d: line(p, q), cls: 'gcx-firm', segs: [[p, q]] },
  ];
}

const part = (sample, opt, draw) => { const f = (L) => draw(L); f.chip = opt && opt.word ? { sample, word: opt.word } : null; return f; };

/* brick joints in a band along d (length len, width w towards n), the first course on the ground at a; hole = [t0, t1, k0, k1] */
function bricks(a, d, n, len, w, hole) {
  const at = (t, k) => add(add(a, mul(d, t)), mul(n, k)), [h0, h1, k0, k1] = hole || [len, len, 0, 0];
  let out = '', row = 0;
  for (let t = 0; t < len - 3; t += BRICK, row++) {
    const top = Math.min(t + BRICK, len);
    if (top < len - 2.5) out += top > h0 - 2 && top < h1 + 2 ? line(at(top, 0), at(top, k0)) + line(at(top, k1), at(top, w)) : line(at(top, 0), at(top, w));
    if (top <= h0 + 0.5 || t >= h1 - 0.5) for (const k of w > 20 ? (row % 2 ? [0.25, 0.75] : [0.5]) : [row % 2 ? 0.3 : 0.7]) out += line(at(t, w * k), at(top, w * k));
  }
  return out;
}
export const wall = (s, opt = {}) => part('wall', opt, (L) => {
  const { a, b, d, n, len } = sideOf(L, s), win = !!opt.window, H = WINDOW[1];
  const w = win ? WALL_WIN : WALL, over = win ? H + 10 : 12, end = add(b, mul(d, over)), box = [a, end, add(end, mul(n, w)), add(a, mul(n, w))];
  const k0 = (w - WINDOW[0]) / 2, k1 = k0 + WINDOW[0];
  const out = [{ id: 'wall-b', d: poly(box), cls: 'gcx-solid', segs: [] },
    { id: 'wall', d: bricks(a, d, n, len + over, w, win ? [len, len + H, k0 - 1, k1 + 1] : null), cls: 'gcx-brick', body: box, segs: [...edges(box), [add(a, mul(n, w / 2)), add(end, mul(n, w / 2))]] },
    { id: 'wall-e', d: line(b, end, box[2], box[3], a), cls: 'gcx-firm', segs: [] }];
  if (win) {                                               // the sill stands at the exact height, and reaches the ladder
    const at = (t, k) => add(add(b, mul(d, t)), mul(n, k));
    out.push({ id: 'win', d: poly([at(0, k0), at(H, k0), at(H, k1), at(0, k1)]), cls: 'gcx-win', segs: [] });
    out.push({ id: 'win-x', d: line(at(0, w / 2), at(H, w / 2)) + line(at(H * 0.55, k0), at(H * 0.55, k1)), cls: 'gcx-soft', segs: [] });
    out.push({ id: 'sill', d: line(b, at(0, w)), cls: 'gcx-sill', segs: [] });
  }
  if (opt.floor) { const f = L.pts[opt.floor.from], dir = [Math.sign(f[0] - a[0]) || 1, 0]; out.push(...floorBits(L, 'floor', f, dir, opt.floor.len || GROUND)); }
  return out;
});

export const ground = (s, opt = {}) => part('ground', opt, (L) => {
  const { a, b, d } = sideOf(L, s), ends = opt.ends || s;
  return [
    ...(ends.includes(s[0]) ? floorBits(L, 'gr-a', a, mul(d, -1), GROUND) : []),
    ...(ends.includes(s[1]) ? floorBits(L, 'gr-b', b, d, GROUND) : []),
  ];
});

/* rail 2 and the rungs of the side foot → top; the far end stops square to the top, the near end stands on the ground */
function rails(L, id, foot, top) {
  const { a, b, d, n, len } = sideOf(L, [foot, top]);
  const up = Math.max(0.35, Math.abs(d[1])), drop = (RAIL * Math.max(0, -n[1])) / up;      // how far rail 2 runs on to reach the ground
  const f = add(add(a, mul(n, RAIL)), mul(d, -drop)), t = add(b, mul(n, RAIL));
  let rung = '';
  const k = 2 * Math.max(2, Math.round(len / RUNG / 2)), gap = len / k;
  for (let i = 0; i < k; i++) { const o = add(a, mul(d, gap * (i + 0.5))); rung += line(o, add(o, mul(n, RAIL))); }
  return { n, f, t, bits: [{ id: `${id}-r`, d: rung, cls: 'gcx-firm', segs: [] }, { id, d: line(f, t), cls: 'gcx-firm', segs: [[f, t]] }] };
}
export const ladder = ([foot, top], opt = {}) => part('ladder', opt, (L) => rails(L, 'lad', foot, top).bits);

export const stepLadder = ([apex, l, r], opt = {}) => part('ladder', opt, (L) => {
  const A = rails(L, 'la', l, apex), B = rails(L, 'lb', r, apex), out = Math.sign(A.t[0] - B.t[0]) || -1;
  const y = Math.min(A.t[1], B.t[1]), p = [A.t[0] + 3 * out, y], q = [B.t[0] - 3 * out, y];
  return [...A.bits, ...B.bits, { id: 'board', d: line(p, q), cls: 'gcx-board', segs: [[p, q]] }];
});

export const pole = (s, opt = {}) => part('pole', opt, (L) => {
  const { a, b, d, n } = sideOf(L, s), w = 5, top = add(b, mul(d, 3)), c = add(top, add(mul(n, w / 2), mul(d, 2.5)));
  const p = add(a, mul(n, w)), q = add(top, mul(n, w));
  return [
    { id: 'pole', d: line(p, q, top, b), cls: 'gcx-firm', segs: [[p, q], [q, top]] },
    { id: 'cap', d: `M${P([c[0] - 3, c[1]])}a3 3 0 1 0 6 0a3 3 0 1 0 -6 0`, cls: 'gcx-dot', segs: [[c, add(c, mul(d, 3))]] },
  ];
});

export const block = (s, opt = {}) => part('block', opt, (L) => {
  const { a, b, n } = sideOf(L, s), w = opt.w || 18, p = add(b, mul(n, w)), q = add(a, mul(n, w));
  return [
    { id: 'blk-b', d: poly([b, p, q, a]), cls: 'gcx-solid', body: [b, p, q, a], segs: [] },
    // its middle line is an obstacle too: the height's number stands beside the block, never on it
    { id: 'blk', d: line(b, p, q, a), cls: 'gcx-firm', segs: [[b, p], [p, q], [q, a], [add(b, mul(n, w / 2)), add(a, mul(n, w / 2))]] },
  ];
});

/* a tuft: blades that rise from a short base and bend outwards [start x, bend x, bend y, tip x, tip y] */
const TUFT = [[-2, -2.5, -5, -7, -7], [-0.8, -1.5, -6, -2.6, -11], [0.8, 1.2, -5, 2.8, -9.5], [2, 2.5, -4, 7, -6]];
export const tufts = (names, opt = {}) => part('tuft', opt, (L) => {
  const pts = names.map((n) => L.pts[n]), c = mul(pts.reduce(add, [0, 0]), 1 / pts.length), put = [];
  const free = (p, air) => inside(p, pts) && [...L.obs, ...edges(pts).map(([a, b]) => ({ a, b }))].every((o) => distPointSeg([p[0], p[1] - 5], o.a, o.b) > air) && put.every((q) => dist(p, q) > 28);
  for (const air of [16, 12, 9]) for (const R of [0, 14, 22, 30, 38, 48, 60]) for (let i = 0; i < 12 && put.length < 3; i++) {
    const t = (i * 5 * Math.PI) / 6 + 0.5, p = [c[0] + R * Math.cos(t), c[1] + R * Math.sin(t) * 0.8];
    if (free(p, air)) put.push(p);
  }
  return put.map((p, i) => ({ id: `tuft${i}`, d: TUFT.map(([x, bx, by, tx, ty]) => `M${P([p[0] + x, p[1]])}Q${P([p[0] + bx, p[1] + by])} ${P([p[0] + tx, p[1] + ty])}`).join(''), cls: 'gcx-line', segs: [[[p[0] - 7, p[1] - 6], [p[0] + 7, p[1] - 6]], [p, [p[0], p[1] - 11]]], in: true }));
});

export const tile = ([v, a, b], opt = {}) => part('tile', opt, (L) => {
  const o = L.pts[v], s = opt.size * L.s, u = mul(unit(sub(L.pts[a], o)), s), w = mul(unit(sub(L.pts[b], o)), s);
  const q = [add(o, u), add(add(o, u), w), add(o, w)];
  return [{ id: 'tile', d: poly([o, ...q]), cls: 'gcx-tile', segs: [[q[0], q[1]], [q[1], q[2]]], in: true }];
});

/** where a door stands: [hinge, latch] on the wall (screen) */
const doorAt = (L, s, opt) => { const g = sideOf(L, s), w = opt.w || 20, at = add(g.a, mul(g.d, (opt.at ?? 0.5) * g.len - w / 2)); return { ...g, w, p: at, q: add(at, mul(g.d, w)) }; };
export const door = (s, opt = {}) => {
  const f = part('door', opt, (L) => {
    const { p, q, n, d, w } = doorAt(L, s, opt), tip = add(p, mul(n, w));
    return [
      { id: 'leaf', d: line(p, tip), cls: 'gcx-firm', segs: [[p, tip]] },
      { id: 'swing', d: `M${P(tip)}A${w} ${w} 0 0 ${cross(n, d) > 0 ? 1 : 0} ${P(q)}`, cls: 'gcx-thin', segs: [[tip, add(p, mul(add(n, d), w * 0.72))], [add(p, mul(add(n, d), w * 0.72)), q]] },
    ];
  });
  f.cuts = (L) => { const { p, q } = doorAt(L, s, opt); return [[p, q]]; };
  return f;
};

export const frame = (names, opt = {}) => part('frame', opt, (L) => {
  const pts = names.map((n) => L.pts[n]), k = opt.off || 5, m = mul(pts.reduce(add, [0, 0]), 1 / pts.length);
  const off = pts.map((p, i) => { const q = pts[(i + 1) % pts.length], d = unit(sub(q, p)); let n = [-d[1], d[0]]; if (dot(n, sub(m, p)) < 0) n = mul(n, -1); return { p: add(p, mul(n, k)), d }; });
  const q = off.map((g, i) => { const h = off[(i + pts.length - 1) % pts.length], t = cross(sub(h.p, g.p), h.d) / cross(g.d, h.d); return add(g.p, mul(g.d, t)); });
  return [{ id: 'frame', d: poly(q), cls: 'gcx-line', segs: edges(q), in: true }];
});

export const kiteTail = (name, opt = {}) => part('tail', opt, (L) => {
  const o = L.pts[name], k = opt.flip ? -1 : 1, at = (x, y) => [o[0] + k * x, o[1] + y];
  // one smooth wave, straight down at the kite; the bows sit where it swings (level, so they stay clean at 1:1)
  const pts = [at(0, 0), at(5, 11), at(1, 22), at(8, 34)], bow = ([x, y]) => `M${P([x, y])}l-5.5 -3v6zM${P([x, y])}l5.5 -3v6z`;
  return [
    { id: 'tail', d: `M${P(pts[0])}C${P(at(0, 5))} ${P(at(5, 6))} ${P(pts[1])}S${P(at(0, 16))} ${P(pts[2])}S${P(at(4, 33))} ${P(pts[3])}`, cls: 'gcx-line', segs: edges(pts, false) },
    { id: 'bows', d: bow(pts[1]) + bow(pts[2]), cls: 'gcx-bow', segs: [pts[1], pts[2]].map((p) => [[p[0] - 6, p[1]], [p[0] + 6, p[1]]]) },
  ];
});

/* a crown of three round bumps on a short trunk */
export const trees = (names, corners, opt = {}) => part('tree', opt, (L) => {
  const c = mul(names.map((n) => L.pts[n]).reduce(add, [0, 0]), 1 / names.length);
  return corners.map((k, i) => {
    const p = L.pts[k], sx = Math.sign(p[0] - c[0]) || 1, sy = Math.sign(p[1] - c[1]) || 1;
    const x = p[0] + sx * 17, y = p[1] + (sy < 0 ? 5 : -3);                             // beside the corner; (x, y) = where the trunk meets the crown
    return { id: `tree${i}`, d: `M${P([x - 5, y])}a5 5 0 0 1 -1.5 -9.6a6.8 6.8 0 0 1 13 0a5 5 0 0 1 -1.500 9.6zM${P([x, y])}v9`.replace('-1.500', '-1.5'), cls: 'gcx-line',
      segs: [[[x - 10, y - 5], [x + 10, y - 5]], [[x, y - 15], [x, y + 9]], [[x - 6, y - 11], [x + 6, y - 11]], [[x - 7, y], [x + 7, y]]] };
  });
});

/* a polygon cut to a convex one (Sutherland–Hodgman) */
function clip(pts, by) {
  const m = mul(by.reduce(add, [0, 0]), 1 / by.length);
  return edges(by).reduce((cur, [p, q]) => {
    const e = sub(q, p), side = (x) => cross(e, sub(x, p)) * Math.sign(cross(e, sub(m, p)));
    return cur.flatMap((x, i) => {
      const y = cur[(i + 1) % cur.length], sx = side(x), sy = side(y), out = sx >= 0 ? [x] : [];
      if ((sx > 0 && sy < 0) || (sx < 0 && sy > 0)) out.push(add(x, mul(sub(y, x), sx / (sx - sy))));
      return out;
    });
  }, pts);
}
export const path = (s, opt = {}) => part('path', opt, (L) => {
  const { a, b, n } = sideOf(L, s), k = mul(n, 5.5), strip = [add(a, k), add(b, k), sub(b, k), sub(a, k)];
  return [{ id: 'path', d: poly(L.polys.length ? clip(strip, L.polys[0].pts) : strip), cls: 'gcx-path', segs: [[strip[0], strip[1]], [strip[3], strip[2]]], in: true }];
});

export const road = (s, opt = {}) => part('road', opt, (L) => {
  const { a, b, d, n } = sideOf(L, s), w = 18, p = sub(a, mul(d, 14)), q = add(b, mul(d, 14)), at = (x, k) => add(x, mul(n, k));
  return [
    { id: 'road-m', d: line(at(p, w / 2), at(q, w / 2)), cls: 'gcx-dash', segs: [] },
    { id: 'road', d: line(at(p, w), at(q, w)) + line(p, a) + line(b, q), cls: 'gcx-firm', segs: [[at(p, w), at(q, w)], [p, a], [b, q]] },
  ];
});

export const screen = (names, opt = {}) => part('screen', opt, (L) => {
  const pts = names.map((n) => L.pts[n]), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), k = 6, r = 6;
  const x0 = Math.min(...xs) - k, x1 = Math.max(...xs) + k, y0 = Math.min(...ys) - k, y1 = Math.max(...ys) + k, m = (x0 + x1) / 2;
  const box = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  return [
    { id: 'bezel', d: `M${P([x0 + r, y0])}H${r1(x1 - r)}a${r} ${r} 0 0 1 ${r} ${r}V${r1(y1 - r)}a${r} ${r} 0 0 1 ${-r} ${r}H${r1(x0 + r)}a${r} ${r} 0 0 1 ${-r} ${-r}V${r1(y0 + r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`, cls: 'gcx-firm', segs: edges(box) },
    { id: 'stand', d: `M${P([m - 6, y1])}v9M${P([m + 6, y1])}v9M${P([m - 20, y1 + 9])}h40`, cls: 'gcx-firm', segs: [[[m - 6, y1], [m - 6, y1 + 9]], [[m + 6, y1], [m + 6, y1 + 9]], [[m - 20, y1 + 9], [m + 20, y1 + 9]]] },
  ];
});

/** a legend chip for a line of the figure itself; draws nothing and does not count as a part */
export const mark = (sample, word) => { const f = () => []; f.chip = { sample, word }; f.none = true; return f; };

export const MAX_PARTS = 2;
/** parts → one stable function for GeoFig `under`, with .chips for <CtxLegend> and .cuts for <CtxCuts> */
export function ctx(...parts) {
  if (parts.filter((p) => !p.none).length > MAX_PARTS) throw new Error(`ctx: at most ${MAX_PARTS} parts`);
  const under = (L) => parts.flatMap((p) => p(L)).filter((u) => u.d);
  under.chips = parts.map((p) => p.chip).filter(Boolean);
  under.cuts = (L) => parts.flatMap((p) => (p.cuts ? p.cuts(L) : []));
  return under;
}

/** The length of a DIAGONAL (or any whole line that another line crosses): its number stands beside its own line, in the part `at`
    = [from, to] of the way a → b, so away from the crossing and from the sides. → the figure with the number; its part id (states,
    veil) is diagId(a, b). side: 'in' = towards the middle of the figure. Check it in the test with diagIssues(L). */
export const diagId = (a, b) => `s:${[`_${a}${b}1`, `_${a}${b}2`].sort().join('')}`;
export function diagText(fig, [a, b], text, { at = [0.6, 0.95], side } = {}) {
  const p = fig.points[a], v = sub(fig.points[b], p), n = [`_${a}${b}1`, `_${a}${b}2`];
  return { ...fig, points: { ...fig.points, [n[0]]: add(p, mul(v, at[0])), [n[1]]: add(p, mul(v, at[1])) }, hide: [...(fig.hide || []), ...n],
    sides: [...(fig.sides || []), { a: n[0], b: n[1], value: String(text), ...(side ? { side } : {}) }] };
}
/** diagonal numbers that can be read as something else: nearer than 7px to another line, or not nearest to their own ([] = fine) */
export function diagIssues(L) {
  const out = [], gap = (t, g) => { let m = Infinity; for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) m = Math.min(m, distPointSeg([t.x + (x * t.w) / 2, t.y + (y * t.h) / 2], g.a, g.b)); return m; };
  for (const t of L.texts) {
    if (!/^s:_/.test(t.for)) continue;
    const names = t.for.slice(3, -1).split('_')[0].slice(0, -1), A = L.pts[names[0]], B = L.pts[names[1]];
    // its own line may be drawn in two halves through the crossing point
    const own = L.lines.filter((g) => distPointSeg(g.a, A, B) < 0.6 && distPointSeg(g.b, A, B) < 0.6), mine = Math.min(Infinity, ...own.map((g) => gap(t, g)));
    for (const g of L.lines) if (!own.includes(g)) { const d = gap(t, g); if (d < 7 || d < mine + 1) out.push(`"${t.text}" of ${names} stands near ${g.id} (${r1(d)})`); }
  }
  return out;
}
/** The stage that fits a story figure: { fig, h, ok } (ok = every text and part is clear: assert it in the type's test) with h = the lowest of 136 / 168 / 200 / 240 / 288 that draws it (almost) as big, and the
    picture centred WITH its context and numbers. max = 240 where the card is long. Not for a live figure (that one needs its own fixed frame + pad). */
export function fit(fig, under, { max = 288 } = {}) {
  const raw = Object.values(fig.points);
  const centred = (H) => {
    let f = fig;
    for (let k = 0; k < 4; k++) {
      const L = layout(f, { H, under }), xs = [], ys = [];
      for (const p of [...L.lines.flatMap((g) => [g.a, g.b]), ...L.under.flatMap((u) => u.segs.flat())]) { xs.push(p[0]); ys.push(p[1]); }
      for (const t of L.texts) { xs.push(t.x - t.w / 2, t.x + t.w / 2); ys.push(t.y - t.h / 2, t.y + t.h / 2); }
      const off = [Math.min(...xs) + Math.max(...xs) - L.W, Math.min(...ys) + Math.max(...ys) - H];      // > 0: too far right / down
      if (Math.abs(off[0]) < 3 && Math.abs(off[1]) < 3) break;
      const all = [...raw, ...(f.frame || [])], X = all.map((p) => p[0]), Y = all.map((p) => p[1]), u = [off[0] / L.s, off[1] / L.s];
      f = { ...f, frame: [[Math.min(...X) - Math.max(0, -u[0]), Math.min(...Y) - Math.max(0, u[1])], [Math.max(...X) + Math.max(0, u[0]), Math.max(...Y) + Math.max(0, -u[1])]] };
    }
    return { fig: f, h: H, ...(({ s, errors, ...L }) => ({ s, ok: !errors.length && !ctxIssues({ s, errors, ...L }, under).length }))(layout(f, { H, under })) };
  };
  const big = centred(lowestH(max, () => false));             // the highest stage allowed; the choice itself is geo-core's (one door)
  let out = big;
  lowestH(max, (H) => { if (layout(fig, { H, under }).s < 0.9 * big.s) return false; const c = centred(H); if (!c.ok || c.s < 0.97 * big.s) return false; out = c; return true; });
  return { fig: out.fig, h: out.h, ok: out.ok };
}

/** what is wrong with a story layer (tests, [] = fine): outside the view, or inside the figure though it is an outer part */
export function ctxIssues(L, under) {
  const out = [], bodies = L.polys.map((g) => g.pts);
  for (const u of under(L)) {
    if (u.body) for (const t of L.texts) for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) if (inside([t.x + (x * t.w) / 2, t.y + (y * t.h) / 2], u.body)) { out.push(`"${t.text}" stands on ${u.id}`); break; }
    for (const [a, b] of u.segs) {
      for (const p of [a, b]) if (p[0] < 1 || p[1] < 1 || p[0] > L.W - 1 || p[1] > L.H - 1) out.push(`${u.id} leaves the view (${P(p)})`);
      if (u.in) continue;
      for (let i = 1; i < 12; i++) { const p = add(a, mul(sub(b, a), i / 12)); if (bodies.some((q) => inside(p, q) && edges(q).every(([s, t]) => distPointSeg(p, s, t) > 0.6))) { out.push(`${u.id} inside the figure`); break; } }
    }
    if (/NaN|undefined/.test(u.d)) out.push(`${u.id} broken path`);
  }
  return out;
}
