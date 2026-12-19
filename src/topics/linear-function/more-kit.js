/* Small pure helpers shared by the linear-function "תרגול נוסף" types (qtypes batch lf-1; list ./more.jsx).
   Math text goes inside [[…]] in the rich syntax of src/topics/new/rich.jsx: `{n|d}` is a stacked fraction, `y_2`
   a subscript, "-" is drawn as "−". Never `^` or `a/b` in text a student sees.
   Tests: node --test src/topics/linear-function/more-kit.test.mjs */
import { readNum } from '../statistics/num-check.js';

export const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
export function shuffle(r, arr) {
  const x = arr.slice();
  for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
  return x;
}

/** 'A', -3, 2 → 'A(-3, 2)' */
export const pt = (name, x, y) => `${name}(${x}, ${y})`;
/** a negative number in brackets: -2 → '(-2)'; letters and other numbers stay */
export const br = (b) => (typeof b === 'number' && b < 0 ? `(${b})` : `${b}`);
/** 7, -2 → '7 - (-2)'; 'k', 2 → 'k - 2' */
export const minus = (a, b) => `${a} - ${br(b)}`;
export const plus = (a, b) => `${a} + ${br(b)}`;

const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
/** whole n, d (d ≠ 0) → reduced '{3|4}', '-{3|4}' or '2' */
export function fracStr(n, d) {
  if (d === 0) return null;
  const g = gcd(n, d) || 1;
  let a = n / g, b = d / g;
  if (b < 0) { a = -a; b = -b; }
  if (b === 1) return String(a);
  return `${a < 0 ? '-' : ''}{${Math.abs(a)}|${b}}`;
}
/** n, d that may be decimals → whole numbers with the same ratio (2.5, 3 → 25, 30) */
export function wholeRatio(n, d) {
  let k = 1;
  while (k < 1e6 && (Math.abs(n * k - Math.round(n * k)) > 1e-9 || Math.abs(d * k - Math.round(d * k)) > 1e-9)) k *= 10;
  return [Math.round(n * k), Math.round(d * k)];
}

/** what the student typed → a number, or null: readNum, or a plain fraction "3/12" / "-1/4" read by value */
export function readNumOrFrac(s) {
  const v = readNum(s);
  if (v !== null) return v;
  const t = String(s == null ? '' : s).trim().replace(/[−–]/g, '-').replace(/\s/g, '');
  const m = /^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/.exec(t);
  if (!m) return null;
  const a = Number(m[1]), b = Number(m[2]);
  return b === 0 || !Number.isFinite(a / b) ? null : a / b;
}

/** the line as text (batch lf-2): 3, -2 → 'y = 3x - 2'; -1, 1 → 'y = -x + 1'; 2, 0 → 'y = 2x';
    flip (the free number first) 3, 1 → 'y = 1 + 3x', -4, 1 → 'y = 1 - 4x' (with b = 0 there is nothing to flip) */
export function lineStr(m, b, flip = false) {
  const mx = m === 1 ? 'x' : m === -1 ? '-x' : `${m}x`;
  if (!b) return `y = ${mx}`;
  if (flip) return `y = ${b} ${m < 0 ? '-' : '+'} ${mx.replace(/^-/, '')}`;
  return `y = ${mx} ${b < 0 ? '-' : '+'} ${Math.abs(b)}`;
}

/** a typed slope v for the slope dy/dx → the slip it shows: 'flip' (dx/dy), 'sign' (−dy/dx), 'nodiv' (dy), or null.
    Never a key when v is the right slope (so a right value never gets a trap message) */
export function slopeTrap(dy, dx, v) {
  const near = (a, b) => Math.abs(a - b) < 1e-6;
  if (v == null || !Number.isFinite(v) || !dx || near(v, dy / dx)) return null;
  if (dy && near(v, dx / dy)) return 'flip';
  if (near(v, -dy / dx)) return 'sign';
  if (near(v, dy)) return 'nodiv';
  return null;
}

/** the shared checkMixed notes end with ".": none right after math (house rule), e.g. "השלימו גם את [[a]]" */
export function noDotNote(r) {
  if (r && r.note) r.note = r.note.replace(/\]\]\.$/, ']]');
  return r;
}

/** a deck: every card's `key` differs from the one before (make(r, n) → a card with a `key` and a `kind`) */
export function makeDeck(make, r = Math.random) {
  let n = 0, last = null;
  return () => {
    let it;
    for (let t = 0; t < 30; t++) { it = make(r, n + 1); if (it.sig !== last) break; }
    last = it.sig; n += 1;
    return { ...it, key: `c${n}` };
  };
}
