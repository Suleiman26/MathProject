/* "מי מתאים?" (qtypes ineq-2-3-c "גיל לסרט"), chapter "2. ציר מספרים". A story with two ends: choose the double inequality
   (dblOpts), then mark every whole number that fits (marked on chips, not typed: no list syntax on a phone).
   lo 4…14, hi = lo + 3…5, the four pairs of ends 25% each. Ages are only "from lo and up" (after "מעל גיל 12" a child of 12
   and a half is unclear); a low end that is not included comes only in counting stories (children, players).
   Pure logic, no React. Tests: ./who-fits.test.mjs */
import { ri, pick, bag, deckOf, withFixed, dblOpts, dblStr, dblKey, COMBOS, inDbl } from './iq-kit.js';

export const TEXT = { title: 'מי מתאים?', label1: '1. האי-שוויון', ask1: 'איזה אי-שוויון מתאים לסיפור?', label2: '2. מי מתאים?',
  lesson: 'בודקים כל קצה בנפרד: אם המספר עצמו מתאים לסיפור כותבים [[<=]], ואם לא כותבים [[<]]' };
const AGE = { x: 'נסמן ב-[[x]] את הגיל בשנים שלמות', what: 'הגילים' };
const age = (start) => ({ ...AGE, text: (lo, cl, ch, hi) => `${start} מגיל [[${lo}]] ${ch ? `עד גיל [[${hi}]], כולל` : `ומעלה, שעוד לא מלאו להם [[${hi}]]`}` });
const count = (start, who, x) => ({
  x: `נסמן ב-[[x]] את ${x}`, what: 'המספרים',
  text: (lo, cl, ch, hi) => `${start} ${cl ? 'לפחות' : 'יותר מ-'}${cl ? ' ' : ''}[[${lo}]] ${who} ${ch ? 'ולכל היותר ' : 'ופחות מ-'}[[${hi}]] ${who}`,
});
export const STORIES = {
  film: { ...AGE, text: (lo, cl, ch, hi) => (ch ? `הסרט מיועד לבני [[${lo}]] עד [[${hi}]], כולל` : `הסרט מיועד לבני [[${lo}]] ומעלה שעוד לא מלאו להם [[${hi}]]`) },
  art: age('לחוג הציור מתקבלים ילדים'),
  ride: age('למתקן בפארק נכנסים ילדים'),
  group: count('בקבוצה של החוג צריכים להיות', 'ילדים', 'מספר הילדים בקבוצה'),
  game: count('למשחק צריך', 'שחקנים', 'מספר השחקנים'),
  trip: count('לטיול יוצאים רק אם נרשמו', 'ילדים', 'מספר הילדים שנרשמו'),
};
const AGES = ['film', 'art', 'ride'], COUNTS = ['group', 'game', 'trip'];

function build(key, story, lo, hi, k) {
  const cl = k[0] === 'c', ch = k[1] === 'c', S = STORIES[story];
  const it = { key, story, lo, hi, cl, ch, right: dblKey(cl, ch), text: S.text(lo, cl, ch, hi), xLine: S.x, what: S.what, ineq: dblStr(lo, cl, ch, hi), sig: `${story}|${lo}|${hi}|${k}` };
  it.items = Array.from({ length: hi - lo + 5 }, (_, i) => lo - 2 + i);
  it.sols = it.items.filter((x) => inDbl(it, x));
  return it;
}
export function make(r = Math.random, kind = 'co', key = 'a1') {
  const lo = ri(r, 4, 14), hi = lo + ri(r, 3, 5);
  return build(key, pick(r, kind[0] === 'c' && r() < 0.5 ? AGES : COUNTS), lo, hi, kind);
}
export const FIXED = [(key) => build(key, 'film', 12, 16, 'co')];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, COMBOS), make, 'a'), FIXED);

export const opts1 = (it) => dblOpts(it.lo, it.hi);
export function wrong1(it, said) {
  return [[it.lo, it.cl, said[0] === 'c'], [it.hi, it.ch, said[1] === 'c']].filter(([, t, s]) => t !== s)
    .map(([v, fits]) => (fits ? `[[${v}]] מתאים לסיפור, ולכן הוא כלול` : `[[${v}]] לא מתאים לסיפור, ולכן הוא לא כלול`)).join('\n');
}
export function why1(it) {
  if (it.cl === it.ch) return `[[${it.lo}]] ו-[[${it.hi}]] ${it.cl ? 'מתאימים לסיפור, ולכן שניהם כלולים' : 'לא מתאימים לסיפור, ולכן שניהם לא כלולים'}`;
  return it.cl ? `[[${it.lo}]] כלול, ו-[[${it.hi}]] לא כלול` : `[[${it.lo}]] לא כלול, ו-[[${it.hi}]] כלול`;
}
export const ask2 = (it) => `סמנו את כל ${it.what} שמתאימים`;
export function check2(it, marked) {
  const extra = marked.filter((x) => !it.sols.includes(x));
  if (extra.length) return { bad: extra[0], msg: `[[${extra[0]}]] לא מקיים את [[${it.ineq}]]` };
  return it.sols.every((x) => marked.includes(x)) ? { ok: true } : { msg: `יש עוד מספרים שלמים שמקיימים את [[${it.ineq}]]` };
}
export function solved2(it) {
  const s = it.sols, a = s[0], b = s[s.length - 1];
  return s.length === 2 ? `מתאימים רק [[${a}]] ו-[[${b}]]` : `מתאימים כל המספרים השלמים מ-[[${a}]] עד [[${b}]]`;
}
