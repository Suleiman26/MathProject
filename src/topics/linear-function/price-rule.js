/* "מנוי לבריכה" (qtypes lf-3-1-h; chip "מחירון: מה אומר כל מספר?"), tab "תרגול נוסף" of chapter
   "3. מבוא לפונקציות" (engine chapter functions-intro). A price list from a story as a table: step 1 the rule
   y = ax + b (two boxes), step 2 a far value, step 3 what each number of the rule means.
   Pure logic, no React. Tests: node --test src/topics/linear-function/price-rule.test.mjs
   Card: a in 4..30, b in 10..60, b ≠ a, b ≠ 2a; x = 1, 2, 3 (70%) or 2, 4, 6 (30%); a far n in 8..20 not in the
   table (even on the 2, 4, 6 tables), a·n + b ≤ 700. Every message is built from the first table row (x₁ = 1 or 2),
   so it is true on both kinds of table. Step 3: R right, S (the numbers swapped), and T or U (half each): the two
   numbers as the prices of one and of two items, in either order (always false: b ≠ a + b, a ≠ a + b), so the
   "most like the others" option is R only half the time. */
import { checkMixed, same } from '../statistics/num-check.js';
import { ri, pick, shuffle, noDotNote } from './more-kit.js';

/* every Hebrew form a message needs (Fable review): f = feminine item */
export const STORIES = [
  { id: 'pool', place: 'בבריכה', item: 'כניסה', items: 'כניסות', f: true, one: 'כניסה אחת', two: 'שתי כניסות', extra: 'כניסה נוספת', fee: 'הם דמי ההרשמה' },
  { id: 'taxi', place: 'במונית', item: 'קילומטר', items: 'קילומטרים', f: false, one: 'קילומטר אחד', two: 'שני קילומטרים', extra: 'קילומטר נוסף', fee: 'הוא המחיר ההתחלתי' },
  { id: 'bowling', place: 'בבאולינג', item: 'משחק', items: 'משחקים', f: false, one: 'משחק אחד', two: 'שני משחקים', extra: 'משחק נוסף', fee: 'הוא התשלום על השכרת הנעליים' },
  { id: 'parking', place: 'בחניון', item: 'שעה', items: 'שעות', f: true, one: 'שעה אחת', two: 'שעתיים', extra: 'שעה נוספת', fee: 'הוא התשלום בכניסה לחניון' },
  { id: 'club', place: 'בחוג', item: 'שיעור', items: 'שיעורים', f: false, one: 'שיעור אחד', two: 'שני שיעורים', extra: 'שיעור נוסף', fee: 'הם דמי הרישום' },
];

export const TEXT = {
  title: 'מחירון: מה אומר כל מספר?',
  label1: 'הכלל',
  label2: 'חישוב לפי הכלל',
  label3: 'מה אומרים המספרים?',
  lesson: 'בכלל של מחירון, המספר שליד [[x]] הוא המחיר של כל יחידה, והמספר החופשי משולם פעם אחת',
};

/** "n items": 1 → the "one" form, 2 → the "two" form, else "10 כניסות" */
export const count = (s, n) => (n === 1 ? s.one : n === 2 ? s.two : `${n} ${s.items}`);
/** the verb "costs" for n items */
export const costs = (s, n) => (n === 1 ? 'עולה' : s.f ? 'עולות' : 'עולים');

export function make(r = Math.random) {
  const s = pick(r, STORIES);
  const step = r() < 0.3 ? 2 : 1;
  const big = r() < 0.5; // the fee is the bigger number on half the cards (else "the bigger is the fee" wins step 3)
  for (;;) {
    const a = ri(r, 4, 30), b = ri(r, 10, 60);
    if (b === a || b === 2 * a || (b > a) !== big) continue;
    const xs = [1, 2, 3].map((k) => k * step);
    const n = step === 2 ? 2 * ri(r, 4, 10) : ri(r, 8, 20);
    if (xs.includes(n) || a * n + b > 700) continue;
    const ys = xs.map((x) => a * x + b);
    const third = r() < 0.5 ? 'T' : 'U';
    const opts = shuffle(r, ['R', 'S', third]);
    return { s, step, a, b, xs, ys, x1: xs[0], y1: ys[0], n, ans: a * n + b, opts, sig: `${s.id}` };
  }
}

export const story = (it) => `${it.s.place}, המחיר תלוי במספר ה${it.s.items}. בטבלה:`;
export const head = (it) => [`${it.s.items}`, 'מחיר (₪)'];
export const rule = (it) => `y = ${it.a}x + ${it.b}`;

/* step 1: a and b */
export const intro1 = 'כתבו את הכלל [[y = ax + b]]';
export const rows1 = () => [{ name: 'a =', unit: '' }, { name: 'b =', unit: '' }];
export function msg1(it, i, v, all) {
  const { s, a, b, x1, y1, step } = it;
  const swapped = all && same(all[0], b) && same(all[1], a);
  if (i === 0) {
    if (swapped) return `החלפתם בין המספרים: [[a]] הוא בכמה המחיר עולה בכל ${s.extra}`;
    if (same(v, y1)) return `[[${y1}]] הוא המחיר של ${count(s, x1)}. [[a]] הוא בכמה המחיר עולה בכל ${s.extra}`;
    if (step === 2 && same(v, 2 * a)) return '[[x]] גדל ב-[[2]] בכל שורה, לכן מחלקים את ההפרש ב-[[2]]';
    return '[[a]] הוא בכמה [[y]] גדל כש-[[x]] גדל ב-[[1]]';
  }
  if (swapped) return null; // one line for the swap (box a says it)
  if (same(v, y1)) return '[[b]] הוא המחיר כאשר [[x = 0]]';
  return `בדקו: הציבו [[x = ${x1}]] בכלל. צריך לצאת [[${y1}]]`;
}
export const check1 = (it, vals) => noDotNote(checkMixed([it.a, it.b], vals, (i, v, all) => msg1(it, i, v, all), ['[[a]]', '[[b]]']));
export const solved1 = (it) => `[[${rule(it)}]]`;

/* step 2: n items */
export const intro2 = (it) => `כמה ${costs(it.s, it.n)} ${count(it.s, it.n)}?`;
export const rows2 = (it) => [{ name: count(it.s, it.n), unit: '₪' }];
export function msg2(it, v) {
  const { a, b, n, x1, y1 } = it;
  if (same(v, a * n)) return `שכחתם את [[${b}]] שמשלמים פעם אחת`;
  if (same(v, (y1 * n) / x1)) return `המחיר לא גדל פי [[${n / x1}]]: את [[${b}]] משלמים רק פעם אחת`;
  return `הציבו [[x = ${n}]] בכלל [[${rule(it)}]]`;
}
export const check2 = (it, vals) => noDotNote(checkMixed([it.ans], vals, (i, v) => msg2(it, v), [`המחיר של ${count(it.s, it.n)}`]));
export const solved2 = (it) => `[[y = ${it.a} * ${it.n} + ${it.b} = ${it.ans}]] שקלים`;

/* step 3: what the numbers mean */
export const ask3 = (it) => `בכלל [[${rule(it)}]], מה אומר כל מספר?`;
export function optText(it, k) {
  const { s, a, b } = it;
  if (k === 'R') return `[[${b}]] ${s.fee}, ו-[[${a}]] הוא המחיר של כל ${s.item}`;
  if (k === 'S') return `[[${a}]] ${s.fee}, ו-[[${b}]] הוא המחיר של כל ${s.item}`;
  if (k === 'T') return `[[${b}]] הוא המחיר של ${s.two}, ו-[[${a}]] הוא המחיר של ${s.one}`;
  return `[[${a}]] הוא המחיר של ${s.one}, ו-[[${b}]] הוא המחיר של ${s.two}`;
}
export function msg3(it, k) {
  const { s, a, b } = it;
  if (k === 'S') return `[[${a}]] נוסף על כל ${s.item}. [[${b}]] נשאר אותו דבר`;
  // T / U both claim b is the price of two: the x = 2 row is in both tables
  return `בטבלה ${s.two} ${costs(s, 2)} [[${2 * a + b}]], לא [[${b}]]`;
}
export const why3 = (it) => `את [[${it.b}]] משלמים פעם אחת. [[${it.a}]] נוסף על כל ${it.s.item}`;
