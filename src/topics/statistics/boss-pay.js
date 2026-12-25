/* "המשכורת של המנהל" (qtypes st-2-4-b), tab "תרגול נוסף" of chapter "2. מדדים סטטיסטיים" (unit "חציון").
   A small workplace: n − 1 ordinary salaries and ONE very high one (the manager / the owner). Step 1: the mean
   and the median (two boxes, one check). Step 2: which of them describes an ordinary worker better (always the
   median here: the manager is far above everyone; the question is a reflection on what the student computed).
   Pure logic, no React. Tests: node --test src/topics/statistics/boss-pay.test.mjs
   Data: n = 5, 6 or 7; workers 5,500–9,500 (step 500, all different); the top salary 28,000–48,000 (step 1,000);
   the mean is a whole number, above every worker and at least 1.3 × the median; the list is shown unsorted and its middle place
   (or the mean of its two middle places) is never the median, so "take the middle of the list" fails. */
import { th, checkBoxes, same } from './num-check.js';

const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, a) => a[Math.floor(r() * a.length)];
function shuffle(r, a) {
  const x = a.slice();
  for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
  return x;
}
const N = (v) => `[[${th(v)}]]`;

export const PLACES = [
  { at: 'בחנות בגדים', boss: 'המנהלת', f: true },
  { at: 'במסעדה', boss: 'הבעלים', f: false },
  { at: 'במשרד קטן', boss: 'המנהל', f: false },
  { at: 'במוסך', boss: 'המנהל', f: false },
  { at: 'במאפייה', boss: 'הבעלים', f: false },
  { at: 'במספרה', boss: 'המנהלת', f: true },
];
const NAMES = ['דנה', 'יוסי', 'נועה', 'עומר', 'מאיה', 'איתי', 'שירה', 'אחמד', 'רים', 'סאמר', 'תמר', 'ליאור'];

export const medianOf = (xs) => {
  const s = [...xs].sort((a, b) => a - b), n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
};
/** the middle of the list as shown (unsorted): the trap "take the middle place" */
export const shownMiddle = (xs) => {
  const n = xs.length;
  return n % 2 ? xs[(n - 1) / 2] : (xs[n / 2 - 1] + xs[n / 2]) / 2;
};

/** one exercise: { key, place, people: [{ name, pay, boss }], n, sum, mean, median, sorted, opts } */
export function make(r = Math.random, key = 'b') {
  const n = pick(r, [5, 6, 7]);
  for (let t = 0; t < 5000; t++) {
    const pool = shuffle(r, [5500, 6000, 6500, 7000, 7500, 8000, 8500, 9000, 9500]);
    const workers = pool.slice(0, n - 1);
    const top = ri(r, 28, 48) * 1000;
    const pays = [...workers, top], sum = pays.reduce((s, v) => s + v, 0);
    if (sum % n) continue;
    const mean = sum / n;
    if (mean <= Math.max(...workers)) continue;
    const place = pick(r, PLACES);
    const names = shuffle(r, NAMES).slice(0, n - 1);
    const people = shuffle(r, [...workers.map((pay, i) => ({ name: names[i], pay, boss: false })), { name: place.boss, pay: top, boss: true }]);
    const shown = people.map((p) => p.pay);
    const median = medianOf(shown);
    if (same(shownMiddle(shown), median) || mean < 1.3 * median) continue;
    const sorted = [...shown].sort((a, b) => a - b);
    const opts = shuffle(r, ['mean', 'median']);
    return { key, place, people, n, sum, mean, median, sorted, top, opts };
  }
  throw new Error('no exercise');
}

export function makeDeck(r = Math.random) {
  let n = 0, lastPlace = null;
  return () => {
    let it;
    for (let t = 0; t < 20; t++) { it = make(r, `b${n + 1}`); if (it.place !== lastPlace) break; }
    lastPlace = it.place; n += 1;
    return it;
  };
}

export const NAMES_OF_BOXES = ['ממוצע', 'חציון'];

/** the message for a wrong value v in box i (0 = mean, 1 = median) */
export function msgFor(it, i, v) {
  const { n, sum, mean, median, top, sorted, people } = it;
  if (i === 0) {
    if (same(v, sum)) return `ממוצע: ${N(sum)} הוא סכום המשכורות. כדי לקבל ממוצע מחלקים אותו במספר העובדים, ${N(n)}`;
    if (same(v, median)) return `ממוצע: ${N(v)} הוא החציון. הממוצע הוא סכום כל המשכורות חלקי ${N(n)}`;
    if (same(v, (sum - top) / (n - 1))) return `ממוצע: שכחתם את המשכורת של ${it.place.boss}. מחברים את כל ${N(n)} המשכורות ומחלקים ב-${N(n)}`;
    if (same(v, sum / (n - 1))) return `ממוצע: יש ${N(n)} משכורות, ולכן מחלקים את הסכום ב-${N(n)}`;
    return `ממוצע: לא מדויק. מחברים את כל ${N(n)} המשכורות (גם של ${it.place.boss}) ומחלקים ב-${N(n)}`;
  }
  if (same(v, mean)) return `חציון: ${N(v)} הוא הממוצע. החציון הוא המשכורת שבאמצע, אחרי שמסדרים מהקטנה לגדולה.`;
  if (same(v, shownMiddle(people.map((p) => p.pay)))) return 'חציון: קודם מסדרים את המשכורות מהקטנה לגדולה, ורק אז מוצאים את האמצעית.';
  if (n % 2 === 0 && (same(v, sorted[n / 2 - 1]) || same(v, sorted[n / 2]))) return `חציון: יש ${N(n)} משכורות, מספר זוגי, ולכן יש שתי משכורות אמצעיות. החציון הוא הממוצע שלהן.`;
  return n % 2
    ? `חציון: לא מדויק. מסדרים את ${N(n)} המשכורות מהקטנה לגדולה, והחציון הוא המשכורת במקום ה-${N((n + 1) / 2)}`
    : `חציון: לא מדויק. מסדרים את ${N(n)} המשכורות מהקטנה לגדולה, והחציון הוא הממוצע של שתי המשכורות האמצעיות.`;
}

/** "כותבים חישוב" (./mean-calc.js), for the box of the mean */
export const calc = (it) => ({
  what: 'הממוצע', sets: [it.people.map((p) => p.pay)], n: it.n, count: 'מחלקים במספר העובדים. כמה עובדים יש?', done: 'הממוצע כבר כתוב למטה. עכשיו מצאו את החציון',
  sum: (v) => (same(v, it.sum - it.top) ? `שכחתם את המשכורת של ${it.place.boss}` : null),
});
export const check = (it, vals) => checkBoxes([it.mean, it.median], vals, (i, v) => msgFor(it, i, v), NAMES_OF_BOXES);

export const story = (it) => `${it.place.at} עובדים ${N(it.n)} אנשים. אלה המשכורות שלהם בחודש אחד, בשקלים:`;
export const meanLine = (it) => `ממוצע: סכום המשכורות חלקי ${N(it.n)}, [[${`${th(it.sum)} : ${it.n} = ${th(it.mean)}`.replace(/ /g, '\u00a0')}]]`;
export const medianLine = (it) => (it.n % 2
  ? `חציון: המשכורת במקום ה-${N((it.n + 1) / 2)}, ${N(it.median)}`
  : `חציון: הממוצע של שתי האמצעיות, [[${`(${th(it.sorted[it.n / 2 - 1])} + ${th(it.sorted[it.n / 2])}) : 2 = ${th(it.median)}`.replace(/ /g, '\u00a0')}]]`);
/** the middle places of the sorted list (to mark them) */
export const middle = (n) => (n % 2 ? [(n - 1) / 2] : [n / 2 - 1, n / 2]);

export const optLabel = (it, o) => (o === 'mean' ? `הממוצע: [[${th(it.mean)} ₪]]` : `החציון: [[${th(it.median)} ₪]]`); // ₪ inside: never alone on a line
export const below = (it) => it.people.filter((p) => p.pay < it.mean).length;
export const whyRight = (it) => {
  const { boss, f } = it.place;
  return `נכון. רק ${boss} ${f ? 'מרוויחה' : 'מרוויח'} יותר מהממוצע. המשכורת הגבוהה ${f ? 'שלה' : 'שלו'} מושכת את הממוצע למעלה, והחציון כמעט לא מושפע ממנה.`;
};
export const whyWrong = (it) => {
  const { boss, f } = it.place;
  return `לא בדיוק. ${N(below(it))} מתוך ${N(it.n)} מרוויחים פחות מהממוצע. ${boss} ${f ? 'מרוויחה' : 'מרוויח'} הרבה יותר מכולם ${f ? 'ומושכת' : 'ומושך'} את הממוצע למעלה, ולכן החציון מתאר טוב יותר עובד רגיל.`;
};

export const TEXT = {
  title: 'המשכורת של המנהל',
  label1: 'חשבו את הממוצע ואת החציון', // fixed: step names in the answer stats
  label2: 'מה מתאר טוב יותר עובד רגיל?',
  ask2: 'איזה מדד מתאר טוב יותר כמה מרוויח עובד רגיל במקום?',
  sorted: 'מהקטנה לגדולה:',
  check: 'בדיקה',
  show: 'הצגת התשובה',
  win: 'כל הכבוד!',
  lesson: 'נתון חריג, רחוק מאוד מכל השאר, מושך את הממוצע אליו. החציון כמעט לא זז.',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
};
export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);
