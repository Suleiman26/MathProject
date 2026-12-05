/* Practice logic for the quadratic-function chapters 5, 6 and 8 (fixes board #142, #144, #147,
   Sulaiman 2026-12-05). Plain functions, no React, so node checks them: practice.test.mjs.
   - ch.5 "קודקוד ממשוואה" (#147): the student finds y of the vertex alone, then writes the point
   - ch.6 "שרטוט" (#142): place a ∪ / ∩ shape through the vertex and one more point (grid-friendly data)
   - ch.8 "שורשים" (#144): after the formula, the student computes x₁, x₂ (or says there is no solution) */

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
/** a parabola for the roots chapter: mostly two whole-number roots (his generator), sometimes one
    root (Δ = 0) or none (Δ < 0), so all three cases of the explanation come up */
export function rootsFunction(makeFunction, rnd = Math.random) {
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const r = rnd();
  if (r < 0.15) { // Δ = 0: a(x − r)²
    const a = pick([1, -1, 2, -2]);
    const x0 = pick(Math.abs(a) === 2 ? [-3, -2, -1, 1, 2, 3] : [-4, -3, -2, -1, 1, 2, 3, 4]);
    const b = -2 * a * x0, c = a * x0 * x0;
    return { a, b, c, r1: x0, r2: x0, vx: x0, vy: 0 };
  }
  if (r < 0.3) { // Δ < 0: a(x − h)² + k with k on the side the parabola opens to
    const a = pick([1, -1, 2, -2]);
    const h = pick([-3, -2, -1, 1, 2, 3]);
    const k = Math.sign(a) * pick([1, 2, 3, 4]);
    const b = -2 * a * h, c = a * h * h + k;
    return { a, b, c, r1: null, r2: null, vx: h, vy: k };
  }
  return makeFunction();
}

export function rootsOf(a, b, c) {
  const d = b * b - 4 * a * c;
  if (d < 0) return [];
  const z = (v) => v || 0; // never −0
  if (d === 0) return [z(-b / (2 * a))];
  const s = Math.sqrt(d);
  return [z((-b + s) / (2 * a)), z((-b - s) / (2 * a))];
}

// a typed root is right when it is the number, or (only for a root that is not a short decimal)
// the number rounded to one or two decimals
const near = (v, r) => {
  if (Math.abs(v - r) < 1e-9) return true;
  const short = Math.abs(r * 100 - Math.round(r * 100)) < 1e-9;
  return !short && Math.abs(v - r) <= 0.051;
};

/** what the slip was when a typed root is wrong */
function rootSlip(a, b, c, v) {
  const d = b * b - 4 * a * c, s = Math.sqrt(Math.max(0, d)), rs = rootsOf(a, b, c);
  const hit = (w) => rs.every((r) => !near(w, r)) && near(v, w);
  for (const sg of [1, -1]) {
    if (hit(-b + sg * s)) return 'no-div';                 // forgot to divide by 2a
    if (hit((-b + sg * d) / (2 * a))) return 'no-sqrt';    // Δ instead of √Δ
    if (hit(-b / (2 * a) + sg * s) || hit(-b + (sg * s) / (2 * a))) return 'part-div'; // divided only one part
  }
  if (rs.some((r) => hit(-r))) return 'sign';             // a sign: +b instead of −b, or the sign of 2a
  return 'err';
}

/** checks the student's roots: two boxes (any order) or "no solution" */
export function rootsCheck(a, b, c, t1, t2, none) {
  const d = b * b - 4 * a * c, rs = rootsOf(a, b, c);
  if (none) return d < 0 ? { code: 'ok', roots: [] } : { code: 'not-none', d };
  const vals = [num(t1), num(t2)];
  const typed = [t1, t2].filter((t) => String(t || '').trim() !== '');
  if (!typed.length) return { code: 'empty' };
  if (vals.some((v, i) => Number.isNaN(v) && String([t1, t2][i] || '').trim() !== '')) return { code: 'invalid' };
  const got = vals.filter((v) => !Number.isNaN(v));
  if (d < 0) return { code: 'neg', d };
  if (d === 0) {
    if (got.every((v) => near(v, rs[0]))) return { code: 'ok', roots: rs };
    return { code: 'wrong', slip: rootSlip(a, b, c, got.find((v) => !near(v, rs[0]))), d };
  }
  const ok = got.map((v) => rs.findIndex((r) => near(v, r)));
  if (got.length === 2 && ok[0] >= 0 && ok[1] >= 0 && ok[0] !== ok[1]) return { code: 'ok', roots: rs };
  if (got.length === 2 && ok[0] >= 0 && ok[0] === ok[1]) return { code: 'twice' };
  if (got.length === 1 && ok[0] >= 0) return { code: 'one-only' };
  const bad = got.find((v, i) => ok[i] < 0);
  const one = ok.some((i) => i >= 0);
  return { code: one ? 'one-wrong' : 'wrong', slip: rootSlip(a, b, c, bad), d };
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
