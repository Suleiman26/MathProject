/* Shared pure helpers of the equations-advanced "תרגול נוסף" types (qtypes ea-*; list: ./more.jsx).
   bag: a balanced deck of kinds (each kind exactly its weight per round, shuffled); deckOf: a card deck that never
   deals the same card twice in a row; polynomial helpers (coefficients highest power first). Pure, no React.
   Tests: node --test src/topics/equations-advanced/more-kit.test.mjs (and every type's own test). */
import { num } from '../new/core.js';

export const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
export const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
export function shuffle(r, arr) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** a whole number in [a, b], not 0 and not in `not` */
export function nz(r, a, b, not = []) { for (let k = 0; k < 400; k++) { const v = ri(r, a, b); if (v !== 0 && !not.includes(v)) return v; } return a || 1; }
/** weighted pick: items [[value, weight], …] */
export function wpick(r, items) {
  const tot = items.reduce((s, [, w]) => s + w, 0);
  let x = r() * tot;
  for (const [v, w] of items) { x -= w; if (x < 0) return v; }
  return items[items.length - 1][0];
}
export function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }

/** kinds: ['a','b',…], weights: [w, …] (whole numbers) → () => the next kind; every round of sum(w) draws holds
    each kind exactly w times, in a shuffled order */
export function bag(r, kinds, weights = kinds.map(() => 1)) {
  let deck = [];
  return () => {
    if (!deck.length) deck = shuffle(r, kinds.flatMap((k, i) => Array(weights[i]).fill(k)));
    return deck.pop();
  };
}
/** make(r, kind, key) → card with .sig; a deck that never deals the same sig twice in a row */
export function deckOf(r, nextKind, make, prefix) {
  let n = 0, last = '';
  return () => {
    const kind = nextKind();
    let it;
    for (let t = 0; t < 30; t++) { it = make(r, kind, `${prefix}${n + 1}`); if (it.sig !== last) break; }
    last = it.sig; n += 1;
    return it;
  };
}

/* ── polynomials: [c_n, …, c_0] ── */
export function mulPoly(p, q) { const out = Array(p.length + q.length - 1).fill(0); p.forEach((a, i) => q.forEach((b, j) => { out[i + j] += a * b; })); return out; }
export function addPoly(p, q, s = 1) {
  const n = Math.max(p.length, q.length), a = Array(n - p.length).fill(0).concat(p), b = Array(n - q.length).fill(0).concat(q);
  return a.map((v, i) => v + s * b[i]);
}
export const valAt = (coefs, x) => coefs.reduce((acc, c) => acc * x + c, 0);
export function eqPoly(p, q) { const d = addPoly(p, q, -1); return d.every((v) => v === 0); }
/** a number for the middle of a product: −3 → "(-3)" */
export const par = (v) => (v < 0 ? `(${num(v)})` : num(v));
