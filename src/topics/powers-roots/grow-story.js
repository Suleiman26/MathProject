/* "חיידקים שמכפילים את עצמם" (qtypes pr-1-2-c), tab "תרגול נוסף" of chapter "1. הבנת חזקות"
   (unit "ב. חישוב חזקה"). A story of growth that starts from ONE thing and is multiplied by the same number
   at every stage: after k stages the amount is exactly b^k. Step 1: write it as a power (base, exponent).
   Step 2: compute it. Pure logic, no React. Tests: node --test src/topics/powers-roots/grow-story.test.mjs
   Text convention: math inside Hebrew is [[…]] (drawn by M, src/topics/new/rich.jsx), "^" a raised exponent,
   "·" times. Every value stays ≤ 1024 (chapter 1 itself goes up to 6⁵ = 7776). */

import { readInt } from './hidden-base.js'; // bidi marks, "−", "+7", "1,024"

/* k ≠ b (base and exponent never the same number), and never 2⁴ (= 4²: the swap would be right in value) */
export const STORIES = [
  {
    key: 'bact', b: 2, ks: [3, 5, 6, 7, 8, 9, 10],
    text: 'חיידק אחד מתחלק לשני חיידקים בכל שעה. כל חיידק חדש מתחלק גם הוא לשניים בכל שעה.',
    q: (k) => `כמה חיידקים יהיו אחרי ${k} שעות?`,
    s1: 'אחרי שעה אחת', s2: 'אחרי שעתיים', what: 'חיידקים', count: 'מספר השעות', each: 'בכל שעה', head: 'שעה אחרי שעה',
  },
  {
    key: 'paper', b: 2, ks: [3, 5, 6, 7],
    text: 'מקפלים דף נייר לחצי, ואת מה שהתקבל שוב לחצי, וכך הלאה. כל קיפול מכפיל את מספר שכבות הנייר.',
    q: (k) => `כמה שכבות נייר יהיו אחרי ${k} קיפולים?`,
    s1: 'אחרי קיפול אחד', s2: 'אחרי שני קיפולים', what: 'שכבות', count: 'מספר הקיפולים', each: 'בכל קיפול', head: 'קיפול אחרי קיפול',
  },
  {
    key: 'tree', b: 3, ks: [2, 4, 5, 6],
    text: 'גזע של עץ מתפצל ל-3 ענפים. כל ענף מתפצל שוב ל-3 ענפים קטנים יותר, וכך בכל פיצול.',
    q: (k) => `כמה ענפים חדשים נוצרים בפיצול ה-${k}?`,
    s1: 'בפיצול הראשון', s2: 'בפיצול השני', what: 'ענפים חדשים', count: 'מספר הפיצולים', each: 'בכל פיצול', head: 'פיצול אחרי פיצול',
  },
  {
    key: 'chain', b: 4, ks: [2, 3, 5],
    text: 'נועה שולחת הודעה ל-4 חברים. כל מי שמקבל את ההודעה שולח אותה ל-4 חברים חדשים, וכך הלאה.',
    q: (k) => `כמה חברים חדשים מקבלים את ההודעה בסבב ה-${k}?`,
    s1: 'בסבב הראשון', s2: 'בסבב השני', what: 'חברים חדשים', count: 'מספר הסבבים', each: 'בכל סבב', head: 'סבב אחרי סבב',
  },
  {
    key: 'seed', b: 5, ks: [2, 3, 4],
    text: 'זורעים זרע אחד, וצומח ממנו צמח שנותן 5 זרעים. כל זרע נזרע ונותן צמח עם 5 זרעים, וכך בכל דור.',
    q: (k) => `כמה זרעים יהיו בדור ה-${k}?`,
    s1: 'בדור הראשון', s2: 'בדור השני', what: 'זרעים', count: 'מספר הדורות', each: 'בכל דור', head: 'דור אחרי דור',
  },
];
const byKey = Object.fromEntries(STORIES.map((s) => [s.key, s]));
export const storyOf = (it) => byKey[it.key];
export const valueOf = (it) => it.b ** it.k;

/** the idea's own card (Sulaiman's example): one bacterium, 8 hours → 2⁸ = 256 */
export const IDEA = Object.freeze({ key: 'bact', b: 2, k: 8 });

/** every (story, k) once in a shuffled bag; never the same story twice in a row; with `idea` the first card
    is the idea's own */
export function makeDeck(rand = Math.random, { idea = false } = {}) {
  const pick = (n) => Math.floor(rand() * n) % n;
  const all = STORIES.flatMap((s) => s.ks.map((k) => ({ key: s.key, b: s.b, k })));
  let bag = [];
  let last = null;
  let first = !!idea;
  return () => {
    if (first) { first = false; last = { ...IDEA }; return { ...IDEA }; }
    if (!bag.length) {
      bag = all.filter((c) => !(last && c.key === last.key && c.k === last.k));
      for (let i = bag.length - 1; i > 0; i--) { const j = pick(i + 1); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    }
    let i = bag.findIndex((c) => !last || c.key !== last.key);
    if (i < 0) i = 0;
    const c = bag.splice(i, 1)[0];
    last = c;
    return { ...c };
  };
}

export const TEXT = {
  title: 'חיידקים שמכפילים את עצמם',
  intro: 'בכל סיפור הכמות מוכפלת באותו מספר בכל שלב. כתבו אותה כחזקה, ואחר כך חשבו.',
  label1: 'כתבו כחזקה',
  label2: 'חשבו את התוצאה',
  base: 'בסיס',
  exp: 'מעריך',
  val: 'התוצאה',
  check: 'בדיקה',
  show: 'הצגת התשובה',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
  noteInt: 'כתבו בכל תיבה מספר שלם אחד.',
  notePos: 'בתרגילים כאן הבסיס והמעריך הם מספרים שלמים מ-1 ומעלה.',
  noteVal: 'כתבו מספר שלם אחד: כמה יש.',
  noteValPos: 'הכמות כאן היא מספר שלם מ-1 ומעלה.',
};
export const countLine = (k) => (k === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${k} תרגילים`);

const times = (b, k) => Array.from({ length: k }, () => b).join('·');

/* ── Step 1: the power ─────────────────────────────────────────────────── */
/** → { empty: 'both'|'base'|'exp' } | { note, box } | { ok } | { trap, msg, baseOk, expOk } */
export function checkPower(it, srcB, srcE, wrongBefore = 0) {
  const rb = readInt(srcB);
  const re = readInt(srcE);
  if (rb.empty && re.empty) return { empty: 'both' };
  if (rb.empty) return { empty: 'base' };
  if (re.empty) return { empty: 'exp' };
  if (rb.format) return { note: TEXT.noteInt, box: 'base' };
  if (re.format) return { note: TEXT.noteInt, box: 'exp' };
  if (rb.v < 1n) return { note: TEXT.notePos, box: 'base' };
  if (re.v < 1n) return { note: TEXT.notePos, box: 'exp' };
  if (rb.v > 99999n || re.v > 999n) return { note: TEXT.noteInt, box: rb.v > 99999n ? 'base' : 'exp' };
  const x = Number(rb.v);
  const e = Number(re.v);
  const { b, k } = it;
  const S = storyOf(it);
  if (x === b && e === k) return { ok: true };
  if (x === k && e === b) {
    return {
      trap: 'swap', baseOk: false, expOk: false,
      msg: `[[${k}^${b}]] פירושו [[${times(k, b)}]]. כאן כופלים ב-[[${b}]] שוב ושוב, [[${k}]] פעמים: המספר שכופלים בו הוא הבסיס.`,
    };
  }
  if (x === valueOf(it) && e === 1) {
    return {
      trap: 'whole', baseOk: false, expOk: false,
      msg: `[[${x}^1]] אכן שווה ל-[[${x}]], אבל כאן כותבים את הכמות כחזקה של המספר שחוזר בכפל.`,
    };
  }
  if (x !== b) {
    let msg = `הבסיס הוא המספר שבו הכמות מוכפלת בכל שלב. בכמה מוכפלת הכמות ${S.each}?`;
    if (wrongBefore >= 1) msg = `הבסיס הוא המספר שבו הכמות מוכפלת בכל שלב: ${S.each} היא מוכפלת ב-[[${b}]].`;
    return { trap: 'base', baseOk: false, expOk: e === k, msg };
  }
  return {
    trap: 'exp', baseOk: true, expOk: false,
    msg: `${S.s1} יש [[${b}^1 = ${b}]] ${S.what}, ${S.s2} [[${b}^2 = ${b * b}]]. המעריך הוא ${S.count}.`,
  };
}

/* ── Step 2: the value ─────────────────────────────────────────────────── */
/** → { empty } | { note } | { ok } | { trap, msg } */
export function checkValue(it, src, wrongBefore = 0) {
  const r = readInt(src, true);
  if (r.empty) return { empty: true };
  if (r.format) return { note: TEXT.noteVal };
  if (r.v < 1n) return { note: TEXT.noteValPos };
  if (r.v > 10n ** 9n) return { note: TEXT.noteVal };
  const v = Number(r.v);
  const { b, k } = it;
  const ans = valueOf(it);
  if (v === ans) return { ok: true };
  if (v === b * k) {
    return { trap: 'prod', msg: `זה [[${b}·${k} = ${v}]], כפל של [[${b}]] ב-[[${k}]]. בחזקה כופלים את [[${b}]] בעצמו [[${k}]] פעמים.` };
  }
  for (const d of [-1, 1]) {
    if (v === b ** (k + d)) {
      return { trap: 'off', msg: `[[${b}^${k + d} = ${v}]], ולא [[${b}^${k}]]. ספרו שוב כמה פעמים כופלים ב-[[${b}]].` };
    }
  }
  if (v === k ** b) return { trap: 'swap', msg: `[[${k}^${b} = ${v}]], ולא [[${b}^${k}]]. כאן [[${b}]] הוא הבסיס, ו-[[${k}]] הוא המעריך.` };
  let msg = `[[${v}]] ${v < ans ? 'קטן' : 'גדול'} מ-[[${b}^${k}]]. כפלו את [[${b}]] בעצמו [[${k}]] פעמים, שלב אחרי שלב.`;
  if (wrongBefore >= 1) msg += ` למשל: [[${b}·${b} = ${b * b}]], [[${b * b}·${b} = ${b ** 3}]], וכך הלאה.`;
  return { trap: 'eval', msg };
}

/* ── After the card ────────────────────────────────────────────────────── */
export const solvedLine = (it) => `${it.b}^${it.k} = ${valueOf(it)}`;
/** the amount at every stage, 1…k */
export const ladder = (it) => Array.from({ length: it.k }, (_, i) => ({ i: i + 1, v: it.b ** (i + 1) }));
export function lesson(it) {
  const S = storyOf(it);
  return `[[${it.b}^${it.k} = ${valueOf(it)}]] ${S.what}. ${S.each} הכמות מוכפלת ב-[[${it.b}]], ולכן היא גדלה כל כך מהר.`;
}
