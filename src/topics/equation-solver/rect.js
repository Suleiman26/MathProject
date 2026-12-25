/* "מלבן מחולק" (qtypes es-3-1-a) in tab "תרגול נוסף" of chapter "3. חוק הפילוג".
   A rectangle of width k and length (b·x + a) is cut by a line into the x part and the number part.
   Step 1: the student writes the area of each part in it (3x, 12); step 2: the area of the whole
   rectangle without brackets, next to the printed "3(x + 4) =" (3x + 12). That line is the law.
   Pure logic, no React. Tests: node --test src/topics/equation-solver/rect.test.mjs
   Component: ./RectTab.jsx.

   Families (brief es-3-1-a, proved in scratchpad/build/proof/es-3-1-a.mjs; ported 1:1, plus the advisor's
   fixes: "החלק שאורכו …" everywhere, equal brackets read again without them, "merge" only for one term,
   no minus offered in step 2):
     R1  k 2–9, length x + a (a 2–9)              width 3, x + 4  → 3x | 12, 3x + 12
     R2  k 2–5, length bx + a (b 2–4, b ≠ k)      width 3, 2x + 4 → 6x | 12, 6x + 12
     R3  k 2–9, length a + x (number part first)  width 5, 3 + x  → 15 | 5x, 15 + 5x
   Always a ≠ k. Text convention as in the chapter engine: math inside Hebrew text is [[…]];
   "*" is drawn "·", "-" is "−". */
import { makeR, term } from '../new/core.js';
import { parse, evalAst, errText } from './words.js';

export const FAMS = ['R1', 'R2', 'R3'];
export const TAG = 'מלבן מחולק';
export const LABELS = { 1: 'שלב 1: השטח של כל חלק', 2: 'שלב 2: השטח של המלבן כולו' };
export const Q2 = 'כתבו את השטח של המלבן כולו, בלי סוגריים.';
// board #183 (Sulaiman): the reminder a student needs in both steps; shown in the open step only
export const REMIND = 'תזכורת: שטח מלבן הוא אורך כפול רוחב.';
export const WIN = 'כל הכבוד! תשובה נכונה';
export const FIN = 'השטח נכון.';
export const ARIA_W = 'השטח של המלבן כולו';
export const ariaPart = (len) => `השטח של החלק שאורכו ${len}`;

/* ── items ─────────────────────────────────────────────────────────────── */
export function make(fam, R = makeR()) {
  for (let t = 0; t < 1000; t++) {
    const k = fam === 'R2' ? R.int(2, 5) : R.int(2, 9);
    const b = fam === 'R2' ? R.int(2, 4) : 1;
    const a = R.int(2, 9);
    if (a === k) continue;                 // "the width" and "the length" of the number part never look the same
    if (fam === 'R2' && b === k) continue; // "x part's length" and "the width" never the same number
    return build(fam, { k, b, a });
  }
  throw new Error('no item ' + fam);
}
export function build(fam, { k, b, a }) {
  const first = fam === 'R3' ? 'N' : 'X';
  const lx = term(b, 'x');                                  // the x part's length: "x" / "2x"
  const len = first === 'X' ? `${lx} + ${a}` : `${a} + ${lx}`;
  const AX = k * b, AN = k * a, ax = term(AX, 'x');
  const whole = first === 'X' ? `${ax} + ${AN}` : `${AN} + ${ax}`;
  const it = { fam, k, b, a, first, lx, len, AX, AN, ax, whole, order: first === 'X' ? ['X', 'N'] : ['N', 'X'] };
  it.ask = `במלבן הזה הרוחב [[${k}]] והאורך [[${len}]]. קו מחלק אותו לשני חלקים. כתבו בכל חלק את השטח שלו.`;
  it.line2 = `${k}(${len}) =`;
  it.recap = first === 'X' ? `השטחים של החלקים: [[${ax}]] וגם [[${AN}]]` : `השטחים של החלקים: [[${AN}]] וגם [[${ax}]]`;
  it.fig = `מלבן: רוחב ${k}, אורך ${len}`;
  const sx = `החלק שאורכו [[${lx}]]: הרוחב [[${k}]], והשטח [[${k} * ${lx} = ${ax}]]`;
  const sn = `החלק שאורכו [[${a}]]: הרוחב [[${k}]], והשטח [[${k} * ${a} = ${AN}]]`;
  it.steps = [...(first === 'X' ? [sx, sn] : [sn, sx]),
    `המלבן כולו: [[${k}(${len}) = ${whole}]]`,
    `כך רואים את חוק הפילוג: [[${k}]] כופל כל אחד מהאיברים שבתוך הסוגריים.`];
  return it;
}
export const BAG = ['R1', 'R1', 'R1', 'R1', 'R2', 'R2', 'R3'];
/** the first exercise is the idea's (width 3, x + 4); then shuffled bags of families, never the same rectangle
    twice in a row. Each item carries `n` (1, 2, …) for React keys. */
export function rectDeck(rand = Math.random) {
  const R = makeR(rand); const bag = []; let i = 0, prev = null;
  return () => {
    let it;
    if (i === 0) it = build('R1', { k: 3, b: 1, a: 4 });
    else {
      if (!bag.length) bag.push(...R.shuffle(BAG));
      const fam = bag.shift();
      for (let t = 0; t < 200; t++) { it = make(fam, R); if (!prev || it.len !== prev.len || it.k !== prev.k) break; }
    }
    i++; prev = it;
    return { ...it, n: i };
  };
}

/* ── drawing ───────────────────────────────────────────────────────────────
   The number part's share of the rectangle grows a little with its number; the x part is always the wider
   one (x has no size, so no "not to scale" note). CSS: flex-basis max(76px, f · 100%). */
export const numShare = (a) => +(0.30 + 0.015 * a).toFixed(3);

/* ── readers ───────────────────────────────────────────────────────────── */
const clean = (raw) => String(raw == null ? '' : raw).replace(/[‎‏‪-‮⁦-⁩]/g, '').replace(/[−–—‒﹣－]/g, '-')
  .replace(/＋/g, '+').replace(/[×·⋅∙*✕]/g, '*').replace(/X/g, 'x').trim();
/** terms reader for the two expression boxes (the x part, the whole).
    → { empty } | { note: key, d? } | { terms: [[c, 'x' | '']] } (typed order, signs applied) */
export function readTerms(raw) {
  const s0 = clean(raw);
  if (!s0) return { empty: true };
  if (s0.includes('=')) return { note: 'equals' };
  if (/[()[\]{}]/.test(s0)) return { note: 'brackets' };
  if (/[a-wyz]/i.test(s0) || /[֐-׿]/.test(s0)) return { note: 'letter' };
  if (/[^0-9x+\-*\s]/.test(s0)) return { note: 'chars' };
  // a space between two pieces is a missing sign, except "3 x" (one term written with a space)
  const gap = /([\dx])\s+([\dx])/g;
  for (let m; (m = gap.exec(s0));) { if (!(/\d/.test(m[1]) && m[2] === 'x')) return { note: 'glued' }; gap.lastIndex = m.index + 1; }
  const s = s0.replace(/\s+/g, '');
  const terms = [];
  let i = 0;
  while (i < s.length) {
    let sign = 1, signs = 0;
    while (s[i] === '+' || s[i] === '-') { if (s[i] === '-') sign = -sign; signs++; i++; }
    if (signs > 1) return { note: 'syntax' };
    if (!signs && terms.length) return { note: 'glued' };
    let j = i; while (j < s.length && /\d/.test(s[j])) j++;
    const digits = s.slice(i, j); i = j;
    let sym = '', after = '';
    if (s[i] === '*') { if (!digits) return { note: 'syntax' }; i++; if (s[i] !== 'x') return { note: 'syntax' }; }
    if (s[i] === 'x') {
      sym = 'x'; i++;
      if (s[i] === 'x') return { note: 'syntax' };
      if (s[i] === '*' && /\d/.test(s[i + 1] || '') && !digits) {      // "x*3" = 3x
        let k = i + 1; while (/\d/.test(s[k] || '')) k++; after = s.slice(i + 1, k); i = k;
        if (s[i] === 'x' || s[i] === '*') return { note: 'syntax' };
      } else if (/\d/.test(s[i] || '')) {
        if (digits) return { note: 'glued' };                             // "3x12": a sign is missing, not "x12"
        let k = i; while (/\d/.test(s[k] || '')) k++; return { note: 'xnum', d: s.slice(i, k) };
      }
      if (s[i] === '*') return { note: 'syntax' };
    }
    if (!digits && !sym) return { note: 'syntax' };
    const c = sign * (after ? parseInt(after, 10) : digits ? parseInt(digits, 10) : 1);
    terms.push([c, sym]);
  }
  return { terms };
}
/** the number part's box: one whole number */
export function readNum(raw) {
  const s = clean(raw);
  if (!s) return { empty: true };
  if (/^\+?\d+$/.test(s)) return { value: parseInt(s.replace('+', ''), 10) };
  if (/^-/.test(s)) return { note: 'minus' };
  if (/[a-z]/i.test(s)) return { note: 'letterN' };
  return { note: 'formatN' };
}
const tally = (terms) => {
  let gx = 0, gn = 0, cx = 0, cn = 0;
  for (const [c, s] of terms) if (s) { gx += c; cx++; } else { gn += c; cn++; }
  return { gx, gn, cx, cn };
};

/* ── texts ─────────────────────────────────────────────────────────────── */
export const NOTE1 = {
  equals: 'כותבים כאן רק את השטח, בלי הסימן =.',
  brackets: 'כתבו את השטח כאיבר אחד: מספר ואחריו [[x]]',
  letter: 'בציור יש רק את האות [[x]]',
  chars: 'כתבו את השטח כאיבר אחד: מספר ואחריו [[x]]',
  glued: 'כתבו את השטח כאיבר אחד: מספר ואחריו [[x]]',
  syntax: 'כתבו את השטח כאיבר אחד: מספר ואחריו [[x]]',
  xnum: (d) => `את המספר כותבים לפני ה-[[x]]: [[${d}x]] ולא [[x${d}]]`,
  minus: 'שטח הוא מספר חיובי: כותבים בלי מינוס.',
  long: 'השטח נכון. כתבו אותו כאיבר אחד: מספר ואחריו [[x]]',
  mix: 'בחלק הזה השטח הוא איבר אחד עם [[x]], בלי מספר לידו.',
  minusN: 'שטח הוא מספר חיובי: כותבים בלי מינוס.',
  letterN: 'בחלק הזה אין [[x]]: כותבים כאן רק מספר.',
  formatN: 'כותבים כאן מספר שלם אחד.',
};
const AREA = 'שטח מלבן הוא אורך כפול רוחב.';
export const ERR1 = {
  noX: (it) => `האורך של החלק הזה הוא [[${it.lx}]], ולכן גם בשטח שלו יש [[x]]`,
  lenX: (it) => `[[${it.lx}]] הוא רק האורך של החלק. ${AREA}`,
  widX: (it) => `[[${it.k}x]] הוא [[${it.k}]] כפול [[x]], אבל האורך של החלק הוא [[${it.lx}]]`,
  addX: (it) => `את [[${it.k}]] ואת [[${it.lx}]] כופלים, לא מחברים.`,
  sumX: () => 'שטח מלבן הוא אורך כפול רוחב, לא אורך ועוד רוחב.',
  genX: (it) => `בחלק שאורכו [[${it.lx}]] הרוחב הוא [[${it.k}]]. כמה השטח שלו?`,
  lenN: (it) => `[[${it.a}]] הוא רק האורך של החלק. ${AREA}`,
  widN: (it) => `[[${it.k}]] הוא רק הרוחב של החלק. ${AREA}`,
  sumN: (it) => `[[${it.k + it.a}]] הוא [[${it.k} + ${it.a}]], אבל שטח מלבן הוא אורך כפול רוחב.`,
  genN: (it) => `בחלק שאורכו [[${it.a}]] הרוחב הוא [[${it.k}]]. כמה השטח שלו?`,
};

/* ── step 1: vals = { X, N } ── */
function judgeX(raw, it) {
  const r = readTerms(raw);
  if (r.empty) return { empty: true };
  if (r.note) return { note: r.note === 'xnum' ? NOTE1.xnum(r.d) : NOTE1[r.note], why: r.note };
  if (r.terms.some(([c]) => c < 0)) return { note: NOTE1.minus, why: 'minus' };
  const { gx, gn, cx, cn } = tally(r.terms);
  if (gn === 0 && cn === 0) {
    if (gx === it.AX) return cx === 1 ? { right: true } : { note: NOTE1.long, why: 'long' };
    const c = gx;
    if (c === it.b) return { err: ERR1.lenX(it), why: 'lenX' };
    if (it.b >= 2 && c === it.k) return { err: ERR1.widX(it), why: 'widX' };
    if (it.b >= 2 && c === it.k + it.b) return { err: ERR1.addX(it), why: 'addX' };
    return { err: ERR1.genX(it), why: 'genX' };
  }
  if (gx === 0 && cx === 0) return { err: ERR1.noX(it), why: 'noX' };
  if (gx === it.b && gn === it.k) return { err: ERR1.sumX(), why: 'sumX' };
  return { note: NOTE1.mix, why: 'mix' };
}
function judgeN(raw, it) {
  const r = readNum(raw);
  if (r.empty) return { empty: true };
  if (r.note) return { note: NOTE1[r.note === 'minus' ? 'minusN' : r.note], why: r.note };
  const v = r.value;
  if (v === it.AN) return { right: true };
  if (v === it.a) return { err: ERR1.lenN(it), why: 'lenN' };
  if (v === it.k) return { err: ERR1.widN(it), why: 'widN' };
  if (v === it.k + it.a) return { err: ERR1.sumN(it), why: 'sumN' };
  return { err: ERR1.genN(it), why: 'genN' };
}
/** → { kind: 'partial' } | { kind: 'warn', why, msg, at } | { kind: 'ok' } | { kind: 'err', why, msg, at, lock } */
export function check1(vals, it) {
  const j = { X: judgeX(vals.X, it), N: judgeN(vals.N, it) };
  if (it.order.some((b) => j[b].empty)) return { kind: 'partial' };
  const nb = it.order.find((b) => j[b].note);
  if (nb) return { kind: 'warn', why: j[nb].why, msg: j[nb].note, at: nb };
  if (j.X.right && j.N.right) return { kind: 'ok' };
  const at = it.order.find((b) => !j[b].right);
  return { kind: 'err', why: j[at].why, msg: j[at].err, at, lock: { X: !!j.X.right, N: !!j.N.right } };
}

/* ── step 2: the whole area, one expression box ── */
export const NOTE2 = {
  equals: errText('equals'),
  brackets: 'זה השטח לפי אורך כפול רוחב, והוא כבר כתוב לפני ה-=. כתבו את השטח בלי סוגריים.',
  rightInBrackets: 'הביטוי נכון. כתבו אותו בלי סוגריים.',
  noBrackets: 'כאן כותבים את השטח בלי סוגריים.',
  letter: 'בציור יש רק את האות [[x]]',
  chars: 'כאן כותבים רק מספרים שלמים, [[x]] והסימן [[+]]',
  glued: 'חסר הסימן + בין האיברים.',
  syntax: errText('syntax'),
  xnum: (d) => `את המספר כותבים לפני ה-[[x]]: [[${d}x]] ולא [[x${d}]]`,
  shorter: 'הביטוי שווה, אבל אפשר לקצר אותו עוד: כל סוג איבר פעם אחת.',
};
export const ERR2 = {
  merge: (it) => `[[${it.ax}]] ו-[[${it.AN}]] אינם איברים דומים, ולכן לא מחברים אותם לאיבר אחד.`,
  onlyFirst: (it) => `[[${it.k}]] כופל גם את [[${it.a}]]: השטח של החלק שאורכו [[${it.a}]] הוא [[${it.AN}]]`,
  length: (it) => `[[${it.len}]] הוא האורך של המלבן, לא השטח שלו.`,
  sides: () => 'שטח מלבן הוא אורך כפול רוחב, לא אורך ועוד רוחב.',
  missN: (it) => `חסר השטח של החלק שאורכו [[${it.a}]]: השטח כולו הוא סכום השטחים של שני החלקים.`,
  missX: (it) => `חסר השטח של החלק שאורכו [[${it.lx}]]: השטח כולו הוא סכום השטחים של שני החלקים.`,
  sign: () => 'השטח כולו הוא סכום השטחים של שני החלקים: מחברים אותם, לא מחסרים.',
  gen: (it) => `השטח כולו הוא סכום השטחים של שני החלקים: ${it.first === 'X' ? `[[${it.ax}]] ו-[[${it.AN}]]` : `[[${it.AN}]] ו-[[${it.ax}]]`}`,
};
const ans = (it) => parse(`${it.k}*(${it.b}x+${it.a})`).ast;
const same = (p, q) => [0, 1, 2, 5, -3, 7.5].every((x) => Math.abs(evalAst(p, x) - evalAst(q, x)) < 1e-9);
const PRODUCT = /\d\s*\*?\s*\(|\)\s*\*?\s*\d|\)\s*\*?\s*\(/;   // a number (or a bracket) times a bracket
const SUM_IN = /\([^()]*\+[^()]*\)/;                             // … and a sum inside a bracket ("3x + 3(4)" is not the printed form)
/** the open form: exactly one x term AX·x and one number AN, either order */
function openRight(terms, it) {
  const { gx, gn, cx, cn } = tally(terms);
  return gx === it.AX && gn === it.AN && cx <= 1 && cn <= 1;
}
/** → { kind: 'empty' } | { kind: 'warn', why, msg } | { kind: 'ok' } | { kind: 'err', why, msg } */
export function check2(raw, it) {
  const r = readTerms(raw);
  if (r.empty) return { kind: 'empty' };
  if (r.note === 'brackets') {
    const cr = clean(raw);
    const p = parse(cr.replace(/\)\s*(\d)/g, ')*$1'));               // "(x + 4)3" is read as (x + 4) * 3
    if (!p.ok) return { kind: 'warn', why: 'parse', msg: errText(p.err) };
    if (!same(p.ast, ans(it))) return { kind: 'warn', why: 'noBrackets', msg: NOTE2.noBrackets };
    // equal: read again without the brackets ("(3x + 12)", "3x + (12)" are the right answer in brackets)
    const bare = readTerms(cr.replace(/[()[\]{}]/g, ''));
    if (bare.terms && openRight(bare.terms, it)) return { kind: 'warn', why: 'rightInBrackets', msg: NOTE2.rightInBrackets };
    return PRODUCT.test(cr) && SUM_IN.test(cr)
      ? { kind: 'warn', why: 'brackets', msg: NOTE2.brackets }
      : { kind: 'warn', why: 'noBrackets', msg: NOTE2.noBrackets };
  }
  if (r.note) return { kind: 'warn', why: r.note, msg: r.note === 'xnum' ? NOTE2.xnum(r.d) : NOTE2[r.note] };
  const { gx, gn, cx, cn } = tally(r.terms);
  const X = it.AX, N = it.AN;
  if (gx === X && gn === N) return cx <= 1 && cn <= 1 ? { kind: 'ok' } : { kind: 'warn', why: 'shorter', msg: NOTE2.shorter };
  const e = (why) => ({ kind: 'err', why, msg: ERR2[why](it) });
  if (cx + cn === 1 && ((gx === X + N && gn === 0) || (gn === X + N && gx === 0))) return e('merge');
  if (gx === X && gn === it.a) return e('onlyFirst');
  if (gx === it.b && gn === it.a) return e('length');
  if (gx === it.b && gn === it.k + it.a) return e('sides');
  if (gx === X && gn === 0) return e('missN');
  if (gx === 0 && gn === N) return e('missX');
  if (Math.abs(gx) === X && Math.abs(gn) === N) return e('sign');
  return e('gen');
}
