/* qtype tri-3-10-i "שני חצאים עם נעלם": isosceles ABC with the altitude AM. Half the cards give the two halves BM and MC as expressions
   (his card), half give one half and the whole base BC: so "write = between the two expressions" is right only when the parts really are
   equal. → the equation, x, the base. The drawing is exact; only the base angle is free (no leg is given). */
import { bag, deckOf, pick, ri } from '../../equations-advanced/more-kit.js';
import { BASES, isoFig } from './iso.js';
import { POSITIVE, boxes, cm, fromExpr, inFig, lin, pickOf } from './a4-kit.js';

export const TEXT = {
  title: 'שני חצאים עם נעלם', label2: '2. אורך הבסיס', row: 'הבסיס BC',
  lesson: 'הגובה לבסיס מגיע לאמצע הבסיס, ולכן שני החלקים שווים וכל אחד מהם הוא חצי מהבסיס',
};
export const KINDS = ['halves', 'whole'];
/** flat enough for an expression under each half */
export const FLAT = BASES.filter((b) => b <= 52);
const twice = (e) => (e.includes(' ') ? `2(${e})` : `2${e}`);
const OFF = 0.3;                                     // the measure line of the whole base runs this far under it (BM = 1)
/** e under BM; f under MC, or under the measure line of the whole base; half / whole = the numbers that come at the end */
export function figOf(base, kind, e, f, h) {
  const fig = isoFig({ base, altitude: true, angles: [{ v: 'M', a: 'A', b: 'B', right: true }], sides: [{ a: 'B', b: 'M', ...inFig(e) }, ...(kind === 'halves' ? [{ a: 'M', b: 'C', ...inFig(f) }] : [])] });
  if (kind === 'halves') return fig;
  Object.assign(fig.points, { _b: [-1, -OFF], _c: [1, -OFF] });
  fig.segs.push({ a: '_b', b: '_c', kind: 'ext' });
  fig.sides.push({ a: '_b', b: '_c', ...inFig(f) });
  return { ...fig, hide: ['_b', '_c'], half: h };
}
function numbers(r, kind) {
  for (;;) {
    const x = ri(r, 2, 9), h = ri(r, 4, 20), k1 = ri(r, 1, 3), k2 = ri(r, 1, kind === 'halves' ? 4 : 5);
    const goal = kind === 'halves' ? h : 2 * h, c1 = h - k1 * x, c2 = goal - k2 * x;
    if (!c1 || !c2 || Math.abs(c1) > 12 || Math.abs(c2) > 15 || h === x || goal === x) continue;
    if (k1 === k2 || (kind === 'whole' && 2 * k1 === k2) || (k1 === 1 && k2 === 1)) continue;
    if (`2(${lin(k1, c1)}) = ${lin(k2, c2)}`.length > 17) continue;      // two equations in a row on a 320 phone
    return { x, h, a: [k1, c1], b: [k2, c2] };
  }
}
export function makeCard(r, kind, key) {
  const { x, h, a, b } = numbers(r, kind), e = lin(...a), f = lin(...b), all = kind === 'whole', BC = 2 * h, base = pick(r, FLAT);
  const other = all ? 'BC' : 'MC', equal = `${e} = ${f}`, dbl = `${twice(e)} = ${f}`, dbl2 = `${e} = ${twice(f)}`, sum = `${lin(a[0] + b[0], a[1] + b[1])} = 90`;
  const no2 = 'הגובה לבסיס מגיע לאמצע הבסיס: שני החלקים שווים, ואף אחד לא כפול מהשני';
  const right = all ? dbl : equal;
  const pk = pickOf(r, right, {
    ...(all ? { [equal]: '[[BC]] הוא כל הבסיס, ו-[[BM]] הוא רק חלק ממנו, ולכן הם לא שווים' } : { [dbl]: no2 }),
    [dbl2]: all ? 'לפי המשוואה הזאת [[BM]] ארוך פי [[2]] מ-[[BC]], אבל [[BM]] הוא רק חלק מ-[[BC]]' : no2,
    [sum]: '[[90]] הוא גודל של זווית, וכאן הביטויים הם אורכים',
  });
  const fig = figOf(base, kind, e, f, h);
  return {
    key, kind, x, h, a, b, base, BC, fig, equation: right, pick: pk, sig: `${kind}${a}/${b}`,
    text: `במשולש [[ABC]] השוקיים שוות ([[AB = AC]]), ו-[[AM]] הוא הגובה לבסיס. נתון: [[BM = ${e}]] ו-[[${other} = ${f}]] (בס"מ). מה אורך הבסיס [[BC]]?`,
    veil: (how) => (how ? { 's:BM': { show: String(h) }, [all ? 's:_b_c' : 's:CM']: { show: String(all ? BC : h) } } : {}),
    check: (vals) => boxes([BC], vals, (i, v) => {
      if (v <= 0) return POSITIVE;
      if (v === h) return `זה האורך של [[BM]] בלבד, ומחפשים את כל הבסיס`;
      if (v === 4 * h) return all ? '[[BC]] הוא כבר כל הבסיס, ולא כופלים אותו ב-[[2]]' : 'כל אחד מהחלקים מופיע בבסיס פעם אחת';
      return fromExpr(v, x, ...(all ? b : a)) || (all ? `הציבו את [[x = ${x}]] בביטוי של [[BC]]` : `הציבו את [[x = ${x}]] וחברו את שני החלקים של הבסיס`);
    }, ['אורך']),
    solved: `אורך הבסיס: [[BC]] הוא ${cm(BC)}`, line: `BC = ${h} + ${h} = ${BC}`,
    figLabel: `משולש שווה שוקיים ABC עם הגובה AM לבסיס BC. BM מסומן ${inFig(e).expr}, ${other} מסומן ${inFig(f).expr}`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'hx');
