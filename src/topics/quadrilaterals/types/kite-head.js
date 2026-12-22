/* qtype qd-6-1-a "זווית הראש והזווית שמולה": a kite with only ∢T and ∢B given → which angle equals ∢R (or ∢L), then its size.
   Three angles and 360 are not enough here: the equal pair must be used. */
import { shuffle } from '../../equations-advanced/more-kit.js';
import { kite, withAngles, issues, veil, checkNums, deck, sumLine, noAngle, KITE, fitH, draw } from './qd-kit.js';

export const TEXT = {
  title: 'זווית הראש והזווית שמולה', label1: '1. הזוויות השוות', label2: '2. כמה מעלות בכל אחת?',
  lesson: 'בדלתון שתי זוויות הצד (בין הצלעות הלא-שוות) שוות: מחסרים מ-[[360°]] את שתי האחרות, ומחלקים ל-[[2]]',
};
/** the highest the drawing may be; a low figure gets less (fitH) */
export const H = 288;                                              // 288: the two side angles stand level, beside each other
const step5 = (a, b) => Array.from({ length: (b - a) / 5 + 1 }, (_, i) => a + 5 * i);
/** a kite that is easy to read: not a needle, not a flat strip, R and L not squeezed to one end (his own limits) */
export function readable(T, B) {
  const cT = 1 / Math.tan(T * Math.PI / 360), cB = 1 / Math.tan(B * Math.PI / 360), w = 1 / (cT + cB), y = w * cT;
  return y >= 0.2 && y <= 0.8 && 2 * w >= 0.45 && 2 * w <= 1.7;
}
export const figOf = (T, B) => { const x = (360 - T - B) / 2; return withAngles(kite({ T, B }), { T, B, R: x, L: x }); };
const PAIRS = step5(40, 130).flatMap((T) => step5(30, 110).filter((B) => {
  const x = (360 - T - B) / 2;
  return ![T, B, x].some((v) => v === 85 || v === 95) && x % 5 === 0 && x !== 90 && x <= 140 && x !== T && x !== B && Math.abs(T - B) >= 20 && readable(T, B);
}).map((B) => [T, B]));
const clean = ([T, B]) => !issues(figOf(T, B), H).length;
export const POOL = () => PAIRS.filter(clean);
export function makeCard(r, kind, key) {
  const [T, B] = kind === 'his' ? [70, 50] : draw(r, PAIRS, clean), x = (360 - T - B) / 2, ask = kind === 'L' ? 'L' : 'R', mate = ask === 'R' ? 'L' : 'R';
  const c = { key, kind, T, B, x, ask, mate, fig: figOf(T, B), sig: `${T},${B}` };
  c.h = fitH(c.fig, H);
  c.text = 'בדלתון [[TRBL]] זווית הראש [[∢T]] והזווית שמולה [[∢B]] נתונות. מצאו את שתי זוויות הצד (בין הצלעות הלא-שוות)';
  c.ask1 = `איזו זווית שווה ל-[[∢${ask}]]?`;
  c.opts = shuffle(r, KITE.filter((n) => n !== ask)).map((n) => ({ key: n, text: `[[∢${n}]]` }));
  c.wrong1 = (n) => `[[∢${n}]] נמצאת בין שתי צלעות שוות. הזוויות השוות הן בין הצלעות הלא-שוות`;
  c.why1 = '[[∢R]] ו-[[∢L]] הן הזוויות שבין הצלעות הלא-שוות, והן שוות זו לזו';
  c.veil = (n) => veil(n === 0 ? { wait: ['R', 'L'] } : n === 1 ? { ask: ['R', 'L'] } : { found: ['R', 'L'] });
  c.figLabel = `דלתון TRBL. זווית הראש T ${T} מעלות, הזווית שמולה B ${B} מעלות. הצלעות TR ו-TL שוות, והצלעות RB ו-BL שוות`;
  c.check = checkNums(c, 2, {
    answers: [x], names: ['זווית [[R]]'],
    msg: (i, v) => {
      if (v === 2 * x) return 'זה הסכום של שתי הזוויות יחד';
      if (v === T + B) return 'זה הסכום של שתי הזוויות הנתונות. מחסרים אותו מ-[[360°]]';
      if (v === 180 - T - B || v === (180 - T - B) / 2) return 'הסכום של ארבע הזוויות הוא [[360°]]';
      if (v === (T + B) / 2) return 'זה חצי מהסכום של הזוויות הנתונות. קודם מחסרים אותן מ-[[360°]]';
      if (v === T || v === B) return `זו הזווית [[∢${v === T ? 'T' : 'B'}]], והיא לא שווה לזוויות הצד`;
      if (v === 180 - T || v === 180 - B) return 'בדלתון הזה אין שתי זוויות שמשלימות זו את זו ל-[[180°]]';
      if (v === 360 - T || v === 360 - B) return 'החסרתם רק אחת מהזוויות הנתונות';
      return noAngle(v) ? 'בדלתון הזה כל זווית גדולה מ-[[0°]] וקטנה מ-[[180°]]' : 'מחסרים מ-[[360°]] את שתי הזוויות הנתונות, ומה שנשאר מתחלק שווה בשווה בין [[∢R]] ובין [[∢L]]';
    },
  });
  c.done = `כל אחת משתי זוויות הצד היא [[${x}°]]`;
  c.line = sumLine([T, x, B, x]);
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['R', 'L'], make: makeCard, prefix: 'kh' });
