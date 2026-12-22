/* "התחום הנסתר" (qtypes ineq-2-1-e "הקרן הנסתרת"), chapter "2. ציר מספרים" (plan-numline.md NL2 + Fable review).
   A range x < n / x <= n / n < x / n <= x hides on the line. The student tries numbers, as many as wanted (steps of a half: with whole
   numbers alone 3 <= x and 2 < x look the same); each one leaves a mark: inside or outside. Nothing is counted there. Then step 1:
   the end (typed, a whole number), step 2: which of the four ranges. Trying stays open during both steps, or the circle would be a guess.
   n −4…4, the four signs equally often. First card: his 3 <= x. Pure logic, no React. Tests: ./hidden-range.test.mjs */
import { pick, bag, deckOf, firstFixed, relStr, relOpts, holds, isLeft, isClosed, boxes, num, RELS } from './iq-kit.js';
import { ray, points } from '../../components/line/line-core.js';

export const TEXT = {
  title: 'התחום הנסתר', head: 'על הציר מסתתר תחום, והקצה שלו הוא מספר שלם. בחרו מספרים ובדקו מה בפנים ומה בחוץ', go: 'בפנים או בחוץ?',
  inn: 'בפנים', out: 'בחוץ', labels: ['1. הקצה', '2. התחום'], ask2: 'איזה תחום מסתתר? אפשר להמשיך לבדוק מספרים',
  hint: 'לחיצה או גרירה: בחירת מספר · − / +: חצי צעד', count: (n) => (n === 0 ? 'עוד לא בדקתם מספרים' : n === 1 ? 'בדקתם מספר אחד' : n === 2 ? 'בדקתם שני מספרים' : `בדקתם ${n} מספרים`),
  lesson: 'תחום כזה נקבע משני דברים: הקצה, והאם הקצה עצמו בפנים',
};
export const LINE = { min: -6, max: 6, step: 0.5, ends: 1, dots: 'full', parts: 'none', lift: 22, room: 14 };
export const START = points(0);
export const build = (key, rel, n) => ({ key, rel, n, truth: ray(n, isLeft(rel), isClosed(rel)), text: relStr(rel, n), sig: `${rel}|${n}` });
export const make = (r = Math.random, rel = 'ge', key = 'h1') => build(key, rel, pick(r, [-4, -3, -2, -1, 0, 1, 2, 3, 4]));
export const FIXED = [(key) => build(key, 'ge', 3)];
export const makeDeck = (r = Math.random) => firstFixed(deckOf(r, bag(r, RELS, [1, 1, 1, 1]), make, 'h'), FIXED);
export const inside = (it, x) => holds(it.rel, it.n, x);

const N = (v) => `[[${num(v)}]]`, to = (v) => (v < 0 ? `במספר ${N(v)}` : `ב-${N(v)}`);
export const rows1 = [{ name: 'הקצה' }];
/** only the real end has one neighbour inside and one outside */
export function msg1(it, v) {
  if (!Number.isInteger(v)) return 'הקצה הוא מספר שלם';
  if (Math.abs(v) >= 6) return 'הקצה נמצא בתוך הציר, לא בסוף שלו';
  return `גם ${N(v - 0.5)} וגם ${N(v + 0.5)} ${inside(it, v - 0.5) ? TEXT.inn : TEXT.out}, ולכן הקצה לא ${to(v)}`;
}
export const check1 = (it, vals) => boxes([it.n], vals, (i, v) => msg1(it, v), ['קצה']);
export const solved1 = (it) => `הקצה הוא ${N(it.n)}`;
/** one number on which the chosen range and the hidden one disagree: beside the end when the side is wrong, else the end itself */
export function wrong2(it, said) {
  const x = isLeft(said) !== isLeft(it.rel) ? it.n + (isLeft(it.rel) ? -1 : 1) : it.n, inn = inside(it, x);
  return `המספר ${N(x)} ${inn ? TEXT.inn : TEXT.out}, אבל הוא ${inn ? 'לא מקיים' : 'מקיים'} את [[${relStr(said, it.n)}]]`;
}
export const step2 = (it) => ({ kind: 'choice', label: TEXT.labels[1], ask: TEXT.ask2, opts: relOpts(it.n), right: it.rel, why: `${N(it.n)} עצמו ${inside(it, it.n) ? TEXT.inn : TEXT.out}`, wrong: (said) => wrong2(it, said) });
