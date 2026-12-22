/* qtype qd-3-2-a "שטח בשתי דרכים": the area of a rhombus from its diagonals, and from a side and the height to it. Kind h: both
   diagonals and the side given → the area, then the height. Kinds d6, d8: side, height and one diagonal → the area, then the other one.
   Every rhombus is the triangle 3, 4, 5 (half diagonals, side) times t: the only shape whose height is a short decimal. */
import { pick } from '../../equations-advanced/more-kit.js';
import { rhomb, withSides, height, veil, checkNums, deck, fitH } from './qd-kit.js';
import { cm, CM2, near, n1 } from './measures.js';

export const TEXT = {
  title: 'שטח בשתי דרכים', label1: '1. שטח המעוין', label2h: '2. הגובה לצלע', label2d: '2. האלכסון השני',
  tip: 'מעוין הוא גם מקבילית, ולכן השטח שלו הוא גם צלע כפול הגובה אליה',
  lesson: 'שטח המעוין יוצא אותו דבר בשתי הדרכים: מכפלת האלכסונים חלקי [[2]], או צלע כפול הגובה אליה',
};
export const H = 200;
export const T = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 10];
/** sharp: the long diagonal is AC (A sharp) and the height falls from A past B; else BD, and it falls from D past C */
export function figOf(t, sharp) {
  const d6 = n1(6 * t), d8 = n1(8 * t), [ac, bd] = sharp ? [d8, d6] : [d6, d8];
  const f = rhomb({ p: ac / 2, q: bd / 2, pose: 'flat' }, { diag: ['AC', 'BD'] });
  return height(withSides(f, { AC: ac, BD: bd, BC: n1(5 * t) }), sharp ? 'A' : 'D', 'BC', { value: n1(4.8 * t) });
}
export function makeCard(r, kind, key) {
  const his = kind === 'his', k = his ? 'h' : kind.slice(0, -1), sharp = !his && kind.endsWith('s'), t = his ? 1 : pick(r, T);
  const d6 = n1(6 * t), d8 = n1(8 * t), a = n1(5 * t), h = n1(4.8 * t), S = n1(24 * t * t), byH = k === 'h';
  const AC = sharp ? d8 : d6, BD = sharp ? d6 : d8, dg = k === 'd6' ? d6 : d8, dq = k === 'd6' ? d8 : d6;
  const gn = dg === AC ? 'AC' : 'BD', qn = gn === 'AC' ? 'BD' : 'AC', foot = `|${sharp ? 'A' : 'D'}_H`, ask = byH ? foot : `|${qn}`;
  const c = { key, kind, byH, t, d6, d8, a, hh: h, S, AC, BD, dg, dq, gn, qn, fig: figOf(t, sharp), sig: `${k}${t}` };
  c.h = fitH(c.fig, H);
  c.text = byH
    ? `במעוין [[ABCD]] אורכי האלכסונים הם [[${d6}]] ו-${cm(d8)}, ואורך הצלע הוא ${cm(a)}. מצאו את השטח, ואחר כך את הגובה לצלע`
    : `במעוין [[ABCD]] אורך הצלע הוא ${cm(a)}, הגובה אליה ${cm(h)}, והאלכסון [[${gn}]] הוא ${cm(dg)}. מצאו את השטח, ואחר כך את האלכסון [[${qn}]]`;
  c.veil = (n) => veil(n === 0 ? { wait: [ask] } : n === 1 ? { ask: [ask] } : { found: [ask] });
  c.figLabel = byH ? `מעוין ABCD. האלכסונים ${d6} ו-${d8} סנטימטרים, הצלע ${a} סנטימטרים` : `מעוין ABCD. הצלע ${a} סנטימטרים, הגובה אליה ${h} סנטימטרים, האלכסון ${gn} ${dg} סנטימטרים`;
  const byDiag = (v) => {
    if (near(v, d6 * d8)) return 'זו מכפלת האלכסונים. השטח הוא חצי ממנה';
    if (near(v, S / 2)) return 'זה חצי מהשטח. מחלקים את מכפלת האלכסונים ב-[[2]], לא ב-[[4]]';
    if (near(v, a * d6) || near(v, a * d8)) return 'זו מכפלה של צלע באלכסון. כופלים את שני האלכסונים, ומחלקים ב-[[2]]';
    if (near(v, 4 * a)) return 'זה ההיקף. מחפשים את השטח';
    return 'שטח המעוין הוא מכפלת האלכסונים חלקי [[2]]';
  };
  const byHeight = (v) => {
    if (near(v, S / 2)) return 'זה חצי מהשטח. כשכופלים צלע בגובה אליה לא מחלקים ב-[[2]]';
    if (near(v, a * dg)) return 'זו מכפלה של צלע באלכסון. צריך צלע כפול הגובה אליה';
    if (near(v, a * a)) return 'כפלתם צלע בצלע. צריך צלע כפול הגובה אליה';
    if (near(v, h * dg)) return 'הגובה שנתון הוא הגובה לצלע, לא לאלכסון';
    if (near(v, 4 * a)) return 'זה ההיקף. מחפשים את השטח';
    return 'השטח הוא צלע כפול הגובה אליה';
  };
  c.check1 = checkNums(c, 1, { answers: [S], names: [{ t: 'שטח', m: true }], msg: (i, v) => (byH ? byDiag(v) : byHeight(v)) });
  c.check2 = byH ? checkNums(c, 2, {
    answers: [h], names: [{ t: 'גובה', m: true }],
    msg: (i, v) => {
      if (near(v, S / a / 2)) return 'במקבילית השטח הוא צלע כפול הגובה אליה, בלי לחלק לשניים';
      if (near(v, a)) return 'זו הצלע. הגובה מאונך לה, והוא קצר ממנה';
      if (near(v, 2 * S / a)) return 'חילקתם את מכפלת האלכסונים. צריך לחלק את השטח';
      if (near(v, d6) || near(v, d8)) return 'זה אלכסון. מחפשים את הגובה לצלע';
      if (near(v, S)) return 'זה השטח. עכשיו מחלקים אותו בצלע';
      return `השטח שמצאתם הוא גם הצלע [[${a}]] כפול הגובה אליה`;
    },
  }) : checkNums(c, 2, {
    answers: [dq], names: [`אלכסון [[${qn}]]`].map((x) => ({ t: x, m: true })),
    msg: (i, v) => {
      if (near(v, S / dg)) return 'השטח הוא רק חצי ממכפלת האלכסונים. קודם כופלים אותו ב-[[2]]';
      if (near(v, 2 * S)) return 'זו מכפלת שני האלכסונים. עכשיו מחלקים באלכסון הנתון';
      if (near(v, dg)) return 'זה האלכסון הנתון. במעוין הזה האלכסונים לא שווים';
      if (near(v, a)) return 'זו הצלע. מחפשים את האלכסון';
      if (near(v, S / a)) return 'זה הגובה לצלע. מחפשים את האלכסון';
      return `השטח שמצאתם הוא [[${dg}]] כפול האלכסון השני, חלקי [[2]]`;
    },
  });
  c.done1 = byH ? `[[${d6} · ${d8} : 2 = ${S}]], והשטח הוא [[${S}]]\u00a0${CM2}` : `[[${a} · ${h} = ${S}]], והשטח הוא [[${S}]]\u00a0${CM2}`;
  c.done2 = byH ? `[[${S} : ${a} = ${h}]], והגובה הוא ${cm(h)}` : `[[2 · ${S} : ${dg} = ${dq}]], והאלכסון [[${qn}]] הוא ${cm(dq)}`;
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['hs', 'hw', 'd6s', 'd6w', 'd8s', 'd8w'], weights: [2, 2, 1, 1, 1, 1], make: makeCard, prefix: 'tw' });
