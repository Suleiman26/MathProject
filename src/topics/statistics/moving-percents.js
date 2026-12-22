/* "האחוזים זזים" (qtypes st-1-1-e), chapter "1. שכיחות ושכיחות יחסית"; UI ./MovingPercents.jsx; the shared data step
   src/components/data. Three columns; only one may grow, until it is exactly t% of everybody. Then: the new percent of a
   column nobody touched. Every percent is whole before and after; the cards are counted once (CARDS), the place of the growing
   column and the survey are drawn. Pure logic. Tests: node --test src/topics/statistics/moving-percents.test.mjs */
import { bag, deckOf, pick, shuffle } from '../equations-advanced/more-kit.js';
import { SURVEYS } from './raise-bars.js';
import { checkBoxes } from './num-check.js';

export const TEXT = {
  title: 'האחוזים זזים', label1: '1. מוסיפים לעמודה אחת', label2: '2. עמודה שלא השתנתה', yName: 'שכיחות',
  lesson: 'הוספתם רק לעמודה אחת, אבל הסך הכול גדל, ולכן האחוזים של כל העמודות השתנו',
};
export const TARGETS = [25, 30, 40, 50, 60, 75];
export const MAX = 24;   // the tallest answer is 20
const pc = (v, n) => (100 * v) / n;
const whole = (x) => Math.abs(x - Math.round(x)) < 1e-9;
/** { a, b, c, t, to }: a grows to `to`, b and c stay; b is the column of step 2 */
export const CARDS = (() => {
  const out = [];
  for (let a = 2; a <= 18; a++) for (let b = 3; b <= 20; b++) for (let c = 2; c <= 20; c++) {
    if (b === c) continue;
    const n = a + b + c;
    if (![a, b, c].every((v) => whole(pc(v, n)))) continue;
    for (const t of TARGETS) {
      const to = (t * (b + c)) / (100 - t);
      if (whole(to) && to > a && to <= 20 && [b, c].every((v) => whole(pc(v, to + b + c)))) out.push({ a, b, c, t, to });
    }
  }
  return out;
})();
/** dealt equally; 25 with 30 and 60 with 75 share a turn (75% has one card only) */
export const TURNS = [[25, 30], [40], [50], [60, 75]];

export function make(r, turn, key) {
  const c = pick(r, CARDS.filter((x) => turn.includes(x.t))), s = pick(r, SURVEYS), cats = shuffle(r, s.cats).slice(0, 3);
  const [ia, ib, ic] = shuffle(r, [0, 1, 2]), f = []; f[ia] = c.a; f[ib] = c.b; f[ic] = c.c;
  return { key, ...c, f, ia, ib, cats, ask: s.ask, who: s.who, sig: `${f}/${c.t}/${ia}${ib}` };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, TURNS), make, 'mp');
export const before = (it) => it.a + it.b + it.c;
export const after = (it) => it.to + it.b + it.c;

const q = (c) => `"${c}"`;
export const story = (it) => `${it.ask}. התוצאות מוצגות בדיאגרמת העמודות`;
export const ask1 = (it) => `הוסיפו ${it.who} רק לעמודה ${q(it.cats[it.ia])}, עד שהיא תהיה בדיוק [[${it.t}%]] מכולם`;
export const note1 = (it) => `הוסיפו קודם ${it.who} לעמודה ${q(it.cats[it.ia])}`;
export function check1(it, list) {
  const v = list[it.ia], n = v + it.b + it.c;
  if (v === it.to) return { ok: true };
  const slip = v * 100 === it.t * before(it) ? '. גם הסך הכול גדל' : '';
  return { marks: [it.ia], msg: `עכשיו יש [[${n}]] ${it.who} בסך הכול, ו-[[${v}]] מהם בעמודה ${q(it.cats[it.ia])}${slip}` };
}
export const answer1 = (it) => it.f.map((v, i) => (i === it.ia ? it.to : v));
export const solved1 = (it) => `[[${it.to}]] מתוך [[${after(it)}]] הם [[${it.t}%]]`;

/** the props of the data step */
export const step1 = (it) => ({
  label: TEXT.label1, ask: ask1(it), cols: it.cats.map((name, i) => ({ name, v: it.f[i], free: i === it.ia, lo: it.f[i] })), max: MAX, yName: TEXT.yName,
  notes: { start: note1(it), empty: () => note1(it) }, check: (l) => check1(it, l), answer: answer1(it), solved: solved1(it),
});

export const old2 = (it) => Math.round(pc(it.b, before(it)));
export const answer2 = (it) => Math.round(pc(it.b, after(it)));
export const ask2 = (it) => `לעמודה ${q(it.cats[it.ib])} לא הוספתם אף אחד. קודם היא הייתה [[${old2(it)}%]] מכולם. כמה אחוזים היא עכשיו?`;
export function msg2(it, v) {
  if (v === old2(it)) return 'העמודה לא השתנתה, אבל הסך הכול גדל';
  if (v === it.b) return `[[${it.b}]] הוא הגובה של העמודה. כמה זה באחוזים מכולם?`;
  return 'חלקו את הגובה של העמודה בסך הכול החדש';
}
export const check2 = (it, vals) => checkBoxes([answer2(it)], vals, (i, v) => msg2(it, v), ['אחוזים']);
export const solved2 = (it) => `[[${it.b}]] מתוך [[${after(it)}]] הם [[${answer2(it)}%]], ולא [[${old2(it)}%]] כמו קודם`;
