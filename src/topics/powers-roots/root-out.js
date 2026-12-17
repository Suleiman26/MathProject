/* "מה יצא מהשורש?" (qtypes pr-4-2-b), tab "תרגול נוסף" of chapter "4. שורשים" (unit "ב. פישוט שורשים").
   A student's written simplification with one mistake. Step 1: choose what the mistake is (three fixed
   options); step 2: type the right simplification a√b. Pure logic, no React.
   Tests: node --test src/topics/powers-roots/root-out.test.mjs
   Math inside Hebrew is [[…]] (drawn by M, src/topics/new/rich.jsx: "√50", "√(25 · 2)" = the shared <Root>,
   bar over the whole radicand).

   N = s · b, s = a² (a 2–7), b square-free, N ≤ 200. The kinds (one third each):
     SQ    √50 = √(25 · 2) = 25√2          the square itself came out (the idea)
     BOTH  √50 = √(25 · 2) = 5 · 2 = 10    the non-square came out too
     SPLIT √50 = √(25 · 3) = 5√3           the product is not N (b' = b ± 1, square-free, ≥ 2)
   Exactly one "=" of each chain is false (tested): SQ the last, BOTH the second, SPLIT the first. */
import { readInt } from './hidden-base.js';

const NB = ' ';
const sp = (s) => String(s).replace(/ /g, NB);
export const FREE = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15];
export const B_LIST = [2, 3, 5, 6, 7, 10, 11];
export const KINDS = ['SQ', 'BOTH', 'SPLIT'];
export const OPTIONS = [
  { id: 'SQ', label: 'מהשורש יצא הריבוע עצמו, ולא השורש שלו' },
  { id: 'BOTH', label: 'גם המספר שאינו ריבוע יצא מהשורש' },
  { id: 'SPLIT', label: 'הפירוק שגוי: המכפלה לא שווה למספר שבשורש' },
];

export function bases() {
  const out = [];
  for (let a = 2; a <= 7; a++) for (const b of B_LIST) if (a * a * b <= 200) out.push({ a, s: a * a, b, n: a * a * b });
  return out;
}
/** the wrong factor of SPLIT: b + 1 or b − 1 that is square-free (and not 1) */
export function splitB(b, r = Math.random) {
  const c = [b - 1, b + 1].filter((x) => x >= 2 && FREE.includes(x));
  return c[Math.floor(r() * c.length)];
}
export function make(kind, base, r = Math.random) {
  const { a, s, b, n } = base;
  if (kind === 'SQ') return { kind, ...base, chain: [`√${n}`, `√(${s} · ${b})`, `${s}√${b}`] };
  if (kind === 'BOTH') return { kind, ...base, chain: [`√${n}`, `√(${s} · ${b})`, `${a} · ${b}`, `${a * b}`] };
  const bb = splitB(b, r);
  return { kind, ...base, bb, chain: [`√${n}`, `√(${s} · ${bb})`, `${a}√${bb}`] };
}

let serial = 0;
/** kinds by a bag of 3 (one third each); no N twice within 12; `idea` = the idea's √50 = 25√2 first */
export function makeDeck(r = Math.random, { idea = false } = {}) {
  const all = bases();
  const seen = [];
  let bag = [];
  let first = idea;
  return () => {
    let it;
    if (first) { first = false; bag = ['BOTH', 'SPLIT']; it = make('SQ', all.find((x) => x.n === 50), r); }
    else {
      if (!bag.length) { bag = KINDS.slice(); for (let i = 2; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } }
      const kind = bag.shift();
      const pool = all.filter((x) => !seen.includes(x.n));
      it = make(kind, pool[Math.floor(r() * pool.length)], r);
    }
    seen.push(it.n);
    if (seen.length > 12) seen.shift();
    serial += 1;
    return { ...it, key: `o${serial}` };
  };
}

export const TEXT = {
  title: 'מה יצא מהשורש?',
  intro: 'לפניכם פתרון של תלמיד, ויש בו טעות. מצאו אותה וכתבו את הפישוט הנכון.',
  sol: 'הפתרון:',
  label1: 'מה הטעות בפתרון?', // fixed: step names in the answer stats
  label2: 'כתבו את הפישוט הנכון',
  check: 'בדיקה',
  show: 'הצגת התשובה',
  both: 'השלימו את שתי התיבות.',
  whole: 'כתבו בכל תיבה מספר שלם אחד.',
  pos: 'המקדם והמספר בשורש הם מספרים שלמים מ-1 ומעלה.',
  win: 'כל הכבוד!',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
  coefAria: 'המספר שלפני השורש',
  radAria: 'המספר שבתוך השורש',
};
export const countLine = (k) => (k === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${k} תרגילים`);

/** step 1, a wrong option (counted): why that option is not the mistake */
export function optWrong(it, picked) {
  const { a, s, b, n } = it;
  if (picked === 'SQ') return `לא זו הטעות: מהשורש יצא [[${a}]], השורש של [[${s}]].`;
  if (picked === 'BOTH') return `לא זו הטעות: [[${it.kind === 'SPLIT' ? it.bb : b}]] נשאר בתוך השורש.`;
  return `לא זו הטעות: [[${sp(`${s} · ${b} = ${n}`)}]], הפירוק נכון.`;
}
/** step 1 closed: what the mistake is */
export function why(it) {
  const { a, s, b, n } = it;
  if (it.kind === 'SQ') return `[[${s}]] הוא הריבוע, ומהשורש יוצא השורש שלו: [[${sp(`√${s} = ${a}`)}]].`;
  if (it.kind === 'BOTH') return `[[${b}]] אינו ריבוע, ולכן הוא נשאר בשורש: [[√${b}]].`;
  return `[[${sp(`${s} · ${it.bb} = ${s * it.bb}`)}]], ולא [[${n}]]. הפירוק הנכון: [[${sp(`${n} = ${s} · ${b}`)}]].`;
}

const bigSquare = (r) => { for (let k = Math.floor(Math.sqrt(r)); k >= 2; k--) if (r % (k * k) === 0) return k * k; return 1; };

/** step 2: {empty} | {note} | {ok} | {msg} */
export function check2(it, cSrc, rSrc, wrongBefore = 0) {
  const C = readInt(cSrc);
  const Rr = readInt(rSrc);
  if (C.empty && Rr.empty) return { empty: true };
  if (C.empty || Rr.empty) return { note: TEXT.both };
  if (C.format || Rr.format) return { note: TEXT.whole };
  const c = Number(C.v);
  const r = Number(Rr.v);
  if (c < 1 || r < 1) return { note: TEXT.pos };
  const { a, s, b, n } = it;
  if (c === a && r === b) return { ok: true };
  let msg;
  const v = c * c * r;
  if (c === s && r === b) msg = `זו הטעות מהפתרון: [[${s}]] הוא הריבוע. מהשורש יוצא [[${sp(`√${s} = ${a}`)}]].`;
  else if (v !== n) msg = `[[${sp(`${c}√${r} = √(${c}^2 · ${r}) = √${v}`)}]], ולא [[√${n}]].`;
  else {
    const k = bigSquare(r);
    msg = `[[${c}√${r}]] שווה ל-[[√${n}]], אבל אפשר להמשיך: [[${r}]] מתחלק ב-[[${k}]], ומוציאים מהשורש את הריבוע הגדול ביותר.`;
  }
  if (wrongBefore >= 1) msg += ` הריבוע הגדול ביותר שמחלק את [[${n}]] הוא [[${s}]].`;
  return { msg };
}

export const answerLine = (it) => sp(`√${it.n} = ${it.a}√${it.b}`);
export function lesson(it) {
  const { a, s, b, n } = it;
  return `[[${sp(`√${n} = √(${s} · ${b}) = √${s} · √${b} = ${a}√${b}`)}]]. מהשורש יוצא השורש של הריבוע, [[${a}]], ולא הריבוע [[${s}]] עצמו.`;
}
