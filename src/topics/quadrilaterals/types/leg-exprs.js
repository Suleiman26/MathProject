/* qtype qd-5-1-g "זוויות ליד שוק כביטויים": the two angles beside one leg of a trapezoid are expressions in x → the equation of the sum
   180, x, and then both angles. The two angles at the other leg are not written. */
import { pick, ri } from '../../equations-advanced/more-kit.js';
import { trap, withAngles, checkNums, deck, noAngle, angId } from './qd-kit.js';
import { honestyIssues } from '../../../components/geo/geo-core.js';
import { lin, cell, specs, veilOf, heightFor, grid, calm, fromExpr } from './eq-kit.js';

export const TEXT = {
  title: 'זוויות ליד שוק כביטויים', label1: '1. בונים משוואה ופותרים', label2: '2. שתי הזוויות',
  lesson: 'בטרפז, שתי זוויות ליד אותה שוק משלימות זו את זו ל-[[180°]]: זו המשוואה',
};
export const H = 200;
const OTHER = [50, 55, 60, 65, 70, 75, 105, 110, 115, 120, 125];
const LEGS = { AB: ['A', 'B'], DC: ['D', 'C'] };
/** the two places: the expression, then the angle */
export const cellsOf = (leg, E, up) => Object.fromEntries(LEGS[leg].map((n, i) => [n, cell(lin(...E[i]), `${i ? 180 - up : up}°`)]));
/** E = [[k, c] of the upper angle, [k, c] of the lower one], up = the upper angle, other = the lower angle at the other leg */
export function figOf(leg, E, up, other) {
  const f = trap(leg === 'AB' ? { A: up, C: other } : { A: 180 - other, C: 180 - up });
  return f && withAngles(f, specs(cellsOf(leg, E, up)));
}
function numbers(r, leg, sign) {
  for (;;) {
    const a = ri(r, 1, 4), b = ri(r, 1, 3), E = [[a, 5 * ri(r, -6, 9)], [b, 5 * ri(r, -6, 9)]];
    if (r() < 0.5) E.reverse();
    const [p, q] = E.map((e) => e[1]), K = a + b, C = p + q, x = (180 - C) / K, neg = [p, q].filter((v) => v < 0).length;
    if (K > 6 || !Number.isInteger(x) || x < 10 || (sign ? neg !== 1 : !p || !q || neg === 1) || Math.abs(C) > 60) continue;
    const up = E[0][0] * x + p;
    if (!calm(up, 40, 140) || up === x || 180 - up === x) continue;
    for (let i = 0; i < 4; i++) {
      const other = pick(r, OTHER), f = Math.abs(other - up) > 7 && Math.abs(other - (180 - up)) > 7 && figOf(leg, E, up, other);
      const h = f && !honestyIssues(f, { allow: f.allow }).length && heightFor(f, H);
      if (h) return { E, K, C, x, up, fig: f, h };
    }
  }
}
export const HIS = [[2, 15], [1, -15]];
export function makeCard(r, kind, key) {
  const his = kind === 'his', leg = his ? 'AB' : kind.slice(0, 2), sign = his || kind[2] === 's';
  const { E, K, C, x, up, fig, h } = his ? { E: HIS, K: 3, C: 0, x: 60, up: 135, fig: figOf('AB', HIS, 135, 70), h: 200 } : numbers(r, leg, sign);
  const two = LEGS[leg], ang = [up, 180 - up];
  const c = { key, kind, leg, E, x, ang, two, fig, h, sig: `${leg}${E.flat()}` };
  // the wrong left side: the number of one angle added instead of taken away (bigger numbers), or left out (smaller ones: both have the same sign)
  const i = sign ? E.findIndex((e) => e[1] < 0) : ri(r, 0, 1), n0 = E[i][1];
  c.pick = grid(r, [lin(K, C), lin(K, sign ? C - 2 * n0 : C - n0)], [180, 360],
    sign ? `בביטוי של [[∢${two[i]}]] יש מינוס לפני המספר, וכאן חיברו אותו` : `כאן חסר המספר שבביטוי של [[∢${two[i]}]]`,
    '[[360°]] הוא הסכום של ארבע הזוויות. כאן יש רק שתיים');
  c.equation = c.pick.right; c.solved = `[[x = ${x}]]`;
  c.text = `בטרפז [[ABCD]] הבסיסים הם [[AD]] ו-[[BC]], והזוויות [[∢${two[0]}]] ו-[[∢${two[1]}]] ליד השוק [[${leg}]] נתונות בציור כביטויים (במעלות). מצאו את שתיהן`;
  const cells = cellsOf(leg, E, up);
  c.veil = (n) => veilOf(cells, angId, n < 2 ? 'start' : 'end');
  c.known = two.map((m, k) => `∢${m} = ${lin(...E[k])}`);
  c.figLabel = `טרפז ABCD, הבסיסים AD ו-BC. ${two.map((m) => `זווית ${m}: ${cells[m].say}`).join(', ')}`;
  c.check = checkNums(c, 2, {
    answers: ang, names: two.map((n) => `זווית [[${n}]]`),
    msg: (k, v) => {
      if (v === ang[1 - k]) return `בדקו איזה ביטוי שייך ל-[[∢${two[k]}]]`;
      return (noAngle(v) ? 'בטרפז כל זווית גדולה מ-[[0°]] וקטנה מ-[[180°]]' : fromExpr(v, x, ...E[k], `[[∢${two[k]}]]`)) || `הציבו את [[x]] בביטוי של [[∢${two[k]}]]`;
    },
  });
  c.done = `[[∢${two[0]} = ${ang[0]}°]] וגם [[∢${two[1]} = ${ang[1]}°]]`;
  c.line = `${ang[0]} + ${ang[1]} = 180`;
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['ABs', 'ABm', 'DCs', 'DCm'], make: makeCard, prefix: 'le' });
