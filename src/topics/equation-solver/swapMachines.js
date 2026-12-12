/* "מכונות מתחלפות" (qtypes es-3-2-d) in tab "תרגול נוסף" of chapter "3. חוק הפילוג".
   Two machines get the same x (a whole number 0–10, on a slider). Machine א works in one order, machine ב in
   the other, with one empty box; the student fills it so the two machines give the same output at every x.
   Pure logic, no React. Tests: node --test src/topics/equation-solver/swapMachines.test.mjs
   Component: ./SwapMachinesTab.jsx.

   Families (brief es-3-2-d, proved in scratchpad/build/proof/es-3-2-d.mjs; ported 1:1, plus the advisor's
   fixes: the "diff" message names the checked number, "sum" reads "במכונה א ה-[[4]] מוכפל"):
     P1  א: + a → × k      ב: × k → + [ ]    answer k·a   (k 2–9, a 2–9)
     P2  א: − a → × k      ב: × k → − [ ]    answer k·a   (k 2–6, a 2–5; outputs below 0 for x < a)
     P3  א: × k → + c      ב: + [ ] → × k    answer a     (c = k·a; k 2–6, a 2–9: "ובכיוון ההפוך")
   Always a ≠ k. With the right number the outputs are equal at every x; with any other number at none.
   Text convention as in the chapter engine: math inside Hebrew text is [[…]]; "*" is drawn "·", "-" is "−". */
import { makeR } from '../new/core.js';

export const X_MIN = 0, X_MAX = 10;
export const FAMS = ['P1', 'P2', 'P3'];
export const TAG = 'מכונות מתחלפות';

export function make(fam, R = makeR()) {
  for (let t = 0; t < 1000; t++) {
    const k = fam === 'P1' ? R.int(2, 9) : R.int(2, 6);
    const a = fam === 'P2' ? R.int(2, 5) : R.int(2, 9);
    if (a === k) continue;
    return build(fam, { k, a });
  }
  throw new Error('no item ' + fam);
}
const MUL = (k) => `× ${k}`;
/** it.A / it.B: the two stages of each machine as printed ("+ 4", "× 3", "− 4"); the empty one is "+ ?" / "− ?"
    (it.hole = its index in it.B). it.right: the number that belongs in the box. */
export function build(fam, { k, a }) {
  const c = k * a;
  const it = { fam, k, a, c, start: fam === 'P2' ? 7 : 2 };
  if (fam === 'P1') { it.A = [`+ ${a}`, MUL(k)]; it.B = [MUL(k), '+ ?']; it.right = c; it.hole = 1; }
  if (fam === 'P2') { it.A = [`− ${a}`, MUL(k)]; it.B = [MUL(k), '− ?']; it.right = c; it.hole = 1; }
  if (fam === 'P3') { it.A = [MUL(k), `+ ${c}`]; it.B = ['+ ?', MUL(k)]; it.right = a; it.hole = 0; }
  it.sign = fam === 'P2' ? '−' : '+';
  it.steps = fam === 'P1' ? [
    `מכונה א מוסיפה [[${a}]] ואז כופלת ב-[[${k}]]: [[${k}(x + ${a})]]`,
    `לפי חוק הפילוג: [[${k}(x + ${a}) = ${k}x + ${k} * ${a} = ${k}x + ${c}]]`,
    `מכונה ב כופלת ב-[[${k}]] ואז מוסיפה [[${c}]]: [[${k}x + ${c}]]`,
  ] : fam === 'P2' ? [
    `מכונה א מחסרת [[${a}]] ואז כופלת ב-[[${k}]]: [[${k}(x - ${a})]]`,
    `לפי חוק הפילוג: [[${k}(x - ${a}) = ${k}x - ${k} * ${a} = ${k}x - ${c}]]`,
    `מכונה ב כופלת ב-[[${k}]] ואז מחסרת [[${c}]]: [[${k}x - ${c}]]`,
  ] : [
    `מכונה א כופלת ב-[[${k}]] ואז מוסיפה [[${c}]]: [[${k}x + ${c}]]`,
    `בכיוון ההפוך: [[${c} : ${k} = ${a}]], ולכן [[${k}x + ${c} = ${k}(x + ${a})]]`,
    `מכונה ב מוסיפה [[${a}]] ואז כופלת ב-[[${k}]]: [[${k}(x + ${a})]]`,
  ];
  return it;
}
export const outA = (it, x) => (it.fam === 'P1' ? it.k * (x + it.a) : it.fam === 'P2' ? it.k * (x - it.a) : it.k * x + it.c);
export const outB = (it, x, v) => (it.fam === 'P1' ? it.k * x + v : it.fam === 'P2' ? it.k * x - v : it.k * (x + v));

export const BAG = ['P1', 'P1', 'P1', 'P2', 'P2', 'P3', 'P3'];
/** the first exercise is the idea's (P1, k 3, a 4); then shuffled bags of families, never the same machines twice
    in a row. Each item carries `n` (1, 2, …) for React keys and for the live window (exercises 1–2 only). */
export function swapDeck(rand = Math.random) {
  const R = makeR(rand); const bag = []; let i = 0, prev = null;
  return () => {
    let it;
    if (i === 0) it = build('P1', { k: 3, a: 4 });
    else {
      if (!bag.length) bag.push(...R.shuffle(BAG));
      const fam = bag.shift();
      for (let t = 0; t < 200; t++) { it = make(fam, R); if (!prev || it.fam !== prev.fam || it.k !== prev.k || it.a !== prev.a) break; }
    }
    i++; prev = it;
    return { ...it, n: i };
  };
}
/** machine ב's window shows the output for the typed number while the box is typed into: only on the first
    LIVE_N exercises of a visit (the discovery); later it shows "?" until "בדיקה" (lead ruling 2026-12-12). */
export const LIVE_N = 2;

/* ── reader (as factor.js) ── */
export function read(raw) {
  const s = String(raw == null ? '' : raw).replace(/[‎‏‪-‮⁦-⁩]/g, '').replace(/[−–—‒﹣－]/g, '-').replace(/＋/g, '+').trim();
  if (!s) return { empty: true };
  if (/^\+?\d+$/.test(s)) return { value: parseInt(s.replace('+', ''), 10) };
  if (/[a-zA-Z]/.test(s)) return { bad: 'letter' };
  if (/^-/.test(s)) return { bad: 'sign' };
  return { bad: 'format' };
}
/** what machine B's output window shows for a typed text: a number, or "?" */
export const liveB = (it, x, raw) => { const r = read(raw); return 'value' in r ? outB(it, x, r.value) : '?'; };

export const ASK = 'שתי המכונות מקבלות את אותו [[x]]. השלימו את התיבה במכונה ב, כך ששתי המכונות יוציאו אותו מספר בכל [[x]].';
export const WIN = 'כל הכבוד! שתי המכונות מוציאות אותו מספר בכל [[x]]';
export const RUN_SR = 'שתי המכונות מוציאות אותו מספר בכל x';
export const W = {
  sign: 'הסימן כבר כתוב במכונה: בתיבה כותבים מספר בלי סימן.',
  letter: 'בתיבה כותבים רק מספר.',
  format: 'בתיבה כותבים מספר שלם אחד.',
};
export const T = {
  same: (it) => (it.fam === 'P3'
    ? `מכונה ב מוסיפה לפני הכפל, ולכן גם [[${it.c}]] יוכפל ב-[[${it.k}]].`
    : `מכונה א ${it.fam === 'P1' ? 'מוסיפה' : 'מחסרת'} [[${it.a}]] לפני הכפל, ולכן גם [[${it.a}]] מוכפל ב-[[${it.k}]].`),
  sum: (it) => `[[${it.a + it.k}]] הוא [[${it.a} + ${it.k}]], אבל במכונה א ה-[[${it.a}]] מוכפל ב-[[${it.k}]].`,
  sub: (it) => `[[${it.c - it.k}]] הוא [[${it.c} - ${it.k}]]. חפשו מספר שכפול [[${it.k}]] נותן [[${it.c}]].`,
  // the checked number is named: the student may type another one at once, and the line must stay true
  diff: (d, v) => `עם [[${v}]] מכונה ב מוציאה [[${Math.abs(d)}]] ${d > 0 ? 'פחות' : 'יותר'} ממכונה א, בכל [[x]]. הזיזו את [[x]] ובדקו.`,
};
export const ARIA_IN = (it) => (it.fam === 'P2' ? 'כמה מכונה ב מחסרת' : 'כמה מכונה ב מוסיפה');

/** check(raw, it) → { kind: 'empty' } | { kind: 'warn', why, msg } | { kind: 'ok', v } | { kind: 'err', why, msg, v, d }
    The right number first; then the traps (each only on its own number); else the gap, the same at every x. */
export function check(raw, it) {
  const r = read(raw);
  if (r.empty) return { kind: 'empty' };
  if (r.bad) return { kind: 'warn', why: r.bad, msg: W[r.bad] };
  const v = r.value;
  if (v === it.right) return { kind: 'ok', v };
  if (it.fam === 'P3') {
    if (v === it.c) return { kind: 'err', why: 'same', msg: T.same(it), v };
    if (v === it.c - it.k) return { kind: 'err', why: 'sub', msg: T.sub(it), v };
  } else {
    if (v === it.a) return { kind: 'err', why: 'same', msg: T.same(it), v };
    if (v === it.a + it.k) return { kind: 'err', why: 'sum', msg: T.sum(it), v };
  }
  const d = outA(it, 0) - outB(it, 0, v);
  return { kind: 'err', why: 'diff', msg: T.diff(d, v), v, d };
}
