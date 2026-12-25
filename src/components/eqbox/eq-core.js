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
   - A product / algebraic fraction (round 2): {id, q:1, k, nf: [poly…], df: [poly…]}: k · nf₁·nf₂… / (df₁·df₂…).
     Factors are kept as written: 3x(x + 2), (x + 3)², c(x − p)(x − q) (df empty, the student opens them with a
     tap), a/(x + p), (x + 3)²/x (the unknown in a denominator: cleared by × the denominator, a "den chip").
     A factor is a poly; a single-term factor is always the bare letter (its number went into k).
     The domain (x ≠ p) comes from the denominators of the starting equation: domainOf(eq).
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
  ratioFirst: 'בפרופורציה מתחילים בהכפלה בהצלבה.',
  crossNo: 'הכפלה בהצלבה אפשרית כשבכל אגף יש שבר אחד בלבד.',
  sides: 'ניתן לפשט רק איברים שנמצאים באותו אגף',
  family: (names) => `לא ניתן לפשט איברים שאינם מאותה משפחה (${names})`,
  openFirst: 'קודם פותחים את הסוגריים: לחצו רק על הסוגריים, ואז על ״פתח סוגריים״.',
  fracFirst: (d) => `את השבר מבטלים קודם: כופלים את שני האגפים ב-${d}.`,
  power: 'החזקה יוצאת גדולה מ-2. נסו פעולה אחרת.',
  twoLetters: 'כאן כופלים רק במספר.',
  // whole-number coefficients (option whole, like the old quadratic tool)
  whole: 'כתבו מספר שלם, למשל 3 או −2.',
  notWhole: (k) => (k ? `לא כל האיברים מתחלקים ב-${k}. נסו פעולה אחרת.` : 'כאן המקדמים נשארים מספרים שלמים. נסו פעולה אחרת.'),
  // multiplying by an expression with the unknown (only to clear a denominator)
  exprMul: 'כופלים בביטוי עם נעלם רק כדי לבטל מכנה: בחרו מכנה מהמשוואה.',
  exprOp: 'בביטוי עם נעלם רק כופלים (כדי לבטל מכנה).',
  denFirst: 'כשהנעלם במכנה, מתחילים בכפל שני האגפים במכנה המשותף.',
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
  p_den: 'במכנה אפשר רק גורמים כמו x או (x + 3)',
  p_piDen: 'π עם נעלם במכנה עוד לא נתמך כאן',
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
export const isTerm = (it) => !it.g && !it.r && !it.q;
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

/* ── factors (products and algebraic fractions) ───────────────────────── */
/** a poly's fingerprint: equal factors have equal keys (order of terms does not matter) */
export const polyKey = (P) => P.filter((t) => !isZero(t.c)).map((t) => `${fam(t)}${t.v || ''}:${t.c.n}/${t.c.d}`).sort().join('|');
export const sameFactor = (a, b) => polyKey(a) === polyKey(b);
/** the bare letter as a factor: [x] */
export const isLetterFactor = (P) => P.length === 1 && P[0].p === 1 && same(P[0].c, ONE) && !P[0].pi;
const letterFactors = (t) => Array.from({ length: t.p || 0 }, () => [term(ONE, { p: 1, v: t.v })]);
const copyPoly = (P) => P.map(withId);
/** like terms joined, zeros dropped, highest power first */
function combine(ts) {
  const by = new Map();
  for (const t of ts) {
    const f = fam(t) + (t.v || '');
    by.set(f, by.has(f) ? { ...by.get(f), c: add(by.get(f).c, t.c) } : { ...t });
  }
  const out = [...by.values()].filter((t) => !isZero(t.c)).map(withId);
  return out.length ? sortSide(out) : [zeroTerm()];
}
/** k · nf / df → the simplest item(s): a term, a group k(…), or a product/fraction item */
function buildQ(k, nf, df) {
  if (isZero(k)) return [zeroTerm()];
  if (df.length) return [{ id: nid(), q: 1, k, nf, df }];
  const lf = nf.filter(isLetterFactor), polys = nf.filter((P) => !isLetterFactor(P));
  if (lf.length > 2) throw new EqError('power');
  if (!polys.length) return [term(k, { p: lf.length, v: lf.length ? lf[0][0].v : null })];
  if (polys.length === 1 && !lf.length) return normGroup({ id: nid(), g: 1, mul: k, inner: copyPoly(polys[0]) });
  return [{ id: nid(), q: 1, k, nf, df: [] }];
}
/** a product item opened: all its factors multiplied out, like terms joined */
function expandQ(it) {
  let acc = [term(it.k)];
  for (const P of it.nf) acc = polyMul(acc, P);
  return combine(acc);
}
/** a linear factor's root (x + 3 → −3, x → 0, 2x − 1 → 1/2), or null */
function rootOf(P) {
  const a = P.find((t) => t.p === 1), b = P.find((t) => !t.p);
  if (!a || P.some((t) => t.p > 1 || t.pi) || P.length > 2) return null;
  return div(neg(b ? b.c : ZERO), a.c);
}
const isLinearFactor = (P) => P.some((t) => t.p === 1) && P.every((t) => t.p <= 1 && !t.pi) && new Set(P.filter((t) => t.p).map((t) => t.v)).size === 1;

/* ── text (callbacks, steps, tests). The screen draws fractions stacked; this is the plain form. ── */
const MINUS = '−';
function monoBody(t) {
  const a = Math.abs(t.c.n), d = t.c.d;
  const sym = (t.pi ? 'π' : '') + (t.p ? t.v : '') + (t.p === 2 ? '²' : '');
  const top = sym ? (a === 1 ? '' : String(a)) + sym : String(a);
  return d === 1 ? top : `${top}/${d}`;
}
const itemNeg = (it) => (it.g ? it.mul.n < 0 : it.r ? false : it.q ? it.k.n < 0 : it.c.n < 0);
/** factors as text: the letter part (x, x²) then the brackets, a repeated bracket as (…)² */
export function factorsText(fs) {
  const lf = fs.filter(isLetterFactor), polys = fs.filter((P) => !isLetterFactor(P));
  let out = lf.length ? lf[0][0].v + (lf.length === 2 ? '²' : '') : '';
  for (let i = 0; i < polys.length; i++) {
    const sq = i + 1 < polys.length && sameFactor(polys[i], polys[i + 1]);
    out += `(${polyText(polys[i])})${sq ? '²' : ''}`;
    if (sq) i++;
  }
  return out;
}
function qText(it) {
  const a = Math.abs(it.k.n), d = it.k.d;
  const top = (a === 1 && it.nf.length ? '' : String(a)) + factorsText(it.nf);
  if (!it.df.length && d === 1) return top;
  const pieces = (d !== 1 ? 1 : 0) + (it.df.some(isLetterFactor) ? 1 : 0) + it.df.filter((P) => !isLetterFactor(P)).length;
  const bottom = (d !== 1 ? String(d) : '') + factorsText(it.df);
  return `${top}/${pieces > 1 ? `(${bottom})` : bottom}`;
}
export function polyText(terms) {
  if (!terms.length) return '0';
  return terms.map((t, i) => (i === 0 ? (t.c.n < 0 ? MINUS : '') : t.c.n < 0 ? ` ${MINUS} ` : ' + ') + monoBody(t)).join('');
}
const wrap = (terms) => (terms.length > 1 ? `(${polyText(terms)})` : polyText(terms));
function itemBody(it) {
  if (it.r) return `${wrap(it.num)}/${wrap(it.den)}`;
  if (it.q) return qText(it);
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
/** an operand as text: 3, 2x, x², 2π, (−3) when wrapped; × an expression: (x + 3), 2(x − 1), (x − 2)(x + 1) */
export function operandText(k, paren = true) {
  const t = k.fs && k.fs.length ? (same(k.c, ONE) || same(k.c, rat(-1)) ? '' : monoBody({ ...k, fs: null, p: 0, pi: 0 })) + factorsText(k.fs) : monoBody(k);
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
    if (it.r) { it.num.forEach(fn); it.den.forEach(fn); } else if (it.g) it.inner.forEach(fn);
    else if (it.q) { it.nf.forEach((P) => P.forEach(fn)); it.df.forEach((P) => P.forEach(fn)); } else fn(it);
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
      if (it.q && !it.df.length && isInt(it.k)) return true;
      if (!isTerm(it) || isZero(it.c)) continue;
      if (seen.has(fam(it))) return true;
      seen.add(fam(it));
    }
    return false;
  });
}

/** an algebraic fraction (a letter in a denominator) on either side? */
export const hasLetterDen = (eq) => allItems(eq).some((it) => it.q && it.df.length);
/** the different denominator factors of the algebraic fractions now in the equation: [(x + 3)], [x, (x − 1)] */
export function denFactors(eq) {
  const out = [];
  for (const it of allItems(eq)) if (it.q) for (const P of it.df) if (!out.some((Q) => sameFactor(P, Q))) out.push(P);
  return out;
}
/** the common denominator: every factor as often as one fraction needs it ((x − 2)(x + 1), x²…) */
export function lcdOf(eq) {
  const need = [];
  for (const it of allItems(eq)) {
    if (!it.q) continue;
    const here = [];
    for (const P of it.df) { const e = here.find((h) => sameFactor(h.P, P)); if (e) e.n++; else here.push({ P, n: 1 }); }
    for (const h of here) { const e = need.find((x) => sameFactor(x.P, h.P)); if (!e) need.push({ ...h }); else e.n = Math.max(e.n, h.n); }
  }
  return need.flatMap((x) => Array.from({ length: x.n }, () => x.P));
}
/** the den chips for "×": each denominator, and the common one when there are several factors */
export function denChoices(eq) {
  const fs = denFactors(eq);
  const out = fs.map((P) => ({ key: polyKey(P), fs: [P], text: factorsText([P]) }));
  const lcd = lcdOf(eq);
  if (lcd.length > 1) out.push({ key: lcd.map(polyKey).join('·'), fs: lcd, text: factorsText(lcd), lcd: true });
  return out;
}
/** the values the unknown may not take (a denominator would be 0), from the equation's algebraic fractions */
export function domainOf(eq) {
  const out = [];
  const addRoot = (P) => { const r = rootOf(P); if (r && !out.some((x) => same(x, r))) out.push(r); };
  for (const it of allItems(eq)) {
    if (it.q) it.df.forEach(addRoot);
    if (it.r && it.den.some((t) => t.p)) addRoot(it.den);
  }
  return out;
}
/** "x ≠ −3" (or "x ≠ 2, x ≠ −1") */
export function domainText(dom, letter = 'x') {
  return dom.map((r) => `${letter} ≠ ${sideText([term(r)])}`).join(', ');
}

/* ── operations on both sides ──────────────────────────────────────────── */
const OPS = ['+', '−', '×', '÷'];
export function opDesc(op, k) {
  const m = { m: operandText(k), k };
  if (op === '+') return [{ t: 'מוסיפים ' }, m, { t: ' לשני האגפים' }];
  if (op === '−') return [{ t: 'מחסרים ' }, m, { t: ' משני האגפים' }];
  if (op === '×' && k.fs && k.fs.length) {
    const dom = [];
    for (const P of k.fs) { const r = rootOf(P); if (r && !dom.some((x) => same(x, r))) dom.push(r); }
    const v = (k.fs.flat().find((t) => t.p) || {}).v || 'x';
    return [{ t: 'כופלים את שני האגפים ב-' }, m, ...(dom.length ? [{ t: ', כאשר ' }, { m: domainText(dom, v) }] : [])];
  }
  if (op === '×') return [{ t: 'כופלים את שני האגפים ב-' }, m];
  return [{ t: 'מחלקים את שני האגפים ב-' }, m];
}

/** Read the op box: number text + chosen family (null = number, or {p, v}) + π.
    An empty number with a letter chip means 1 (subtract x). π may be typed in the box too ("2π", "π").
    opt.den: the picked den chip's factors (only with ×): the operand is the number times that expression.
    opt.whole: only whole numbers. → operand {c, p, v, pi, fs} | {err, msg} */
export function readOperand(op, numText, famPick = null, piOn = false, opt = {}) {
  let s = String(numText ?? '').trim();
  const nPi = (s.match(/π/g) || []).length;
  if (nPi > 1) return fail('num');
  if (nPi) { s = s.replace('π', '').trim(); piOn = true; }
  const letter = famPick && famPick.p && (op === '+' || op === '−');
  const den = op === '×' && opt.den && opt.den.length ? opt.den : null;
  let c;
  if (s === '' || s === '-' || s === '−') {
    if (!letter && !piOn && !den) return fail('empty');
    c = s ? rat(-1) : ONE;
  } else {
    c = parseNumber(s);
    if (!c) return fail('num');
  }
  if (opt.whole && !isInt(c)) return fail('whole');
  if (isZero(c)) return fail(op === '÷' ? 'div0' : op === '×' ? 'mul0' : 'add0');
  return { c, p: letter ? famPick.p : 0, v: letter ? famPick.v : null, pi: piOn ? 1 : 0, fs: den ? den.map(copyPoly) : null };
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
    if (it.q) {
      if (dpi) throw new EqError('piGroup');
      out.push({ ...it, k: mul(it.k, f) });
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
/** one item times the expression K (number K.c times the factors K.fs); a denominator met by its factor cancels */
function mulExpr(it, K) {
  let k, nf, df;
  if (isTerm(it)) {
    if (isZero(it.c)) return [it];
    if (it.pi) throw new EqError('piGroup');
    k = it.c; nf = letterFactors(it); df = [];
  } else if (it.g) { k = it.mul; nf = [it.inner]; df = []; }
  else { k = it.k; nf = [...it.nf]; df = [...it.df]; }
  k = mul(k, K.c);
  nf = [...nf, ...K.fs.map(copyPoly)];
  for (let i = df.length - 1; i >= 0; i--) {
    const j = nf.findIndex((P) => sameFactor(P, df[i]));
    if (j >= 0) { nf.splice(j, 1); df.splice(i, 1); }
  }
  return buildQ(k, nf, df);
}
/** any coefficient that is not a whole number? */
const hasFracCoef = (eq) => allItems(eq).some((it) => (it.q ? !isInt(it.k) : it.g ? !isInt(it.mul) || it.inner.some((t) => !isInt(t.c)) : it.r ? false : !isInt(it.c)));

export function applyOp(eq, op, k, opt = {}) {
  const r = applyOp0(eq, op, k);
  if (!r.err && opt.whole && hasFracCoef(r.eq) && !hasFracCoef(eq)) {
    return fail('notWhole', op === '÷' ? operandText(k, false) : null);
  }
  return r;
}
function applyOp0(eq, op, k) {
  return guard(() => {
    if (!OPS.includes(op)) throw new EqError('p_syntax');
    if (k.fs && k.fs.length) {
      if (op !== '×') throw new EqError('exprOp');
      if (hasRatio(eq)) throw new EqError('ratioFirst');
      if (isZero(k.c)) throw new EqError('mul0');
      const dens = denFactors(eq);
      if (!k.fs.every((P) => dens.some((D) => sameFactor(D, P)))) throw new EqError('exprMul');
      const side = (items) => items.flatMap((it) => mulExpr(it, k));
      return { eq: { left: side(eq.left), right: side(eq.right) }, desc: opDesc(op, k), ghosts: null, cancelled: null };
    }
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
      if (it.q) {
        if (it.df.length) throw new EqError('denFirst');
        if (!isInt(it.k)) throw new EqError('fracFirst', it.k.d);
        const opened = expandQ(it);
        const items = [...eq[side].slice(0, idx), ...opened, ...eq[side].slice(idx + 1)];
        return { eq: { ...eq, [side]: items }, desc: [{ t: 'פותחים סוגריים: ' }, { m: sideText([it]), items: [it] }], kind: 'expand' };
      }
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
      if (odd.it.q && odd.it.df.length) throw new EqError('denFirst');
      const m = odd.it.q ? odd.it.k : odd.it.mul;
      if (isInt(m)) throw new EqError('openFirst');
      throw new EqError('fracFirst', m.d);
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
  if (it.q) return null;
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
   goal 'clear'  no unknown left in a denominator (after × the common denominator; the page goes on).
   Whatever the goal: when the letters are gone and each side is one number, the equation has no solution
   (3 = 5) or infinitely many (3 = 3): kind 'none' / 'all'. */
const bare = (it, p) => isTerm(it) && it.p === p && !it.pi && same(it.c, ONE);
const uniqueFams = (items) => new Set(items.map(fam)).size === items.length;
const isZeroSide = (items) => items.length === 1 && isZeroTerm(items[0]);

export function checkGoal(eq, goal = 'value', opt = {}) {
  const all = allItems(eq);
  if (goal === 'clear') {   // no unknown left in a denominator (the page goes on from there)
    if (all.some((it) => (it.q && it.df.length) || (it.r && it.den.some((t) => t.p)))) return null;
    return { kind: 'clear', eq };
  }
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
  if (goal === 'clear') return [{ t: 'המטרה: משוואה בלי ' }, { m: letter }, { t: ' במכנה' }];
  return [{ t: 'המטרה: ' }, { m: `${letter} = מספר` }];
}

/* ── the safe parser: string → equation (no eval) ──────────────────────── */
/* Reads "2x+3=5x-1", "y-2=3x-6", "3x²-6x-4=2x²-2x-4", "(x+1)/3 + x/2 = 4", "2πr=14π", "2/4=x/6".
   Multiplication may be implicit (2x, 2πr, 2(x+1)) or written (*, ·, ×). After "/" ONE factor is the
   denominator: "x/2" and "(x+1)/3"; "2/3x" is (2/3)·x. A letter in a denominator ("6/x") makes a
   proportion side. opt.keep: keep a lone fraction on a side as written (2/4 stays 2/4, for proportions).
   Round 2: products stay as written (3x(x + 2), (x + 3)², 2(x − 1)(x + 4)) for the student to open; a letter in
   a denominator next to other summands (a/(x + p) + b = c) is an algebraic fraction, cleared by × the denominator;
   opt.noRatio: a lone one too (no proportion / cross-multiplying). Greek letters (θ, α, β…) are letters. */
const LETTER = /[a-zA-Zα-ορ-ωΑ-ΟΡ-Ω]/;   // Latin and Greek, without π and Π (π is a number here)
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
    if (LETTER.test(ch)) { out.push({ t: 'let', v: ch.toLowerCase() }); i++; continue; }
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
      // one product in needless brackets, "(4(21 - x))": the same as without them
      if (items.length === 1 && items[0].g && isInt(items[0].mul) && !(peek() && peek().t === 'pow')) {
        return { mono: term(items[0].mul), polys: [items[0].inner] };
      }
      if (items.some((it) => !isTerm(it))) throw new EqError('p_nested');
      if (peek() && peek().t === 'pow') {         // (x + 3)² = (x + 3)(x + 3)
        if (toks[i++].v !== 2) throw new EqError('p_pow');
        return { polys: [items, copyPoly(items)] };
      }
      return { polys: [items] };
    }
    throw new EqError('p_syntax');
  }
  /* numerator/denominator accumulators: a monomial times the brackets, kept as written */
  const fresh = () => ({ mono: term(ONE), polys: [] });
  function times(acc, f) {
    if (f.mono) acc.mono = mulMono(acc.mono, f.mono);
    if (!f.polys) return;
    for (const P of f.polys) {
      if (P.length === 1) acc.mono = mulMono(acc.mono, P[0]);   // (2x) is just 2x
      else acc.polys.push(P);
    }
  }
  const hasLetter = (acc) => acc.mono.p || acc.mono.pi || acc.polys.length;
  /** all multiplied out (the proportion form, as before round 2) */
  const asTerms = (acc) => {
    if (!acc.polys.length) return [acc.mono];
    let out = acc.polys[0];
    for (const P of acc.polys.slice(1)) out = polyMul(out, P);
    return acc.mono.p || acc.mono.pi || !same(acc.mono.c, ONE) ? polyMul([acc.mono], out) : out;
  };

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
    const letterDen = den && hasLetter(den);
    // a fraction kept as written (proportions): a lone one with the unknown in its denominator, or any lone one (keep)
    if (den && (letterDen || opt.keep) && alone() && (opt.keep || !opt.noRatio)) {
      return [{ id: nid(), r: 1, num: asTerms(num), den: asTerms(den) }];
    }
    // an algebraic fraction: a/(x + p), (x + 3)²/x, 3/(x(x − 1))
    if (letterDen) {
      if (num.mono.pi || den.mono.pi) throw new EqError('p_piDen');
      const df = [...letterFactors(den.mono), ...den.polys];
      if (!df.every(isLinearFactor)) throw new EqError('p_den');
      return [{ id: nid(), q: 1, k: div(num.mono.c, den.mono.c), nf: [...letterFactors(num.mono), ...num.polys], df }];
    }
    const scale = den ? div(ONE, den.mono.c) : ONE;
    if (!num.polys.length) return [scaleTerm(num.mono, scale)];
    if (num.mono.pi) return asTerms(num).map((t) => scaleTerm(t, scale));
    if (num.polys.length === 1 && !num.mono.p) {
      const g = { id: nid(), g: 1, mul: mul(num.mono.c, scale), inner: num.polys[0] };
      // "(x + 1)" alone is just x + 1; "−(x + 1)" and "2(x + 1)" keep their brackets
      return same(g.mul, ONE) ? g.inner : [g];
    }
    // a product kept as written: 3x(x + 2), (x + 3)², 2(x − 1)(x + 4)
    return [{ id: nid(), q: 1, k: mul(num.mono.c, scale), nf: [...letterFactors(num.mono), ...num.polys], df: [] }];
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

/** the result for onSolved, from checkGoal's answer. dom: the excluded values (domainOf) → outside: true */
export function resultOf(g, dom = []) {
  if (!g) return null;
  if (g.kind === 'clear') return { kind: 'clear', text: eqText(g.eq), eq: g.eq };
  if (g.kind === 'none' || g.kind === 'all') return { kind: g.kind, text: g.kind === 'none' ? 'אין פתרון' : 'אינסוף פתרונות' };
  if (g.kind === 'value' || g.kind === 'square') {
    const vt = sideText([term(g.value, { pi: g.pi })]);
    const outside = g.kind === 'value' && !g.pi && dom.some((x) => same(x, g.value));
    return { kind: g.kind, letter: g.letter, value: toNum(g.value) * (g.pi ? Math.PI : 1), exact: g.value, pi: !!g.pi, outside, text: `${g.letter}${g.kind === 'square' ? '²' : ''} = ${vt}` };
  }
  if (g.kind === 'zero') return { kind: 'zero', letter: g.letter, a: toNum(g.a), b: toNum(g.b), c: toNum(g.c), exact: { a: g.a, b: g.b, c: g.c }, text: eqText(g.ordered) };
  if (g.kind === 'slope') return { kind: 'slope', m: toNum(g.m), b: toNum(g.b), exact: { m: g.m, b: g.b }, text: eqText(g.ordered) };
  return null;
}
