/* "מצאו את הטעות בפתרון" (qtypes es-4-2-c, board #188) in tab "תרגול נוסף" of chapter "4. פתרון משוואות".
   A student's solution of a linear equation, line by line, with the operation done above each line. Exactly one
   line has an arithmetic mistake; every line after it follows correctly from the line above it. Step 1: tap the
   wrong line. Step 2: the right x.
   Pure logic, no React. Tests: node --test src/topics/equation-solver/wrongLine.test.mjs
   Component: ./WrongLineTab.jsx.

   Families (x0 whole, ±1…±10) and the steps of their solution:
     F1  ax + b = cx + d       move x → move the number → divide
     F2  a(x + p) = d          open → move the number → divide
     F3  a(x + p) = cx + d     open → move x → move the number → divide
     F4  a(x + p) + q = d      open → combine the numbers → move the number → divide
     F5  a(x + p) + mx = d     open → combine the x terms → move the number → divide
     F6  ax + b + mx = d       combine the x terms → move the number → divide
   The mistake sits in the first step, a middle step or the last step, one third each (board #188: "always in the
   last step"); the deck never puts it in the same place more than twice in a row. Its kind is one a student makes
   at that very step:
     open     forgot  2(x + 6) → 2x + 6        sign  -3(x - 4) → -3x - 12     add   2(x + 6) → 2x + 8
     combine  abs     12 - 5 → 17, 5x - 2x → 7x      flip  -12 + 5 → 7        cancel  -12 - 5 → -7
              one     5x + x → 5x                    mult  3x + 4x → 12x
     move x   coef    5x with 2x taken off → 7x      one   5x - x → 5x
     move n   plus    d + b instead of d - b         flip  2 - 12 → 10
     divide   quot    -10 : 2 → 5                    sub   12 : 3 → 9 (taken off, not divided)
   Text convention as in the chapter engine: math inside Hebrew is [[…]]; "*" is drawn "·", "-" "−". */
import { makeR, num, signed, term } from '../new/core.js';

export const TAG = 'מצאו את הטעות בפתרון';
export const ASK = 'זה הפתרון של תלמיד, שלב אחרי שלב, ומעל כל שורה הפעולה שהוא עשה. באחד השלבים יש טעות בחשבון. מצאו אותה ופתרו את המשוואה נכון.';
export const LABELS = { 1: 'מוצאים את השורה השגויה', 2: 'פותרים נכון' };
export const ASK1 = 'השוו כל שורה לשורה שמעליה, ולחצו על השורה שבה החשבון שגוי.';
export const ORD = ['', 'הראשון', 'השני', 'השלישי', 'הרביעי'];

const close = (a, b) => Math.abs(a - b) < 1e-9;
const X = (v) => ({ x: true, v });
const N = (v) => ({ x: false, v });
const one = (t) => (t.x ? term(t.v, 'x') : num(t.v));
const next = (t) => (t.x ? `${t.v < 0 ? '-' : '+'} ${term(Math.abs(t.v), 'x')}` : signed(t.v));
const side = (ts) => ts.map((t, i) => (t.g ? `${t.a === -1 ? '-' : t.a}(x ${signed(t.p)})` : i ? next(t) : one(t))).join(' ');
const show = (S) => `${side(S.L)} = ${side(S.R)}`;
const sumOf = (ts, x) => ts.reduce((s, t) => s + (t.g ? (x ? t.a : t.a * t.p) : t.x === x ? t.v : 0), 0);
/** the solution of a line (every line is linear in x) */
const rootOf = (S) => (sumOf(S.R, false) - sumOf(S.L, false)) / (sumOf(S.L, true) - sumOf(S.R, true));

/* ── the steps: (line, kind of mistake or null) → { op, S, why } | null when that mistake does not fit here ── */
const not = (l, right, wrong) => `[[${l} = ${right}]] ולא [[${wrong}]]`;

function open(S, kind) {
  const [g, ...rest] = S.L;
  const { a, p } = g;
  const right = a * p;
  let c = right;
  if (kind === 'forgot') c = p;
  else if (kind === 'sign') { if (a > 0 && p > 0) return null; c = -right; }
  else if (kind === 'add') { if (a < 0 || p < 0) return null; c = a + p; }
  if (kind && c === right) return null;
  return { op: 'פותחים סוגריים', S: { L: [X(a), N(c), ...rest], R: S.R },
    why: not(side([g]), side([X(a), N(right)]), side([X(a), N(c)])) };
}
/* two like terms joined: u + v; which = x terms or numbers */
function joined(u, v, kind, x) {
  const right = u + v, mixed = u * v < 0;
  switch (kind) {
    case null: return right;
    case 'abs': return mixed ? Math.sign(u) * (Math.abs(u) + Math.abs(v)) : null;
    case 'flip': return right < 0 ? -right : null;
    case 'cancel': return u < 0 && v < 0 ? u - v : null;
    case 'one': return x && Math.abs(v) === 1 ? u : null;
    case 'mult': return x && u > 1 && v > 1 ? u * v : null;
    default: return null;
  }
}
const combine = (x) => (S, kind) => {
  const same = S.L.filter((t) => t.x === x), other = S.L.filter((t) => t.x !== x);
  const [u, v] = same.map((t) => t.v);
  const r = joined(u, v, kind, x);
  if (r == null || (kind && r === u + v)) return null;
  const t = (w) => (x ? X(w) : N(w));
  return { op: 'מכנסים איברים דומים', S: { L: x ? [X(r), ...other] : [...other, N(r)], R: S.R }, why: not(side(same), one(t(u + v)), one(t(r))) };
};
function moveX(S, kind) {
  const a = sumOf(S.L, true), c = sumOf(S.R, true);
  const right = a - c;
  let k = right;
  if (kind === 'coef') k = a + c;
  else if (kind === 'one') { if (Math.abs(c) !== 1) return null; k = a; }
  if (k === 0 || (kind && k === right)) return null;
  return { op: c > 0 ? `מחסירים [[${term(c, 'x')}]] משני האגפים` : `מוסיפים [[${term(-c, 'x')}]] לשני האגפים`,
    S: { L: [X(k), ...S.L.filter((t) => !t.x)], R: S.R.filter((t) => !t.x) },
    why: not(side([X(a), X(-c)]), one(X(right)), one(X(k))) };
}
function moveN(S, kind) {
  const b = sumOf(S.L, false), d = sumOf(S.R, false);
  const right = d - b;
  let r = right;
  if (kind === 'plus') r = d + b;
  else if (kind === 'flip') { if (right > 0) return null; r = -right; }
  if (kind && r === right) return null;
  return { op: b > 0 ? `מחסירים [[${num(b)}]] משני האגפים` : `מוסיפים [[${num(-b)}]] לשני האגפים`,
    S: { L: S.L.filter((t) => t.x), R: [N(r)] }, why: not(side([N(d), N(-b)]), num(right), num(r)) };
}
function divide(S, kind) {
  const k = S.L[0].v, R = S.R[0].v;
  const right = R / k;
  let q = right;
  if (kind === 'quot') { if (k > 0 && R > 0) return null; q = -right; }
  else if (kind === 'sub') { if (k < 0 || R < 0) return null; q = R - k; }
  if (kind && q === right) return null;
  return { op: `מחלקים את שני האגפים ב-[[${num(k)}]]`, S: { L: [X(1)], R: [N(q)] }, why: not(`{${num(R)}|${num(k)}}`, num(right), num(q)) };
}

const combX = combine(true), combN = combine(false);
const KINDS = new Map([[open, ['forgot', 'sign', 'add']], [combX, ['abs', 'one', 'mult']], [combN, ['abs', 'flip', 'cancel']],
  [moveX, ['coef', 'coef', 'one']], [moveN, ['plus', 'flip']], [divide, ['quot', 'sub']]]);
const NAMES = new Map([[open, 'open'], [combX, 'combine'], [combN, 'combine'], [moveX, 'moveX'], [moveN, 'moveN'], [divide, 'divide']]);

/* ── the families: random numbers (the right side's number is worked out from x0) and the path ── */
const mulA = (r) => (r.bool(0.35) ? r.int(-5, -2) : r.int(2, 6));
const FAMS = {
  F1: { w: 0.25, path: [moveX, moveN, divide], draw: (r) => ({ L: [X(r.int(2, 9)), N(r.nz(-12, 12))], c: r.nz(-7, 7) }) },
  F2: { w: 0.2, path: [open, moveN, divide], draw: (r) => ({ L: [{ g: true, a: mulA(r), p: r.nz(-8, 8) }], c: 0 }) },
  F3: { w: 0.2, path: [open, moveX, moveN, divide], draw: (r) => ({ L: [{ g: true, a: mulA(r), p: r.nz(-7, 7) }], c: r.nz(-6, 6) }) },
  F4: { w: 0.15, path: [open, combN, moveN, divide], draw: (r) => ({ L: [{ g: true, a: mulA(r), p: r.nz(-7, 7) }, N(r.nz(-12, 12))], c: 0 }) },
  F5: { w: 0.1, path: [open, combX, moveN, divide], draw: (r) => ({ L: [{ g: true, a: mulA(r), p: r.nz(-7, 7) }, X(r.nz(-6, 6))], c: 0 }) },
  F6: { w: 0.1, path: [combX, moveN, divide], draw: (r) => ({ L: [X(r.int(2, 9)), N(r.nz(-12, 12)), X(r.nz(-7, 7))], c: 0 }) },
};
export const FAM_IDS = Object.keys(FAMS);
export const PLACES = ['first', 'middle', 'last'];

/* a line a student could have written: whole numbers, nothing zero, nothing huge */
const fits = (S, last) => [...S.L, ...S.R].every((t) => t.g || (Number.isInteger(t.v) && t.v !== 0 && Math.abs(t.v) <= 80))
  && (last || Math.abs(sumOf(S.L, true) - sumOf(S.R, true)) >= 2);

/* the whole solution; the mistake `kind` on step e (0 = none) → [{ S, op, why }] or null */
function solve(S0, path, e, kind) {
  const out = [{ S: S0, op: '', why: '' }];
  for (let i = 1; i <= path.length; i++) {
    const r = path[i - 1](out[i - 1].S, i === e ? kind : null);
    if (!r || !fits(r.S, i === path.length)) return null;
    out.push(r);
  }
  return out;
}

const val = (ts, v) => ts.reduce((s, t) => s + (t.g ? t.a * (v + t.p) : t.x ? t.v * v : t.v), 0);

/** one exercise. want: { fam, place: 'first' | 'middle' | 'last' } */
export function make(rand = Math.random, want = {}) {
  const r = makeR(rand);
  // the family, the place of the mistake and its kind are drawn once (a retry only redraws the numbers), so the
  // place stays even though some mistakes need more tries to keep every number whole
  let fam = want.fam;
  if (!fam) { let t = r.rand(); fam = 'F1'; for (const id of FAM_IDS) { t -= FAMS[id].w; if (t < 0) { fam = id; break; } } }
  const { path, draw } = FAMS[fam];
  const place = want.place || r.pick(PLACES);
  const e = place === 'first' ? 1 : place === 'last' ? path.length : r.int(2, path.length - 1);
  const kind = r.pick(KINDS.get(path[e - 1]));
  for (let t = 0; t < 20000; t++) {
    const { L, c } = draw(r);
    const x0 = r.nz(-10, 10);
    const d = val(L, x0) - c * x0;
    if (!Number.isInteger(d) || d === 0 || Math.abs(d) > 60) continue;
    const S0 = { L, R: c ? [X(c), N(d)] : [N(d)] };
    const right = solve(S0, path, 0, null);
    if (!right) continue;
    const lines = solve(S0, path, e, kind);
    if (!lines) continue;
    const xw = lines[path.length].S.R[0].v;
    if (xw === x0 || Math.abs(xw) > 30 || rootOf(lines[e].S) === x0) continue;
    const eq = show(S0);
    return {
      fam, place, e, kind, step: NAMES.get(path[e - 1]), x0, xw, eq,
      lines: lines.map((l) => ({ op: l.op, s: show(l.S) })),
      left: (v) => val(S0.L, v), right: (v) => val(S0.R, v),
      ask2: `פתרו נכון את המשוואה: [[${eq}]]`,
      win: `כל הכבוד! הטעות הייתה בשלב ${ORD[e]}: ${lines[e].why}`,
      fix: `הפתרון הנכון: [[x = ${num(x0)}]]`,
      steps: right.slice(1).map((l) => `${l.op.replace('את שני האגפים ', '')}: [[${show(l.S)}]]`),
    };
  }
  throw new Error(`wrongLine: no exercise (${fam} ${place} ${kind})`);
}

/** a deck: each place twice in every six exercises, in an order nobody can guess, never the same place three times
    in a row; no two equal equations in a row */
export function deck(rand = Math.random) {
  const r = makeR(rand);
  const past = [];
  let bag = [], last = '', n = 0;
  const run3 = (a) => a.some((p, i) => i > 1 && p === a[i - 1] && p === a[i - 2]);
  return () => {
    if (!bag.length) do bag = r.shuffle([...PLACES, ...PLACES]); while (run3([...past, ...bag]));
    const place = bag.shift();
    past.push(place); if (past.length > 2) past.shift();
    let ex;
    for (let t = 0; t < 20; t++) { ex = make(rand, { place }); if (ex.eq !== last) break; }
    last = ex.eq; n += 1;
    return { ...ex, n };
  };
}

/** step 1: line i (1 = the first step) tapped */
export function checkLine(i, ex) {
  if (i === ex.e) return { ok: true };
  return { ok: false, msg: `בשלב ${ORD[i]} החשבון נכון: השורה היא בדיוק מה שיוצא מהשורה שמעליה אחרי הפעולה הזאת. חפשו את הטעות בשלב אחר.` };
}

const clean = (src) => String(src == null ? '' : src).replace(/[‎‏‪-‮⁦-⁩\s]/g, '').replace(/[−–—]/g, '-').replace(/,/g, '.');

/** step 2: x */
export function checkX(src, ex) {
  const s = clean(src).replace(/^[xX]=/, '');
  if (!s) return { ok: false, format: true, msg: 'כתבו כאן מספר' };
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { ok: false, format: true, msg: 'כאן כותבים מספר אחד: כמה זה [[x]]' };
  const v = Number(s);
  if (close(v, ex.x0)) return { ok: true };
  if (close(v, ex.xw)) return { ok: false, msg: 'זה הפתרון שיצא לתלמיד בגלל הטעות. תקנו את השורה השגויה והמשיכו ממנה' };
  return { ok: false, msg: `נציב [[x = ${num(v)}]]: באגף אחד יוצא [[${num(ex.left(v))}]] ובשני [[${num(ex.right(v))}]], והם לא שווים. פתרו שוב` };
}
