/* "כשנשאר 1 בסוגריים" (qtypes ea-2-1-g), chapter "2 — פירוק לגורמים", group "הוצאת גורם משותף". The factor is given
   and the signs are printed; the student types the two numbers in the brackets (no sign). Kinds (bag of 20):
   'last' 7 — the second term IS the factor: gpx² ± gx = gx(px ± 1)  (or gpx ± g = g(px ± 1))
   'first' 7 — the first term IS the factor: gx ± gpx² = gx(1 ± px)  (or g ± gpx = g(1 ± px))
   'both' 2 — Sulaiman's own example form, p = 1: gx² ± gx = gx(x ± 1)  (or gx ± g = g(x ± 1)), both boxes 1
   'none' 4 — control, no term equals the factor: gpx² ± gqx = gx(px ± q), p, q ≥ 2, gcd(p, q) = 1
   So "the 1 is in box ב" and "the 1 is in box א" are each right in 45% of the cards. g ∈ 2..9, p ∈ 2..9.
   Pure logic, no React. UI: ./OneLeft.jsx. Tests: node --test src/topics/equations-advanced/one-left.test.mjs */
import { sum, num, term } from '../new/core.js';
import { ri, gcd, bag, deckOf } from './more-kit.js';
import { checkBoxes } from '../statistics/num-check.js';

export const TEXT = { title: 'כשנשאר 1 בסוגריים', label1: 'משלימים את הסוגריים', line: 'השלימו את המספרים בסוגריים' };
export const KINDS = ['last', 'first', 'both', 'none'];
export const WEIGHTS = [7, 7, 2, 4];

export function make(r = Math.random, kind = 'last', key = 'o1') {
  const withX = r() < 0.6 || kind === 'none';
  const g = ri(r, 2, 9), s = r() < 0.5 ? 1 : -1;
  let p = ri(r, 2, 9), q = 1;
  if (kind === 'both') p = 1;
  if (kind === 'none') { do { p = ri(r, 2, 7); q = ri(r, 2, 7); } while (gcd(p, q) !== 1); }
  const big = withX ? 'x^2' : 'x', small = withX ? 'x' : '';           // the term with p (or the leading one) and the other
  const G = withX ? term(g, 'x') : num(g);
  // [first term, second term] as [coefficient, symbol]; boxes [א, ב]; template pieces around the boxes
  let T, ans, xIn;                                                       // xIn: which box carries an x after it
  if (kind === 'first') { T = [[g, small], [s * g * p, big]]; ans = [1, p]; xIn = 1; }
  else { T = [[g * p, big], [s * g * q, small]]; ans = [p, q]; xIn = 0; }
  const expr = sum(T);
  const inner = xIn === 0 ? sum([[ans[0], 'x'], [s * ans[1], '']]) : sum([[ans[0], ''], [s * ans[1], 'x']]);
  return { key, kind, withX, g, s, p, q, T, ans, xIn, G, expr, inner, sig: `${kind}|${g}|${p}|${q}|${s}|${withX}` };
}
export function makeDeck(r = Math.random) { return deckOf(r, bag(r, KINDS, WEIGHTS), make, 'o'); }

/** the template after "=": pieces of math and box letters, e.g. ['3x(', 'א', 'x - ', 'ב', ')'] */
export const template = (it) => (it.xIn === 0
  ? [`${it.G}(`, 'א', `x ${it.s < 0 ? '-' : '+'} `, 'ב', ')']
  : [`${it.G}(`, 'א', ` ${it.s < 0 ? '-' : '+'} `, 'ב', 'x)']);
export const terms = (it) => it.T.map(([c, sym]) => term(c, sym));
export const rows = [{ name: 'א' }, { name: 'ב' }];
const NAMES = ['מספר הראשון', 'מספר השני'];
export const result = (it) => `${it.expr} = ${it.G}(${it.inner})`;

/** the term of box i, without its sign (the sign is printed): "6x^2", "3x" */
const termAbs = (it, i) => term(Math.abs(it.T[i][0]), it.T[i][1]);
export function msgFor(it, i, v) {
  const t = termAbs(it, i);
  if (it.ans[i] === 1 && v === 0) {
    if (Math.abs(it.T[i][0]) === it.g && it.T[i][1] === (it.withX ? 'x' : '')) return `[[${t} : ${it.G} = 1]]: כשמחלקים איבר בעצמו נשאר [[1]], לא [[0]]`;
    return `[[${t} : ${it.G} = x]]: לפני ה-[[x]] יש [[1]], לא [[0]]`;
  }
  if (v < 0) return 'הסימן כבר כתוב בסוגריים: כתבו מספר בלי מינוס';
  return `חלקו את [[${t}]] ב-[[${it.G}]]`;
}
export const check = (it, vals) => checkBoxes(it.ans, vals, (i, v) => msgFor(it, i, v), NAMES);
export function lesson(it) {
  if (it.kind === 'none') return `[[${result(it)}]]: כאן אף איבר לא שווה לגורם, ולכן אין [[1]]`;
  const i = it.kind === 'first' ? 0 : 1;                                  // the term that equals the factor
  return `[[${result(it)}]]: האיבר [[${termAbs(it, i)}]] לא נעלם, נשאר ממנו [[1]]`;
}
