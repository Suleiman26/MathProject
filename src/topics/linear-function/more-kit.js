/* Small pure helpers shared by the linear-function "תרגול נוסף" types (qtypes batch lf-1; list ./more.jsx).
   Math text goes inside [[…]] in the rich syntax of src/topics/new/rich.jsx: `{n|d}` is a stacked fraction, `y_2`
   a subscript, "-" is drawn as "−". Never `^` or `a/b` in text a student sees.
   Tests: node --test src/topics/linear-function/more-kit.test.mjs */
import { readNum, same } from '../statistics/num-check.js';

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
    Never a key when v is the right slope (so a right value never gets a trap message), nor when v fits two slips */
export function slopeTrap(dy, dx, v) {
  const near = (a, b) => Math.abs(a - b) < 1e-6;
  if (v == null || !Number.isFinite(v) || !dx || near(v, dy / dx)) return null;
  const keys = [];
  if (dy && near(v, dx / dy)) keys.push('flip');
  if (near(v, -dy / dx)) keys.push('sign');
  if (near(v, dy)) keys.push('nodiv');
  // a value that fits two slips (Δx = 4, Δy = ±2: ±2 is "flipped" AND "not divided") gets the neutral line (Fable)
  return keys.length === 1 ? keys[0] : null;
}

/** the shared checkMixed notes end with ".": none right after math (house rule), e.g. "השלימו גם את [[a]]" */
export function noDotNote(r) {
  if (r && r.note) r.note = r.note.replace(/\]\]\.$/, ']]');
  return r;
}

/** number boxes read with readNumOrFrac (batch lf-2). answers: the right numbers; names: each box's name for the
    notes (math in [[…]]); msgFor(i, v, all) → the line for a wrong box.
    → { empty } | { missing, note } (not counted) | { ok: [bool], read, msgs } */
export function checkNums(answers, vals, msgFor, names) {
  const blank = vals.map((v) => !String(v == null ? '' : v).trim());
  if (blank.every(Boolean)) return { empty: true };
  const read = vals.map(readNumOrFrac);
  const miss = read.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
  if (miss.length) {
    const list = miss.map((i) => names[i]);
    const last = list[list.length - 1];
    const what = list.length < 2 ? last : `${list.slice(0, -1).join(', ')} ו${last.startsWith('[[') ? '-' : ''}${last}`;
    const note = miss.every((i) => blank[i]) ? `השלימו גם את ${what}` : `בתיבה של ${what} כתבו מספר בלבד`;
    return { missing: miss, note };
  }
  const ok = read.map((v, i) => same(v, answers[i]));
  return { ok, read, msgs: ok.map((x, i) => (x ? null : msgFor(i, read[i], read))).filter(Boolean) };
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

/* ── batch lf-3 ─────────────────────────────────────────────────────────── */
/** a number for a message: at most 2 decimals, or null when it needs more (0.333… is never shown) */
export function short(v) {
  if (v == null || !Number.isFinite(v)) return null;
  const r = Math.round(v * 100) / 100;
  if (Math.abs(v - r) > 1e-9 || Math.abs(r) > 1e6) return null;
  return String(Object.is(r, -0) ? 0 : r);
}
/** [[4, 'x'], [-2, 'y'], [3, '']] → '4x - 2y + 3' (a 0 term is dropped, never "1x"); nothing left → '0' */
export function sumStr(terms) {
  let out = '';
  for (const [c, v] of terms) {
    if (!c) continue;
    const a = Math.abs(c), body = v ? `${a === 1 ? '' : a}${v}` : `${a}`;
    out += out ? ` ${c < 0 ? '-' : '+'} ${body}` : `${c < 0 ? '-' : ''}${body}`;
  }
  return out || '0';
}
/** the line with a slope n/d as a stacked fraction: 1, 2, 3 → 'y = {1|2}x + 3'; whole slopes as lineStr.
    top: the x sits in the numerator, as EqBox draws it: -2, 3, 2 → 'y = -{2x|3} + 2' */
export function lineFrac(n, d, b, top = false) {
  const f = fracStr(n, d);
  if (!f.includes('{')) return lineStr(Number(f), b);
  const mx = top ? f.replace(/\{(\d+)\|/, (_, a) => `{${a === '1' ? '' : a}x|`) : `${f}x`;
  return `y = ${mx}${b ? ` ${b < 0 ? '-' : '+'} ${Math.abs(b)}` : ''}`;
}
/** does the topic's LineSeg (window −8..8) draw y = mx + b? It takes the first two of the four border points, so a steep
    line through an exact corner would come out as one point (nothing drawn): no card may need such a line */
export function drawable(m, b) {
  if (!m) return Math.abs(b) <= 8;
  const p = [[-8, -8 * m + b], [8, 8 * m + b], [(-8 - b) / m, -8], [(8 - b) / m, 8]]
    .filter(([x, y]) => Math.abs(x) <= 8.01 && Math.abs(y) <= 8.01);
  return p.length >= 2 && Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) > 1;
}
