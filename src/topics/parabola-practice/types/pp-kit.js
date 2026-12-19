/* Shared pure helpers of the quadratic-function "תרגול נוסף" types (qtypes pp-*, plan-parabola-practice-1.md §3).
   No React. Math text uses the [[…]] syntax of src/topics/new/rich.jsx: x^2, {1|2} (a stacked half), "-" → "−".
   Tests: node --test src/topics/parabola-practice/types/pp-kit.test.mjs */
import { num, signed } from '../../new/core.js';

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
export const units = (n) => (n === 1 ? 'יחידה אחת' : `[[${n}]] יחידות`);
/** a Latin letter inside a Hebrew label (LRI … PDI) */
export const ltr = (s) => `⁦${s}⁩`;
export const signOpts = (v) => [{ key: 'pos', text: `[[0 < ${v}]]` }, { key: 'neg', text: `[[${v} < 0]]` }];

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
