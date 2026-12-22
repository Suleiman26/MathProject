/* qtype qd-0-1-g "מרובע משני משולשים": ABCD cut by the diagonal AC, two angles given in each triangle → the third angle of
   each one, then the whole angles A and C. 360 comes out of 180 + 180. All angles multiples of 5; the drawing is exact. */
import { pick } from '../../equations-advanced/more-kit.js';
import { quadDiag, withAngles, settle, veil, checkNums, deck, sumLine, noAngle, fitH } from './qd-kit.js';

export const TEXT = {
  title: 'מרובע משני משולשים', label1: '1. הזווית השלישית בכל משולש', label2: '2. שתי הזוויות שהאלכסון חילק',
  lesson: 'אלכסון מחלק כל מרובע לשני משולשים, ולכן סכום הזוויות במרובע הוא [[180° + 180° = 360°]]',
};
/** the highest the drawing may be; a low figure gets less (fitH) */
export const H = 240;
const PARTS = Array.from({ length: 12 }, (_, i) => 25 + 5 * i);       // 25..80
const whole = (v, lo, hi) => v >= lo && v <= hi && (v < 85 || v > 95);
/** two sides that look equal (within 8%): nothing marks them, so such a card is not dealt (his own example, 40 100 30 40, is one) */
function alike(p, q, s, t) {
  const sin = (d) => Math.sin(d * Math.PI / 180), u = sin(p + q), w = sin(s + t), l = [sin(q) / u, sin(p) / u, sin(s) / w, sin(t) / w];
  return l.some((a, i) => l.some((b, k) => k > i && Math.abs(a - b) / Math.max(a, b) < 0.08));
}
/** BAC, BCA, DAC, DCA that may be dealt */
export const okParts = (p, q, s, t) => p !== s && !alike(p, q, s, t) && whole(180 - p - q, 50, 130) && whole(180 - s - t, 50, 130) && whole(p + s, 60, 140) && whole(q + t, 60, 140);
export function figOf({ BAC, BCA, DAC, DCA }) {
  const B = 180 - BAC - BCA, D = 180 - DAC - DCA;
  return settle([42, 50, 34, 58, 26].map((tilt) => () => withAngles(quadDiag({ BAC, B, DAC, DCA }, { tilt }), {
    BAC, DAC, B, D, BCA, DCA, A: { wide: true }, C: { wide: true },
  })), H);
}
export function makeCard(r, kind, key) {
  let g, fig = null;
  while (!fig) {
    if (kind === 'his') g = { BAC: 40, BCA: 35, DAC: 25, DCA: 45 };   // the honest neighbour of his example
    else { do g = { BAC: pick(r, PARTS), BCA: pick(r, PARTS), DAC: pick(r, PARTS), DCA: pick(r, PARTS) }; while (!okParts(g.BAC, g.BCA, g.DAC, g.DCA)); }
    fig = figOf(g);
  }
  const { BAC, BCA, DAC, DCA } = g, B = 180 - BAC - BCA, D = 180 - DAC - DCA, A = BAC + DAC, C = BCA + DCA;
  const c = { key, kind, ...g, B, D, A, C, fig, sig: [BAC, B, DAC, DCA].join() };
  c.h = fitH(c.fig, H);
  c.text = 'האלכסון [[AC]] מחלק את המרובע [[ABCD]] לשני משולשים. מצאו את כל זוויות המרובע';
  c.figLabel = `מרובע ABCD עם האלכסון AC. במשולש ABC: זווית BAC ${BAC} מעלות, זווית B ${B} מעלות. במשולש ACD: זווית DAC ${DAC} מעלות, זווית DCA ${DCA} מעלות`;
  c.veil = (n) => (n === 0 ? veil({ ask: ['BCA', 'D'] }) : n === 1 ? veil({ found: ['BCA', 'D'], ask: ['A', 'C'] }) : veil({ found: ['BCA', 'D'] }));
  const tri = [['ABC', 'BAC', BAC, 'B', B, 'BCA'], ['ACD', 'DAC', DAC, 'DCA', DCA, 'D']];
  const msg1 = (i, v) => {
    const [t, n1, a, n2, b, want] = tri[i];
    if (v === 360 - a - b || v === 360 - BAC - B - DAC - DCA) return '[[360°]] הוא הסכום במרובע. במשולש הסכום הוא [[180°]]';
    if (v === 180 - a || v === 180 - b) return `במשולש [[${t}]] יש שתי זוויות ידועות. מחסרים את שתיהן`;
    if (v === a + b) return 'זה הסכום של שתי הזוויות הידועות. הזווית השלישית משלימה אותו ל-[[180°]]';
    if (v === a || v === b) return `זו הזווית [[∢${v === a ? n1 : n2}]], והיא כבר נתונה. מחפשים את [[∢${want}]]`;
    return noAngle(v) || `במשולש [[${t}]] שתי זוויות ידועות, וסכום שלוש הזוויות הוא [[180°]]`;
  };
  const parts = [['A', BAC, DAC], ['C', BCA, DCA]];
  const msg2 = (i, v) => {
    const [n, p, q] = parts[i];
    if (v === p || v === q) return 'זה רק חלק אחד מהזווית: האלכסון חילק אותה לשתיים';
    if (v === 180 - p - q) return `הזוויות ליד [[${n}]] לא משלימות זו את זו: מחברים אותן`;
    return noAngle(v, 360) || `האלכסון חילק את [[∢${n}]] לשתי זוויות. מחברים את שתיהן`;
  };
  c.check1 = checkNums(c, 1, { answers: [BCA, D], names: ['זווית [[BCA]]', 'זווית [[D]]'], msg: msg1 });
  c.check2 = checkNums(c, 2, { answers: [A, C], names: ['זווית [[A]]', 'זווית [[C]]'], msg: msg2 });
  c.done1 = `[[∢BCA = ${BCA}°]] וגם [[∢D = ${D}°]]`;
  c.done2 = `[[∢A = ${A}°]] וגם [[∢C = ${C}°]]`;
  c.line = sumLine([A, B, C, D]);
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['any'], make: makeCard, prefix: 'tt' });
