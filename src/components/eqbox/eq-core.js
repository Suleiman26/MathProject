/* EqBox model (2026-12-07, spec: design/eq-tools/eqbox-spec.md). Pure logic, no React.
   One shared "same operation on both sides" equation tool for the whole site: terms, operations,
   simplify, brackets, cross-multiply, goals and a safe string → equation parser (no eval).
   Tests: node --test src/components/eqbox/eq-core.test.mjs

   The model
   - A number is an exact fraction {n, d} (d > 0, reduced): no floating error, 1/3 stays 1/3.
   - A term: {id, c, p, v, pi}: coefficient c, power p (0, 1 or 2) of the letter v, and an optional π factor
     (pi 0/1). 3x² = {c:3, p:2, v:'x'}, 14π = {c:14, p:0, pi:1}, 2πr = {c:2, p:1, v:'r', pi:1}.
   - A group: {id, g:1, mul, inner}: mul · (inner terms). (x + 1)/3 is mul 1/3; 2(x + 1) is mul 2.
     Multiplying by its denominator dissolves the fraction; a whole multiplier other than 1 stays as
     brackets the student opens with a tap ("פתח סוגריים").
   - A ratio: {id, r:1, num, den}: a fraction kept as written, for proportions (2/4 = 6/x).
     The only operation on it is cross-multiplying.
   - An equation: {left: item[], right: item[]}. Every operation returns a NEW equation; items that did not
     change keep their id (stable keys for the screen). */

/* ── exact numbers ─────────────────────────────────────────────────────── */
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const LIMIT = 1e12;
export function rat(n, d = 1) {
  if (!Number.isInteger(n) || !Number.isInteger(d) || d === 0) throw new EqError('num');
  if (Math.abs(n) > LIMIT || Math.abs(d) > LIMIT) throw new EqError('big');
  if (n === 0) return { n: 0, d: 1 };
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}
export const ONE = { n: 1, d: 1 };
export const ZERO = { n: 0, d: 1 };
export const neg = (a) => ({ n: a.n === 0 ? 0 : -a.n, d: a.d });
export const add = (a, b) => rat(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a, b) => add(a, neg(b));
export const mul = (a, b) => rat(a.n * b.n, a.d * b.d);
export const div = (a, b) => { if (b.n === 0) throw new EqError('div0'); return rat(a.n * b.d, a.d * b.n); };
export const isZero = (a) => a.n === 0;
export const isInt = (a) => a.d === 1;
export const same = (a, b) => a.n === b.n && a.d === b.d;
export const toNum = (a) => a.n / a.d;

/** "3", "-2", "0.5", "−1.25", "3/4" → exact number, or null */
export function parseNumber(src) {
  const s = String(src == null ? '' : src).replace(/[‎‏‪-‮⁦-⁩\s]/g, '').replace(/[−–—]/g, '-');
  let m;
  try {
    if ((m = /^(-?)(\d{1,9})$/.exec(s))) return rat((m[1] ? -1 : 1) * parseInt(m[2], 10));
    if ((m = /^(-?)(\d{0,7})\.(\d{1,5})$/.exec(s))) {
      const k = m[3].length;
      return rat((m[1] ? -1 : 1) * parseInt((m[2] || '0') + m[3], 10), 10 ** k);
    }
    if ((m = /^(-?)(\d{1,7})\/(\d{1,7})$/.exec(s))) {
      if (+m[3] === 0) return null;
      return rat((m[1] ? -1 : 1) * parseInt(m[2], 10), parseInt(m[3], 10));
    }
  } catch { return null; }
  return null;
}

/** a terminating fraction as a decimal ("2.5"), or null (1/3) */
export function ratDecimal(r) {
  let d = r.d, k2 = 0, k5 = 0;
  while (d % 2 === 0) { d /= 2; k2++; }
  while (d % 5 === 0) { d /= 5; k5++; }
  if (d !== 1) return null;
  const k = Math.max(k2, k5);
  if (k > 6) return null;
  return String(+(r.n / r.d).toFixed(k));
}

/* ── errors (plain Hebrew, same tone as the equation solver) ───────────── */
export class EqError extends Error {
  constructor(code, extra) { super(code); this.code = code; this.extra = extra; }
}
const MSG = {
  empty: 'כתבו מספר בתיבה',
  num: 'כתבו מספר, למשל 3, −2 או 0.5',
  big: 'המספרים יצאו גדולים מדי. נסו פעולה אחרת.',
  add0: 'הוספה או חיסור של 0 לא משנים כלום.',
  mul0: 'כפל ב-0 מוחק את כל המשוואה. בחרו מספר אחר.',
  div0: 'אי אפשר לחלק ב-0.',
  letterMul: 'כופלים ומחלקים רק במספר.',
  pi2: 'כאן לא כופלים ב-π: נסו לחלק ב-π.',
  piDiv: 'אפשר לחלק ב-π רק כשבכל איבר יש π.',
  piGroup: 'קודם מבטלים את השבר או פותחים את הסוגריים, ורק אחר כך כופלים או מחלקים ב-π.',
  ratioFirst: 'כשהנעלם במכנה, מתחילים בהכפלה בהצלבה.',
  crossNo: 'הכפלה בהצלבה אפשרית כשבכל אגף יש שבר אחד בלבד.',
  sides: 'ניתן לפשט רק איברים שנמצאים באותו אגף',
  family: (names) => `לא ניתן לפשט איברים שאינם מאותה משפחה (${names})`,
  openFirst: 'קודם פותחים את הסוגריים: לחצו רק על הסוגריים, ואז על ״פתח סוגריים״.',
  fracFirst: (d) => `את השבר מבטלים קודם: כופלים את שני האגפים ב-${d}.`,
  power: 'החזקה יוצאת גדולה מ-2. נסו פעולה אחרת.',
  twoLetters: 'כאן כופלים רק במספר.',
  // parser (a page that lets the student type an equation)
  p_empty: 'כתבו כאן משוואה',
  p_eq: 'במשוואה יש סימן = בין שני אגפים',
  p_eqs: 'כתבו משוואה אחת, עם סימן = אחד',
  p_side: 'חסר אגף: משני הצדדים של הסימן = צריך להיות ביטוי',
  p_char: 'יש כאן סימן שאי אפשר להשתמש בו. מותר: מספרים, אותיות, π, סוגריים, פעולות חשבון וסימן =',
  p_xnum: 'את המספר כותבים לפני האות: למשל 2x ולא x2',
  p_paren: 'בדקו את הסוגריים: כל סוגר שנפתח צריך להיסגר',
  p_syntax: 'המשוואה לא כתובה נכון. בדקו שלא חסר מספר או אות ליד סימן הפעולה',
  p_pow: 'אפשר להשתמש רק בחזקה 2 (למשל x²)',
  p_letterDen: 'נעלם במכנה אפשרי רק כשבכל אגף יש שבר אחד (פרופורציה)',
  p_noLetter: 'במשוואה צריך להופיע נעלם (אות)',
  p_nested: 'סוגריים בתוך סוגריים עוד לא נתמכים כאן',
};
export function errMsg(code, extra) { const m = MSG[code]; return typeof m === 'function' ? m(extra) : (m || MSG.p_syntax); }
const fail = (code, extra) => ({ err: code, msg: errMsg(code, extra) });
function guard(fn) {
  try { return fn(); } catch (e) { if (e instanceof EqError) return fail(e.code, e.extra); throw e; }
}

/* ── items ─────────────────────────────────────────────────────────────── */
let _id = 0;
const nid = () => `e${++_id}`;
export function term(c, { p = 0, v = null, pi = 0 } = {}) {
  if (typeof c === 'number') c = rat(c);
  if (!p) v = null;
  return { id: nid(), c, p, v, pi: isZero(c) ? 0 : pi };
}
const zeroTerm = () => term(ZERO);
export const isTerm = (it) => !it.g && !it.r;
const isConst = (it) => isTerm(it) && !it.p;
const isZeroTerm = (it) => isTerm(it) && isZero(it.c);
const withId = (t) => ({ ...t, id: nid() });
/** the "family" of like terms: '1' numbers, 'x', 'x²', 'π', 'πr'… */
export function fam(t) { return `${t.pi ? 'π' : ''}${t.p ? t.v : ''}${t.p === 2 ? '²' : ''}` || '1'; }
const rank = (t) => (t.p === 2 ? 0 : t.p === 1 ? 1 : 2);

function mulMono(a, b) {
  if (a.p && b.p && a.v !== b.v) throw new EqError('twoLetters');
  const p = a.p + b.p, pi = a.pi + b.pi;
  if (p > 2) throw new EqError('power');
  if (pi > 1) throw new EqError('pi2');
  return term(mul(a.c, b.c), { p, v: a.p ? a.v : b.v, pi });
}
function polyMul(P, Q) { const out = []; for (const a of P) for (const b of Q) out.push(mulMono(a, b)); return out; }
const scaleTerm = (t, f) => ({ ...t, c: mul(t.c, f), pi: isZero(f) ? 0 : t.pi });
/** a group with a whole multiplier 1 or a single inner term is just terms */
function normGroup(g) {
  if (g.inner.length === 1) { const t = scaleTerm(g.inner[0], g.mul); return [{ ...t, id: g.id }]; }
  if (same(g.mul, ONE)) return g.inner.map(withId);
  return [g];
}

/* ── text (callbacks, steps, tests). The screen draws fractions stacked; this is the plain form. ── */
const MINUS = '−';
function monoBody(t) {
  const a = Math.abs(t.c.n), d = t.c.d;
  const sym = (t.pi ? 'π' : '') + (t.p ? t.v : '') + (t.p === 2 ? '²' : '');
  const top = sym ? (a === 1 ? '' : String(a)) + sym : String(a);
  return d === 1 ? top : `${top}/${d}`;
}
const itemNeg = (it) => (it.g ? it.mul.n < 0 : it.r ? false : it.c.n < 0);
export function polyText(terms) {
  if (!terms.length) return '0';
  return terms.map((t, i) => (i === 0 ? (t.c.n < 0 ? MINUS : '') : t.c.n < 0 ? ` ${MINUS} ` : ' + ') + monoBody(t)).join('');
}
const wrap = (terms) => (terms.length > 1 ? `(${polyText(terms)})` : polyText(terms));
function itemBody(it) {
  if (it.r) return `${wrap(it.num)}/${wrap(it.den)}`;
  if (it.g) {
    const a = Math.abs(it.mul.n), d = it.mul.d;
    const top = (a === 1 ? '' : String(a)) + `(${polyText(it.inner)})`;
    return d === 1 ? top : `${top}/${d}`;
  }
  return monoBody(it);
}
export function sideText(items) {
  if (!items.length) return '0';
  return items.map((it, i) => (i === 0 ? (itemNeg(it) ? MINUS : '') : itemNeg(it) ? ` ${MINUS} ` : ' + ') + itemBody(it)).join('');
}
export const eqText = (eq) => `${sideText(eq.left)} = ${sideText(eq.right)}`;
/** an operand as text: 3, 2x, x², 2π, (−3) when wrapped */
export function operandText(k, paren = true) {
  const t = monoBody(k);
  return k.c.n < 0 ? (paren ? `(${MINUS}${t})` : `${MINUS}${t}`) : t;
}
/** a step description: parts [{t: Hebrew} | {m: math text, k?: operand, items?: items}]; the screen draws
    k / items as math (stacked fractions), m is the plain-text fallback */
export const descText = (parts) => parts.map((p) => p.t ?? p.m).join('');

/* ── questions about an equation ───────────────────────────────────────── */
const allItems = (eq) => [...eq.left, ...eq.right];
export const hasRatio = (eq) => allItems(eq).some((it) => it.r);
function eachTerm(eq, fn) {
  for (const it of allItems(eq)) {
    if (it.r) { it.num.forEach(fn); it.den.forEach(fn); } else if (it.g) it.inner.forEach(fn); else fn(it);
  }
}
/** families that appear (for chips and error text), highest power first, numbers last */
export function families(eq) {
  const seen = new Map();
  eachTerm(eq, (t) => { if (!isZero(t.c) && !seen.has(fam(t))) seen.set(fam(t), t); });
  return [...seen.entries()].sort((a, b) => rank(a[1]) - rank(b[1])).map(([f]) => f);
}
export function letters(eq) { const s = new Set(); eachTerm(eq, (t) => { if (t.p) s.add(t.v); }); return [...s]; }
export const hasPi = (eq) => { let y = false; eachTerm(eq, (t) => { if (t.pi) y = true; }); return y; };
function familyNames(eq) {
  const f = families(eq).filter((x) => x !== '1');
  return f.length ? `\u2066${f.join(', ')}\u2069, מספרים` : 'מספרים';   // the letters as one left-to-right piece inside Hebrew
}
/** is there something to tap and simplify (two like terms on one side, or brackets to open)? */
export function canSimplify(eq) {
  return ['left', 'right'].some((s) => {
    const seen = new Set();
    for (const it of eq[s]) {
      if (it.g && isInt(it.mul)) return true;
      if (!isTerm(it) || isZero(it.c)) continue;
      if (seen.has(fam(it))) return true;
      seen.add(fam(it));
    }
    return false;
  });
}

/* ── operations on both sides ──────────────────────────────────────────── */
const OPS = ['+', '−', '×', '÷'];
export function opDesc(op, k) {
  const m = { m: operandText(k), k };
  if (op === '+') return [{ t: 'מוסיפים ' }, m, { t: ' לשני האגפים' }];
  if (op === '−') return [{ t: 'מחסרים ' }, m, { t: ' משני האגפים' }];
  if (op === '×') return [{ t: 'כופלים את שני האגפים ב-' }, m];
  return [{ t: 'מחלקים את שני האגפים ב-' }, m];
}

/** Read the op box: number text + chosen family (null = number, or {p, v}) + π.
    An empty number with a letter chip means 1 (subtract x). → operand {c, p, v, pi} | {err, msg} */
export function readOperand(op, numText, famPick = null, piOn = false) {
  const s = String(numText ?? '').trim();
  const letter = famPick && famPick.p && (op === '+' || op === '−');
  let c;
  if (s === '' || s === '-' || s === '−') {
    if (!letter && !piOn) return fail('empty');
    c = s ? rat(-1) : ONE;
  } else {
    c = parseNumber(s);
    if (!c) return fail('num');
  }
  if (isZero(c)) return fail(op === '÷' ? 'div0' : op === '×' ? 'mul0' : 'add0');
  return { c, p: letter ? famPick.p : 0, v: letter ? famPick.v : null, pi: piOn ? 1 : 0 };
}

function scaleSide(items, f, dpi) {
  const out = [];
  for (const it of items) {
    if (it.r) throw new EqError('ratioFirst');
    if (it.g) {
      if (dpi) throw new EqError('piGroup');
      out.push(...normGroup({ ...it, mul: mul(it.mul, f) }));
      continue;
    }
    if (isZero(it.c)) { out.push(it); continue; }
    const pi = it.pi + dpi;
    if (pi > 1) throw new EqError('pi2');
    if (pi < 0) throw new EqError('piDiv');
    out.push({ ...it, c: mul(it.c, f), pi });
  }
  return out;
}

/** Apply op ('+', '−', '×', '÷') with operand k ({c, p, v, pi}) to both sides.
    + and −: where the new term meets its exact opposite on a side, the pair cancels at once (board #69);
    the other side is left for the student to simplify.
    → {eq, desc, ghosts: {left, right}, cancelled: {left: id|null, right: id|null}} | {err, msg} */
export function applyOp(eq, op, k) {
  return guard(() => {
    if (!OPS.includes(op)) throw new EqError('p_syntax');
    if (hasRatio(eq)) throw new EqError('ratioFirst');
    if (isZero(k.c)) throw new EqError(op === '÷' ? 'div0' : op === '×' ? 'mul0' : 'add0');
    if (op === '+' || op === '−') {
      const c = op === '+' ? k.c : neg(k.c);
      const out = {}, ghosts = {}, cancelled = {};
      for (const side of ['left', 'right']) {
        const items = eq[side].filter((it) => !isZeroTerm(it));
        const g = term(c, { p: k.p, v: k.v, pi: k.pi });
        ghosts[side] = g;
        const i = items.findIndex((it) => isTerm(it) && fam(it) === fam(g) && same(it.c, neg(c)));
        if (i < 0) { out[side] = [...items, g]; cancelled[side] = null; }
        else {
          cancelled[side] = items[i].id;
          const rest = items.filter((_, j) => j !== i);
          out[side] = rest.length ? rest : [zeroTerm()];
        }
      }
      return { eq: { left: out.left, right: out.right }, desc: opDesc(op, k), ghosts, cancelled };
    }
    if (k.p) throw new EqError('letterMul');
    if (op === '÷' && k.pi && allItems(eq).some((it) => !isTerm(it) || (!isZero(it.c) && !it.pi))) throw new EqError('piDiv');
    const f = op === '×' ? k.c : div(ONE, k.c);
    const dpi = op === '×' ? k.pi : -k.pi;
    return { eq: { left: scaleSide(eq.left, f, dpi), right: scaleSide(eq.right, f, dpi) }, desc: opDesc(op, k), ghosts: null, cancelled: null };
  });
}

/* ── simplify what the student tapped ──────────────────────────────────── */
function sortSide(items) {
  if (!items.every(isTerm)) return items;
  return items.map((t, i) => [t, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(([t]) => t);
}
/** ids: the tapped items (Set or array). One tapped bracket group → open the brackets.
    Two or more like terms on one side → join them.
    → {eq, desc, kind: 'merge'|'expand'} | {err, msg} | null (not enough picked yet) */
export function simplifyPicked(eq, ids) {
  const sel = ids instanceof Set ? ids : new Set(ids);
  const picked = [];
  for (const side of ['left', 'right']) eq[side].forEach((it, idx) => { if (sel.has(it.id)) picked.push({ it, side, idx }); });
  if (!picked.length) return null;
  return guard(() => {
    if (picked.length === 1) {
      const { it, side, idx } = picked[0];
      if (it.r) throw new EqError('ratioFirst');
      if (!it.g) return null;
      if (!isInt(it.mul)) throw new EqError('fracFirst', it.mul.d);
      const opened = it.inner.map((t) => ({ ...scaleTerm(t, it.mul), id: nid() }));
      const items = [...eq[side].slice(0, idx), ...opened, ...eq[side].slice(idx + 1)];
      return { eq: { ...eq, [side]: items }, desc: [{ t: 'פותחים סוגריים: ' }, { m: sideText([it]), items: [it] }], kind: 'expand' };
    }
    if (new Set(picked.map((p) => p.side)).size > 1) throw new EqError('sides');
    const odd = picked.find((p) => !isTerm(p.it));
    if (odd) {
      if (odd.it.r) throw new EqError('ratioFirst');
      if (isInt(odd.it.mul)) throw new EqError('openFirst');
      throw new EqError('fracFirst', odd.it.mul.d);
    }
    if (new Set(picked.map((p) => fam(p.it))).size > 1) throw new EqError('family', familyNames(eq));
    const { side } = picked[0];
    let c = ZERO;
    for (const p of picked) c = add(c, p.it.c);
    const t0 = picked[0].it;
    const merged = isZero(c) ? null : term(c, { p: t0.p, v: t0.v, pi: t0.pi });
    const rest = [];
    eq[side].forEach((it) => {
      if (it.id === t0.id) { if (merged) rest.push(merged); }
      else if (!sel.has(it.id)) rest.push(it);
    });
    const items = rest.length ? sortSide(rest) : [zeroTerm()];
    const its = picked.map((p) => p.it);
    const desc = [{ t: 'מפשטים: ' }, { m: sideText(its), items: its }];
    return { eq: { ...eq, [side]: items }, desc, kind: 'merge', merged };
  });
}

export const swapSides = (eq) => ({ left: eq.right, right: eq.left });

/* ── cross-multiplying a proportion ────────────────────────────────────── */
/** a side that is one fraction → {k: whole factor, num: terms, den: terms}, else null */
function asFraction(items) {
  if (items.length !== 1) return null;
  const it = items[0];
  if (it.r) return { k: ONE, num: it.num, den: it.den };
  if (it.g) return { k: rat(it.mul.n), num: it.inner, den: [term(rat(it.mul.d))] };
  return { k: ONE, num: [{ ...it, c: rat(it.c.n) }], den: [term(rat(it.c.d))] };
}
const plainScalar = (ts) => ts.length === 1 && !ts[0].p && !ts[0].pi;
function product(k, P, Q) {
  if (plainScalar(Q)) [P, Q] = [Q, P];          // scalar first
  if (plainScalar(P)) {
    const s = mul(k, P[0].c);
    if (Q.length === 1) return [{ ...scaleTerm(Q[0], s), id: nid() }];
    return normGroup({ id: nid(), g: 1, mul: s, inner: Q.map(withId) });
  }
  return polyMul(P, Q).map((t) => scaleTerm(t, k));
}
const factorText = (k, ts) => (same(k, ONE) ? wrap(ts) : `${operandText(term(k), false)}${wrap(ts)}`);
/** true when each side is a single fraction and at least one has a real denominator */
export function canCross(eq) {
  const L = asFraction(eq.left), R = asFraction(eq.right);
  if (!L || !R) return false;
  const one = (f) => f.den.length === 1 && isConst(f.den[0]) && same(f.den[0].c, ONE);
  return !(one(L) && one(R));
}
/** a/b = c/d → a·d = c·b. → {eq, desc} | {err, msg} */
export function crossMultiply(eq) {
  return guard(() => {
    if (!canCross(eq)) throw new EqError('crossNo');
    const L = asFraction(eq.left), R = asFraction(eq.right);
    const left = product(L.k, L.num, R.den), right = product(R.k, R.num, L.den);
    const how = `${factorText(L.k, L.num)} · ${wrap(R.den)} = ${factorText(R.k, R.num)} · ${wrap(L.den)}`;
    return { eq: { left, right }, desc: [{ t: 'הכפלה בהצלבה: ' }, { m: how }] };
  });
}

/* ── goals: when is the equation solved? ───────────────────────────────── */
/* goal 'value'  x = a number (also "7 = x"); with π the number may carry π.
   goal 'square' x² = a number (the page then takes the ± root itself).
   goal 'zero'   ax² + bx + c = 0, 0 on the right; the left is put in order of powers by the tool.
   goal 'slope'  y = mx + b (two letters); the right side is put in order (mx before b).
   Whatever the goal: when the letters are gone and each side is one number, the equation has no solution
   (3 = 5) or infinitely many (3 = 3): kind 'none' / 'all'. */
const bare = (it, p) => isTerm(it) && it.p === p && !it.pi && same(it.c, ONE);
const uniqueFams = (items) => new Set(items.map(fam)).size === items.length;
const isZeroSide = (items) => items.length === 1 && isZeroTerm(items[0]);

export function checkGoal(eq, goal = 'value', opt = {}) {
  const all = allItems(eq);
  if (all.every(isConst) && eq.left.length === 1 && eq.right.length === 1) {
    const [a, b] = [eq.left[0], eq.right[0]];
    const eqv = same(a.c, b.c) && (a.pi === b.pi || isZero(a.c));
    return { kind: eqv ? 'all' : 'none' };
  }
  if (goal === 'value' || goal === 'square') {
    const p = goal === 'value' ? 1 : 2;
    for (const [A, B, where] of [[eq.left, eq.right, 'left'], [eq.right, eq.left, 'right']]) {
      if (A.length === 1 && bare(A[0], p) && B.length === 1 && isConst(B[0])) {
        return { kind: goal, letter: A[0].v, value: B[0].c, pi: B[0].pi, side: where };
      }
    }
    return null;
  }
  if (goal === 'zero') {
    const L = eq.left;
    if (!isZeroSide(eq.right) || !L.length || !L.every(isTerm) || L.some((t) => t.pi) || !uniqueFams(L)) return null;
    const ls = new Set(L.filter((t) => t.p).map((t) => t.v));
    if (ls.size !== 1) return null;
    const at = (p) => (L.find((t) => t.p === p) || { c: ZERO }).c;
    const ordered = sortSide(L.filter((t) => !isZero(t.c)));
    const reordered = ordered.some((t, i) => t !== L[i]) || ordered.length !== L.length;
    return { kind: 'zero', letter: [...ls][0], a: at(2), b: at(1), c: at(0), ordered: { left: ordered, right: eq.right }, reordered };
  }
  if (goal === 'slope') {
    const y = opt.y || 'y';
    const [A, B] = [eq.left, eq.right];
    if (A.length !== 1 || !bare(A[0], 1) || A[0].v !== y) return null;
    if (!B.length || !B.every(isTerm) || B.some((t) => t.pi || t.p > 1 || (t.p && t.v === y)) || !uniqueFams(B)) return null;
    const xs = new Set(B.filter((t) => t.p).map((t) => t.v));
    if (xs.size > 1) return null;
    const m = (B.find((t) => t.p === 1) || { c: ZERO }).c, b = (B.find((t) => !t.p) || { c: ZERO }).c;
    const ordered = sortSide(B.filter((t) => !isZero(t.c)));
    const right = ordered.length ? ordered : [zeroTerm()];
    const reordered = right.some((t, i) => t !== B[i]) || right.length !== B.length;
    return { kind: 'slope', letter: y, x: [...xs][0] || opt.x || 'x', m, b, ordered: { left: A, right }, reordered };
  }
  return null;
}
/** a nudge when the goal is reached mirrored: 'swap' (0 = …, or … = y) */
export function goalHint(eq, goal = 'value', opt = {}) {
  if (goal === 'zero' || goal === 'slope') {
    const r = checkGoal(swapSides(eq), goal, opt);
    if (r && r.kind === goal) return 'swap';
  }
  return null;
}
/** the goal as Hebrew + math, for the line above the tool */
export function goalLabel(goal, letter = 'x', opt = {}) {
  if (goal === 'square') return [{ t: 'המטרה: ' }, { m: `${letter}² = מספר` }];
  if (goal === 'zero') return [{ t: 'המטרה: ' }, { m: `a${letter}² + b${letter} + c = 0` }];
  if (goal === 'slope') return [{ t: 'המטרה: ' }, { m: `${opt.y || 'y'} = m${opt.x || 'x'} + b` }];
  return [{ t: 'המטרה: ' }, { m: `${letter} = מספר` }];
}

/* ── the safe parser: string → equation (no eval) ──────────────────────── */
/* Reads "2x+3=5x-1", "y-2=3x-6", "3x²-6x-4=2x²-2x-4", "(x+1)/3 + x/2 = 4", "2πr=14π", "2/4=x/6".
   Multiplication may be implicit (2x, 2πr, 2(x+1)) or written (*, ·, ×). After "/" ONE factor is the
   denominator: "x/2" and "(x+1)/3"; "2/3x" is (2/3)·x. A letter in a denominator ("6/x") makes a
   proportion side. opt.keep: keep a lone fraction on a side as written (2/4 stays 2/4, for proportions). */
const SUP = { '²': 2, '³': 3, '¹': 1 };
function tokenize(src) {
  const s = String(src).replace(/[‎‏‪-‮⁦-⁩]/g, '')
    .replace(/[−–—]/g, '-').replace(/[·×*⋅]/g, '*').replace(/÷/g, '/').replace(/pi/gi, 'π')
    .replace(/\^\s*(\d)/g, (_, d) => (d === '2' ? '²' : d === '1' ? '¹' : '³'));
  const out = [];
  for (let i = 0; i < s.length;) {
    const ch = s[i];
    if (/\s/.test(ch)) { i++; continue; }
    const m = /^\d+(\.\d+)?/.exec(s.slice(i));
    if (m) {
      const [whole, frac = ''] = m[0].split('.');
      out.push({ t: 'num', v: rat(parseInt(whole + frac, 10), 10 ** frac.length) });
      i += m[0].length; continue;
    }
    if (/[a-zA-Z]/.test(ch)) { out.push({ t: 'let', v: ch.toLowerCase() }); i++; continue; }
    if (ch === 'π') { out.push({ t: 'pi' }); i++; continue; }
    if (ch in SUP) { if (SUP[ch] === 3) throw new EqError('p_pow'); out.push({ t: 'pow', v: SUP[ch] }); i++; continue; }
    if ('+-*/()='.includes(ch)) { out.push({ t: ch }); i++; continue; }
    throw new EqError('p_char');
  }
  return out;
}

function makeParser(toks, opt) {
  let i = 0;
  const peek = () => toks[i];
  const isFactorStart = (t) => t && (t.t === 'num' || t.t === 'let' || t.t === 'pi' || t.t === '(');

  /* a factor → {mono} or {poly} */
  function factor() {
    const t = toks[i++];
    if (!t) throw new EqError('p_syntax');
    if (t.t === 'num') {
      if (peek() && peek().t === 'pow') throw new EqError('p_pow');
      return { mono: term(t.v) };
    }
    if (t.t === 'pi') return { mono: term(ONE, { pi: 1 }) };
    if (t.t === 'let') {
      let p = 1;
      if (peek() && peek().t === 'pow') { p = toks[i++].v; }
      if (peek() && peek().t === 'num') throw new EqError('p_xnum');
      return { mono: term(ONE, { p, v: t.v }) };
    }
    if (t.t === '(') {
      const items = side(')', false);
      if (!peek() || peek().t !== ')') throw new EqError('p_paren');
      i++;
      if (peek() && peek().t === 'pow') throw new EqError('p_pow');
      if (items.some((it) => !isTerm(it))) throw new EqError('p_nested');
      return { poly: items };
    }
    throw new EqError('p_syntax');
  }
  /* numerator/denominator accumulators: a monomial times an optional polynomial */
  const fresh = () => ({ mono: term(ONE), poly: null });
  function times(acc, f) {
    if (f.mono) acc.mono = mulMono(acc.mono, f.mono);
    else acc.poly = acc.poly ? polyMul(acc.poly, f.poly) : f.poly;
  }
  const hasLetter = (acc) => acc.mono.p || acc.mono.pi || acc.poly;
  const asTerms = (acc) => (acc.poly ? (acc.mono.p || acc.mono.pi || !same(acc.mono.c, ONE) ? polyMul([acc.mono], acc.poly) : acc.poly) : [acc.mono]);

  /* one summand (between + and −) → items */
  function summand(sign, alone) {
    const num = fresh(); let den = null; let any = false;
    for (;;) {
      const t = peek();
      if (t && t.t === '*') { i++; if (!isFactorStart(peek())) throw new EqError('p_syntax'); continue; }
      if (t && t.t === '/') {
        i++;
        if (!isFactorStart(peek())) throw new EqError('p_syntax');
        if (!den) den = fresh();
        times(den, factor());
        continue;
      }
      if (isFactorStart(t)) { times(num, factor()); any = true; continue; }
      break;
    }
    if (!any) throw new EqError('p_syntax');
    if (sign < 0) num.mono = { ...num.mono, c: neg(num.mono.c) };
    if (den && isZero(den.mono.c)) throw new EqError('div0');
    // a fraction kept as written (proportions), or a letter in the denominator
    if (den && (hasLetter(den) || (opt.keep && alone()))) {
      if (!alone()) throw new EqError('p_letterDen');
      return [{ id: nid(), r: 1, num: asTerms(num), den: asTerms(den) }];
    }
    const scale = den ? div(ONE, den.mono.c) : ONE;
    if (num.poly) {
      if (num.mono.p || num.mono.pi) return polyMul([num.mono], num.poly).map((t) => scaleTerm(t, scale));
      const g = { id: nid(), g: 1, mul: mul(num.mono.c, scale), inner: num.poly };
      if (g.inner.length === 1) return normGroup(g);
      // "(x + 1)" alone is just x + 1; "−(x + 1)" and "2(x + 1)" keep their brackets
      return same(g.mul, ONE) ? g.inner : [g];
    }
    return [scaleTerm(num.mono, scale)];
  }

  function side(stop, top = true) {
    const items = [];
    const start = i;
    let first = true;
    const count = () => {             // is this side a single summand? (look ahead to the end of the side)
      let depth = 0, n = 0;
      for (let j = start; j < toks.length; j++) {
        const t = toks[j];
        if (t.t === '(') depth++;
        else if (t.t === ')') { if (depth === 0) break; depth--; }
        else if (t.t === '=' && depth === 0) break;
        else if ((t.t === '+' || t.t === '-') && depth === 0 && j > start) n++;
      }
      return n === 0;
    };
    for (;;) {
      let sign = 1;
      const t = peek();
      if (t && (t.t === '+' || t.t === '-')) { i++; sign = t.t === '-' ? -1 : 1; if (peek() && (peek().t === '+' || peek().t === '-')) throw new EqError('p_syntax'); }
      else if (!first) break;
      if (!peek() || peek().t === '=' || peek().t === stop) throw new EqError(first ? 'p_side' : 'p_syntax');
      items.push(...summand(sign, top ? count : () => false));
      first = false;
      const n = peek();
      if (!n || n.t === '=' || n.t === stop) break;
      if (n.t !== '+' && n.t !== '-') throw new EqError(n.t === ')' ? 'p_paren' : 'p_syntax');
    }
    return items;
  }
  return { side, at: () => i, peek };
}

/** "2x+3=5x-1" → {ok: true, eq} | {ok: false, err, msg}. opt.keep: keep lone fractions as written. */
export function parseEquation(src, opt = {}) {
  const s = String(src == null ? '' : src).trim();
  if (!s) return { ok: false, ...fail('p_empty') };
  const n = (s.match(/=/g) || []).length;
  if (n === 0) return { ok: false, ...fail('p_eq') };
  if (n > 1) return { ok: false, ...fail('p_eqs') };
  try {
    const toks = tokenize(s);
    let depth = 0;
    for (const t of toks) { if (t.t === '(') depth++; if (t.t === ')') depth--; if (depth < 0) throw new EqError('p_paren'); }
    if (depth) throw new EqError('p_paren');
    const P = makeParser(toks, opt);
    const left = P.side('=');
    if (!P.peek() || P.peek().t !== '=') throw new EqError('p_syntax');
    toks.splice(0, P.at() + 1);
    const P2 = makeParser(toks, opt);
    const right = P2.side(null);
    if (P2.peek()) throw new EqError(P2.peek().t === ')' ? 'p_paren' : 'p_syntax');
    const eq = { left: left.length ? left : [zeroTerm()], right: right.length ? right : [zeroTerm()] };
    if (!letters(eq).length) throw new EqError('p_noLetter');
    return { ok: true, eq };
  } catch (e) {
    if (e instanceof EqError) return { ok: false, ...fail(e.code, e.extra) };
    throw e;
  }
}

/** the result for onSolved, from checkGoal's answer */
export function resultOf(g) {
  if (!g) return null;
  if (g.kind === 'none' || g.kind === 'all') return { kind: g.kind, text: g.kind === 'none' ? 'אין פתרון' : 'אינסוף פתרונות' };
  if (g.kind === 'value' || g.kind === 'square') {
    const vt = sideText([term(g.value, { pi: g.pi })]);
    return { kind: g.kind, letter: g.letter, value: toNum(g.value) * (g.pi ? Math.PI : 1), exact: g.value, pi: !!g.pi, text: `${g.letter}${g.kind === 'square' ? '²' : ''} = ${vt}` };
  }
  if (g.kind === 'zero') return { kind: 'zero', letter: g.letter, a: toNum(g.a), b: toNum(g.b), c: toNum(g.c), exact: { a: g.a, b: g.b, c: g.c }, text: eqText(g.ordered) };
  if (g.kind === 'slope') return { kind: 'slope', m: toNum(g.m), b: toNum(g.b), exact: { m: g.m, b: g.b }, text: eqText(g.ordered) };
  return null;
}
