/* qtype qd-4-2-f "הגובה של איזו צלע?": a parallelogram with both heights, one of them marked. Tap the side it belongs to (its parallel twin counts
   too), then type the area. The four lengths come only with step 2: before it their products would give the pair away. Pure, no React.
   Number sets and figure: ./two-heights.js (both feet inside their sides, both numbers clear). */
import { pick } from '../../equations-advanced/more-kit.js';
import { checkNums, deck, fitH } from './qd-kit.js';
import { CM, CM2, near } from './measures.js';
import { H, LIST, figOf } from './two-heights.js';

export const TEXT = {
  title: 'הגובה של איזו צלע?', label1: '1. הצלע של הגובה', label2: '2. השטח',
  hint: 'לחצו על אחת הצלעות, ואחר כך על "בדיקה"', empty: 'קודם לחצו על אחת הצלעות',
  lesson: 'גובה שייך לצלע שהוא יוצר איתה זווית ישרה. בשטח כופלים צלע בגובה ששייך לה',
};
const SIDES = ['AB', 'BC', 'CD', 'AD'], sid = (n) => `s:${n}`;
/** the same drawing before the lengths are known */
export const openFig = (fig) => ({ ...fig, sides: [] });
export function makeCard(r, kind, key) {
  const his = kind === 'his', lean = his || kind[0] === 'R' ? 1 : -1, lying = !his && kind[1] === 'b';
  let x = his ? LIST.find((v) => v.a === 15 && v.b === 20 && v.hb === 12) : pick(r, LIST), fig = figOf(x, lean);
  for (let t = 0; !fig && t < 200; t++) { x = pick(r, LIST); fig = figOf(x, lean); }
  const { a, b, hb, ha } = x, S = b * hb, [from, on] = lying ? fig.lay : fig.sl, foot = lying ? '_H' : '_K', right = lying ? ['BC', 'AD'] : ['AB', 'CD'];
  const line = [from, foot].sort().join(''), [side, hgt, side2, hgt2] = lying ? [b, hb, a, ha] : [a, ha, b, hb];
  const c = { key, kind, a, b, hb, ha, S, lying, lean, fig, open: openFig(fig), h: fitH(fig, H), right, on, foot, from, side, hgt, side2, hgt2, states: { [sid(line)]: 'qdp-on' }, sig: `${lying}${a},${b},${hb}` };
  c.text = 'במקבילית [[ABCD]] יש שני גבהים, ואחד מהם מודגש. לאיזו צלע הוא שייך, ומה שטח המקבילית?';
  c.intro = `עכשיו האורכים כתובים בציור (ב${CM}). מה השטח?`;
  c.figLabel = `מקבילית ABCD ושני גבהים. הגובה שיורד מ-${from} אל הצלע ${on} מודגש`;
  c.label2 = `מקבילית ABCD. הצלע BC ${b} והגובה אליה ${hb}, הצלע AB ${a} והגובה אליה ${ha}`;
  c.tap = {
    label: TEXT.label1, ask: 'לאיזו צלע שייך הגובה המודגש? לחצו עליה', fig: c.open, h: c.h, figLabel: `מקבילית ABCD ושני גבהים. הגובה המודגש יורד מ-${from}`, states: c.states, hint: TEXT.hint, empty: TEXT.empty,
    targets: SIDES.map((n) => ({ id: sid(n), name: n })), right: right.map(sid),
    msg: ([id]) => `הגובה המודגש לא יוצר זווית ישרה עם הצלע [[${id.slice(2)}]]`,
    solved: `הגובה המודגש יוצר זווית ישרה עם [[${right[0]}]] וגם עם [[${right[1]}]]`,
  };
  c.check2 = checkNums(c, 2, {
    answers: [S], names: [{ t: 'שטח', m: true }],
    msg: (i, v) => {
      if (near(v, a * b)) return 'כפלתם צלע בצלע. צריך צלע ואת הגובה ששייך לה';
      if (near(v, side2 * hgt)) return `הגובה [[${hgt}]] לא שייך לצלע [[${side2}]]`;
      if (near(v, side * hgt2)) return `הגובה [[${hgt2}]] לא שייך לצלע [[${side}]]`;
      if (near(v, ha * hb)) return 'כפלתם גובה בגובה. צריך צלע ואת הגובה ששייך לה';
      if (near(v, S / 2)) return 'זה חצי מהשטח. במקבילית כופלים צלע בגובה ששייך לה, בלי לחלק ב-[[2]]';
      if (near(v, 2 * (a + b))) return 'זה ההיקף. מחפשים את השטח';
      return 'שטח המקבילית הוא צלע כפול הגובה ששייך לה';
    },
  });
  c.done2 = `[[${side} · ${hgt} = ${S}]], והשטח הוא [[${S}]]\u00a0${CM2}. גם הזוג השני נותן אותו שטח: [[${side2} · ${hgt2} = ${S}]]`;
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['Rb', 'Ra', 'Lb', 'La'], make: makeCard, prefix: 'wh' });
