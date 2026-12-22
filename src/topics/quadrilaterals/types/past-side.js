/* qtype qd-4-1-g "מהמשך הצלע": a side of the parallelogram goes on past a vertex, and only the angle OUTSIDE is given →
   first the inner angle there, then the other three. */
import { pick } from '../../equations-advanced/more-kit.js';
import { para, extended, withAngles, settle, veil, checkNums, deck, sumLine, noAngle, QUAD, fitH } from './qd-kit.js';

export const TEXT = {
  title: 'מהמשך הצלע', label1: '1. מבחוץ פנימה', label2: '2. שאר זוויות המקבילית',
  lesson: 'קודם מוצאים זווית אחת בתוך המקבילית. אחר כך: זוויות נגדיות שוות, וזוויות סמוכות משלימות ל-[[180°]]',
};
/** the highest the drawing may be; a low figure gets less (fitH) */
export const H = 240;
export const OUT = [40, 45, 50, 55, 60, 65, 70, 75, 80, 100, 105, 110, 115, 120, 125, 130, 135, 140];
export const PLACES = ['AB', 'BA', 'DC', 'CD'];                    // the side that goes on, past its second letter
export function figOf(side, out) {
  const V = side[1], inner = 180 - out, A = V === 'A' || V === 'C' ? inner : out, ang = { A, B: 180 - A, C: A, D: 180 - A };
  return settle([0.5, 0.42, 0.6].flatMap((len) => [undefined, 0.85, 1.1].map((ab) => () => withAngles(extended(para({ A, ab }), side, { out, len }), ang))), H);
}
export function makeCard(r, kind, key) {
  const his = kind === 'his', side = his ? 'AB' : kind, V = side[1], out = his ? 65 : pick(r, OUT), inner = 180 - out;
  const i = QUAD.indexOf(V), opp = QUAD[(i + 2) % 4], rest = QUAD.filter((n) => n !== V), ang = Object.fromEntries(QUAD.map((n) => [n, n === V || n === opp ? inner : out]));
  const c = { key, kind, side, V, out, inner, opp, rest, ang, fig: figOf(side, out), sig: `${side}${out}` };
  c.h = fitH(c.fig, H);
  c.text = `הצלע [[${side}]] של המקבילית [[ABCD]] נמשכת מעבר לקודקוד [[${V}]], ובחוץ נוצרת זווית של [[${out}°]]`;
  c.veil = (n) => veil(n === 0 ? { ask: [V], hide: rest } : n === 1 ? { found: [V], ask: rest } : { found: QUAD });
  c.figLabel = `מקבילית ABCD. הצלע ${side} ממשיכה מעבר ל-${V}, והזווית בין ההמשך לצלע השנייה היא ${out} מעלות`;
  c.check1 = checkNums(c, 1, {
    answers: [inner], names: [`זווית [[${V}]]`],
    msg: (k, v) => {
      if (v === out) return 'הזווית הנתונה נמצאת מחוץ למקבילית. מחפשים את הזווית שבפנים';
      if (v === 360 - out) return 'הזווית שבחוץ והזווית שבפנים הן יחד זווית שטוחה, [[180°]] ולא [[360°]]';
      return noAngle(v) ? 'במקבילית כל זווית גדולה מ-[[0°]] וקטנה מ-[[180°]]' : `[[∢${V}]] והזווית שבחוץ צמודות: יחד הן [[180°]]`;
    },
  });
  c.check2 = checkNums(c, 2, {
    answers: rest.map((n) => ang[n]), names: rest.map((n) => `זווית [[${n}]]`),
    msg: (k, v) => (noAngle(v) ? 'במקבילית כל זווית גדולה מ-[[0°]] וקטנה מ-[[180°]]'
      : rest[k] === opp ? `הזווית הנגדית לה היא [[∢${V}]], וזוויות נגדיות במקבילית שוות`
        : `זוויות סמוכות במקבילית משלימות זו את זו ל-[[180°]], וכאן הסמוכה היא [[∢${V}]]`),
  });
  c.done1 = `[[∢${V} = ${inner}°]], כי הזוויות צמודות: [[${out} + ${inner} = 180]]`;
  c.done2 = `[[∢${opp} = ${inner}°]], וכל אחת משתי הסמוכות היא [[${out}°]]`;
  c.line = sumLine(QUAD.map((n) => ang[n]));
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: PLACES, make: makeCard, prefix: 'ps' });
