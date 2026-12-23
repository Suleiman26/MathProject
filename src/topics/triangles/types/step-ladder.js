/* qtype tri-3-8-f "סולם כפול": a step ladder is an isosceles triangle. 1. the angle of a leg with the upright line → with the floor
   2. the ladder is opened or closed, now the angle BETWEEN the legs → with the floor  3. opened / closed once more: what happens to the
   angle with the floor. The ladder moves only when its step begins (a fixed frame, so nothing rescales): StepLadder.jsx.
   Pure, no React. Tests: ./step-ladder.test.mjs */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { ctx, ground, stepLadder } from '../../../components/geo/ctx.js';
import { mistake } from '../../../components/geo/story-core.js';
import { notAngle } from './iso.js';
import { DEG, checker, deg } from './a6-kit.js';

export const TEXT = {
  title: 'סולם כפול', labels: ['1. רגל אחת והרצפה', '2. שתי הרגליים', '3. מה קורה לזווית?'],
  lesson: 'הסולם הוא משולש שווה שוקיים: ככל שהזווית למעלה גדלה, הזוויות עם הרצפה קטנות', row: 'הזווית עם הרצפה',
};
export const H = 200, PAD = [36, 24];
/** half of the angle at the top: 1. any whole degree, 2. half of a whole even one. Never near 30 (all sides would look equal) */
export const HALF = [17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 33, 34, 35];
const MAX = 40, W = Math.sin(MAX / DEG);
export const under = ctx(stepLadder(['T', 'L', 'R']), ground(['L', 'R']));
/** the ladder with half angle t (degrees), legs of length 1, always the same frame.
    show: 'half' = the upright line and the angle beside it, 'whole' = the angle between the legs, null = no numbers (it is moving) */
export function ladderFig(t, show, side = 'L') {
  const x = Math.sin(t / DEG), h = Math.cos(t / DEG), o = side === 'L' ? 'R' : 'L', floor = { id: 'floor', v: side, a: 'T', b: o, value: deg(Math.round((90 - t) * 10) / 10) };
  return {
    points: { T: [0, h], L: [-x, 0], R: [x, 0], ...(show === 'half' ? { M: [0, 0] } : {}) }, hide: ['T', 'L', 'R', 'M'], frame: [[-W, 0], [W, 1]],
    polys: [{ id: 't', pts: ['T', 'L', 'R'] }], segs: show === 'half' ? [{ a: 'T', b: 'M', kind: 'helper' }] : [],
    sides: [{ a: 'T', b: 'L', ticks: 1 }, { a: 'T', b: 'R', ticks: 1 }],
    angles: show === 'half' ? [{ id: 'top', v: 'T', a: side, b: 'M', value: deg(t) }, floor, { id: 'sq', v: 'M', a: 'T', b: o, right: true }]
      : show === 'whole' ? [{ id: 'top', v: 'T', a: 'L', b: 'R', value: deg(2 * t) }, floor] : [],
  };
}
export const KINDS = ['more', 'less'];
export const OPTS = { small: 'קטנה', big: 'גדלה', same: 'לא משתנה' };
export const PAIRS = HALF.flatMap((a) => HALF.map((b) => [a, b])).filter(([a, b]) => Math.abs(a - b) >= 4);
/** last = step 3 opens the ladder more / closes it a little */
export function makeCard(r, last, key) {
  const [t, u] = key === 'sl1' ? [25, 34] : pick(r, PAIRS), g = 2 * u, side = r() < 0.5 ? 'L' : 'R', floor1 = 90 - t, floor2 = 90 - u, open = u > t, more = last === 'more';
  const it = { key, kind: last, t, u, g, side, floor1, floor2, open, to: u + (more ? 4 : -4), sig: `${t}|${u}` };
  const half = 'סכום הזוויות במשולש הוא [[180°]], והזוויות של שתי הרגליים עם הרצפה שוות';
  it.text = `סולם כפול עומד על הרצפה. קו אנכי יורד מראש הסולם ויוצר זווית של [[${deg(t)}]] עם כל רגל. מה הזווית בין הרגל לרצפה?`;
  it.text2 = `${open ? 'פותחים את הסולם יותר' : 'סוגרים את הסולם, אבל לא עד הסוף'}. עכשיו יש זווית של [[${deg(g)}]] בין שתי הרגליים. מה הזווית בין כל רגל לרצפה?`;
  it.figLabel = `סולם כפול על הרצפה. הזווית בין הקו האנכי לבין רגל אחת היא ${t} מעלות`;
  it.figLabel2 = `אותו סולם. הזווית בין שתי הרגליים היא ${g} מעלות`;
  it.one = { solved: `הזווית בין הרגל לרצפה היא [[${deg(floor1)}]]`, check: checker(it, 'one', { answers: [floor1], names: ['זווית'], msg: (_, v) => notAngle(v) || mistake(v, [
    [t, `[[${deg(t)}]] היא הזווית עם הקו האנכי, לא עם הרצפה`], [180 - t, 'הקו האנכי מאונך לרצפה, ולכן יש במשולש גם זווית ישרה'], [180 - 2 * t, 'זה הסכום של שתי הזוויות עם הרצפה, והן שוות']], 'במשולש הקטן יש זווית ישרה, הזווית הנתונה והזווית עם הרצפה') }) };
  it.two = { solved: `הזווית בין כל רגל לרצפה היא [[${deg(floor2)}]]`, check: checker(it, 'two', { answers: [floor2], names: ['זווית'], msg: (_, v) => notAngle(v) || mistake(v, [
    [90 - g, `[[${deg(g)}]] היא כל הזווית בין שתי הרגליים, והקו האנכי מחלק אותה`], [180 - g, 'זה הסכום של שתי הזוויות עם הרצפה, והן שוות'], [g, `[[${deg(g)}]] היא הזווית בין שתי הרגליים, לא עם הרצפה`], [floor1, `הסולם ${open ? 'נפתח' : 'נסגר'}, ולכן גם הזווית עם הרצפה השתנתה`]], half) }) };
  const why = `סכום הזוויות נשאר [[180°]], והזווית למעלה ${more ? 'גדלה' : 'קטנה'}`;
  it.three = { label: TEXT.labels[2], ask: `${more ? (open ? 'פותחים את הסולם עוד קצת' : 'פותחים שוב קצת את הסולם') : 'סוגרים מעט את הסולם'}. מה קורה לזווית בין כל רגל לרצפה?`, opts: shuffle(r, Object.keys(OPTS)).map((k) => ({ key: k, text: OPTS[k] })), right: more ? 'small' : 'big', why, wrong: () => why };
  return it;
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'sl');
