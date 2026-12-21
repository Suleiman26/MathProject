/* "המקרים המיוחדים" (qtypes qs-3-1-a), chapter "3. בידוד x²"; UI ./SpecialCases.jsx.
   ax^2 + c = 0 or ax^2 = n: step 1 isolate x^2 in the site's shared equation tool (EqStep of src/components/geo/steps.jsx
   around EqBox, goal square), step 2 how many solutions, step 3 the solutions. Kinds (bag 8, two each):
     TWO   2x^2 - 18 = 0   x^2 = 9: type 3 and −3            ROOT  3x^2 = 21      x^2 = 7: choose ±√7
     NONE  x^2 + 16 = 0    x^2 = −16: ends after step 2      ZERO  5x^2 = 0       x^2 = 0: ends after step 2
   Never a bare x^2 = n (the tool would be solved the moment it opens): with a = 1 the number stands on the left.
   Sulaiman's own three cards are dealt once among the first 8 (his x^2 = 7 as x^2 - 7 = 0).
   Shortcuts: step 2 blind 50% ("שני פתרונות"); step 3 of ROOT blind 1/3.
   Pure logic, no React. Tests: special-cases.test.mjs */
import { num, bag, deckOf, withFixed, ri, pick, roots, slip, isFar, COUNT_OPTS, SQ_NEVER_NEG, X2 } from './qs-kit.js';
import { term, signed } from '../../new/core.js';

export const TEXT = {
  title: 'המקרים המיוחדים', head: 'פתרו את המשוואה', label1: '1. מבודדים', ask1: 'בודדו את [[x^2]] בפעולות על שני האגפים',
  label2: '2. כמה פתרונות?', ask2: 'כמה פתרונות יש למשוואה?', label3: '3. הפתרונות', ask3: 'מה הפתרונות?',
};
export const OPTS2 = COUNT_OPTS;
const NONSQ = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15, 17] // no 8, 12: √8 could also be written 2√2;

/* a·x^2 = a·n; left: the number stands on the left (ax^2 − an = 0) */
function build(kind, a, n, left, key) {
  const R = a * n, eq = left && R ? `${term(a, 'x^2')} ${signed(-R)} = 0` : `${term(a, 'x^2')} = ${num(R)}`;
  return { key, kind, a, n, left: left && R !== 0, count: n < 0 ? 0 : n === 0 ? 1 : 2, t: kind === 'TWO' ? Math.sqrt(n) : 0, eq, box: eq.replace(/\^2/g, '²'), sig: eq };
}
export function make(r = Math.random, kind = 'TWO', key = 's1') {
  if (kind === 'ZERO') return build(kind, ri(r, 2, 9), 0, false, key);
  for (let k = 0; k < 400; k++) {
    const a = ri(r, 1, 5), n = kind === 'TWO' ? ri(r, 2, 9) ** 2 : kind === 'ROOT' ? pick(r, NONSQ) : -ri(r, 1, 25);
    if (Math.abs(a * n) > 100) continue;
    return build(kind, a, n, a === 1 || r() < 0.5, key);
  }
  return build('TWO', 2, 9, true, key);
}
export const FIXED = [(key) => build('TWO', 2, 9, true, key), (key) => build('NONE', 1, -16, true, key), (key) => build('ROOT', 1, 7, true, key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, ['TWO', 'ROOT', 'NONE', 'ZERO'], [2, 2, 2, 2]), make, 's'), FIXED); }

export const solved1 = (it) => `[[x^2 = ${num(it.n)}]]`;

/* step 2 */
export function why2(it) {
  if (it.count === 0) return `${SQ_NEVER_NEG}, ולכן אין פתרון`;
  if (it.count === 1) return 'רק הריבוע של [[0]] שווה [[0]], ולכן יש פתרון אחד';
  return 'למספר חיובי ולמספר הנגדי לו יש אותו ריבוע, ולכן יש שני פתרונות';
}

/* step 3, TWO: type them */
export const rows3 = X2;
export const leftAt = (it, x) => it.a * x * x - (it.left ? it.a * it.n : 0);
export const want = (it) => (it.left ? 0 : it.a * it.n);
export function extra3(it, v) {
  if (isFar(v) || Math.abs(v) === it.t) return null;
  return slip([
    [it.n, 'זה הערך של [[x^2]], לא של [[x]]'],
    [it.n / 2, `מחפשים מספר שהריבוע שלו [[${it.n}]], לא חצי ממנו`],
  ], v, null);
}
export const check3 = (it, vals) => roots([it.t, -it.t], vals, (x) => leftAt(it, x), want(it), (i, v) => extra3(it, v));
export const solved3 = (it) => `[[x = ${it.t}]] או [[x = -${it.t}]]`;
/* step 3, ROOT: choose */
const pair = (s) => `[[x = ${s}]] או [[x = -${s}]]`;
export const opts3 = (it) => {
  const o = [{ key: 'ROOT', text: pair(`√${it.n}`) }, { key: 'HALF', text: pair(num(it.n / 2)) }, { key: 'SQ', text: pair(num(it.n)) }];
  const k = (it.n + it.a) % 3; // the right one has no fixed place, and a card always looks the same
  return [...o.slice(k), ...o.slice(0, k)];
};
export const wrong3 = (it, said) => { const v = said === 'HALF' ? it.n / 2 : it.n; return `הריבוע של [[${num(v)}]] הוא [[${num(v * v)}]], לא [[${it.n}]]`; };
export const why3 = (it) => `[[√${it.n}]] הוא המספר החיובי שהריבוע שלו [[${it.n}]]`;

export function lesson(it) {
  if (it.kind === 'TWO') return `[[${it.t}^2 = ${it.n}]] וגם [[(-${it.t})^2 = ${it.n}]], ולכן יש שני פתרונות`;
  if (it.kind === 'ROOT') return `[[${it.n}]] הוא לא ריבוע של מספר שלם, ולכן משאירים את השורש בתשובה`;
  if (it.kind === 'NONE') return `[[x^2 = ${num(it.n)}]], וריבוע של מספר אף פעם לא שלילי: אין פתרון`;
  return 'הפתרון היחיד הוא [[x = 0]]';
}
