/* qtype qd-3-4-g "מהשטח לאלכסון": the area of a rhombus and one diagonal → the equation of the area formula, the other diagonal, and then
   the side (Pythagoras in one of the four triangles) and the perimeter. His own card (40 and 10) has no whole side: it asks only the diagonal. */
import { rhomb, veil, checkNums, deck, fitH } from './qd-kit.js';
import { cm, CM, near } from './measures.js';
import { pickOf } from './eq-kit.js';

export const TEXT = {
  title: 'מהשטח לאלכסון', label1: '1. בונים משוואה ופותרים', label2: '2. הצלע וההיקף',
  lesson: 'השטח הוא מכפלת האלכסונים חלקי\u00a0[[2]]: כשאלכסון אחד חסר, אותה נוסחה היא משוואה',
};
export const H = 200;
/** half diagonals [short, long] and the side */
export const HALF = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25], [10, 24, 26], [12, 35, 37], [16, 30, 34], [18, 24, 30], [15, 36, 39]];
/** his letters: A top, B right, C bottom, D left; the long diagonal BD lies across. The number of a diagonal stands beside its outer part
    (ids s:_ma_na of AC, s:_md_nd of BD), so it cannot belong to the other one */
export const NUM = { AC: '|_ma_na', BD: '|_md_nd' };
export function figOf(p, q, side) {
  const far = q > 2.2 * p ? 0.24 : 0.35;                               // a flat rhombus has room only nearer the middle
  const f = rhomb({ p, q }, { diag: ['AC', 'BD'] });
  const pts = { ...f.points, _O: [0, 0], _ma: [1e-4, 0.62 * p], _na: [1e-4, 0.3 * p], _md: [-(far + 0.2) * q, 1e-4], _nd: [-far * q, 1e-4] };
  const sides = f.sides.map((s) => (side && s.a + s.b === 'AB' ? { ...s, value: String(side) } : s));
  return { ...f, points: pts, hide: ['_O', '_ma', '_na', '_md', '_nd'], sides: [...sides, { a: '_ma', b: '_na', expr: String(2 * p) }, { a: '_md', b: '_nd', expr: String(2 * q) }], angles: [{ v: '_O', a: 'B', b: 'C', id: 'a:O', right: true }] };
}
export function makeCard(r, kind, key) {
  const his = kind === 'his', [p, q, side] = his ? [4, 5, null] : HALF[kind], given = his || r() < 0.5 ? 'BD' : 'AC', miss = given === 'AC' ? 'BD' : 'AC';
  const d = given === 'AC' ? 2 * p : 2 * q, x = given === 'AC' ? 2 * q : 2 * p, S = 2 * p * q, P = 4 * side;
  const c = { key, kind, his, p, q, side, d, x, S, P, given, miss, fig: figOf(p, q, side), sig: `${p},${q},${given}` };
  c.h = fitH(c.fig, H);
  const add = 'בשטח כופלים את האלכסונים, לא מחברים';
  c.pick = pickOf(r, `{${d}x|2} = ${S}`, { [`${d}x = ${S}`]: 'מכפלת האלכסונים גדולה פי שניים מהשטח', [`{${d} + x|2} = ${S}`]: add, [`${d} + x = ${S}`]: add });
  c.equation = `${d}x/2 = ${S}`; c.hint = `חצי מ-[[${d}x]] הוא [[${d / 2}x]]`;
  c.ask = `אם האלכסון [[${miss}]] הוא [[x]], איזו משוואה מתאימה?`;
  c.solved = [`[[x = ${x}]], והאלכסון [[${miss}]] הוא ${cm(x)}`];
  c.text = `שטח המעוין [[ABCD]] הוא [[${S}]]\u00a0סמ"ר, והאלכסון [[${given}]] הוא ${cm(d)}. מצאו את ${his ? `האלכסון [[${miss}]]` : 'צלע המעוין ואת ההיקף שלו'}`;
  c.veil = (n) => ({ [veilId(NUM[miss])]: n ? 'found' : { show: 'x' }, ...(n ? {} : { [`s:${miss}`]: 'ask' }), ...(his ? {} : veil(n === 0 ? { wait: ['|AB'] } : n === 1 ? { ask: ['|AB'] } : { found: ['|AB'] })) });
  c.known = [`AC = ${2 * p}`, `BD = ${2 * q}`];
  c.figLabel = (n) => `מעוין ABCD. האלכסון ${given} הוא ${d} סנטימטרים, האלכסון ${miss} הוא ${n ? `${x} סנטימטרים` : 'x'}`;
  if (his) return c;
  const legs = 'הצלע היא היתר של משולש שהניצבים שלו הם חצאי האלכסונים';
  c.check = checkNums(c, 2, {
    answers: [side, P], names: ['צלע', { t: 'היקף', m: true }],
    msg: (i, v) => {
      if (near(v, S)) return `זה השטח. מחפשים את ${i ? 'ההיקף' : 'הצלע'}`;
      if (i) {
        if (near(v, 2 * side)) return 'זה האורך של שתי צלעות. במעוין יש ארבע';
        if (near(v, side)) return 'זה האורך של צלע אחת. במעוין יש ארבע';
        if (near(v, 2 * (d + x)) || near(v, d + x)) return 'חיברתם אלכסונים. ההיקף הוא סכום הצלעות';
        return 'ההיקף הוא ארבע פעמים הצלע';
      }
      if (near(v, 2 * side)) return `חישבתם עם האלכסונים השלמים. ${legs}`;
      if (near(v, p + q)) return 'חיברתם את חצאי האלכסונים. במשפט פיתגורס מחברים את הריבועים שלהם';
      if (near(v, side * side)) return 'זה הריבוע של הצלע. נשאר להוציא שורש';
      if (near(v, p) || near(v, q)) return 'זה חצי מאלכסון, והוא ניצב. הצלע היא היתר';
      if (near(v, d) || near(v, x)) return 'זה אלכסון. מחפשים את הצלע';
      if (near(v, P)) return 'זה האורך של ארבע הצלעות יחד';
      return legs;
    },
  });
  c.done = `הצלע היא [[√(${p}^2 + ${q}^2) = ${side}]], וההיקף הוא [[4 · ${side} = ${P}]]\u00a0${CM}`;
  return c;
}
const veilId = (n) => Object.keys(veil({ found: [n] }))[0];
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: HALF.map((_, i) => i), make: makeCard, prefix: 'ad' });
