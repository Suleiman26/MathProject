/* "מצאו את הטעות בפתרון" (qtypes es-4-2-c) in tab "תרגול נוסף" of chapter "4. פתרון משוואות".
   A student's solution of a linear equation, line by line, with the operation done above each line. Exactly one
   step line has an arithmetic mistake; the lines after it follow it correctly. Step 1: tap the wrong line.
   Step 2: type the right x. Step 3: check by substitution (what both sides equal).
   Pure logic, no React. Tests: node --test src/topics/equation-solver/wrongLine.test.mjs
   Component: ./WrongLineTab.jsx. Brief: design/qtypes-build/_night-build/brief-es-4-2-c.md.

   Families (x0 whole, ±1…±9):
     F1  ax + b = cx + d     → − cx (or + |c|x)  → − b (or + |b|)  → ÷ k      k = a − c, |k| 2…12, k may be < 0
     F2  a(x + p) = d        → open brackets      → − ap (or + |ap|) → ÷ a
   Mistakes (the wrong line, uniform over lines 2–4; every number shown stays whole):
     line 2  F1 'coef'  a + c instead of a − c          F2 'forgot' ax + p     F2 'sign' ax − ap
     line 3  'plus'  d + b instead of d − b             'flip'  b − d (the side's sign flipped)
     line 4  'quot'  the quotient's sign flipped
   Text convention as in the chapter engine: math inside Hebrew is [[…]]; "*" is drawn "·", "-" "−". */
import { makeR, num, signed, term } from '../new/core.js';

export const TAG = 'מצאו את הטעות בפתרון';
export const ASK = 'זה הפתרון של תלמיד, שורה אחרי שורה, ומעל כל שורה הפעולה שהוא עשה. באחת השורות יש טעות בחשבון: מצאו אותה, פתרו נכון ובדקו בהצבה.';
export const LABELS = { 1: 'מוצאים את השורה השגויה', 2: 'פותרים נכון', 3: 'בודקים בהצבה' };
export const ASKS = {
  1: 'לחצו על השורה שבה החשבון שגוי.',
  2: 'מה הפתרון הנכון של המשוואה?',
};
export const ORD = ['הראשונה', 'השנייה', 'השלישית', 'הרביעית'];

const par = (v) => (v < 0 ? `(${num(v)})` : num(v));
const opConst = (b) => (b > 0 ? `מחסירים [[${num(b)}]] משני האגפים` : `מוסיפים [[${num(-b)}]] לשני האגפים`);
const opDiv = (k) => `מחלקים את שני האגפים ב-[[${num(k)}]]`;
const close = (a, b) => Math.abs(a - b) < 1e-9;

/* the four lines of a solution: line 0 the equation, then { op, s } ×3 */
function lineSet(eq, op1, k, b, d) {
  // after line 1 the solution is "kx + b = d" (k, b, d as the line shows them, right or wrong)
  const R = d - b;
  return [
    { op: '', s: eq },
    { op: op1, s: `${term(k, 'x')} ${signed(b)} = ${num(d)}` },
    { op: opConst(b), s: `${term(k, 'x')} = ${num(R)}` },
    { op: opDiv(k), s: `x = ${num(R / k)}` },
  ];
}

function makeF1(r) {
  for (let t = 0; t < 400; t++) {
    const x0 = r.nz(-9, 9), a = r.int(2, 9), c = r.nz(-7, 7, [a]), k = a - c;
    if (Math.abs(k) < 2 || Math.abs(k) > 12) continue;
    const b = r.nz(-12, 12), d = k * x0 + b;
    if (d === 0 || Math.abs(d) > 40) continue;
    const eq = `${term(a, 'x')} ${signed(b)} = ${term(c, 'x')} ${signed(d)}`;
    const op1 = c > 0 ? `מחסירים [[${term(c, 'x')}]] משני האגפים` : `מוסיפים [[${term(-c, 'x')}]] לשני האגפים`;
    return { fam: 'F1', x0, a, b, c, d, k, eq, op1, cst: b, rhs: d,
      left: (v) => a * v + b, right: (v) => c * v + d,
      leftText: (v) => `${a} * ${par(v)} ${signed(b)}`, rightText: (v) => `${c === 1 ? '' : c === -1 ? '-' : `${c} * `}${par(v)} ${signed(d)}`,
      open: `${term(a, 'x')} ${c > 0 ? '-' : '+'} ${term(Math.abs(c), 'x')}` };
  }
  return null;
}
function makeF2(r) {
  for (let t = 0; t < 400; t++) {
    const a = r.int(2, 6), p = r.nz(-8, 8), x0 = r.nz(-9, 9, [-p]), d = a * (x0 + p);
    if (Math.abs(d) > 60) continue;
    const eq = `${a}(x ${signed(p)}) = ${num(d)}`;
    return { fam: 'F2', x0, a, p, d, k: a, eq, op1: 'פותחים סוגריים', cst: a * p, rhs: d,
      left: (v) => a * (v + p), right: () => d,
      leftText: (v) => `${a}(${num(v)} ${signed(p)})`, rightText: () => num(d) };
  }
  return null;
}

/* the mistake on line e: returns { lines, xw, kind, why } or null when it would show a non-whole number */
function mistake(base, e, kind) {
  const { k, cst, rhs, x0 } = base;
  let lines, xw, why;
  if (e === 1) {
    let k1 = k, c1 = cst;
    if (kind === 'coef') k1 = base.a + base.c;
    else if (kind === 'forgot') c1 = base.p;
    else if (kind === 'sign') c1 = -cst;
    if (k1 === k && c1 === cst) return null;
    if (Math.abs(k1) < 2 || c1 === 0) return null;
    const R1 = rhs - c1;
    if (R1 === 0 || R1 % k1 !== 0) return null;
    xw = R1 / k1;
    lines = lineSet(base.eq, base.op1, k1, c1, rhs);
    const shown = `${term(k1, 'x')} ${signed(c1)}`;
    why = base.fam === 'F1'
      ? `[[${base.open} = ${term(k, 'x')}]], ולא [[${term(k1, 'x')}]]`
      : `[[${base.a}(x ${signed(base.p)}) = ${term(k, 'x')} ${signed(cst)}]], ולא [[${shown}]]`;
  } else if (e === 2) {
    const R = rhs - cst;
    const Rw = kind === 'plus' ? rhs + cst : cst - rhs;
    if (Rw === R || Rw === 0 || Rw % k !== 0) return null;
    xw = Rw / k;
    lines = lineSet(base.eq, base.op1, k, cst, rhs);
    lines[2] = { op: lines[2].op, s: `${term(k, 'x')} = ${num(Rw)}` };
    lines[3] = { op: lines[3].op, s: `x = ${num(xw)}` };
    why = `[[${num(rhs)} ${cst > 0 ? '-' : '+'} ${num(Math.abs(cst))} = ${num(R)}]], ולא [[${num(Rw)}]]`;
  } else {
    xw = -x0;
    lines = lineSet(base.eq, base.op1, k, cst, rhs);
    lines[3] = { op: lines[3].op, s: `x = ${num(xw)}` };
    why = `[[{${num(rhs - cst)}|${num(k)}} = ${num(x0)}]], ולא [[${num(xw)}]]`;
  }
  if (xw === x0 || xw === 0 || !Number.isInteger(xw)) return null;
  return { lines, xw, kind, why };
}

const KINDS = { F1: { 1: ['coef'], 2: ['plus', 'flip'], 3: ['quot'] }, F2: { 1: ['forgot', 'sign'], 2: ['plus', 'flip'], 3: ['quot'] } };

export function make(rand = Math.random, want = {}) {
  const r = makeR(rand);
  // the family, the wrong line and its kind are drawn once (a retry only redraws the numbers), so the wrong
  // line stays uniform even though some mistakes need more tries to keep every number whole
  const fam = want.fam || (r.bool(0.6) ? 'F1' : 'F2');
  const e = want.e || r.int(1, 3);
  const kind = r.pick(KINDS[fam][e]);
  for (let t = 0; t < 2000; t++) {
    const base = fam === 'F1' ? makeF1(r) : makeF2(r);
    if (!base) continue;
    const m = mistake(base, e, kind);
    if (!m) continue;
    const { x0 } = base;
    const V = base.left(x0);
    const right = lineSet(base.eq, base.op1, base.k, base.cst, base.rhs);
    return {
      ...base, e, kind: m.kind, xw: m.xw, lines: m.lines, V,
      win: `כל הכבוד! הטעות הייתה בשורה ${ORD[e]}: ${m.why}`,
      fix: `הפתרון הנכון: [[x = ${num(x0)}]]`,
      check: `בדיקה: [[${base.leftText(x0)} = ${num(V)}]] וגם [[${base.rightText(x0)} = ${num(base.right(x0))}]]`,
      steps: right.slice(1).map((l) => `${l.op}: [[${l.s}]]`),
      ask3: `הציבו [[x = ${num(x0)}]] במשוואה. כמה יוצא בכל אחד מהאגפים?`,
    };
  }
  throw new Error('wrongLine: no exercise');
}

/* a deck: no two equal equations in a row */
export function deck(rand = Math.random) {
  let last = '', n = 0;
  return () => {
    let ex;
    for (let t = 0; t < 20; t++) { ex = make(rand); if (ex.eq !== last) break; }
    last = ex.eq; n += 1;
    return { ...ex, n };
  };
}

/* step 1: line i (1…3) tapped */
export function checkLine(i, ex) {
  if (i === ex.e) return { ok: true };
  return { ok: false, msg: `השורה ${ORD[i]} נכונה: היא בדיוק מה שיוצא מהשורה שמעליה אחרי הפעולה שכתובה מעליה. חפשו את הטעות בשורה אחרת.` };
}

const clean = (src) => String(src == null ? '' : src).replace(/[‎‏‪-‮⁦-⁩\s]/g, '').replace(/[−–—]/g, '-').replace(/,/g, '.');

/* step 2: x */
export function checkX(src, ex) {
  const s = clean(src).replace(/^[xX]=/, '');
  if (!s) return { ok: false, format: true, msg: 'כתבו כאן מספר' };
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { ok: false, format: true, msg: 'כאן כותבים מספר אחד: כמה זה [[x]]' };
  const v = Number(s);
  if (close(v, ex.x0)) return { ok: true };
  if (close(v, ex.xw)) return { ok: false, msg: 'זה הפתרון שיצא לתלמיד בגלל הטעות. תקנו את השורה השגויה והמשיכו ממנה' };
  return { ok: false, msg: `נציב [[x = ${num(v)}]]: באגף אחד יוצא [[${num(ex.left(v))}]] ובשני [[${num(ex.right(v))}]], והם לא שווים. פתרו שוב` };
}

/* step 3: what both sides equal at x0 */
export function checkV(src, ex) {
  const s = clean(src);
  if (!s) return { ok: false, format: true, msg: 'כתבו כאן מספר' };
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { ok: false, format: true, msg: 'כאן כותבים מספר אחד: כמה יוצא בכל אגף' };
  const v = Number(s);
  if (close(v, ex.V)) return { ok: true };
  if (close(v, ex.x0)) return { ok: false, msg: `[[${num(v)}]] הוא [[x]]. הציבו אותו במשוואה וחשבו כמה יוצא באגף` };
  return { ok: false, msg: `חשבו את האגף הראשון: [[${ex.leftText(ex.x0)}]]` };
}
