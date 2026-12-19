/* Shared pure helpers of the quadratic-function "תרגול נוסף" types (qtypes pp-*, plan-parabola-practice-1.md §3).
   No React. Math text uses the [[…]] syntax of src/topics/new/rich.jsx: x^2, {1|2} (a stacked half), "-" → "−".
   Tests: node --test src/topics/parabola-practice/types/pp-kit.test.mjs */
import { num, signed } from '../../new/core.js';
import { readNum } from '../../statistics/num-check.js';

/** a coefficient's size as math text: 0.5 → "{1|2}", 2 → "2" */
const size = (v) => (Math.abs(v - 0.5) < 1e-9 ? '{1|2}' : num(v));

/** y = ax^2 + bx + c (the right side only): ½ stacked, ±1 hidden, zero terms dropped, "+ -" → "-" */
export function fq(a, b, c) {
  const parts = [];
  for (const [k, v] of [[a, 'x^2'], [b, 'x'], [c, '']]) {
    if (k === 0) continue;
    const abs = Math.abs(k);
    parts.push({ neg: k < 0, body: v && Math.abs(abs - 1) < 1e-9 ? v : `${size(abs)}${v}` });
  }
  if (!parts.length) return '0';
  return parts.map((p, i) => (i === 0 ? `${p.neg ? '-' : ''}${p.body}` : `${p.neg ? ' - ' : ' + '}${p.body}`)).join('');
}

/** a(x - p)^2 + k (the right side only), as chapter 2 writes it (parabola-shifts.js vf) */
export const fv = (a, p, k) => `${a === 1 ? '' : a === -1 ? '-' : (a < 0 ? '-' : '') + size(Math.abs(a))}${p === 0 ? 'x^2' : `(x ${signed(-p)})^2`}${k === 0 ? '' : ` ${signed(k)}`}`;

export const pt = (x, y) => `(${num(x)}, ${num(y)})`;
/** "יחידה אחת" / "[[3]] יחידות" */
export const units = (n) => (Math.abs(n - 1) < 1e-9 ? 'יחידה אחת' : `[[${num(n)}]] יחידות`);   // num: no float noise (4.1 − 1 → 3.1)
/** a Latin letter inside a Hebrew label (LRI … PDI) */
export const ltr = (s) => `⁦${s}⁩`;
/** "חצי יחידה" / "יחידה אחת" / "[[3]] יחידות" (distances on a half axis can be 0.5, 1.5 …) */
export const dist = (n) => (Math.abs(n - 0.5) < 1e-9 ? 'חצי יחידה' : units(n));
/** the same after "ו": "וחצי יחידה" / "ויחידה אחת" / "ו-[[3]] יחידות" */
export const andDist = (n) => (Math.abs(n - 1) < 1e-9 || Math.abs(n - 0.5) < 1e-9 ? `ו${dist(n)}` : `ו-${dist(n)}`);
export const signOpts = (v) => [{ key: 'pos', text: `[[0 < ${v}]]` }, { key: 'neg', text: `[[${v} < 0]]` }];

/* ── a parabola with a given axis (chapter 3: pp-3-1-c, pp-3-1-a; no formula is ever shown) ──
   y = a((x − h)^2 − w^2) + k = a(x − u)(x − v) + k with u, v = h ∓ w: w = 0 for a whole h, ½ for a half h, so y is
   whole at every whole x (a, k whole). Equal values only at mirror points x, 2h − x (the curve is monotone on each side). */
export function axisCurve(r, h, as = [1, -1, 2, -2], ks = [-6, 6]) {
  const a = pick(r, as);
  const k = ks[0] + Math.floor(r() * (ks[1] - ks[0] + 1));
  return { a, h, k, w: Number.isInteger(h) ? 0 : 0.5 };
}
export const yAt = (c, x) => c.a * ((x - c.h) ** 2 - c.w ** 2) + c.k;

/* ── randomness ── */
export function rng(seed = 1) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
export const pick = (r, a) => a[Math.floor(r() * a.length)];
export function shuffle(r, a) {
  const x = a.slice();
  for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
  return x;
}
/** make(r, key) → a card with .sig; the deck never deals the same sig twice in a row */
export function deckOf(make, r = Math.random, pre = 'k') {
  let n = 0, last = null;
  return () => {
    let it;
    for (let t = 0; t < 30; t++) { it = make(r, `${pre}${n + 1}`); if (it.sig !== last) break; }
    last = it.sig; n += 1;
    return it;
  };
}

/* ── the stats trap (builder-rules: mp-runtime skips an added node with more than 40 elements) ──
   elements Glued + M draw for a text: per [[…]] piece one .stn-glue + one .nw-m, every letter an <i>, every
   ^ a <sup>, every {a|b} three spans. `lines` = extra wrappers (NumStep draws one <p> per line). */
export function elCount(text, lines = 0) {
  let n = lines;
  for (const m of String(text).matchAll(/\[\[(.*?)\]\]/g)) {
    const s = m[1];
    n += 2 + (s.match(/[a-z]/g) || []).length + (s.match(/\^/g) || []).length + 3 * (s.match(/\{[^}|]*\|/g) || []).length;
  }
  return n;
}

/* ── number boxes (batch 2) ──
   vals: the typed texts; names: each box's name for the notes ("הציר", "הערך ב-⁦x = 2⁩").
   → { empty } | { missing, note } (a note, not counted) | { nums } */
const list = (a) => (a.length < 2 ? a[0] : `${a.slice(0, -1).join(', ')} ו${a[a.length - 1]}`);
export function readRows(vals, names) {
  const txt = vals.map((v) => String(v == null ? '' : v).trim());
  if (txt.every((t) => !t)) return { empty: true };
  const nums = txt.map(readNum);
  const missing = nums.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
  if (!missing.length) return { nums };
  const blank = missing.every((i) => !txt[i]);
  const what = list(missing.map((i) => names[i]));
  return { missing, note: blank ? `השלימו גם את ${what}` : `בתיבה של ${what} כתבו מספר בלבד` };
}

/* ── batch 3: where a value lies (pp-9-1-g: splits = [h]; pp-10-1-c: splits = [r1, r2], r1 < r2) ──
   → 'left' (below every split) | 'at' (on one) | 'between' (between two) | 'right' (above every split) */
export function placeOf(v, splits) {
  if (splits.some((s) => Math.abs(v - s) < 1e-9)) return 'at';
  if (v < splits[0]) return 'left';
  if (v > splits[splits.length - 1]) return 'right';
  return 'between';
}
