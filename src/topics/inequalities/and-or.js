/* "וגם מול או" (qtypes ineq-3-1-c), chapter "3. מערכת אי-שוויונות". The same two inequalities, on two numbered lines, once with
   "וגם" and once with "או": what is coloured each time. Three kinds, equally often:
     APART  x < 1,  4 < x      וגם: אין פתרון            או: the two sides
     MEET   x < 4, -1 <= x     וגם: the middle           או: כל מספר
     SAME   x < 4,  x < 1      וגם: the smaller range    או: the larger one
   Ends −4…4 on the axis −6…6, 2 or more apart (equal ends = a single point: his own exercise).
   Uses the word "או", which the topic teaches only in chapter 4: OFF in ./more.jsx until Sulaiman says yes.
   Pure logic, no React. Tests: node --test src/topics/inequalities/and-or.test.mjs */
import { ri, shuffle, bag, deckOf, firstFixed, relOf, isLeft, isClosed } from './iq-kit.js';
import { relCond, say } from './line-words.js';
import { ray, join } from '../../components/line/line-core.js';

export const TEXT = {
  title: 'וגם מול או', labels: { and: '1. וגם', or: '2. או' },
  ask: { and: 'צבעו את המספרים שמקיימים את 1 וגם את 2', or: 'צבעו את המספרים שמקיימים את 1 או את 2: מספיק אחד מהם' },
  lesson: {
    APART: 'אין מספר שמקיים את שניהם, אבל עם ״או״ מתאימים שני החלקים', MEET: 'עם ״וגם״ נשאר רק החלק המשותף. עם ״או״ מתאים כל מספר',
    SAME: 'עם ״וגם״ נשאר התחום הקטן. עם ״או״ מקבלים את התחום הגדול',
  },
};
const rayOf = (q) => ray(q.n, isLeft(q.rel), isClosed(q.rel));
/** qs: two { rel, n } in the order they are written */
export function build(key, kind, qs) {
  const [a, b] = qs.map(rayOf), conds = qs.map((q) => relCond(q.rel, q.n));
  return { key, kind, qs, conds, rows: [a, b], lines: conds.map((c, i) => `${i + 1}: [[${c.text}]]`), truth: { and: join(a, b, 'and'), or: join(a, b, 'or') }, sig: conds.map((c) => c.text).join('|') };
}
export function make(r = Math.random, kind = 'APART', key = 'a1') {
  const lo = ri(r, -4, 2), hi = ri(r, lo + 2, 4), side = r() < 0.5;
  const left = { APART: [true, false], MEET: [false, true], SAME: [side, side] }[kind];
  return build(key, kind, shuffle(r, [{ n: lo, rel: relOf(left[0], r() < 0.5) }, { n: hi, rel: relOf(left[1], r() < 0.5) }]));
}
export const FIXED = [(key) => build(key, 'APART', [{ rel: 'lt', n: 1 }, { rel: 'gt', n: 4 }])];     // his example
export const makeDeck = (r = Math.random) => firstFixed(deckOf(r, bag(r, ['APART', 'MEET', 'SAME'], [1, 1, 1]), make, 'a'), FIXED);

const DONE = { none: 'אין פתרון', all: 'כל מספר', some: 'הפתרון מסומן בירוק על הציר' };
export const spec = (it, op) => ({
  label: TEXT.labels[op], ask: TEXT.ask[op], min: -6, max: 6, ends: 2, dots: 'pick', parts: 'paint', extra: ['none', 'all'], color: '#7c3aed',
  truth: it.truth[op], say: (w, val) => say(it.conds, op, w, val), solved: DONE[it.truth[op].btn || 'some'],
});
export const lesson = (it) => TEXT.lesson[it.kind];
