/* "בודקים עם מספר" (qtypes pr-5-1-d), tab "תרגול נוסף" of chapter "5. הכל יחד".
   Four equalities of roots and powers and one slider that puts a whole number 0–8 in x; both sides are computed
   live, exactly. Each row: נכון / לא נכון, open only after the student has seen three different values of x.
   Pure logic, no React. Screen: ./NumCheck.jsx. Tests: node --test src/topics/powers-roots/num-check.test.mjs
   Five families, each with a true and a false form:
     POW   √(x^{2k}) = x^k            | √(x^9) = x^3, √(x^{16}) = x^4   (the root of the exponent)
     ROOTX (√x)^{2k} = x^k            | (√x)^{2k} = x^{2k}              (the root forgotten)
     COEF  √(c²x^{2k}) = c·x^k        | √(c²x^{2k}) = c²·x^k            (the coefficient not rooted)
     SUM   √(x² + 2cx + c²) = x + c   | √(x² + c²) = x + c              (the root of a sum)
     PROD  √(x^a)·√(x^b) = x^{(a+b)/2} or √(x^{a+b}) | … = √(x^{ab}) or x^{a+b}
   A card: four of the five families, 1–3 true (bag 1, 2, 2, 3); the same card never twice within 10.
   A value is q·√s (BigInt, s square-free); two sides are equal iff the pairs are equal. */
import { deckOf } from './pow-typed.js';

const B = BigInt;
export const X_MIN = 0;
export const X_MAX = 8;
export const NEED = 3;

/** q·√n simplified: { q, s } with s square-free */
export function rootOf(n, q = 1n) {
  n = B(n); q = B(q);
  if (n === 0n) return { q: 0n, s: 1n };
  let s = n;
  for (let k = 2n; k * k <= s; k++) while (s % (k * k) === 0n) { s /= k * k; q *= k; }
  return { q, s };
}
const mul = (A, C) => { const r = rootOf(A.s * C.s, A.q * C.q); return r; };
const int = (n) => ({ q: B(n), s: 1n });
export const eq = (A, C) => A.q === C.q && (A.s === C.s || A.q === 0n);

/* each row: shown math, the two sides as functions of x (BigInt), and why a true one holds */
export function row(fam, truth, p) {
  const x2 = (e) => (e === 1 ? 'x' : `x^${e > 9 ? `{${e}}` : e}`);
  const rt = (e) => (e === 1 ? '√x' : `√(${x2(e)})`);
  switch (fam) {
    case 'POW': {
      if (truth) { const { k } = p; return { s: `√(${x2(2 * k)}) = ${x2(k)}`, L: (x) => rootOf(x ** B(2 * k)), R: (x) => int(x ** B(k)), why: `(${x2(k)})^2 = ${x2(2 * k)}` }; }
      const { k } = p; return { s: `√(${x2(k * k)}) = ${x2(k)}`, L: (x) => rootOf(x ** B(k * k)), R: (x) => int(x ** B(k)) };
    }
    case 'ROOTX': {
      const { k } = p;
      if (truth) return { s: `(√x)^${2 * k} = ${x2(k)}`, L: (x) => int(x ** B(k)), R: (x) => int(x ** B(k)), why: `(√x)^2 = x` };
      return { s: `(√x)^${2 * k} = ${x2(2 * k)}`, L: (x) => int(x ** B(k)), R: (x) => int(x ** B(2 * k)) };
    }
    case 'COEF': {
      const { c, k } = p;
      if (truth) return { s: `√(${c * c}${x2(2 * k)}) = ${c}${x2(k)}`, L: (x) => rootOf(B(c * c) * x ** B(2 * k)), R: (x) => int(B(c) * x ** B(k)), why: `(${c}${x2(k)})^2 = ${c * c}${x2(2 * k)}` };
      return { s: `√(${c * c}${x2(2 * k)}) = ${c * c}${x2(k)}`, L: (x) => rootOf(B(c * c) * x ** B(2 * k)), R: (x) => int(B(c * c) * x ** B(k)) };
    }
    case 'SUM': {
      const { c } = p;
      if (truth) return { s: `√(x^2 + ${2 * c}x + ${c * c}) = x + ${c}`, L: (x) => rootOf(x * x + B(2 * c) * x + B(c * c)), R: (x) => int(x + B(c)), why: `(x + ${c})^2 = x^2 + ${2 * c}x + ${c * c}` };
      return { s: `√(x^2 + ${c * c}) = x + ${c}`, L: (x) => rootOf(x * x + B(c * c)), R: (x) => int(x + B(c)) };
    }
    default: { // PROD
      const { a, b } = p;
      const left = `${rt(a)} · ${rt(b)}`;
      const Lf = (x) => mul(rootOf(x ** B(a)), rootOf(x ** B(b)));
      if (truth && p.root) return { s: `${left} = ${rt(a + b)}`, L: Lf, R: (x) => rootOf(x ** B(a + b)), why: `${left} = √(${x2(a)} · ${x2(b)}) = ${rt(a + b)}` };
      if (truth) return { s: `${left} = ${x2((a + b) / 2)}`, L: Lf, R: (x) => int(x ** B((a + b) / 2)), why: `${left} = ${rt(a + b)} = ${x2((a + b) / 2)}` };
      if (p.root) return { s: `${left} = ${rt(a * b)}`, L: Lf, R: (x) => rootOf(x ** B(a * b)) };
      return { s: `${left} = ${x2(a + b)}`, L: Lf, R: (x) => int(x ** B(a + b)) };
    }
  }
}

export const FAMS = ['POW', 'ROOTX', 'COEF', 'SUM', 'PROD'];
export function params(fam, truth) {
  const out = [];
  if (fam === 'POW') { if (truth) for (let k = 1; k <= 4; k++) out.push({ k }); else for (const k of [3, 4]) out.push({ k }); }
  else if (fam === 'ROOTX') for (let k = 1; k <= 3; k++) out.push({ k });
  else if (fam === 'COEF') for (let c = 2; c <= (truth ? 5 : 4); c++) for (let k = 1; k <= 3; k++) out.push({ c, k });
  else if (fam === 'SUM') for (let c = truth ? 1 : 2; c <= (truth ? 4 : 5); c++) out.push({ c });
  else for (let a = 1; a <= 5; a++) for (let b = a + 1; b <= 5; b++) for (const root of [false, true]) {
    // the right side as a power or as a root, for the true and for the false form alike (no "looks like" giveaway)
    if (truth ? (root || (a + b) % 2 === 0) : (root ? a * b !== a + b : true)) out.push({ a, b, root });
  }
  return out;
}

/** a value for the screen: whole → "1,024"; else "≈ 22.63" (rounded exactly to hundredths) */
export function show(V) {
  const grp = (n) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  if (V.s === 1n || V.q === 0n) return grp(V.q);
  const M = V.q * V.q * V.s * 10000n;
  let r = 0n; { let lo = 0n, hi = M + 1n; while (hi - lo > 1n) { const mid = (lo + hi) / 2n; if (mid * mid <= M) lo = mid; else hi = mid; } r = lo; }
  if (4n * M >= (2n * r + 1n) ** 2n) r += 1n;
  return `≈ ${grp(r / 100n)}.${(r % 100n).toString().padStart(2, '0')}`;
}

/** for a false row: the x to show (both sides whole when possible) */
export function counter(rw) {
  let first = null;
  for (let x = 2n; x <= B(X_MAX); x++) {
    const l = rw.L(x), r = rw.R(x);
    if (eq(l, r)) continue;
    if (first === null) first = x;
    if (l.s === 1n && r.s === 1n) return x;
  }
  return first;
}

export const TEXT = {
  title: 'בודקים עם מספר',
  intro: 'הזיזו את המחוון: הוא מציב מספר במקום x בכל השוויונות. בדקו לפחות שלושה מספרים, ואז סמנו לכל שוויון נכון או לא נכון.',
  label: 'נכון או לא נכון?',
  slider: 'המספר שמציבים',
  seen: (n) => (n >= NEED ? `בדקתם ${n} מספרים: אפשר לסמן` : n === 1 ? `בדקתם מספר אחד מתוך ${NEED}` : `בדקתם ${n} מספרים מתוך ${NEED}`),
  yes: 'נכון',
  no: 'לא נכון',
  win: 'כל הכבוד!',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
  lesson: 'מספר אחד שמפריך מספיק כדי לפסול שוויון, אבל כמה מספרים שמתאימים עוד לא מוכיחים שהוא נכון: לזה צריך חוק. ב-[[0]] וב-[[1]] כמעט כל שוויון יוצא נכון, ולכן הם בדיקה חלשה.',
};
export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);

const NB = ' ';
const m = (s) => `[[${String(s).replace(/ /g, NB)}]]`;
/** the line after a right answer */
export function rightLine(rw) {
  if (rw.truth) return `נכון, כי ${m(rw.why)}`;
  const x = counter(rw);
  return `מספר אחד מפריך: עבור ${m(`x = ${x}`)} מקבלים ${m(show(rw.L(x)))} מול ${m(show(rw.R(x)))}`;
}
/** the counted message after a wrong answer */
export function wrongText(rw) {
  if (rw.truth) return `זה נכון לכל מספר שבמחוון, כי ${m(rw.why)}`;
  const x = counter(rw);
  return `זה לא נכון. מספר אחד שמפריך מספיק: עבור ${m(`x = ${x}`)} מקבלים ${m(show(rw.L(x)))} מול ${m(show(rw.R(x)))}`;
}

export function makeDeck(r = Math.random) {
  let bag = [];
  const pick = deckOf((rr) => {
    if (!bag.length) bag = [1, 2, 2, 3];
    const nT = bag.splice(Math.floor(rr() * bag.length), 1)[0];
    const fams = FAMS.slice();
    for (let i = fams.length - 1; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [fams[i], fams[j]] = [fams[j], fams[i]]; }
    const four = fams.slice(0, 4);
    const truths = four.map((_, i) => i < nT);
    for (let i = 3; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [truths[i], truths[j]] = [truths[j], truths[i]]; }
    return four.map((fam, i) => { const ps = params(fam, truths[i]); return { fam, truth: truths[i], p: ps[Math.floor(rr() * ps.length)] }; });
  }, r, 10);
  return () => {
    const spec = pick();
    const rows = spec.map((x) => ({ ...row(x.fam, x.truth, x.p), fam: x.fam, truth: x.truth }));
    return { key: `nc,${JSON.stringify(spec)},${r()}`, spec, rows };
  };
}
