/* The illustrated stories of the right triangles (tri-3-1-c "מי היתר בסיפור?", tri-3-2-c "כמה שקיות דשן?"): WHERE every thing of a scene
   stands, in screen pixels, made from the exact figure. The figure stays the exercise: its lines, right angle and numbers are drawn on top by
   GeoFig, and nothing here ever moves them. Pure, no React; the drawing itself: ./Scenes.jsx, colours: src/styles/qt-tri-scenes.css.
     const under = sceneUnder(kind, [r, p, q]);        // what the numbers and letters must keep clear of (as in components/geo/ctx.js)
     <GeoFig fig={fig} h={h} under={under} scene={sceneOf(kind, [r, p, q])} />
   r = the right angle; p = the end of the upright leg, q = the end of the other one (side views). Tests: ./a6-stories.test.mjs */

/** the pictures: [file, width : height] (public/topics/triangles, sources and cut.py in design/triangles-scenes) */
export const PICS = { bag: 202 / 240, turf: 304 / 220, soil: 202 / 240, paint: 192 / 240, roses: 210 / 200, flowers: 188 / 200, 'tree-top': 187 / 180, zip: 195 / 240, skate: 211 / 240, toolbox: 204 / 160 };
export const picSrc = (name) => `/topics/triangles/${name}.webp`;

/** a box [x, y, w, h] as obstacles: its four sides + a cross */
export const boxSegs = ([x, y, w, h]) => [[[x, y], [x + w, y]], [[x + w, y], [x + w, y + h]], [[x + w, y + h], [x, y + h]], [[x, y + h], [x, y]], [[x, y + h / 2], [x + w, y + h / 2]], [[x + w / 2, y], [x + w / 2, y + h]]];
const bounds = (pts) => { const X = pts.map((p) => p[0]), Y = pts.map((p) => p[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; };
/** the three sides of a triangle as [outer normal x, y, distance]: a point's nx·x + ny·y − c is its way out over that side */
const sidesOf = (pts) => pts.map((a, i) => { const b = pts[(i + 1) % 3], o = pts[(i + 2) % 3], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let n = [(a[1] - b[1]) / l, (b[0] - a[0]) / l]; if (n[0] * (o[0] - a[0]) + n[1] * (o[1] - a[1]) > 0) n = [-n[0], -n[1]]; return [n[0], n[1], n[0] * a[0] + n[1] * a[1]]; });
/** how far a box is OUTSIDE the triangle (the widest gap between them along any side), and how deep it lies INSIDE */
const outBy = (S, [x, y, w, h]) => Math.max(...S.map(([a, b, c]) => a * (a > 0 ? x : x + w) + b * (b > 0 ? y : y + h) - c));
const inBy = (S, [x, y, w, h]) => Math.min(...S.map(([a, b, c]) => c - a * (a > 0 ? x + w : x) - b * (b > 0 ? y + h : y)));
const boxGap = (o, [x, y, w, h]) => Math.max(o[0] - x - w, x - o[0] - o[2], o[1] - y - h, y - o[1] - o[3]);

/** the empty place beside the triangle, inside its own frame (so the triangle stays as large as it can): the picture stands where the air
    around it is largest, never nearer than `air` to a side. → box or null */
export function beside(pts, pic, heights, { air = 19, taken = [], grow = 4 } = {}) {
  const [x0, y0, x1, y1] = bounds(pts), S = sidesOf(pts);
  for (const h of heights) {
    const w = h * PICS[pic]; let best = null;
    for (let x = x0 - grow; x + w <= x1 + grow; x += 3) for (let y = y0 - grow; y + h <= y1 + grow; y += 3) {
      const b = [x, y, w, h], g = outBy(S, b);
      if (g < air || (best && g <= best.g + 1e-6) || taken.some((o) => boxGap(o, b) < 6) || pts.some((p) => boxGap([p[0], p[1], 0, 0], b) < 14)) continue;
      best = { g, b };
    }
    if (best) return best.b;
  }
  return null;
}
/** plants inside the triangle: as many as fit in the largest size that gives at least `min` of them, in rows, clear of the sides and the right angle */
export function planted(pts, pic, sizes, { min = 6, max = 12, edge = 4 } = {}) {
  const [x0, y0, x1, y1] = bounds(pts), S = sidesOf(pts); let last = [];
  for (const h of sizes) {
    const w = h * PICS[pic]; let best = [];
    for (let ox = 0; ox < w; ox += 4) for (let oy = 0; oy < h; oy += 4) {
      const put = []; let row = 0;
      for (let y = y0 + oy; y + h <= y1; y += h * 1.02, row++) for (let x = x0 + ox - (row % 2 ? w * 0.52 : 0); x + w <= x1; x += w * 1.08) {
        const b = [x, y, w, h];
        if (inBy(S, b) >= edge && boxGap([pts[0][0], pts[0][1], 0, 0], b) >= 16) put.push(b);
      }
      if (put.length > best.length) best = put;
    }
    if (best.length >= min) return best.slice(0, max);
    if (best.length > last.length) last = best;
  }
  return last;
}

/* ── the scenes ── */
const base = (L, [r, p, q]) => { const R = L.pts[r], P = L.pts[p], Q = L.pts[q], dx = Math.sign(Q[0] - R[0]) || 1; return { R, P, Q, dx, out: -dx, up: R[1] - P[1], w: Math.abs(Q[0] - R[0]), len: Math.hypot(Q[0] - P[0], Q[1] - P[1]) }; };
const along = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const PLACE = {
  cable(L, n) {
    const g = base(L, n), pole = 7, x = g.R[0] + g.out * pole, fw = 38, fh = 24, top = g.P[1] - 1;
    const flag = [g.out > 0 ? x : x - fw, top + 2, fw, fh];
    return { ...g, pole, flag, obs: [
      { id: 'pole', segs: [[[x, g.R[1]], [x, top - 7]], [[g.R[0], top - 7], [x, top - 7]]] }, { id: 'flag', segs: boxSegs(flag) },
      { id: 'peg', segs: [[[g.Q[0] + g.dx * 9, g.Q[1] - 6], [g.Q[0] + g.dx * 9, g.Q[1] + 9]]] }] };
  },
  ladder(L, n) {
    const g = base(L, n), u = [(g.P[0] - g.Q[0]) / g.len, (g.P[1] - g.Q[1]) / g.len], rail = 11;
    let nrm = [-u[1], u[0]]; if (nrm[0] * g.dx < 0) nrm = [-nrm[0], -nrm[1]];                         // away from the wall
    const o = (p, k, t = 0) => [p[0] + nrm[0] * k + u[0] * t, p[1] + nrm[1] * k + u[1] * t], drop = (nrm[1] * rail) / u[1];    // rail 2 runs on to the floor (nrm points up)
    const foot = o(g.Q, rail, -Math.abs(drop)), top = o(g.P, rail), steps = 2 * Math.max(3, Math.round(g.len / 30));
    const rungs = Array.from({ length: steps }, (_, i) => { const c = along(g.Q, g.P, (i + 0.6) / steps); return [c, o(c, rail)]; });
    const th = 30, tw = th * PICS.toolbox, bx = foot[0] + g.dx * 10, box = [g.dx > 0 ? bx : bx - tw, g.R[1] - th, tw, th];
    const wx = g.R[0] + g.out * 34;
    return { ...g, nrm, rail, foot, top, rungs, box, obs: [
      { id: 'ladder', segs: [[foot, top]] }, { id: 'toolbox', segs: boxSegs(box) },
      { id: 'wall', body: [[g.R[0], g.R[1]], [wx, g.R[1]], [wx, g.P[1] - 14], [g.R[0], g.P[1] - 14]], segs: [8, 21, 34].map((k) => [[g.R[0] + g.out * k, g.R[1]], [g.R[0] + g.out * k, g.P[1] - 14]]) }] };
  },
  ramp(L, n) {
    const g = base(L, n), t = 0.44, c = along(g.Q, g.P, t), h = 58, w = h * PICS.skate, deg = (Math.atan2(g.P[1] - g.Q[1], (g.P[0] - g.Q[0]) * g.out) * 180) / Math.PI;   // rises towards the stage
    const u = [(g.P[0] - g.Q[0]) / g.len, (g.P[1] - g.Q[1]) / g.len], nn = [u[1] * g.out, -u[0] * g.out], at = (a, k) => [c[0] + u[0] * a + nn[0] * k, c[1] + u[1] * a + nn[1] * k];
    const q = [at(-w / 2 + 6, 1), at(w / 2 - 6, 1), at(w / 2, h * 0.7), at(w / 4, h), at(-w / 4, h), at(-w / 2, h * 0.7)], bw = 46, bx = g.R[0] + g.out * bw;
    return { ...g, kid: { c, h, w, deg, flip: g.out < 0 }, bw, obs: [
      { id: 'kid', segs: [...q.map((p, i) => [p, q[(i + 1) % q.length]]), [q[0], q[3]], [q[1], q[4]], [q[2], q[5]]] },
      { id: 'stage', body: [[g.R[0], g.R[1]], [bx, g.R[1]], [bx, g.P[1]], [g.R[0], g.P[1]]], segs: [8, 20, 33, bw].map((k) => [[g.R[0] + g.out * k, g.R[1]], [g.R[0] + g.out * k, g.P[1]]]) }] };
  },
  zip(L, n) {
    const g = base(L, n), tw = 34, x = g.R[0] + g.out * tw, t = 0.36, c = along(g.P, g.Q, t), h = Math.min(62, (g.R[1] - c[1]) - 9), w = h * PICS.zip, k = 0.585;
    const box = [c[0] - (g.dx > 0 ? k : 1 - k) * w, c[1] - h * 0.05, w, h];
    return { ...g, tw, kid: { box, flip: g.dx < 0 }, obs: [
      { id: 'tower', body: [[g.R[0], g.R[1]], [x, g.R[1]], [x, g.P[1]], [g.R[0], g.P[1]]], segs: [[[x, g.R[1]], [x, g.P[1] - 19]], [[g.R[0], g.P[1] - 19], [x, g.P[1] - 19]], [[g.R[0] + g.out * 8, g.R[1]], [g.R[0] + g.out * 8, g.P[1]]], [[g.R[0] + g.out * 21, g.R[1]], [g.R[0] + g.out * 21, g.P[1]]]] },
      { id: 'kid', in: true, segs: boxSegs([box[0], box[1] + 8, w, h - 8]) }, { id: 'mat', segs: [[[g.Q[0], g.Q[1] - 3], [g.Q[0] + g.dx * 26, g.Q[1] - 3]]] }] };
  },
  yard(L, n) {
    const g = base(L, n), S = [g.Q[0], g.P[1]], pts = [S, g.P, g.Q], cw = g.w * 0.4, ch = Math.min(g.up * 0.4, cw * 0.62), sy = Math.sign(g.R[1] - g.P[1]);
    const court = [S[0] - (g.dx > 0 ? cw + 9 : -9), S[1] + (sy > 0 ? 9 : -9 - ch), cw, ch];
    const c = [(g.R[0] + S[0]) / 2, (g.R[1] + S[1]) / 2], tops = [g.P, g.Q, S].map((k) => { const ax = Math.sign(k[0] - c[0]), ay = Math.sign(k[1] - c[1]); return [k[0] + ax * 14 - 11.5, k[1] + ay * 5 - 11, 23, 22]; });
    return { ...g, S, pts, court, tops, obs: [{ id: 'court', in: true, segs: boxSegs(court) }, ...tops.map((b, i) => ({ id: `tree${i}`, segs: boxSegs(b) })), { id: 'way', in: true, segs: [-6, 6].map((k) => { const d = [(g.Q[0] - g.P[0]) / g.len, (g.Q[1] - g.P[1]) / g.len], m = [-d[1] * k, d[0] * k]; return [along(g.P, g.Q, 0.08), along(g.P, g.Q, 0.92)].map((p) => [p[0] + m[0], p[1] + m[1]]); }) }] };
  },
  park(L, n) {
    const pts = n.map((k) => L.pts[k]), out = [];
    for (const [pic, hs] of [['tree-top', [46, 40, 34, 28]], ['tree-top', [36, 30, 25]], ['tree-top', [28, 23, 19]]]) { const b = beside(pts, pic, hs, { air: 15, taken: out }); if (b) out.push(b); }
    const grown = planted(pts, 'flowers', [27], { min: 1, max: 3, edge: 13 });
    return { pts, tops: out, grown: grown.map((b) => ({ box: b, pic: 'flowers' })), obs: [...out.map((b, i) => ({ id: `tree${i}`, segs: boxSegs(b) })), ...grown.map((b, i) => ({ id: `plant${i}`, in: true, segs: boxSegs(b) }))] };
  },
  bags: (L, n) => plot(L, n, 'bag', 'roses', [40, 37, 34, 31, 28, 25]),
  soil: (L, n) => plot(L, n, 'soil', 'flowers', [40, 37, 34, 31, 28, 25]),
  rolls: (L, n) => plot(L, n, 'turf', null, []),
  paint(L, n) {
    const g = base(L, n), low = [g.P, g.Q].find((p) => Math.abs(p[1] - g.R[1]) < 0.5), dx = Math.sign(low[0] - g.R[0]), h = 50, w = h * PICS.paint, x = low[0] + dx * 19;
    const can = [dx > 0 ? x : x - w, g.R[1] - h + 5, w, h];
    return { ...g, pts: [g.R, g.P, g.Q], can: { box: can, pic: 'paint', flip: dx < 0 }, obs: [{ id: 'can', segs: boxSegs(can) }] };
  },
};
function plot(L, n, thing, plant, sizes) {
  const pts = n.map((k) => L.pts[k]), box = beside(pts, thing, [78, 72, 66, 60, 54, 48, 43, 38, 34, 30]), grown = plant ? planted(pts, plant, sizes) : [];
  return { pts, thing: box && { box, pic: thing }, grown: grown.map((b) => ({ box: b, pic: plant })), obs: [...(box ? [{ id: 'thing', segs: boxSegs(box) }] : []), ...grown.map((b, i) => ({ id: `plant${i}`, in: true, segs: boxSegs(b) }))] };
}
/** the same scene is asked for many times (every layout, every drawing): the last few are kept */
const kept = new Map();
export function placeOf(kind, L, names) {
  const key = `${kind}|${L.W}x${L.H}|${names.map((n) => L.pts[n].map((v) => Math.round(v * 100) / 100).join()).join('|')}`;
  if (!kept.has(key)) { if (kept.size > 40) kept.clear(); kept.set(key, PLACE[kind](L, names)); }
  return kept.get(key);
}
/** → GeoFig / fit `under`: draws nothing, it only keeps the numbers and the letters off the things of the scene */
export const sceneUnder = (kind, names) => (L) => placeOf(kind, L, names).obs.map((o) => ({ ...o, d: 'M0 0', cls: 'ths-clear' }));
