/* "חשבון בראש" (qtypes es-3-1-b) in tab "תרגול נוסף" of chapter "3. חוק הפילוג".
   A multiplication that is easy with the distributive law: 7 · 98 = 7 · 100 − 7 · 2 = 686.
   Step 1: the student completes the split (the small part or the round part, one box);
   step 2: the result (one box). The middle line 700 − 14 stays in the head.
   Pure logic, no React. Tests: node --test src/topics/equation-solver/mental.test.mjs
   Component: ./MentalTab.jsx.

   Families (brief es-3-1-b, proved in scratchpad/build/proof/es-3-1-b.mjs; ported 1:1, plus the advisor's fixes:
   the product text names the product, "whole" is tested before "product", the round box's sign note, "לחסר"):
     F1  n = R − d, R tens 20–90 or 100/200/300, d 1–3      7 · 98 = 7 · 100 − 7 · 2
     F2  n = R + d, R tens 20–90, d 1–9                       6 · 34 = 6 · 30 + 6 · 4
     F3  n = R + d, R 100/200/300, d 1–39 (not 10, 20, 30)    3 · 124 = 3 · 100 + 3 · 24
   a 3–9, the result a · n ≤ 999 and a · R < 1000 (no thousands: every number is read without a comma).
   Text convention as in the chapter engine: math inside Hebrew text is [[…]]; "*" is drawn "·", "-" is "−". */
import { makeR } from '../new/core.js';

export const FAMS = ['F1', 'F2', 'F3'];
const TENS = [20, 30, 40, 50, 60, 70, 80, 90], HUND = [100, 200, 300];

export const TAG = 'חשבון בראש';
export const ASK = 'חשבו בראש בעזרת חוק הפילוג: קודם מפרקים את המספר, ואחר כך מחשבים.';
export const LABELS = { 1: 'שלב 1: מפרקים', 2: 'שלב 2: מחשבים' };
export const ARIA = { 1: 'המספר החסר בפירוק', 2: 'התוצאה' };
export const WIN = 'כל הכבוד! תשובה נכונה';
/** step 2 solved after "הצגת התשובה" on step 1: a quiet line, not a feedback class (advisor nit) */
export const FIN = 'התוצאה נכונה.';

/* ── items: a · n, n = R + s·d (R round, d the small part) ─────────────── */
export function make(fam, R = makeR()) {
  for (let t = 0; t < 10000; t++) {
    const a = R.int(3, 9);
    let Rr, d, s;
    if (fam === 'F1') { Rr = R.bool() ? R.pick(TENS) : R.pick(HUND); d = R.int(1, 3); s = -1; }
    else if (fam === 'F2') { Rr = R.pick(TENS); d = R.int(1, 9); s = 1; }
    else { Rr = R.pick(HUND); d = R.int(1, 39); s = 1; if (d % 10 === 0) continue; }
    const n = Rr + s * d;
    if (a * Rr >= 1000 || a * n > 999) continue;
    return build(fam, { a, R: Rr, d, s, ask: R.bool() ? 'small' : 'round' });
  }
  throw new Error('no item ' + fam);
}

export function build(fam, { a, R: Rr, d, s, ask }) {
  const n = Rr + s * d, P = a * n, op = s < 0 ? '-' : '+';
  const it = { fam, a, R: Rr, d, s, n, P, ask, op, right1: ask === 'small' ? d : Rr };
  it.ex = `${a} * ${n}`;
  it.line1 = ask === 'small' ? `${a} * ${n} = ${a} * ${Rr} ${op} ${a} * ?` : `${a} * ${n} = ${a} * ? ${op} ${a} * ${d}`;
  it.line2 = `${a} * ${Rr} ${op} ${a} * ${d} = ?`;
  // the step-1 line on screen: the math before the box and after it ("" = nothing)
  it.pre1 = ask === 'small' ? `= ${a} * ${Rr} ${op} ${a} *` : `= ${a} *`;
  it.post1 = ask === 'small' ? '' : `${op} ${a} * ${d}`;
  it.steps = [
    `מפרקים: [[${n} = ${Rr} ${op} ${d}]]`,
    `לפי חוק הפילוג: [[${a} * (${Rr} ${op} ${d}) = ${a} * ${Rr} ${op} ${a} * ${d}]]`,
    `מחשבים בראש: [[${a * Rr} ${op} ${a * d} = ${P}]]`,
  ];
  return it;
}

export const BAG = ['F1', 'F1', 'F1', 'F2', 'F2', 'F3', 'F3'];
/** the first exercise is the idea's 7 · 98 (small part asked); then shuffled bags of families and of
    small / round, never the same number twice in a row. Each item carries `no` (1, 2, …) for React keys. */
export function mentalDeck(rand = Math.random) {
  const R = makeR(rand); const order = [], asks = []; let i = 0, prev = null;
  return () => {
    let it;
    if (i === 0) it = build('F1', { a: 7, R: 100, d: 2, s: -1, ask: 'small' });
    else {
      if (!order.length) order.push(...R.shuffle(BAG));
      if (!asks.length) asks.push(...R.shuffle(['small', 'round']));
      const fam = order.shift(), ask = asks.shift();
      for (let t = 0; t < 200; t++) { it = make(fam, R); if (!prev || it.n !== prev.n) break; }
      it = build(fam, { ...it, ask });
    }
    i++; prev = it;
    return { ...it, no: i };
  };
}

/* ── readers ───────────────────────────────────────────────────────────── */
const clean = (raw) => String(raw == null ? '' : raw)
  .replace(/[‎‏‪-‮⁦-⁩]/g, '')
  .replace(/[−–—‒﹣－]/g, '-')
  .replace(/＋/g, '+')
  .trim();
/** step 1: one whole number, no sign */
export function read1(raw) {
  const s = clean(raw);
  if (!s) return { empty: true };
  if (/^\+?\d+$/.test(s)) return { value: parseInt(s.replace('+', ''), 10) };
  if (/[a-zA-Z]/.test(s)) return { bad: 'letter' };
  if (/^-/.test(s)) return { bad: 'sign' };
  return { bad: 'format' };
}
/** step 2: the result, one whole number (a negative is a value: a wrong try) */
export function read2(raw) {
  const s = clean(raw);
  if (!s) return { empty: true };
  if (/^[+-]?\d+$/.test(s)) return { value: parseInt(s, 10) };
  if (/^\d+(\s+\d+)+$/.test(s)) return { bad: 'space' };
  return { bad: 'op' };
}
export const W1 = {
  letter: 'כתבו בתיבה רק מספר.',
  sign: 'הסימן כבר כתוב בתרגיל: בתיבה כותבים מספר בלי סימן.',
  signRound: 'בתיבה כותבים מספר בלי סימן.',   // the round box has no sign before it (advisor fix 3)
  format: 'כתבו בתיבה מספר שלם אחד.',
};
export const W2 = {
  space: 'כתבו מספר אחד, בלי רווחים בין הספרות.',
  op: 'כתבו כאן רק את התוצאה: מספר שלם אחד, בלי פעולות חשבון.',
};

/* ── step 1: the split ── right first, then "whole", then "product" (advisor fix 1), then the generic text */
export function check1(input, it) {
  const r = read1(input);
  if (r.empty) return { kind: 'empty' };
  const { a, R: Rr, d, s, n, ask } = it;
  if (r.bad) {
    const why = r.bad === 'sign' && ask === 'round' ? 'signRound' : r.bad;
    return { kind: 'warn', why: r.bad, msg: W1[why] };
  }
  const v = r.value;
  if (v === it.right1) return { kind: 'ok' };
  const err = (why, msg) => ({ kind: 'err', why, msg });
  const op = s < 0 ? '-' : '+';
  const ques = s < 0 ? `כמה צריך לחסר מ-[[${Rr}]] כדי לקבל [[${n}]]?` : `כמה צריך להוסיף ל-[[${Rr}]] כדי לקבל [[${n}]]?`;
  const quesR = s < 0 ? `איזה מספר פחות [[${d}]] נותן [[${n}]]?` : `איזה מספר ועוד [[${d}]] נותן [[${n}]]?`;
  const product = (m) => `[[${v}]] הוא כבר המכפלה [[${a} * ${m}]]. בתיבה כותבים את המספר שכופלים ב-[[${a}]], לא את המכפלה.`;
  if (ask === 'small') {
    if (v === n) return err('whole', `[[${n}]] הוא המספר שמפרקים. ${ques}`);
    if (v === a * d) return err('product', product(d));
    return err('gen', `[[${Rr} ${op} ${v} = ${Rr + s * v}]], ולא [[${n}]]. ${ques}`);
  }
  if (v === n) return err('whole', `[[${n}]] הוא המספר שמפרקים. ${quesR}`);
  if (v === a * Rr) return err('product', product(Rr));
  return err('gen', `[[${v} ${op} ${d} = ${v + s * d}]], ולא [[${n}]]. ${quesR}`);
}

/* ── step 2: the result ── right first, then the traps in the proof's order */
export function check2(input, it) {
  const r = read2(input);
  if (r.empty) return { kind: 'empty' };
  if (r.bad) return { kind: 'warn', why: r.bad, msg: W2[r.bad] };
  const v = r.value, { a, R: Rr, d, s, n, P } = it;
  if (v === P) return { kind: 'ok' };
  const err = (why, msg) => ({ kind: 'err', why, msg });
  const op = s < 0 ? '-' : '+';
  if (v === a * Rr + s * d) return err('onlyFirst', `[[${v}]] הוא [[${a * Rr} ${op} ${d}]]: הכפלתם ב-[[${a}]] רק את [[${Rr}]]. לפי חוק הפילוג כופלים ב-[[${a}]] גם את [[${d}]].`);
  if (v === a * Rr - s * a * d) return err('sign', s < 0
    ? `[[${n}]] קטן מ-[[${Rr}]], ולכן [[${a} * ${n}]] קטן מ-[[${a * Rr}]]: את [[${a} * ${d}]] מחסרים, לא מוסיפים.`
    : `[[${n}]] גדול מ-[[${Rr}]], ולכן [[${a} * ${n}]] גדול מ-[[${a * Rr}]]: את [[${a} * ${d}]] מוסיפים, לא מחסרים.`);
  if (v === a * Rr) return err('forgot', `[[${v}]] הוא רק [[${a} * ${Rr}]]. עוד צריך ${s < 0 ? 'לחסר' : 'להוסיף'} את [[${a} * ${d}]].`);
  if (v === a * d) return err('second', `[[${v}]] הוא רק [[${a} * ${d}]]. התוצאה היא [[${a} * ${Rr}]] ${s < 0 ? 'פחות' : 'ועוד'} [[${a} * ${d}]].`);
  if (v === a + n) return err('added', `[[${v}]] הוא [[${a} + ${n}]], אבל כאן כופלים: [[${a} * ${n}]].`);
  return err('gen', `בדקו שוב: כמה זה [[${a} * ${Rr}]]? כמה זה [[${a} * ${d}]]? ואז ${s < 0 ? 'מחסרים' : 'מחברים'}.`);
}
