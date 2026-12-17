/* "בין אילו מספרים?" (qtypes pr-4-1-b), tab "תרגול נוסף" of chapter "4. שורשים" (unit "א. שורשים מדויקים").
   A root that is not a whole number: the student types the two consecutive whole numbers it lies between,
   then chooses which one it is closer to. Pure logic, no React.
   Tests: node --test src/topics/powers-roots/between-roots.test.mjs
   Math inside Hebrew is [[…]] (drawn by M, src/topics/new/rich.jsx: "√50" = the shared <Root>, bar over 50).

   N is not a square; a = ⌊√N⌋ (2–14), so a² < N < (a+1)².
   Closer to a ⇔ √N < a + ½ ⇔ 4N < (2a+1)² ⇔ N ≤ a² + a ⇔ N − a² < (a+1)² − N (for whole N; no ties).
   So "N is closer to a² than to (a+1)²" decides it exactly (tested with BigInt). */
import { readInt } from './hidden-base.js';

const NB = ' ';
const sp = (s) => String(s).replace(/ /g, NB); // math never breaks inside a piece

export const A_MIN = 2;
export const A_MAX = 14;

/** every N with a = ⌊√N⌋ in A_MIN…A_MAX that is not a square */
export function allItems() {
  const out = [];
  for (let a = A_MIN; a <= A_MAX; a++) for (let n = a * a + 1; n < (a + 1) * (a + 1); n++) out.push(item(n));
  return out;
}
export function item(n) {
  const a = Math.floor(Math.sqrt(n));
  return { n, a, lo2: a * a, hi2: (a + 1) * (a + 1), near: n <= a * a + a ? 'lo' : 'hi' };
}

let serial = 0;
/** cards: lower / upper 50-50 (bag of 2), no N twice within 20, no a twice in a row; `idea` = √50 first */
export function makeDeck(r = Math.random, { idea = false } = {}) {
  const all = allItems();
  const seen = [];
  let lastA = -1;
  let bag = [];
  let first = idea;
  return () => {
    let it;
    if (first) { first = false; it = item(50); }
    else {
      if (!bag.length) bag = r() < 0.5 ? ['lo', 'hi'] : ['hi', 'lo'];
      const side = bag.shift();
      const pool = all.filter((x) => x.near === side && x.a !== lastA && !seen.includes(x.n));
      it = pool[Math.floor(r() * pool.length)];
    }
    lastA = it.a;
    seen.push(it.n);
    if (seen.length > 20) seen.shift();
    serial += 1;
    return { ...it, key: `b${serial}` };
  };
}

export const TEXT = {
  title: 'בין אילו מספרים?',
  intro: 'השורש כאן אינו מספר שלם. מצאו בין אילו שני מספרים שלמים עוקבים הוא נמצא, ולמי הוא קרוב יותר.',
  label1: 'בין אילו שני מספרים שלמים?', // fixed: step names in the answer stats
  label2: 'למי הוא קרוב יותר?',
  check: 'בדיקה',
  show: 'הצגת התשובה',
  both: 'השלימו את שני המספרים.',
  whole: 'כתבו בכל תיבה מספר שלם אחד.',
  pos: 'השורש כאן גדול מ-1: כתבו מספרים שלמים חיוביים.',
  win: 'כל הכבוד!',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
  loAria: 'המספר השלם שלפני השורש',
  hiAria: 'המספר השלם שאחרי השורש',
};
export const countLine = (k) => (k === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${k} תרגילים`);
export const closerLabel = (x) => `קרוב יותר ל-${x}`;

/** step 1: {empty} | {note} | {ok} | {msg} */
export function check1(it, loSrc, hiSrc, wrongBefore = 0) {
  const L = readInt(loSrc);
  const H = readInt(hiSrc);
  if (L.empty && H.empty) return { empty: true };
  if (L.empty || H.empty) return { note: TEXT.both };
  if (L.format || H.format) return { note: TEXT.whole };
  const lo = Number(L.v);
  const hi = Number(H.v);
  if (lo < 1 || hi < 1) return { note: TEXT.pos };
  const { n, a } = it;
  if (lo === a && hi === a + 1) return { ok: true };
  let msg;
  const R = `√${n}`;
  if (lo !== a) {
    if (lo * lo > n) msg = `[[${sp(`${lo}^2 = ${lo * lo}`)}]] גדול מ-[[${n}]], ולכן [[${R}]] קטן מ-[[${lo}]].`;
    else msg = `[[${sp(`${lo + 1}^2 = ${(lo + 1) * (lo + 1)}`)}]] עדיין קטן מ-[[${n}]], ולכן [[${R}]] גדול גם מ-[[${lo + 1}]].`;
  } else if (hi * hi < n) msg = `[[${sp(`${hi}^2 = ${hi * hi}`)}]] קטן מ-[[${n}]], ולכן [[${R}]] גדול מ-[[${hi}]].`;
  else msg = `גם [[${sp(`${hi - 1}^2 = ${(hi - 1) * (hi - 1)}`)}]] גדול מ-[[${n}]], ולכן [[${R}]] קטן גם מ-[[${hi - 1}]].`;
  if (wrongBefore >= 1) msg += ` עזרה: חפשו על האלכסון של לוח הכפל את שני הריבועים ש-[[${n}]] נמצא ביניהם.`;
  return { msg };
}

/** the solved line of step 1: two pieces, "49 < 50 < 64" then "7 < √50 < 8" */
export const solved1 = (it) => [sp(`${it.lo2} < ${it.n} < ${it.hi2}`), sp(`${it.a} < √${it.n} < ${it.a + 1}`)];

const nearOf = (it) => (it.near === 'lo' ? { x: it.a, sq: it.lo2, far: it.hi2 } : { x: it.a + 1, sq: it.hi2, far: it.lo2 });
/** step 2, a wrong choice (counted) */
export function wrong2(it) {
  const { x, sq, far } = nearOf(it);
  return `[[${it.n}]] קרוב יותר ל-[[${sq}]] מאשר ל-[[${far}]], ולכן [[√${it.n}]] קרוב יותר ל-[[${x}]].`;
}
/** step 2, after any choice: the two distances */
export function after2(it) {
  const { x, sq } = nearOf(it);
  const d1 = it.n - it.lo2;
  const d2 = it.hi2 - it.n;
  return `[[${sp(`${it.n} - ${it.lo2} = ${d1}`)}]] ו-[[${sp(`${it.hi2} - ${it.n} = ${d2}`)}]]: [[${it.n}]] קרוב יותר ל-[[${sq}]], ולכן [[√${it.n}]] קרוב יותר ל-[[${x}]].`;
}
/** where √N sits between a (0) and a + 1 (1): for the number line only */
export const dotAt = (it) => Math.sqrt(it.n) - it.a;

export function lesson(it) {
  return `[[${sp(`${it.lo2} < ${it.n} < ${it.hi2}`)}]], ולכן [[${sp(`${it.a} < √${it.n} < ${it.a + 1}`)}]]. השורש קרוב יותר למספר שהריבוע שלו קרוב יותר ל-[[${it.n}]].`;
}
