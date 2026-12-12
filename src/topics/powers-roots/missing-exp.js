/* "המעריך החסר" (qtypes pr-2-2-b), tab "תרגול נוסף" of chapter "2. חוקי חזקות" (unit "2. חילוק חזקות").
   A division of powers, drawn as the chapter draws every division: a fraction, numerator over denominator
   (Topic.jsx MxQ, board #122; never "÷"). One exponent IN the fraction is a box, the result is given:
     DV  5^□ over 5⁴ = 5⁹   → the numerator's exponent: 9 + 4 = 13
     DS  5⁹ over 5^□ = 5⁷   → the denominator's exponent: 9 − 7 = 2
   The law read backwards: a^n over a^m = a^r with n = m + r. A card may stand turned around (5⁹ = 5^□ over 5⁴).
   Pure logic, no React. Tests: node --test src/topics/powers-roots/missing-exp.test.mjs

   Exact integers only (BigInt where a power is built), never a float.
   Text convention: math inside Hebrew is [[…]] (drawn by M, src/topics/new/rich.jsx): "^n" a raised exponent
   ("^{13}", "^{13-4}" when longer than one digit), "{A|B}" A over B. An exponent 1 on screen is written bare,
   as the chapter does (pw, Topic.jsx: 5^1 → 5); the student's own typed exponent is written as typed (5^1). */

import { readInt } from './hidden-base.js'; // the same reader as "בסיס מוסתר" (bidi marks, "−", "+7", "07")

const B = (x) => BigInt(x);
const ex = (e) => (String(e).length > 1 ? `{${e}}` : String(e));
/** a power as it stands on screen: exponent 1 bare (the chapter's pw) */
export const pw = (a, e) => (e === 1 ? `${a}` : `${a}^${ex(e)}`);
/** the student's typed exponent, as typed (5^1 stays 5^1: it is what stands in his box) */
const pt = (a, e) => `${a}^${ex(e)}`;

/* ── The items ─────────────────────────────────────────────────────────── */
export const BASES = [2, 3, 4, 5, 6, 7, 8, 9, 10];
/* n = m + r, m and r 1–9, m ≠ r (DS would be "copy the result's exponent", DV "double it").
   Every SHOWN exponent stays 1–10 (the chapter's range, board #130): DV hides n, so n may reach 15
   (the idea's own answer is 13); DS shows n, so n ≤ 10. */
export const MAXN = { DV: 15, DS: 10 };
/** a bare exponent (1) stands on screen: m = 1 or r = 1 in DV; r = 1 in DS (there m = 1 is the hidden answer) */
export const isBare = (fam, t) => (fam === 'DV' ? t.m === 1 || t.r === 1 : t.r === 1);

function buildPools() {
  const P = { DV: { plain: [], bare: [] }, DS: { plain: [], bare: [] } };
  for (let m = 1; m <= 9; m++) {
    for (let r = 1; r <= 9; r++) {
      if (m === r) continue;
      const n = m + r;
      for (const fam of ['DV', 'DS']) {
        if (n > MAXN[fam]) continue;
        P[fam][isBare(fam, { m, r }) ? 'bare' : 'plain'].push({ n, m, r });
      }
    }
  }
  return P;
}
export const POOL = buildPools(); // DV 52 plain + 16 bare, DS 32 plain + 8 bare

/** the hidden exponent */
export const answerOf = (it) => (it.fam === 'DV' ? it.n : it.m);
/** the exponents on screen */
export const shownOf = (it) => (it.fam === 'DV' ? [it.m, it.r] : [it.n, it.r]);

/** the idea's own card (Sulaiman's example): 5^□ over 5⁴ = 5⁹ → 13 */
export const IDEA = Object.freeze({ a: 5, n: 13, m: 4, r: 9, fam: 'DV', flip: false, bare: false });

/** shuffled bags of 10 (DV ×4, DV-bare, DS ×4, DS-bare); base never the one before; turned 1 in 4;
    no (family, n, m) again within 8 cards. With `idea`, the first card is the idea's own. */
export function makeDeck(rand = Math.random, { idea = false } = {}) {
  const pick = (k) => Math.floor(rand() * k) % k;
  let bag = [];
  let lastA = null;
  let first = !!idea;
  const recent = [];
  return () => {
    if (first) {
      first = false;
      lastA = IDEA.a;
      recent.push(`DV,${IDEA.n},${IDEA.m}`);
      return { ...IDEA };
    }
    if (!bag.length) {
      bag = ['DV', 'DV', 'DV', 'DV', 'DVb', 'DS', 'DS', 'DS', 'DS', 'DSb'];
      for (let i = bag.length - 1; i > 0; i--) { const j = pick(i + 1); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    }
    const tag = bag.shift();
    const fam = tag.slice(0, 2);
    const bare = tag.endsWith('b');
    const list = POOL[fam][bare ? 'bare' : 'plain'];
    let t = null;
    for (let g = 0; g < 400 && !t; g++) {
      const c = list[pick(list.length)];
      if (!recent.includes(`${fam},${c.n},${c.m}`)) t = c;
    }
    if (!t) t = list.find((c) => !recent.includes(`${fam},${c.n},${c.m}`)) || list[0];
    let a;
    do { a = BASES[pick(BASES.length)]; } while (a === lastA);
    lastA = a;
    recent.push(`${fam},${t.n},${t.m}`);
    if (recent.length > 8) recent.shift();
    return { ...t, a, fam, flip: rand() < 0.25, bare };
  };
}

/* ── What the screen shows ─────────────────────────────────────────────── */
/** the row with "?" where the box stands (for tests and the proof; the page builds the row in JSX) */
export function rowText(it) {
  const { a, n, m, r, fam, flip } = it;
  const L = fam === 'DV' ? `{${a}^?|${pw(a, m)}}` : `{${pw(a, n)}|${a}^?}`;
  return flip ? `${pw(a, r)} = ${L}` : `${L} = ${pw(a, r)}`;
}
/** the parts of the row: the fraction's numerator / denominator (null = the box) and the result */
export function rowParts(it) {
  const { a, n, m, r, fam } = it;
  return { num: fam === 'DV' ? null : pw(a, n), den: fam === 'DS' ? null : pw(a, m), res: pw(a, r) };
}
/** for a screen reader (the fraction read out) */
export function rowAria(it) {
  const { a, n, m, r, fam, flip } = it;
  const say = (e) => (e === 1 ? `${a}` : `${a} בחזקת ${e}`);
  const miss = `${a} בחזקת מעריך חסר`;
  const frac = `במונה ${fam === 'DV' ? miss : say(n)}, במכנה ${fam === 'DS' ? miss : say(m)}`;
  return flip ? `${say(r)} שווה לשבר: ${frac}.` : `שבר: ${frac}. השבר שווה ${say(r)}`;
}
/** the solved / shown line, always in the chapter's order: {5^{13}|5^4} = 5^{13-4} = 5^9 */
export const solvedLine = (it) => `{${pw(it.a, it.n)}|${pw(it.a, it.m)}} = ${it.a}^{${it.n}-${it.m}} = ${pw(it.a, it.r)}`;

/** the closing line: the law as a small equation (the same words as the rule line of a 2nd wrong try) */
export function lesson(it) {
  const { a, n, m, r, fam } = it;
  const line = fam === 'DV'
    ? `מהמעריך החסר מחסרים [[${m}]] ונשאר [[${r}]], ולכן הוא [[${r} + ${m} = ${n}]].`
    : `מ-[[${n}]] מחסרים את המעריך החסר ונשאר [[${r}]], ולכן הוא [[${n} - ${r} = ${m}]].`;
  return isBare(fam, it) ? `[[${a}]] לבד הוא [[${a}^1]]: ${line}` : line;
}

export const TEXT = {
  title: 'המעריך החסר',
  intro: 'השלימו את המעריך החסר, כך שהשוויון יהיה נכון.',
  label: 'מצאו את המעריך החסר',
  aria: 'המעריך החסר',
  check: 'בדיקה',
  show: 'הצגת התשובה',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
  note: 'כתבו בתיבה רק את המעריך, מספר שלם אחד.',
  pos: 'בתרגילים כאן כל המעריכים הם מספרים שלמים מ-1 ומעלה.',
};
const bareTail = (a) => ` שימו לב: [[${a}]] לבד הוא [[${a}^1]].`;
export const countLine = (k) => (k === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${k} תרגילים`);

/* ── Checking ──────────────────────────────────────────────────────────── */
/** the evaluation of the student's own x: q = the exponent his x gives on the right side */
export function evalText(it, x) {
  const { a, n, m, r, fam } = it;
  const frac = fam === 'DV' ? `{${pt(a, x)}|${pw(a, m)}}` : `{${pw(a, n)}|${pt(a, x)}}`;
  const q = fam === 'DV' ? x - m : n - x;
  const diff = fam === 'DV' ? `${x}-${m}` : `${n}-${x}`;
  if (q >= 1) return `[[${frac} = ${a}^{${diff}} = ${pt(a, q)}]], ולא [[${pw(a, r)}]].`;
  if (q === 0) return `[[${frac} = 1]], ולא [[${pw(a, r)}]].`;
  return `[[${frac}]] קטן מ-1, אבל [[${pw(a, r)}]] גדול מ-1.`;
}
/** from the 2nd counted wrong try on (never the 1st): the law as a small equation */
export const ruleTail = (it) => (it.fam === 'DV'
  ? ` צריך מעריך שאם מחסרים ממנו [[${it.m}]], נשאר [[${it.r}]].`
  : ` צריך מעריך שאם מחסרים אותו מ-[[${it.n}]], נשאר [[${it.r}]].`);

/** src = what the box holds; wrongBefore = counted wrong tries of this card so far.
    → { empty } | { note } (a yellow note, not a try) | { ok } | { trap, msg } (a counted wrong try) */
export function check(it, src, wrongBefore = 0) {
  const rd = readInt(src);
  if (rd.empty) return { empty: true };
  if (rd.format) return { note: TEXT.note };
  if (rd.v < 1n) return { note: TEXT.pos };
  if (rd.v > 999n) return { note: TEXT.note }; // never reached through the box (3 characters)
  const x = Number(rd.v);
  if (x === answerOf(it)) return { ok: true };
  const { a, n, m, r, fam } = it;
  // the student read a bare a as a^0
  let trap = 'eval';
  if (fam === 'DV' && m === 1 && x === r) trap = 'bareDiv';
  else if (fam === 'DV' && r === 1 && x === m) trap = 'bareRes';
  else if (fam === 'DS' && r === 1 && x === n) trap = 'bareRes';
  let msg = evalText(it, x);
  if (trap !== 'eval') msg += bareTail(a);
  else if (wrongBefore >= 1) {
    msg += ruleTail(it);
    if (isBare(fam, it)) msg += bareTail(a); // the rule names a 1 that is not on screen
  }
  return { trap, msg };
}

/** the value of a power, exact (tests) */
export const powB = (a, e) => B(a) ** B(e);
