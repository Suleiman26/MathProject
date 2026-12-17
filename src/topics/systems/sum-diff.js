/* "יחד ובהפרש בפסים" (qtypes sy-1-2-f): the logic of ./SumDiff.jsx (tested by sum-diff.test.mjs).
   A story with a sum S and a difference D of two amounts: small s and big b = s + D, S = 2s + D.
   Bars: both start as one equal piece s; the big one gets the difference piece D; taking D out leaves two equal
   bars with the sum R = S − D = 2s. Every trap value (S + D, S, s, D, R, S/2) is distinct from the answers. */

/* the stories: names on the bars, the unit, the text, the step-1 note, the answer line */
export const STORIES = [
  { id: 'money', small: 'עיפרון', big: 'מחברת', unit: 'שקלים', lo: 3, hi: 30,
    text: (S, D) => `עיפרון ומחברת עולים יחד ${S} שקלים. המחברת יקרה מהעיפרון ב-${D} שקלים. כמה עולה כל אחד?`,
    why1: 'המחברת יקרה מהעיפרון, ולכן הפס שלה ארוך יותר.',
    answer: (s, b) => `העיפרון עולה ${s} שקלים, והמחברת עולה ${b} שקלים.` },
  { id: 'ages', small: 'יואב', big: 'דנה', unit: 'שנים', lo: 4, hi: 30,
    text: (S, D) => `סכום הגילים של יואב ודנה הוא ${S} שנים. דנה מבוגרת מיואב ב-${D} שנים. בני כמה הם?`,
    why1: 'דנה מבוגרת מיואב, ולכן הפס שלה ארוך יותר.',
    answer: (s, b) => `יואב בן ${s}, ודנה בת ${b}.` },
  { id: 'class', small: 'ח׳1', big: 'ח׳2', unit: 'תלמידים', lo: 12, hi: 30,
    text: (S, D) => `בכיתות ח׳1 ו-ח׳2 לומדים יחד ${S} תלמידים. בכיתה ח׳2 יש ${D} תלמידים יותר מאשר בכיתה ח׳1. כמה תלמידים בכל כיתה?`,
    why1: 'בכיתה ח׳2 יש יותר תלמידים, ולכן הפס שלה ארוך יותר.',
    answer: (s, b) => `בכיתה ח׳1 לומדים ${s} תלמידים, ובכיתה ח׳2 לומדים ${b} תלמידים.` },
  { id: 'stamps', small: 'רון', big: 'נועה', unit: 'בולים', lo: 10, hi: 40,
    text: (S, D) => `לרון ולנועה יש יחד ${S} בולים. לנועה יש ${D} בולים יותר מאשר לרון. כמה בולים יש לכל אחד?`,
    why1: 'לנועה יש יותר בולים, ולכן הפס שלה ארוך יותר.',
    answer: (s, b) => `לרון יש ${s} בולים, ולנועה יש ${b} בולים.` },
  { id: 'fruit', small: 'אגסים', big: 'תפוחים', unit: 'פירות', lo: 3, hi: 25,
    text: (S, D) => `בסל יש ${S} פירות: תפוחים ואגסים. יש בו ${D} תפוחים יותר מאגסים. כמה תפוחים וכמה אגסים יש בסל?`,
    why1: 'בסל יש יותר תפוחים, ולכן הפס של התפוחים ארוך יותר.',
    answer: (s, b) => `בסל יש ${s} אגסים ו-${b} תפוחים.` },
  { id: 'points', small: 'שירה', big: 'עומר', unit: 'נקודות', lo: 5, hi: 40,
    text: (S, D) => `שירה ועומר צברו יחד ${S} נקודות במשחק. עומר צבר ${D} נקודות יותר משירה. כמה נקודות צבר כל אחד?`,
    why1: 'עומר צבר יותר נקודות, ולכן הפס שלו ארוך יותר.',
    answer: (s, b) => `שירה צברה ${s} נקודות, ועומר צבר ${b} נקודות.` },
];

const ri = (rnd, lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));

/** one exercise of a story */
export function makeItem(st, rnd) {
  const s = ri(rnd, st.lo, st.hi);
  let D;
  do { D = ri(rnd, Math.max(2, Math.ceil(s / 3)), 2 * s - 1); } while (D === s);
  const S = 2 * s + D;
  return { st, s, D, b: s + D, S, R: S - D, bigFirst: rnd() < 0.5 };
}

/** a deck: shuffled rounds of the stories, never the same story twice in a row */
export function makeDeck(rnd = Math.random) {
  let bag = [], last = null;
  return () => {
    if (!bag.length) {
      bag = STORIES.slice();
      for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
      if (bag[bag.length - 1] === last) [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
    }
    const st = bag.pop();
    last = st;
    return makeItem(st, rnd);
  };
}

/** step 1: the tapped bar ('small' | 'big') */
export function checkBar(it, role) {
  return role === 'big' ? { ok: true } : { err: it.st.why1 };
}

/** a typed whole number, or null (empty) / NaN (not a whole number) */
export function num(v) {
  const t = String(v == null ? '' : v).trim().replace(/−/g, '-');
  if (!t) return null;
  return /^\d+$/.test(t) ? Number(t) : NaN;
}
const WHOLE = 'כתבו מספר שלם.';

/** step 2: the two equal bars together (R) */
export function checkRest(it, v) {
  const n = num(v);
  if (n === null) return { empty: true };
  if (Number.isNaN(n)) return { warn: WHOLE };
  const { S, D, s, R } = it;
  if (n === R) return { ok: true };
  if (n === S + D) return { err: 'הוספתם את חלק ההפרש במקום להוציא אותו.' };
  if (n === S) return { err: `[[${S}]] הם שני הפסים יחד עם חלק ההפרש. בלי חלק ההפרש נשאר פחות.` };
  if (n === s) return { err: 'זה פס אחד. כאן צריך את שני הפסים השווים יחד.' };
  if (n === D) return { err: `[[${D}]] הוא חלק ההפרש שהוצאנו. כמה נשאר בשני הפסים?` };
  return { err: `בדקו: [[${n} + ${D} = ${n + D}]], ולא ${S}.` };
}

/** step 3: the two amounts. lockSmall / lockBig: that one was already found right (its box is locked).
    → { ok } | { empty } | { warn, at } | { err, at, lock? } (at = the box to fix; lock = the other box when it is
    right, so it turns green and locks: the page would otherwise paint every filled box of the step red) */
export function checkBoth(it, vs, vb, lockSmall = false, lockBig = false) {
  const a = num(vs), c = num(vb);
  if (a === null && c === null) return { empty: true };
  if (a === null) return { warn: `מלאו גם את ${it.st.small}.`, at: 'small' };
  if (c === null) return { warn: `מלאו גם את ${it.st.big}.`, at: 'big' };
  if (Number.isNaN(a)) return { warn: WHOLE, at: 'small' };
  if (Number.isNaN(c)) return { warn: WHOLE, at: 'big' };
  const { S, D, s, b, R } = it;
  if (a !== s && !lockSmall) {
    const at = 'small', lock = c === b || lockBig ? 'big' : undefined;
    if (a === b && c === s) return { err: `החלפתם: הפס הארוך הוא של ${it.st.big}.`, at };
    if (a === R) return { err: `[[${R}]] הם שני הפסים השווים יחד. כל פס הוא חצי מזה.`, at, lock };
    if (2 * a === S) return { err: `[[${a}]] הוא חצי מכל הסכום, יחד עם חלק ההפרש. חצו רק את מה שנשאר בלי ההפרש.`, at, lock };
    if (a === D) return { err: `[[${D}]] הוא חלק ההפרש, לא פס שלם.`, at, lock };
    return { err: `בדקו: שני פסים של ${a} הם [[2 · ${a} = ${2 * a}]], ולא ${R}.`, at, lock };
  }
  if (c === b || lockBig) return { ok: true };
  const lock = 'small';
  if (c === s) return { err: `הפס של ${it.st.big} ארוך יותר: יש בו גם את חלק ההפרש.`, at: 'big', lock };
  if (c === R) return { err: `[[${R}]] הם שני הפסים השווים יחד. הפס של ${it.st.big} הוא פס אחד ועוד חלק ההפרש.`, at: 'big', lock };
  return { err: `בדקו: [[${s} + ${c} = ${s + c}]], ולא ${S}.`, at: 'big', lock };
}

export const why = (it) => `בלי חלק ההפרש נשארו שני פסים שווים שסכומם ${it.R}, ולכן כל פס הוא ${it.s}.`;

export const TEXT = {
  title: 'יחד ובהפרש בפסים',
  together: (S, unit) => `יחד: ${S} ${unit}`,
  without: (unit) => `בלי חלק ההפרש: ? ${unit}`,
  withoutN: (R, unit) => `בלי חלק ההפרש: ${R} ${unit}`,
  l1: 'שלב 1: בונים את הפסים',
  l2: 'שלב 2: מוציאים את ההפרש',
  l3: 'שלב 3: כמה כל אחד?',
  do1: 'לחצו על הפס שצריך להיות ארוך יותר.',
  done1: 'הפס הארוך קיבל את חלק ההפרש.',
  do2: 'לחצו על חלק ההפרש כדי להוציא אותו.',
  ask2: 'שני הפסים השווים יחד:',
  do3: 'כמה בכל פס?',
  check: 'בדיקה',
  show: 'הצגת התשובה',
  win: 'כל הכבוד!',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
  aria1: (name) => `הפס של ${name}`,
  ariaD: (D) => `חלק ההפרש, ${D}`,
};
export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);
