/* "מרימים עמודות" (qtypes st-1-1-d), chapter "1. שכיחות ושכיחות יחסית"; UI ./RaiseBars.jsx; the shared data step
   src/components/data. Half the cards RAW: a mixed list of 12–20 answers → 4 columns, then one relative frequency in percent.
   Half PCT: how many took part and three relative frequencies → 3 columns, then how many did NOT choose one answer.
   The stories are Sulaiman's own surveys (../new/chapters/data/frequency.js). Pure logic.
   Tests: node --test src/topics/statistics/raise-bars.test.mjs */
import { SURVEYS as ALL } from '../new/chapters/data/frequency.js';
import { bag, deckOf, pick, ri, shuffle } from '../equations-advanced/more-kit.js';
import { topFor } from '../../components/data/data-core.js';
import { checkBoxes, same } from './num-check.js';

export const TEXT = {
  title: 'מרימים עמודות', label1: '1. בונים את הדיאגרמה', label2: { raw: '2. השכיחות היחסית', pct: '2. כל האחרים' }, yName: 'שכיחות',
  lesson: { raw: 'הגובה של כל עמודה הוא השכיחות: כמה פעמים התשובה מופיעה', pct: 'השכיחות היחסית היא חלק מכל המשתתפים. לכן אותם אחוזים נותנים עמודה אחרת בכל סקר' },
};
/** the surveys of families are left out: "הם", "כולם" in the lines below */
export const SURVEYS = ALL.filter((s) => s.who !== 'משפחות');
export const SIZES = { raw: [12, 15, 16, 20], pct: [20, 25, 40, 50] };
const STEP = { 20: 5, 25: 4, 40: 5, 50: 2 };   // percents that give whole numbers
const sum = (a) => a.reduce((s, v) => s + v, 0);
export const q = (c) => `"${c}"`;

function rawCard(r, n) {
  for (;;) {
    const f = [0, 0, 0, 0].map(() => ri(r, 1, 9)), at = ri(r, 0, 3);
    if (sum(f) === n && new Set(f).size >= 3 && f[at] > 1 && (100 * f[at]) % n === 0) return { f, at };
  }
}
function pctCard(r, n) {
  for (;;) {
    const s = STEP[n], a = ri(r, 1, 100 / s - 2) * s, b = ri(r, 1, 100 / s - 2) * s, p = [a, b, 100 - a - b], f = p.map((x) => (x * n) / 100);
    if (p[2] > 0 && new Set(p).size === 3 && f.every((x) => x >= 3 && x <= 20)) return { f, p, at: ri(r, 0, 2) };
  }
}
export function make(r, [kind, n], key) {
  const s = pick(r, SURVEYS), c = kind === 'raw' ? rawCard(r, n) : pctCard(r, n);
  const cats = shuffle(r, s.cats).slice(0, c.f.length);
  return { key, kind, n, ...c, ask: s.ask, who: s.who, cats, list: kind === 'raw' ? shuffle(r, cats.flatMap((x, i) => Array(c.f[i]).fill(x))) : null, max: topFor(Math.max(...c.f)), sig: `${kind}${n}${cats}${c.f}` };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, ['raw', 'pct'].flatMap((k) => SIZES[k].map((n) => [k, n]))), make, 'rb');

export const story = (it) => (it.kind === 'raw' ? `${it.ask}. אלה כל התשובות:` : `${it.ask}. בסקר השתתפו [[${it.n}]] ${it.who}, וזו השכיחות היחסית של כל תשובה:`);
export const ask1 = (it) => (it.kind === 'raw' ? 'ספרו את התשובות, ובנו לכל אחת עמודה בגובה הנכון' : 'חשבו את השכיחות של כל תשובה, ובנו עמודה בגובה הנכון');
export const notes = (it) => ({ start: `בנו קודם את העמודות: לחצו על ${q(it.cats[0])} והעלו אותה`, empty: (i) => `עוד לא בניתם את העמודה ${q(it.cats[i])}` });
export function check1(it, list) {
  const marks = list.map((v, i) => (v === it.f[i] ? -1 : i)).filter((i) => i >= 0);
  if (!marks.length) return { ok: true };
  const i = marks[0], own = `בניתם [[${list[i]}]] בעמודה ${q(it.cats[i])}`;
  return { marks, msg: it.kind === 'raw' ? `${own}. ספרו שוב ברשימה` : `${own}. [[${it.p[i]}%]] מ-[[${it.n}]] ${it.who} הם לא [[${list[i]}]]` };
}
export const solved1 = (it) => (it.kind === 'raw' ? `ביחד יש [[${it.n}]] תשובות` : `ביחד: [[${it.f.join(' + ')} = ${it.n}]]`);

/** the props of the data step */
export const step1 = (it) => ({
  label: TEXT.label1, ask: ask1(it), cols: it.cats.map((name) => ({ name, free: true })), max: it.max, yName: TEXT.yName,
  notes: notes(it), check: (l) => check1(it, l), answer: it.f, solved: solved1(it),
});

export const answer2 = (it) => (it.kind === 'raw' ? (100 * it.f[it.at]) / it.n : it.n - it.f[it.at]);
export const ask2 = (it) => (it.kind === 'raw' ? `מהי השכיחות היחסית של ${q(it.cats[it.at])}, באחוזים?` : `כמה ${it.who} לא בחרו ב${it.cats[it.at]}?`);
export const rows2 = (it) => (it.kind === 'raw' ? [{ name: 'באחוזים', unit: '%' }] : [{ name: it.who }]);
export function msg2(it, v) {
  const f = it.f[it.at], c = it.cats[it.at];
  if (it.kind === 'raw') {
    if (v === f) return `[[${f}]] היא השכיחות. כמה אחוזים היא מכל התשובות?`;
    if (same(v, f / it.n)) return `[[${v}]] הוא מספר עשרוני. כמה זה באחוזים?`;
    return 'השכיחות היחסית היא השכיחות חלקי מספר כל התשובות';
  }
  if (v === f) return `[[${f}]] ${it.who} כן בחרו ב${c}. שאלנו על כל האחרים`;
  if (v === 100 - it.p[it.at]) return `[[${v}%]] הוא החלק שלהם. שאלנו כמה ${it.who} הם`;
  if (v === it.n) return `[[${v}]] הוא מספר כל ה${it.who} בסקר`;
  return `מחברים את כל העמודות, חוץ מהעמודה ${q(c)}`;
}
export const check2 = (it, vals) => checkBoxes([answer2(it)], vals, (i, v) => msg2(it, v), [it.kind === 'raw' ? 'שכיחות היחסית' : 'מספר']);
export const solved2 = (it) => (it.kind === 'raw' ? `[[${it.f[it.at]}]] מתוך [[${it.n}]] הם [[${answer2(it)}%]]` : `לא בחרו ב${it.cats[it.at]}: [[${it.n} - ${it.f[it.at]} = ${answer2(it)}]]`);
