/* Practice logic for the quadratic-function chapters 5, 6 and 8 (fixes board #142, #144, #147,
   Sulaiman 2026-12-05). Plain functions, no React, so node checks them: practice.test.mjs.
   - ch.5 "קודקוד ממשוואה" (#147): the student finds y of the vertex alone, then writes the point
   - ch.6 "שרטוט" (#142): place a ∪ / ∩ shape through the vertex and one more point (grid-friendly data)
   - ch.8 "שורשים" (#144): random a, b, c (1–40); after the formula the student says how many solutions,
     then computes them (rounded to 2 places) */

// ── numbers ─────────────────────────────────────────────────────────────────
export const m = (v) => (v < 0 ? '−' + fmtN(-v) : fmtN(v));
function fmtN(v) {
  if (Number.isInteger(v)) return String(v);
  return String(+v.toFixed(2));
}

/** "y = −2x² − 8x − 6" (no "1x²", no "+ 0", a real minus sign) */
export function fmtQ(a, b, c) {
  const lead = a === 1 ? '' : a === -1 ? '−' : m(a);
  let s = `y = ${lead}x²`;
  if (b) s += ` ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : fmtN(Math.abs(b))}x`;
  if (c) s += ` ${c < 0 ? '−' : '+'} ${fmtN(Math.abs(c))}`;
  return s;
}

/** what the student typed → a number (−, –, decimal comma, a/b); NaN when empty or not a number */
export function num(s) {
  const t = String(s == null ? '' : s).trim().replace(/[−–‒]/g, '-').replace(/\s+/g, '').replace(',', '.');
  if (!t) return NaN;
  const fr = t.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
  if (fr) return +fr[2] === 0 ? NaN : +fr[1] / +fr[2];
  return /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? +t : NaN;
}
const same = (p, q) => Math.abs(p - q) < 1e-9;

// ── ch.5: y of the vertex, then the point (#147) ────────────────────────────
/** checks y of the vertex; when it is wrong, names the likely slip */
export function vertexYCheck(a, b, c, x, typed) {
  const v = num(typed);
  if (Number.isNaN(v)) return { code: 'invalid' };
  const y = a * x * x + b * x + c;
  if (same(v, y)) return { code: 'ok' };
  const slips = [
    ['sq-sign', x < 0 ? -a * x * x + b * x + c : NaN],   // (−2)² taken as −4
    ['a-in', a * a * x * x + b * x + c],                 // (a·x)² instead of a·x²
    ['sq-2x', a * 2 * x + b * x + c],                    // x² taken as 2x
    ['bx-sign', a * x * x - b * x + c],                  // the sign of b·x lost
    ['no-c', a * x * x + b * x],                         // forgot + c
  ];
  for (const [code, w] of slips) if (!Number.isNaN(w) && !same(w, y) && same(v, w)) return { code };
  return { code: 'err' };
}

/** the vertex written as a point ( x , y ) */
export function pointCheck(vx, vy, tx, ty) {
  const x = num(tx), y = num(ty);
  if (Number.isNaN(x) || Number.isNaN(y)) return { code: 'invalid' };
  if (same(x, vx) && same(y, vy)) return { code: 'ok' };
  if (!same(vx, vy) && same(x, vy) && same(y, vx)) return { code: 'swap' };
  if (!same(x, vx) && !same(y, vy)) return { code: 'both' };
  return { code: same(x, vx) ? 'y' : 'x' };
}

// ── ch.8: roots (#144) ──────────────────────────────────────────────────────
/* Sulaiman 2026-12-06: "it repeats the same functions; draw a, b, c from 1–40". a, b, c are drawn at random,
   each 1 … 40 with a random sign (all positive would make both roots always negative and Δ < 0 too common).
   The case is chosen first, so all three come up: 55% two roots (Δ > 0), 30% none (Δ < 0), 15% one (Δ = 0).
   Random numbers almost never give Δ = 0, so those come from perfect squares: a = k·p², b = 2·k·p·q,
   c = k·q² (then b² − 4ac = 4k²p²q² − 4k²p²q² = 0), one of every such triple with |a|, |b|, |c| ≤ 40. */
export const ROOTS_MAX = 40;
const SHARE = { one: 0.15, none: 0.30 };

let zeroTriples = null;
/** every a, b, c (all 1 … 40 in size) with b² − 4ac = 0 */
export function zeroDeltaTriples() {
  if (zeroTriples) return zeroTriples;
  const seen = new Map(), N = ROOTS_MAX;
  for (let k = -N; k <= N; k++) {
    if (!k) continue;
    for (let p = 1; k * p * p <= N && -k * p * p <= N; p++) {
      for (let q = -N; q <= N; q++) {
        if (!q) continue;
        const a = k * p * p, b = 2 * k * p * q, c = k * q * q;
        if (Math.abs(b) > N || Math.abs(c) > N) continue;
        seen.set(a + ',' + b + ',' + c, [a, b, c]);
      }
    }
  }
  zeroTriples = [...seen.values()];
  return zeroTriples;
}

/** a parabola for the roots chapter (see above): { a, b, c, d } with d = b² − 4ac */
export function rootsFunction(rnd = Math.random) {
  const one = () => (Math.floor(rnd() * ROOTS_MAX) + 1) * (rnd() < 0.5 ? -1 : 1);
  const r = rnd();
  if (r < SHARE.one) {
    const z = zeroDeltaTriples(), [a, b, c] = z[Math.floor(rnd() * z.length)];
    return { a, b, c, d: 0 };
  }
  const want = r < SHARE.one + SHARE.none ? -1 : 1;
  for (let t = 0; t < 10000; t++) {
    const a = one(), b = one(), c = one(), d = b * b - 4 * a * c;
    if (Math.sign(d) === want) return { a, b, c, d };
  }
  return want < 0 ? { a: 3, b: 5, c: 7, d: -59 } : { a: 2, b: -7, c: -9, d: 121 };
}

/** how many solutions: 2 (Δ > 0), 1 (Δ = 0) or 0 (Δ < 0) */
export const rootsCount = (a, b, c) => Math.sign(b * b - 4 * a * c) + 1;

/** the student's answer to "how many solutions?" */
export function countCheck(a, b, c, n) {
  const want = rootsCount(a, b, c), d = b * b - 4 * a * c;
  return n === want ? { code: 'ok', n } : { code: 'wrong', n, want, d };
}

export function rootsOf(a, b, c) {
  const d = b * b - 4 * a * c;
  if (d < 0) return [];
  const z = (v) => v || 0; // never −0
  if (d === 0) return [z(-b / (2 * a))];
  const s = Math.sqrt(d);
  return [z((-b + s) / (2 * a)), z((-b - s) / (2 * a))];
}

/** a number with at most two digits after the point (1.25, −3, 0.5) */
export const isShort = (r) => Math.abs(r * 100 - Math.round(r * 100)) < 1e-7;

/* A typed root is right when it is the number itself, or — only for a root that is not a short decimal —
   the number rounded to 2 places after the point (or to 1 place). When √Δ is not a whole number, the
   student may have rounded √Δ on the way, so a little more room is left (0.011 instead of 0.005). */
function places(t) {
  const s = String(t == null ? '' : t).trim().replace(',', '.');
  if (s.includes('/')) return 9;                    // a fraction is exact
  return (s.split('.')[1] || '').length;
}
export function rootOk(t, r, d) {
  const v = num(t);
  if (Number.isNaN(v)) return false;
  if (Math.abs(v - r) < 1e-9) return true;
  if (isShort(r)) return false;
  const rough = d != null && !Number.isInteger(Math.sqrt(d));
  const room = places(t) <= 1 ? (rough ? 0.056 : 0.051) : (rough ? 0.011 : 0.0051); // "0" or "0.0" for 0.048: 1 place
  return Math.abs(v - r) <= room;
}
const loose = (v, r) => Math.abs(v - r) <= 0.051;

/** what the slip was when a typed root is wrong */
function rootSlip(a, b, c, v) {
  const d = b * b - 4 * a * c, s = Math.sqrt(Math.max(0, d)), rs = rootsOf(a, b, c);
  const hit = (w) => rs.every((r) => !loose(w, r)) && loose(v, w);
  for (const sg of [1, -1]) {
    if (hit(-b + sg * s)) return 'no-div';                 // forgot to divide by 2a
    if (hit((-b + sg * d) / (2 * a))) return 'no-sqrt';    // Δ instead of √Δ
    if (hit(-b / (2 * a) + sg * s) || hit(-b + (sg * s) / (2 * a))) return 'part-div'; // divided only one part
  }
  if (rs.some((r) => hit(-r))) return 'sign';             // a sign: +b instead of −b, or the sign of 2a
  if (rs.some((r) => Math.abs(v - r) < 0.1)) return 'round';  // close, but not rounded right
  return 'err';
}

/** checks the student's roots (Δ ≥ 0; the count was already chosen): Δ > 0 two boxes in any order,
    Δ = 0 one box (t1) */
export function rootsCheck(a, b, c, t1, t2 = '') {
  const d = b * b - 4 * a * c, rs = rootsOf(a, b, c);
  if (d < 0) return { code: 'neg', d };
  const ts = d === 0 ? [t1] : [t1, t2];
  const filled = ts.filter((t) => String(t || '').trim() !== '');
  if (!filled.length) return { code: 'empty' };
  if (filled.some((t) => Number.isNaN(num(t)))) return { code: 'invalid' };
  if (d === 0) {
    if (rootOk(t1, rs[0], d)) return { code: 'ok', roots: rs };
    return { code: 'wrong', slip: rootSlip(a, b, c, num(t1)), d };
  }
  if (filled.length === 2) {
    const fit = (t, i) => rootOk(t, rs[i], d);
    if ((fit(t1, 0) && fit(t2, 1)) || (fit(t1, 1) && fit(t2, 0))) {
      // roots 0.333… and 0.3 are both 0.3 to 1 place: the same number twice can't tell them apart
      return same(num(t1), num(t2)) ? { code: 'close' } : { code: 'ok', roots: rs };
    }
  }
  // each typed number goes to the nearest root it is right for (roots −1 and −0.975: "−1" is the first one)
  const idx = filled.map((t) => {
    let best = -1;
    rs.forEach((r, i) => { if (rootOk(t, r, d) && (best < 0 || Math.abs(num(t) - r) < Math.abs(num(t) - rs[best]))) best = i; });
    return best;
  });
  if (filled.length === 2 && idx[0] >= 0 && idx[0] === idx[1]) return { code: 'twice' };
  if (filled.length === 1 && idx[0] >= 0) return { code: 'one-only' };
  const bad = filled.find((t, i) => idx[i] < 0);
  return { code: idx.some((i) => i >= 0) ? 'one-wrong' : 'wrong', slip: rootSlip(a, b, c, num(bad)), d };
}

// ── ch.6: place the shape through the vertex and a point (#142) ─────────────
export const FIT_RANGE = 6;                                         // the grid: −6 … 6 both ways
export const FIT_STEPS = [0.25, 0.5, 0.75, 1, 1.5, 2, 2.5, 3, 4, 5];  // widths the shape settles on

/** a vertex on whole units and a point really on the parabola, also on whole units; the point's
    mirror image stays on the grid too (it is shown after a right answer) */
export function fitTask(rnd = Math.random) {
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const kinds = [[1, 1], [1, 2], [1, 2], [2, 1], [0.5, 2], [0.5, 2], [3, 1], [2, 2], [1, 3]];
  for (let t = 0; t < 500; t++) {
    const [w, dd] = pick(kinds);
    const a = w * pick([1, -1]), d = dd * pick([1, -1]);
    const h = Math.floor(rnd() * 9) - 4, k = Math.floor(rnd() * 9) - 4;
    const px = h + d, py = k + a * d * d, mx = h - d;
    const inGrid = (v) => Math.abs(v) <= FIT_RANGE - 1;
    if (![px, py, mx].every(inGrid)) continue;
    if (!Number.isInteger(py)) continue;
    if (h === 0 && k === 0) continue; // the shape starts at (0, 0)
    return { a, h, k, px, py, mx };
  }
  return { a: 1, h: 1, k: -2, px: 3, py: 2, mx: -1 };
}

/** ch.7 "חיתוך ציר y" (board #143): a function whose vertex is on whole units and whose y-intercept (0, c)
    and its mirror (2h, c) fit the shape grid, so the student can place the ∪ / ∩ shape through them */
export function yIntFunction(rnd = Math.random) {
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  for (let t = 0; t < 500; t++) {
    const a = pick([1, -1, 2, -2]), h = pick([-2, -1, 1, 2]), k = Math.floor(rnd() * 9) - 4;
    const c = a * h * h + k;
    if (Math.abs(c) > FIT_RANGE - 1) continue;
    return { a, b: -2 * a * h, c, vx: h, vy: k, fit: { a, h, k, px: 0, py: c, mx: 2 * h } };
  }
  return { a: 1, b: -4, c: 3, vx: 2, vy: -1, fit: { a: 1, h: 2, k: -1, px: 0, py: 3, mx: 4 } };
}

/** nearest settled width */
export function snapW(w) {
  let best = FIT_STEPS[0];
  for (const s of FIT_STEPS) if (Math.abs(s - w) < Math.abs(best - w)) best = s;
  return best;
}

/** cur: { sign: 1 | −1 | 0, h, k, w } (w = |a|) */
export function fitCheck(task, cur) {
  if (!cur.sign) return { code: 'shape' };
  if (cur.sign !== Math.sign(task.a)) return { code: 'open' };
  if (cur.h !== task.h || cur.k !== task.k) return { code: 'vertex' };
  const w = Math.abs(task.a);
  if (same(cur.w, w)) return { code: 'ok' };
  return { code: cur.w > w ? 'narrow' : 'wide' };
}
