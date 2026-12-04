/* Proofs v3: is a claim true on the drawing? Pure. `holds(fig, claim)` measures the figure's coordinates
   (maths coordinates, y up). The content test runs it on every given fact and every proof line, so a chapter can never
   teach something its own drawing contradicts. `honesty(fig, claims)` finds drawings that LOOK like they say more than
   they do (two sides almost equal, an angle almost right). */
import { dist, angle, sub, dot, distPointSeg } from '../../new/chapters/geometry/geo.js';
import { angPart, opposite, termText } from './claims.js';

const TOL = 1e-6;
const near = (a, b, tol = TOL) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
const cross = (p, q) => p[0] * q[1] - p[1] * q[0];

function pt(fig, q) {
  const p = fig.points[q];
  if (!p) throw new Error(`geo-check: no point "${q}" in the figure`);
  return p;
}
/** A length, or an angle in degrees (a figure with `scale` gives lengths in its units). */
export function measure(fig, x) {
  if (x.t === 'seg') return dist(pt(fig, x.p[0]), pt(fig, x.p[1])) * (fig.scale || 1);
  if (x.t === 'ang') { const a = angPart(fig, x.p); return angle(pt(fig, a.r[0]), pt(fig, a.v), pt(fig, a.r[1])); }
  if (x.t === 'area') {                                  // shoelace over the corners in order, × scale²
    const P = [...x.p].map((q) => pt(fig, q)); let s2 = 0;
    for (let i = 0; i < P.length; i++) s2 += cross(P[i], P[(i + 1) % P.length]);
    return (Math.abs(s2) / 2) * (fig.scale || 1) ** 2;
  }
  throw new Error(`geo-check: ${termText(x)} has no single measure`);
}
const lenOf = (fig, s) => dist(pt(fig, s[0]), pt(fig, s[1]));
const dir = (fig, s) => sub(pt(fig, s[1]), pt(fig, s[0]));
const isPar = (fig, x, y) => { const a = dir(fig, x), b = dir(fig, y); return Math.abs(cross(a, b)) <= TOL * Math.hypot(...a) * Math.hypot(...b); };
const isPerp = (fig, x, y) => { const a = dir(fig, x), b = dir(fig, y); return Math.abs(dot(a, b)) <= TOL * Math.hypot(...a) * Math.hypot(...b); };
/** p lies on the segment s (strictly between its ends when `inside`). */
function onSeg(fig, p, s, inside = false) {
  const A = pt(fig, s[0]), B = pt(fig, s[1]), P = pt(fig, p), d = sub(B, A), l2 = dot(d, d);
  if (Math.abs(cross(d, sub(P, A))) > TOL * l2) return false;
  const t = dot(sub(P, A), d) / l2;
  return inside ? t > TOL && t < 1 - TOL : t >= -TOL && t <= 1 + TOL;
}
const area2 = (fig, t) => Math.abs(cross(sub(pt(fig, t[1]), pt(fig, t[0])), sub(pt(fig, t[2]), pt(fig, t[0]))));
const triOk = (fig, t) => t.length === 3 && new Set(t).size === 3 && area2(fig, t) > 1e-6 * Math.max(1, lenOf(fig, t.slice(0, 2)) ** 2);
const triAngle = (fig, t, i) => angle(pt(fig, t[(i + 1) % 3]), pt(fig, t[i]), pt(fig, t[(i + 2) % 3]));

/** A convex polygon whose corners go around in order (no crossing sides). */
function convex(fig, p) {
  const P = [...p].map((q) => pt(fig, q)), n = P.length;
  let sign = 0;
  for (let i = 0; i < n; i++) {
    const c = cross(sub(P[(i + 1) % n], P[i]), sub(P[(i + 2) % n], P[(i + 1) % n]));
    if (Math.abs(c) < 1e-9) return false;
    if (!sign) sign = Math.sign(c); else if (Math.sign(c) !== sign) return false;
  }
  return true;
}
const sideOf = (p, i) => `${p[i]}${p[(i + 1) % p.length]}`;

/** True on the figure's coordinates. */
export function holds(fig, c) {
  switch (c.k) {
    case 'eq': {
      if (c.x.t !== c.y.t) return false;
      if (c.x.t === 'tri') return false;
      return near(measure(fig, c.x), measure(fig, c.y)) && (c.v == null || near(measure(fig, c.x), c.v));
    }
    case 'cong': case 'sim': {
      const a = [...c.a], b = [...c.b];
      if (!triOk(fig, a) || !triOk(fig, b)) return false;
      if (c.k === 'cong') return [0, 1, 2].every((i) => near(lenOf(fig, a[i] + a[(i + 1) % 3]), lenOf(fig, b[i] + b[(i + 1) % 3])));
      return [0, 1, 2].every((i) => near(triAngle(fig, a, i), triAngle(fig, b, i)));
    }
    case 'par': {
      if (!isPar(fig, c.x, c.y)) return false;
      // two parallel lines, not one line: the second's point is off the first line
      const d = dir(fig, c.x), w = sub(pt(fig, c.y[0]), pt(fig, c.x[0]));
      return Math.abs(cross(d, w)) > TOL * Math.hypot(...d) * Math.max(1, Math.hypot(...w));
    }
    case 'perp': return isPerp(fig, c.x, c.y);
    case 'mid': return onSeg(fig, c.p, c.s, true) && near(lenOf(fig, c.s[0] + c.p), lenOf(fig, c.p + c.s[1]));
    case 'bis': {
      const a = angPart(fig, c.a), d = c.s[0] === a.v ? c.s[1] : c.s[0];
      if (c.s[0] !== a.v && c.s[1] !== a.v) return false;
      const whole = angle(pt(fig, a.r[0]), pt(fig, a.v), pt(fig, a.r[1]));
      const p1 = angle(pt(fig, a.r[0]), pt(fig, a.v), pt(fig, d)), p2 = angle(pt(fig, d), pt(fig, a.v), pt(fig, a.r[1]));
      return near(p1, p2) && near(p1 + p2, whole);
    }
    case 'median': {
      const [b, cc] = [...opposite(c.s, c.t)];
      if (!c.t.includes(c.s[0]) || opposite(c.s, c.t).length !== 2) return false;
      return holds(fig, { k: 'mid', p: c.s[1], s: b + cc });
    }
    case 'alt': {
      const o = opposite(c.s, c.t);
      if (!c.t.includes(c.s[0]) || o.length !== 2) return false;
      const P = pt(fig, c.s[1]), A = pt(fig, o[0]), B = pt(fig, o[1]), d = sub(B, A);
      return Math.abs(cross(d, sub(P, A))) <= TOL * dot(d, d) && isPerp(fig, c.s, o);   // the foot is on the line BC
    }
    case 'on': return onSeg(fig, c.p, c.s, true);
    case 'val': return near(measure(fig, c.x), c.v);
    case 'gt': return measure(fig, c.x) > measure(fig, c.y) * (1 + 1e-4);
    case 'half': return near(measure(fig, c.x) * 2, measure(fig, c.y));
    case 'ratio': { const r = c.pairs.map(([a, b]) => lenOf(fig, a) / lenOf(fig, b)); return r.every((x) => near(x, r[0])); }
    case 'shape': return shapeHolds(fig, c);
    default: throw new Error(`geo-check: unknown kind ${c && c.k}`);
  }
}

function shapeHolds(fig, c) {
  const p = [...c.p];
  if (c.kind === 'isosceles' || c.kind === 'right-tri') {
    if (!triOk(fig, p)) return false;
    if (c.kind === 'right-tri') return [0, 1, 2].some((i) => near(triAngle(fig, p, i), 90));
    const i = c.apex ? p.indexOf(c.apex) : -1;
    if (c.apex && i < 0) return false;
    const legs = (k) => near(lenOf(fig, p[k] + p[(k + 1) % 3]), lenOf(fig, p[k] + p[(k + 2) % 3]));
    return c.apex ? legs(i) : [0, 1, 2].some(legs);
  }
  if (p.length !== 4 || !convex(fig, c.p)) return false;
  const s = [0, 1, 2, 3].map((i) => sideOf(c.p, i)), L = s.map((x) => lenOf(fig, x));
  const par02 = isPar(fig, s[0], s[2]), par13 = isPar(fig, s[1], s[3]);
  const right = (i) => isPerp(fig, s[i], s[(i + 1) % 4]);
  const pgram = par02 && par13;
  switch (c.kind) {
    case 'parallelogram': return pgram;
    case 'rectangle': return pgram && right(0);
    case 'rhombus': return pgram && near(L[0], L[1]);
    case 'square': return pgram && right(0) && near(L[0], L[1]);
    case 'trapezoid': return par02 !== par13;
    case 'iso-trapezoid': return (par02 !== par13) && (par02 ? near(L[1], L[3]) : near(L[0], L[2]));
    case 'kite': return !pgram && ((near(L[0], L[1]) && near(L[2], L[3])) || (near(L[1], L[2]) && near(L[3], L[0])));
    default: return false;
  }
}

/** Drawing honesty: pairs of the given parts that look equal but are not (lengths within 6 %, angles within 4°), and
    angles that look right but are not (within 6° of 90°). `parts` = { segs:['AB'…], angs:['ABC'…] }. */
export function lookalikes(fig, parts) {
  const out = [];
  const segs = [...new Set(parts.segs || [])], angs = [...new Set(parts.angs || [])];
  const L = segs.map((s) => [s, lenOf(fig, s)]);
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const [a, x] = L[i], [b, y] = L[j], r = Math.abs(x - y) / Math.max(x, y);
    if (r > 1e-6 && r < 0.06) out.push(`${a} (${x.toFixed(2)}) and ${b} (${y.toFixed(2)}) look equal but are not`);
  }
  const A = angs.map((n) => [n, angle(pt(fig, n[0]), pt(fig, n[1]), pt(fig, n[2]))]);
  for (let i = 0; i < A.length; i++) {
    const [a, x] = A[i];
    if (Math.abs(x - 90) > 1e-6 && Math.abs(x - 90) < 6) out.push(`∢${a} = ${x.toFixed(1)}° looks right but is not`);
    for (let j = i + 1; j < A.length; j++) {
      const [b, y] = A[j];
      if (Math.abs(x - y) > 1e-6 && Math.abs(x - y) < 4) out.push(`∢${a} (${x.toFixed(1)}°) and ∢${b} (${y.toFixed(1)}°) look equal but are not`);
    }
  }
  return out;
}

/** Two separate triangles (no shared point) drawn too close: their letters would crowd. → messages */
export function crowded(fig) {
  const out = [], T = (fig.tris || []).map((t) => [...t]);
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
    const a = T[i], b = T[j];
    if (a.some((q) => b.includes(q))) continue;
    const side = Math.max(...[a, b].flatMap((t) => [0, 1, 2].map((k) => lenOf(fig, t[k] + t[(k + 1) % 3]))));
    let d = Infinity;
    for (const [p, q] of [[a, b], [b, a]]) for (const v of p) for (let k = 0; k < 3; k++) d = Math.min(d, distPointSeg(pt(fig, v), pt(fig, q[k]), pt(fig, q[(k + 1) % 3])));
    if (d < 0.3 * side) out.push(`△${a.join('')} and △${b.join('')} are only ${d.toFixed(2)} apart (need ≥ ${(0.3 * side).toFixed(2)}) — move one away so the letters do not crowd`);
  }
  return out;
}
