/* The rules of geoDrag (./GeoDrag.jsx), pure. A place = { D: [x, y], … }: every point that can be dragged, maths coordinates.
   The value of the step = { at: place, none?: true } (none = the button "there is no such place"). */
import { constrain, keyMove } from './interact-core.js';

const r6 = (v) => Math.round(v * 1e6) / 1e6 + 0;
export const keyOfPlace = (at) => Object.keys(at).sort().map((n) => `${n} ${at[n].map(r6).join(' ')}`).join('|');
export const keyOfDrag = (v) => (v.none ? 'none' : keyOfPlace(v.at));
export const samePlace = (a, b) => keyOfPlace(a) === keyOfPlace(b);
/** move = one constraint for the only point, or { D: constraint, E: constraint } */
export const moveOf = (move, name) => (move && move.kind ? move : move[name]);
/** what "בדיקה" says → FigStep's { ok, msg } | { empty, note }. Nothing moved = a yellow note, never a try */
export function dragCheck(v, { start, check, msg, noneRight = false, noneMsg, still }) {
  if (v.none) return noneRight ? { ok: true } : { ok: false, msg: noneMsg };
  if (samePlace(v.at, start)) return { empty: true, note: still };
  const r = check(v.at), o = typeof r === 'object' && r ? r : { ok: !!r };
  if (o.ok || o.empty) return o;
  return { ok: false, msg: o.msg || (typeof msg === 'function' ? msg(v.at) : msg) };
}
/** the figure's frame moved by (dx, dy) px: a handle drawn in it stands beside its point, and a finger on the handle moves the point */
export const shiftL = (L, [dx, dy]) => ({ ...L, fit: { ...L.fit, ox: L.fit.ox + dx, oy: L.fit.oy + dy } });
/** the way of a line or a path, from its first end to its last one */
export const wayOf = (c) => { const [p, q] = c.kind === 'line' ? [c.a, c.b] : c.kind === 'path' ? [c.pts[0], c.pts[c.pts.length - 1]] : [[0, 0], [1, 0]]; return [q[0] - p[0], q[1] - p[1]]; };
/** it goes up more than sideways: its two buttons are "up" and "down", not "right" and "left" */
export const upright = (c) => { const [x, y] = wayOf(c); return Math.abs(y) > Math.abs(x); };
/** one press of a step button: dir 1 = right (an upright way: up), -1 = left (down) → the next place of the point (null = it is at the end) */
export const stepTo = (p, c, dir, accept) => keyMove(p, c, upright(c) ? (dir < 0 ? 'ArrowDown' : 'ArrowUp') : (dir < 0 ? 'ArrowLeft' : 'ArrowRight'), { accept });
/** every place a stepped constraint allows, in order (tests; a constraint without a step has no list) */
export function placesOf(c) {
  const st = c.step || (c.kind === 'lattice' ? 1 : 0), out = [];
  if (c.kind === 'lattice' || (c.kind === 'free' && st)) {
    const [[x0, y0], [x1, y1]] = c.box, up = (v) => Math.ceil(v / st - 1e-9) * st;
    for (let x = up(x0); x <= x1 + 1e-9; x += st) for (let y = up(y0); y <= y1 + 1e-9; y += st) out.push([r6(x), r6(y)]);
    return out;
  }
  if (c.kind === 'line' || c.kind === 'path') {
    if (!st) throw new Error('no step');
    let p = c.kind === 'line' ? c.a : c.pts[0];
    p = constrain(p, c).p; out.push(p);
    const pts = c.kind === 'line' ? [c.a, c.b] : c.pts, total = pts.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0);
    for (let s = st; s < total + 1e-9; s += st) {
      let rest = s, i = 0, l = 0;
      for (; i < pts.length - 1; i++) { l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); if (rest <= l + 1e-9) break; rest -= l; }
      out.push([0, 1].map((k) => r6(pts[i][k] + ((pts[i + 1][k] - pts[i][k]) * rest) / l)));
    }
    return out;
  }
  if (c.kind === 'circle' && c.stepDeg) {
    const [a, b] = c.range || [-180, 180 - c.stepDeg];
    for (let d = a; d <= b + 1e-9; d += c.stepDeg) out.push([0, 1].map((k) => r6(c.c[k] + c.r * (k ? Math.sin : Math.cos)((d * Math.PI) / 180))));
    return out;
  }
  throw new Error('no list of places');
}
