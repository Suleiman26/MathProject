/* "משפט על הציר" (qtypes ineq-2-2-d "שלוש שפות בבת אחת"), chapter "2. ציר מספרים". A sentence about x → its range on the line:
   one end, its circle, one side. The inequality in signs is written from the student's OWN marks (the card has no signs).
   n −4…4, not 0; the axis is always −6…6. Bag of 20: 6 ge, 6 le (30% each) · 4 gt, 4 lt, one each of חיובי / שלילי /
   לא שלילי / לא חיובי (n = 0, 20% together). The strict sentences are 40%, because "גדול / קטן" says its own side and circle:
   with 25% for each sign that shortcut alone would win every second card.
   A negative number never stands right after "מ-" (two dashes): "גדול מהמספר −3".
   Pure logic, no React. Tests: node --test src/topics/inequalities/say-on-line.test.mjs */
import { pick, bag, deckOf, withFixed, relStr, isLeft, isClosed, num } from './iq-kit.js';
import { PHRASES } from './words-sign.js';
import { ray, marksToText } from '../../components/line/line-core.js';

export const TEXT = {
  title: 'משפט על הציר', label: 'סימון על הציר', ask: 'סמנו על הציר את כל המספרים שמתאימים למשפט',
  lesson: '״לפחות״ ו״לכל היותר״ כוללים את המספר עצמו: עיגול מלא. ״גדול מ״ ו״קטן מ״ לא כוללים אותו: עיגול ריק',
  zero: '״חיובי״ ו״שלילי״ לא כוללים את [[0]]: עיגול ריק. ״לא שלילי״ ו״לא חיובי״ כוללים אותו: עיגול מלא',
};
const ZERO = { pos: ['gt', 'הוא מספר חיובי'], neg: ['lt', 'הוא מספר שלילי'], nonneg: ['ge', 'הוא לא שלילי'], nonpos: ['le', 'הוא לא חיובי'] };
const from = (n) => (n < 0 ? `מהמספר [[${n}]]` : `מ-[[${n}]]`);
const LESS = 1, OR_MORE = 2;                       // places in PHRASES: "לא פחות מ-" / "לא יותר מ-" · "… או יותר / או פחות"
/* the "… או יותר" sentence says its side word for word: 1 of 5 */
const which = (rel, n) => (isClosed(rel) ? (n < 0 ? [0, 0, 0, 0, OR_MORE] : [0, 0, LESS, LESS, OR_MORE]) : [0]);

export function build(key, kind, n = 0, i = 0) {
  const z = ZERO[kind], rel = z ? z[0] : kind;
  const words = z ? z[1] : isClosed(rel) ? PHRASES[rel][i](n) : `${rel === 'gt' ? 'גדול' : 'קטן'} ${from(n)}`;
  return { key, kind, rel, n, zero: !!z, text: `המספר [[x]] ${words}`, truth: ray(n, isLeft(rel), isClosed(rel)), signs: relStr(rel, n), sig: `${kind}|${n}|${i}` };
}
export function make(r = Math.random, kind = 'ge', key = 's1') {
  if (ZERO[kind]) return build(key, kind);
  const n = pick(r, [-4, -3, -2, -1, 1, 2, 3, 4]);
  return build(key, kind, n, pick(r, which(kind, n)));
}
export const FIXED = [(key) => build(key, 'ge', -2, 0)];       // his example: לפחות −2
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, ['ge', 'le', 'gt', 'lt', 'pos', 'neg', 'nonneg', 'nonpos'], [5, 5, 3, 3, 1, 1, 1, 1]), make, 's'), FIXED);

/** the message for a witness: it compares two numbers, never names a sign (the card has none) */
export function say(it, w) {
  const x = `[[${num(w.x)}]]`, { n } = it;
  if (w.x === n) {
    if (it.zero) return isClosed(it.rel) ? `גם [[0]] הוא ${it.kind === 'nonneg' ? 'לא שלילי' : 'לא חיובי'}` : '[[0]] הוא לא חיובי ולא שלילי';
    return isClosed(it.rel) ? `גם ${x} עצמו מתאים למשפט` : `${x} עצמו לא מתאים: הוא לא ${it.rel === 'gt' ? 'גדול' : 'קטן'} ${from(n)}`;
  }
  const how = it.zero ? (w.x > 0 ? 'מספר חיובי' : 'מספר שלילי') : `${w.x > n ? 'גדול' : 'קטן'} ${from(n)}`;
  if (w.own) return w.fits ? `${x} מתאים למשפט, אבל העיגול עליו ריק` : `העיגול על ${x} מלא, אבל ${x} הוא ${how}`;
  return w.said ? `המספר ${x} צבוע, אבל ${x} הוא ${how}` : `המספר ${x} הוא ${how}, ולכן הוא מתאים, אבל הוא לא צבוע`;
}
export const live = (val) => { const t = marksToText(val); return t ? `[[${t}]]` : ''; };
export const spec = (it) => ({
  label: TEXT.label, ask: TEXT.ask, min: -6, max: 6, ends: 1, dots: 'pick', parts: 'paint', color: '#7c3aed',
  live, truth: it.truth, say: (w) => say(it, w), solved: `המשפט בסימנים: [[${it.signs}]]`,
});
export const lesson = (it) => (it.zero ? TEXT.zero : TEXT.lesson);
