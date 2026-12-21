/* "שני קצוות" (qtypes ineq-2-1-a), chapter "2. ציר מספרים". A segment on the axis: read the two ends (type them), then
   choose the double inequality (the four sign pairs, dblOpts). lo −9…6, length 2…6, hi ≤ 10; the four circle pairs 25% each.
   Pure logic, no React. Tests: ./two-ends.test.mjs */
import { ri, bag, deckOf, withFixed, dblOpts, dblStr, dblKey, COMBOS, boxes, num } from './iq-kit.js';

export const TEXT = {
  title: 'שני קצוות', head: 'התבוננו בתחום המסומן על הציר', label1: '1. הקצוות', ask1: 'מעל אילו מספרים נמצאים העיגולים?',
  label2: '2. הסימנים', ask2: 'איזה אי-שוויון מתאר את התחום?', lesson: 'עיגול ריק: [[<]], עיגול מלא: [[<=]]',
};
const NAMES = ['הקצה השמאלי', 'הקצה הימני'], DOTS = ['השמאלי', 'הימני'];
export const rows = NAMES.map((name) => ({ name }));

function build(key, lo, hi, k) {
  const cl = k[0] === 'c', ch = k[1] === 'c';
  return { key, lo, hi, cl, ch, right: dblKey(cl, ch), sig: `${lo}|${hi}|${k}` };
}
export function make(r = Math.random, kind = 'oc', key = 's1') {
  const len = ri(r, 2, 6), lo = ri(r, -9, Math.min(6, 10 - len));
  return build(key, lo, lo + len, kind);
}
export const FIXED = [(key) => build(key, -2, 3, 'oc')];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, COMBOS), make, 's'), FIXED);

export function msg1(it, i, v, swapped) {
  const want = i ? it.hi : it.lo;
  if (swapped) return 'המספר הקטן יותר נמצא משמאל';
  if (want !== 0 && v === -want) return `${NAMES[i]} נמצא ${want < 0 ? 'משמאל' : 'מימין'} ל-[[0]], ולכן המספר ${want < 0 ? 'שלילי' : 'חיובי'}`;
  return `העיגול ${DOTS[i]} לא נמצא מעל [[${num(v)}]]`;
}
export function check1(it, vals) {
  const all = [];
  const one = (i, v) => { all[i] = v; return msg1(it, i, v, false); };
  const r = boxes([it.lo, it.hi], vals, one, ['קצה השמאלי', 'קצה הימני']);
  return r.msgs && all[0] === it.hi && all[1] === it.lo ? { ...r, msgs: [msg1(it, 0, it.hi, true)] } : r;
}
export const solved1 = (it) => `התחום הוא בין [[${num(it.lo)}]] ל-[[${num(it.hi)}]]`;

export const opts2 = (it) => dblOpts(it.lo, it.hi);
export function wrong2(it, said) {
  return [[it.lo, it.cl, said[0] === 'c'], [it.hi, it.ch, said[1] === 'c']].filter(([, t, s]) => t !== s)
    .map(([v, full]) => (full ? `העיגול מעל [[${num(v)}]] מלא: גם [[${num(v)}]] שייך לתחום` : `העיגול מעל [[${num(v)}]] ריק: המספר [[${num(v)}]] לא שייך לתחום`)).join('\n');
}
export function why2(it) {
  const s = (v, c) => `[[${num(v)}]] ${c ? 'שייך' : 'לא שייך'} לתחום`;
  return it.cl === it.ch ? `שני הקצוות ${it.cl ? 'שייכים' : 'לא שייכים'} לתחום` : `${s(it.lo, it.cl)}, ו-${s(it.hi, it.ch)}`;
}
export const answer = (it) => dblStr(it.lo, it.cl, it.ch, it.hi);
