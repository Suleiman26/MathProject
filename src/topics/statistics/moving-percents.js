/* "האחוזים זזים" (qtypes st-1-1-e), chapter "1. שכיחות ושכיחות יחסית"; UI ./MovingPercents.jsx; the shared data step
   src/components/data. Three columns; only one may grow, until it is exactly t% of everybody. Then: the new percent of a
   column nobody touched. Every percent is whole before and after; the cards are counted once (CARDS), the place of the growing
   column and the survey are drawn. Pure logic. Tests: node --test src/topics/statistics/moving-percents.test.mjs */
import { bag, deckOf, pick, shuffle } from '../equations-advanced/more-kit.js';
import { SURVEYS } from './raise-bars.js';
import { checkBoxes } from './num-check.js';
import { hasX, evalAst } from '../equation-solver/words.js';
import { parseEquation } from '../new/work.js';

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
export const story = (it) => `${it.ask}. בדיאגרמה מוצגות התשובות של כל ה${it.who} שהשתתפו בסקר, וכל אחד מהם בחר תשובה אחת`;
export const ask1 = (it) => `הוסיפו ${it.who} רק לעמודה ${q(it.cats[it.ia])}, עד שהיא תהיה בדיוק [[${it.t}%]] מכל המשתתפים`;
export const note1 = (it) => `הוסיפו קודם ${it.who} לעמודה ${q(it.cats[it.ia])}`;
export function check1(it, list) {
  const v = list[it.ia], n = v + it.b + it.c;
  if (v === it.to) return { ok: true };
  const slip = v * 100 === it.t * before(it) ? '. גם הסך הכול גדל' : '';
  return { marks: [it.ia], msg: `עכשיו יש [[${n}]] ${it.who} בסך הכול, ו-[[${v}]] מהם בעמודה ${q(it.cats[it.ia])}${slip}` };
}
export const answer1 = (it) => it.f.map((v, i) => (i === it.ia ? it.to : v));
export const solved1 = (it) => `[[${it.to}]] מתוך [[${after(it)}]] הם [[${it.t}%]]`;

/* "מוסיפים משוואה" (board #211): x = the height of the column after adding. Any right form is taken, judged by meaning. */
export const others = (it) => it.b + it.c;
export const askEq = (it) => `כתבו משוואה: [[x]] הוא הגובה של העמודה ${q(it.cats[it.ia])} אחרי ההוספה, והוא צריך להיות [[${it.t}%]] מכל המשתתפים`;
export const standardEq = (it) => `100x = ${it.t}(x + ${others(it)})`;
/** how many times x is written; and: only sums and differences, no part of anything */
const countX = (n) => (n.t === 'x' ? 1 : 0) + (n.a ? countX(n.a) : 0) + (n.b ? countX(n.b) : 0);
const onlySums = (n) => ['+', '-', 'n', 'x', 'grp', 'neg'].includes(n.t) && (!n.a || onlySums(n.a)) && (!n.b || onlySums(n.b));
const bareX = (n) => n.t === 'x' || (n.t === 'grp' && bareX(n.a));
/** → { ok, eq } | { ok: false, format?, msg } (format: a yellow note, not a mistake) */
export function checkEq(it, src) {
  const s = String(src == null ? '' : src), p = parseEquation(s.replace(/(\d+(?:\.\d+)?)\s*%/g, '($1/100)'));
  if (!p.ok) return { ok: false, format: true, msg: p.msg };
  const { L, R } = p, f = (x) => evalAst(L, x) - evalAst(R, x), rest = others(it), { t, a, to } = it;
  if (!hasX(L) && !hasX(R)) return { ok: false, format: true, msg: 'במשוואה צריך להופיע הנעלם [[x]]: הגובה של העמודה אחרי ההוספה' };
  const zero = (x) => { const v = f(x); return Number.isFinite(v) && Math.abs(v) <= 1e-7 * Math.max(1, Math.abs(evalAst(L, x))); };
  if ([1.37, 5.11, 23.7].every(zero)) return { ok: false, msg: 'המשוואה נכונה לכל [[x]], ולכן אי אפשר למצוא ממנה את [[x]]' };
  const is = (x) => !zero(to) && zero(x);
  const added = { ok: false, format: true, msg: `כאן [[x]] הוא כל הגובה של העמודה אחרי ההוספה, ולא רק כמה ${it.who} הוספתם` };
  // on some cards two different slips have the same root: how often x is written tells them apart, and where it cannot, the general line
  const two = countX(L) + countX(R) > 1, general = { ok: false, msg: `הסך הכול הוא שתי העמודות האחרות ועוד [[x]], ו-[[x]] צריך להיות [[${t}%]] מהסך הכול` };
  if (is(to - a) && two) return added;
  if (is((t * before(it)) / 100)) return { ok: false, msg: `כך חישבתם לפי הסך הכול הקודם. גם הסך הכול גדל כשמוסיפים ${it.who}: כתבו אותו בעזרת [[x]]` };
  if (is((t * rest) / 100)) return { ok: false, msg: `[[${rest}]] הם רק שתי העמודות האחרות. הסך הכול כולל גם את העמודה ${q(it.cats[it.ia])}` };
  if ((bareX(L) && !hasX(R)) || (bareX(R) && !hasX(L))) return { ok: false, format: true, msg: 'זו כבר התוצאה. כתבו קודם את המשוואה שיוצאת מהסיפור' };
  if (zero(to) && !two && onlySums(L) && onlySums(R)) return general;   // x + 21 = 30 with 30%: the root is right by chance
  if (zero(to)) return { ok: true, eq: s.replace(/[Xх]/g, 'x') };
  if (is(to - a)) return added;
  const twice = { ok: false, msg: `ב-[[x]] כבר כלולים [[${a}]] ה${it.who} שהיו בעמודה. אל תוסיפו אותם עוד פעם` };
  const tw = (t * before(it)) / (100 - t);
  if (two && is(tw)) return Math.abs(tw - after(it)) < 1e-9 ? general : twice;
  if (is(after(it))) return { ok: false, format: true, msg: 'כאן [[x]] הוא הגובה של העמודה, ולא הסך הכול' };
  if (is(tw)) return twice;
  if (is((t * rest) / (1 - t))) return { ok: false, msg: `[[${t}%]] הם [[{${t}|100}]], ולא [[${t}]]` };
  return general;
}
/** after the step, when the height was found without the equation: how to get there without guessing */
export const WAY = 'כך מוצאים את הגובה בלי לנחש';
export const wayLines = (it) => {
  const r = others(it), { t, to } = it;
  return [
    `מסמנים ב-[[x]] את הגובה של העמודה אחרי ההוספה. בשתי העמודות האחרות יש יחד [[${r}]], ולכן הסך הכול הוא [[x + ${r}]]`,
    `[[x]] הוא [[${t}%]] מהסך הכול: [[x = {${t}|100} * (x + ${r})]]`,
    `כופלים ב-[[100]] ופותחים סוגריים: [[100x = ${t}x + ${t * r}]]`,
    `מחסירים [[${t}x]] ומחלקים ב-[[${100 - t}]]: [[x = ${t * r} : ${100 - t} = ${to}]]`,
  ];
};

/** the props of the data step */
export const step1 = (it) => ({
  label: TEXT.label1, ask: ask1(it), cols: it.cats.map((name, i) => ({ name, v: it.f[i], free: i === it.ia, lo: it.f[i] })), max: MAX, yName: TEXT.yName,
  notes: { start: note1(it), empty: () => note1(it) }, check: (l) => check1(it, l), answer: answer1(it), solved: solved1(it),
});

export const old2 = (it) => Math.round(pc(it.b, before(it)));
export const answer2 = (it) => Math.round(pc(it.b, after(it)));
export const ask2 = (it) => `לעמודה ${q(it.cats[it.ib])} לא הוספתם אף אחד. קודם היא הייתה [[${old2(it)}%]] מכל המשתתפים. כמה אחוזים היא עכשיו?`;
export function msg2(it, v) {
  if (v === old2(it)) return 'העמודה לא השתנתה, אבל הסך הכול גדל';
  if (v === it.b) return `[[${it.b}]] הוא הגובה של העמודה. כמה זה באחוזים מכל המשתתפים?`;
  return 'חלקו את הגובה של העמודה בסך הכול החדש';
}
export const check2 = (it, vals) => checkBoxes([answer2(it)], vals, (i, v) => msg2(it, v), ['אחוזים']);
export const solved2 = (it) => `[[${it.b}]] מתוך [[${after(it)}]] הם [[${answer2(it)}%]], ולא [[${old2(it)}%]] כמו קודם`;
