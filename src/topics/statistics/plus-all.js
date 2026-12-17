/* "כולם קיבלו 5 נקודות" (qtypes st-2-5-b), tab "תרגול נוסף" of chapter "2. מדדים סטטיסטיים" (unit "טווח").
   The same number is added to (or taken from) every value. Only the old mean, median and range are shown; the
   student types the new ones without recomputing (three boxes, one check). Pure logic, no React.
   Tests: node --test src/topics/statistics/plus-all.test.mjs
   Every exercise comes from a real hidden data set: the shown measures are its measures, the answers are the
   measures of the shifted set (recomputed in the test). Contexts:
     quiz    +k points (k 3–10), 8–12 scores 45–95, no score passes 100 after it
     ages    "in k years" (k 2–5), a team of 10–14 players aged 11–16
     prices  −k ₪ (k 5–15, step 5), 6–9 shirts 40–120 ₪ (step 5), every price stays at least 20 ₪
   The old mean has at most one decimal. */
import { th, checkBoxes, same } from './num-check.js';

const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, a) => a[Math.floor(r() * a.length)];
const N = (v) => `[[${th(v)}]]`;

export const meanOf = (xs) => xs.reduce((s, v) => s + v, 0) / xs.length;
export const medianOf = (xs) => {
  const s = [...xs].sort((a, b) => a - b), n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
};
export const rangeOf = (xs) => Math.max(...xs) - Math.min(...xs);
const oneDec = (v) => Math.abs(v * 10 - Math.round(v * 10)) < 1e-9;

export const CONTEXTS = ['quiz', 'ages', 'prices'];

function dataFor(r, ctx) {
  if (ctx === 'quiz') {
    const k = ri(r, 3, 10), n = ri(r, 8, 12);
    return { k, xs: Array.from({ length: n }, () => ri(r, 45, 100 - k)) };
  }
  if (ctx === 'ages') {
    const k = ri(r, 2, 5), n = ri(r, 10, 14);
    return { k, xs: Array.from({ length: n }, () => ri(r, 11, 16)) };
  }
  const k = pick(r, [5, 10, 15]), n = ri(r, 6, 9);
  return { k: -k, xs: Array.from({ length: n }, () => 5 * ri(r, 8, 24)) };
}

/** one exercise: { key, ctx, k (signed), xs, old: [mean, median, range], ans: [mean, median, range] } */
export function make(r = Math.random, key = 'p', ctx = pick(r, CONTEXTS)) {
  for (let t = 0; t < 2000; t++) {
    const { k, xs } = dataFor(r, ctx);
    const old = [meanOf(xs), medianOf(xs), rangeOf(xs)];
    if (!oneDec(old[0]) || old[2] === 0) continue;
    if (ctx === 'prices' && Math.min(...xs) + k < 20) continue;
    // the three old measures all different (each box asks for its own number)
    if (new Set(old.map(String)).size < 3) continue;
    const ys = xs.map((v) => v + k);
    return { key, ctx, k, xs, old, ans: [meanOf(ys), medianOf(ys), rangeOf(ys)] };
  }
  throw new Error('no exercise');
}

export function makeDeck(r = Math.random) {
  let n = 0, bag = [];
  return () => {
    if (!bag.length) bag = [...CONTEXTS].sort(() => r() - 0.5);
    n += 1;
    return make(r, `p${n}`, bag.pop());
  };
}

const UNIT = { quiz: '', ages: '', prices: ' ₪' };
export const NAMES_OF_BOXES = ['ממוצע', 'חציון', 'טווח'];
export const unitOf = (it) => (it.ctx === 'prices' ? '₪' : it.ctx === 'ages' ? 'שנים' : 'נקודות');

/** the card's own title (the chip keeps the idea's name) */
export function tag(it) {
  const k = Math.abs(it.k);
  if (it.ctx === 'quiz') return `כולם קיבלו ${k} נקודות`;
  if (it.ctx === 'ages') return `כולם גדלו ב-${k} שנים`;
  return `כל המחירים ירדו ב-${k} ₪`;
}
export function story(it) {
  const k = Math.abs(it.k);
  if (it.ctx === 'quiz') return `אלה המדדים של הציונים בבוחן בכיתה. המורה החליטה להוסיף ${N(k)} נקודות לציון של כל תלמיד.`;
  if (it.ctx === 'ages') return `אלה המדדים של הגילים בקבוצת כדורגל (בשנים). מה יהיו המדדים של אותם שחקנים בעוד ${N(k)} שנים?`;
  return `אלה המדדים של מחירי החולצות בחנות. בסוף העונה הורידו ${N(k)} ₪ מהמחיר של כל חולצה.`;
}
export const ask = 'בלי לחשב מחדש: מה הממוצע, החציון והטווח החדשים?';

const moved = (it) => (it.ctx === 'prices' ? 'ירד' : 'גדל');
const each = (it) => (it.ctx === 'prices' ? 'כל מחיר' : it.ctx === 'ages' ? 'כל גיל' : 'כל ציון');

/** the message for a wrong value v in box i (0 mean, 1 median, 2 range) */
export function msgFor(it, i, v) {
  const k = Math.abs(it.k), mv = moved(it), e = each(it);
  if (i === 2) {
    if (same(v, it.old[2] + k) || same(v, it.old[2] - k)) return `טווח: הטווח הוא המרחק בין הנתון הגדול לנתון הקטן. שניהם ${mv === 'ירד' ? 'ירדו' : 'גדלו'} ב-${N(k)}, ולכן המרחק ביניהם לא השתנה.`;
    return `טווח: ${e} ${mv} ב-${N(k)}, גם הגדול ביותר וגם הקטן ביותר. מה קורה למרחק ביניהם?`;
  }
  const name = i === 0 ? 'ממוצע' : 'חציון';
  const what = i === 0 ? 'גם הממוצע' : 'גם הנתון האמצעי';
  if (same(v, it.old[i])) return `${name}: ${e} ${mv} ב-${N(k)}, ולכן ${what} ${mv} ב-${N(k)}. הוא לא נשאר ${N(it.old[i])}.`;
  if (same(v, it.old[i] - it.k)) return `${name}: ${mv === 'ירד' ? 'המחירים ירדו ולא עלו' : 'הנתונים גדלו ולא קטנו'}. ${what} ${mv} ב-${N(k)}.`;
  return `${name}: ${e} ${mv} ב-${N(k)}, ולכן ${what} ${mv} בדיוק ב-${N(k)}.`;
}

export const check = (it, vals) => checkBoxes(it.ans, vals, (i, v) => msgFor(it, i, v), NAMES_OF_BOXES);

const op = (it) => (it.k < 0 ? '-' : '+');
export const solvedLines = (it) => [
  `ממוצע: [[${th(it.old[0])} ${op(it)} ${Math.abs(it.k)} = ${th(it.ans[0])}]]`,
  `חציון: [[${th(it.old[1])} ${op(it)} ${Math.abs(it.k)} = ${th(it.ans[1])}]]`,
  `טווח: נשאר ${N(it.ans[2])}`,
];
export const lesson = (it) => (it.k < 0
  ? 'כשמורידים אותו מספר מכל הנתונים, הממוצע והחציון יורדים באותו מספר, והטווח לא משתנה: המרחק בין הגדול לקטן נשאר.'
  : 'כשמוסיפים אותו מספר לכל הנתונים, הממוצע והחציון גדלים באותו מספר, והטווח לא משתנה: המרחק בין הגדול לקטן נשאר.');

export const TEXT = {
  title: 'כולם קיבלו 5 נקודות',
  label: 'מה המדדים החדשים?', // fixed: the step name in the answer stats
  check: 'בדיקה',
  show: 'הצגת התשובה',
  win: 'כל הכבוד!',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
};
export { UNIT };
export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);
