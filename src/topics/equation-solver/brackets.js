/* "משוואה עם סוגריים" (qtypes es-3-2-c) in tab "תרגול נוסף" of chapter "4. פתרון משוואות".
   An equation with brackets (on one or both sides); the student opens the brackets, collects like terms and solves
   in the shared EqBox (the ask says to open them first; a legal move with the brackets still closed is not refused).
   Pure logic, no React. Tests: node --test src/topics/equation-solver/brackets.test.mjs
   Component: ./BracketsTab.jsx. Brief: design/qtypes-build/_night-build/brief-es-3-2-c.md.

   Families (x0 whole, −6…12, not 0; a 2…6, c 2…5 (P1: 1…5), a ≠ c; b, d ±1…9):
     P1  a(x + b) = cx + d              d = a(x0 + b) − c·x0, d ≠ 0
     P2  a(x + b) = c(x + d) + e        e = a(x0 + b) − c(x0 + d), e ≠ 0   (the idea's form)
     P3  a(x + b) + e = c(x + d)        e = c(x0 + d) − a(x0 + b), e ≠ 0
     P4  e − a(x + b) = c(x + d)        e = c(x0 + d) + a(x0 + b), e > 0  (a minus before the bracket)
   |e|, |d| ≤ 40. Text convention as in the chapter engine: math inside Hebrew is [[…]]; "*" is drawn "·", "-" "−". */
import { makeR, num, signed } from '../new/core.js';

export const TAG = 'משוואה עם סוגריים';
export const ASK = 'פתרו את המשוואה בכלי השלבים: קודם פותחים סוגריים, אחר כך מכנסים איברים דומים ומבודדים את הנעלם.';
export const LABEL = 'פותרים בכלי השלבים';
export const HINT = 'לחצו על הסוגריים ועל ״פתח סוגריים״. אחר כך: אותה פעולה בשני האגפים';
export const FAMS = ['P1', 'P2', 'P3', 'P4'];
const W = { P1: 0.2, P2: 0.35, P3: 0.2, P4: 0.25 };

/* a side = parts: { k, p } a bracket k(x + p) (k may be negative: a minus before it), { c } a number, { a } an x term */
const br = (k, p) => ({ k, p });
const valOf = (side, v) => side.reduce((s, t) => s + (t.k != null ? t.k * (v + t.p) : t.a != null ? t.a * v : t.c), 0);
const coefOf = (side) => side.reduce(([A, B], t) => (t.k != null ? [A + t.k, B + t.k * t.p] : t.a != null ? [A + t.a, B] : [A, B + t.c]), [0, 0]);
const xt = (a) => (a === 1 ? 'x' : a === -1 ? '-x' : `${num(a)}x`);
function partText(t, first) {
  let body, neg;
  if (t.k != null) { const k = Math.abs(t.k); body = `${k === 1 ? '' : k}(x ${signed(t.p)})`; neg = t.k < 0; }
  else if (t.a != null) { body = xt(Math.abs(t.a)); neg = t.a < 0; }
  else { body = num(Math.abs(t.c)); neg = t.c < 0; }
  if (first) return neg ? `-${body}` : body;
  return `${neg ? '-' : '+'} ${body}`;
}
export const sideText = (side) => side.map((t, i) => partText(t, i === 0)).join(' ');
// the side with v in place of x: "3(12 - 2)", "2(12 + 5) - 4"
function subText(side, v) {
  const vs = num(v);
  return side.map((t, i) => {
    let body, neg;
    if (t.k != null) { const k = Math.abs(t.k); body = `${k === 1 ? '' : k}(${vs} ${signed(t.p)})`; neg = t.k < 0; }
    else if (t.a != null) { const a = Math.abs(t.a); body = a === 1 ? (v < 0 ? `(${vs})` : vs) : `${a} * ${v < 0 ? `(${vs})` : vs}`; neg = t.a < 0; }
    else { body = num(Math.abs(t.c)); neg = t.c < 0; }
    if (i === 0) return neg ? `-${body}` : body;
    return `${neg ? '-' : '+'} ${body}`;
  }).join(' ');
}
// the side after opening the brackets, term by term (not collected): 3(x − 2) → 3x − 6; −2(x + 1) → −2x − 2
function openText(side) {
  const ts = [];
  for (const t of side) {
    if (t.k != null) { ts.push([t.k, 'x'], [t.k * t.p, '']); } else if (t.a != null) ts.push([t.a, 'x']); else ts.push([t.c, '']);
  }
  return ts.map(([c, s], i) => {
    const body = s ? xt(Math.abs(c)) : num(Math.abs(c));
    if (i === 0) return c < 0 ? `-${body}` : body;
    return `${c < 0 ? '-' : '+'} ${body}`;
  }).join(' ');
}
const linText = (A, B) => {
  if (A === 0) return num(B);
  if (B === 0) return xt(A);
  if (A < 0 && B > 0) return `${num(B)} - ${xt(-A)}`;   // 21 − 6x rather than −6x + 21
  return `${xt(A)} ${signed(B)}`;
};
const nTerms = (side) => side.reduce((n, t) => n + (t.k != null ? 2 : 1), 0);

/** one exercise of a family */
export function make(fam, R = makeR(), x0In = null) {
  for (let g = 0; g < 5000; g++) {
    const x0 = x0In ?? R.nz(-6, 12);
    const a = R.int(2, 6);
    const c = R.int(fam === 'P1' ? 1 : 2, 5);   // a bracket on the right is never 1(x + d)
    if (a === c) continue;
    const b = R.nz(-9, 9), d = R.nz(-9, 9);
    let L, Rt;
    if (fam === 'P1') {
      const dd = a * (x0 + b) - c * x0;
      if (!dd || Math.abs(dd) > 40) continue;
      L = [br(a, b)]; Rt = R.rand() < 0.5 ? [{ a: c }, { c: dd }] : [{ c: dd }, { a: c }];
      if (Rt[0].c != null && Rt[0].c < 0) continue;   // "−7 + 3x" reads awkwardly: x first then
    } else if (fam === 'P2') {
      const e = a * (x0 + b) - c * (x0 + d);
      if (!e || Math.abs(e) > 40) continue;
      L = [br(a, b)]; Rt = [br(c, d), { c: e }];
    } else if (fam === 'P3') {
      const e = c * (x0 + d) - a * (x0 + b);
      if (!e || Math.abs(e) > 40) continue;
      L = [br(a, b), { c: e }]; Rt = [br(c, d)];
    } else {
      const e = c * (x0 + d) + a * (x0 + b);
      if (e <= 0 || e > 40) continue;
      L = [{ c: e }, br(-a, b)]; Rt = [br(c, d)];
    }
    if (valOf(L, x0) !== valOf(Rt, x0)) throw new Error('brackets: bad item');
    return build({ fam, x0, L, R: Rt });
  }
  throw new Error(`brackets: no item for ${fam}`);
}

function build(e) {
  const { x0, L, R } = e;
  const eq = `${sideText(L)} = ${sideText(R)}`;
  const [A, B] = coefOf(L), [C, D] = coefOf(R);
  const steps = [`המשוואה: [[${eq}]]`, `פותחים סוגריים: [[${openText(L)} = ${openText(R)}]]`];
  const opened = `${openText(L)} = ${openText(R)}`;
  const collected = `${linText(A, B)} = ${linText(C, D)}`;
  if (nTerms(L) > (A !== 0) + (B !== 0) || nTerms(R) > (C !== 0) + (D !== 0)) steps.push(`מכנסים איברים דומים: [[${collected}]]`);
  // move the smaller x term (the x stays with a positive coefficient), then the number, then divide
  const mv = (n) => (n > 0 ? `מחסירים [[${xt(n)}]]` : `מוסיפים [[${xt(-n)}]]`);
  const mvc = (n) => (n > 0 ? `מחסירים [[${num(n)}]]` : `מוסיפים [[${num(-n)}]]`);
  let k, rest;
  if (A > C) {
    k = A - C; rest = D - B;
    if (C !== 0) steps.push(`${mv(C)} משני האגפים: [[${linText(k, B)} = ${num(D)}]]`);
    if (B !== 0) steps.push(`${mvc(B)} משני האגפים: [[${xt(k)} = ${num(rest)}]]`);
  } else {
    k = C - A; rest = B - D;
    if (A !== 0) steps.push(`${mv(A)} משני האגפים: [[${num(B)} = ${linText(k, D)}]]`);
    if (D !== 0) steps.push(`${mvc(D)} משני האגפים: [[${num(rest)} = ${xt(k)}]]`);
  }
  if (k !== 1) steps.push(`מחלקים ב-[[${k}]]: [[x = ${num(x0)}]]`);
  else if (A < C) steps.push(`כלומר [[x = ${num(x0)}]]`);
  const v = valOf(L, x0);
  const check = `בדיקה: באגף אחד [[${subText(L, x0)} = ${num(v)}]], ובשני [[${subText(R, x0)} = ${num(v)}]]`;
  const win = `כל הכבוד! [[x = ${num(x0)}]]`;
  return { ...e, eq, key: eq, steps, check, win, collected };
}

/** the idea's own example, first in every deck */
export const FIRST = () => build({ fam: 'P2', x0: 12, L: [br(3, -2)], R: [br(2, 5), { c: -4 }] });

/** a deck: the idea's example first, then weighted families, no same equation within the last 10 */
export function deck(rand = Math.random) {
  const R = makeR(rand);
  const seen = [];
  let n = 0;
  return () => {
    let ex;
    if (n === 0) ex = FIRST();
    else {
      for (let g = 0; g < 50; g++) {
        let r = R.rand(), fam = 'P4';
        for (const f of FAMS) { r -= W[f]; if (r < 0) { fam = f; break; } }
        ex = make(fam, R);
        if (!seen.slice(-10).includes(ex.key)) break;
      }
    }
    seen.push(ex.key);
    return { ...ex, n: ++n };
  };
}

/** EqBox's result → is it this exercise's x0? (EqBox only applies valid moves; this is a guard) */
export function isWin(r, ex) {
  if (!r || r.kind !== 'value') return false;
  if (r.exact) return r.exact.d === 1 ? r.exact.n === ex.x0 : r.exact.n === ex.x0 * r.exact.d;
  return Math.abs(r.value - ex.x0) < 1e-9;
}
