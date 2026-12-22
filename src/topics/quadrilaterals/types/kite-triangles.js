/* qtype qd-6-1-h "דלתון משני משולשים": the diagonal RL cuts the kite into two isosceles triangles; ONE base angle of each is
   given (at R or at L) → the head angles T and B, then the whole ∢R. */
import { kite, withAngles, issues, veil, checkNums, deck, sumLine, noAngle, fitH, draw } from './qd-kit.js';
import { readable } from './kite-head.js';

export const TEXT = {
  title: 'דלתון משני משולשים', label1: '1. זווית הראש של כל משולש', label2: '2. זווית הצד השלמה',
  lesson: 'כל זווית צד בדלתון בנויה מאותן שתי זוויות בסיס, אחת מכל משולש. לכן שתי זוויות הצד שוות',
};
/** the highest the drawing may be; a low figure gets less (fitH) */
export const H = 288;
const five = (a, b) => Array.from({ length: (b - a) / 5 + 1 }, (_, i) => a + 5 * i);
export const figOf = (a, b) => withAngles(kite({ T: 180 - 2 * a, B: 180 - 2 * b }, { diag: ['RL'] }), {
  T: 180 - 2 * a, B: 180 - 2 * b, TRL: a, TLR: a, BRL: b, BLR: b, R: { wide: true }, L: { wide: true },
});
const PAIRS = five(25, 65).flatMap((a) => five(30, 75).filter((b) => a !== 45 && b !== 45 && a !== b && a + b <= 140 && (a + b < 85 || a + b > 95)
  && readable(180 - 2 * a, 180 - 2 * b)).map((b) => [a, b]));
const seen = new Map();                                            // each pair is laid out once
const look = (a, b) => { const k = `${a},${b}`; if (!seen.has(k)) { const f = figOf(a, b); seen.set(k, issues(f, H).length ? null : { fig: f, h: fitH(f, H) }); } return seen.get(k); };
const clean = ([a, b]) => !!look(a, b);
export const POOL = () => PAIRS.filter(clean);
/** the first card is [50, 60]: his own example [50, 70] is so narrow that the numbers do not fit in their triangles */
export function makeCard(r, kind, key) {
  const his = kind === 'his', [a, b] = his ? [50, 60] : draw(r, PAIRS, clean), T = 180 - 2 * a, B = 180 - 2 * b, R = a + b;
  const up = his ? 'R' : kind[0], low = his ? 'L' : kind[1], twin = { R: 'L', L: 'R' }, at = { R: 'TRL', L: 'TLR' }, bt = { R: 'BRL', L: 'BLR' };
  const c = { key, kind, a, b, T, B, R, up, low, ...look(a, b), sig: `${a},${b}${up}${low}` };
  c.text = 'האלכסון [[RL]] מחלק את הדלתון לשני משולשים שווי-שוקיים, ובכל אחד נתונה זווית בסיס אחת. מצאו את זוויות הדלתון';
  c.ask2 = 'שימו לב לשני החלקים של [[∢R]], למעלה ולמטה';
  const rest = [at[twin[up]], bt[twin[low]]];
  c.veil = (n) => veil(n === 0 ? { ask: ['T', 'B'], hide: rest } : n === 1 ? { found: ['T', 'B'], ask: ['R'], hide: rest } : { found: ['T', 'B', ...rest] });
  c.figLabel = `דלתון TRBL עם האלכסון RL. במשולש העליון זווית הבסיס ליד ${up} היא ${a} מעלות, ובמשולש התחתון זווית הבסיס ליד ${low} היא ${b} מעלות`;
  c.check1 = checkNums(c, 1, {
    answers: [T, B], names: ['זווית [[T]]', 'זווית [[B]]'],
    msg: (i, v) => {
      const [p, q, t] = i ? [b, a, 'BRL'] : [a, b, 'TRL'];
      if (v === 180 - p) return 'במשולש שווה-שוקיים יש שתי זוויות בסיס שוות. החסרתם רק אחת';
      if (v === p) return 'זו זווית הבסיס. מחפשים את זווית הראש של המשולש';
      if (v === 2 * p) return 'זה הסכום של שתי זוויות הבסיס. זווית הראש משלימה אותו ל-[[180°]]';
      if (v === 180 - 2 * q || v === q || v === 180 - q) return 'חישבתם עם זווית הבסיס של המשולש השני';
      if (v === 180 - a - b) return 'שתי הזוויות הנתונות לא באותו משולש. כל משולש מחשבים לבד';
      if (v === 360 - 2 * p) return '[[360°]] הוא הסכום במרובע. במשולש הסכום הוא [[180°]]';
      return noAngle(v) || `במשולש [[${t}]] שתי זוויות הבסיס שוות, וסכום שלוש הזוויות הוא [[180°]]`;
    },
  });
  c.check2 = checkNums(c, 2, {
    answers: [R], names: ['זווית [[R]]'],
    msg: (i, v) => {
      if (v === a || v === b) return 'זה רק החלק של [[∢R]] במשולש אחד';
      if (v === 2 * R) return 'זה הסכום של [[∢R]] ו-[[∢L]] יחד';
      if (v === 2 * a || v === 2 * b) return 'זה הסכום של שתי זוויות הבסיס באותו משולש. [[∢R]] בנויה מזווית אחת מכל משולש';
      if (v === T || v === B) return `זו הזווית [[∢${v === T ? 'T' : 'B'}]], והיא לא שווה לזוויות הצד`;
      return noAngle(v) ? 'בדלתון הזה כל זווית גדולה מ-[[0°]] וקטנה מ-[[180°]]' : '[[∢R]] בנויה משתי זוויות בסיס: אחת מהמשולש העליון ואחת מהמשולש התחתון';
    },
  });
  c.done1 = `[[∢T = ${T}°]] וגם [[∢B = ${B}°]]`;
  c.done2 = `[[∢R = ${a}° + ${b}°]], וכך גם [[∢L]]`;
  c.line = sumLine([T, R, B, R]);
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['RR', 'RL', 'LR', 'LL'], weights: [1, 2, 2, 1], make: makeCard, prefix: 'kt' });
