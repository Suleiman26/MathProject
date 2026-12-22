/* qtype qd-3-1-c "המשולש שבתוך המעוין" (his card: "מעוין עם 60°"): the short diagonal BD makes the triangle ABD → what kind is
   it, then BD (when it is equilateral) or the base angle (when it is only isosceles). The angle at A or the whole ∢ABC is given,
   the side or the perimeter: the givens never tell which kind of card it is. */
import { pick, ri, shuffle } from '../../equations-advanced/more-kit.js';
import { rhomb, withAngles, withSides, veil, checkNums, deck, noAngle, fitH } from './qd-kit.js';

export const TEXT = {
  title: 'המשולש שבתוך המעוין', label1: '1. איזה משולש נוצר?', label2: '2. מוצאים בעזרת המשולש',
};
/** the highest the drawing may be; a low figure gets less (fitH) */
export const H = 200;
export const CM = 'ס"מ';
export const OTHER = [50, 70, 50, 70, 40, 80];                      // head angles that give no equilateral triangle; 50 and 70 more often: the eye cannot tell them from 60
export const SAY = { eq: 'שווה-צלעות', iso: 'שווה-שוקיים, אבל לא שווה-צלעות', right: 'ישר-זווית' };
export function figOf(A, s) {
  const base = (180 - A) / 2;
  return withSides(withAngles(rhomb({ A, pose: 'flat' }, { diag: ['BD'] }), { A, ABD: base, ADB: base, B: { wide: true } }), { AD: s, BD: A === 60 ? s : { ticks: 0 } });
}
/** kind: [e | n][s | p][A | B]: equilateral or not · side or perimeter given · ∢A or the whole ∢ABC given */
export function makeCard(r, kind, key) {
  const his = kind === 'his', [k, len, ang] = his ? ['e', 's', 'A'] : kind, eq = k === 'e';
  const A = eq ? 60 : pick(r, OTHER), s = his ? 7 : ri(r, 3, 15), P = 4 * s, whole = 180 - A, base = whole / 2;
  const c = { key, kind, eq, A, s, P, whole, base, given: ang, len, fig: figOf(A, s), sig: `${len}${ang}${A},${s}` };
  const L = len === 's' ? `אורך הצלע הוא [[${s}]]\u00a0${CM}` : `ההיקף הוא [[${P}]]\u00a0${CM}`, G = ang === 'A' ? `[[∢A = ${A}°]]` : `[[∢ABC = ${whole}°]]`;
  c.h = fitH(c.fig, H);
  c.text = `האלכסון [[BD]] יוצר בתוך המעוין [[ABCD]] את המשולש [[ABD]], ונתונים: ${L}, וגם ${G}`;
  c.ask1 = 'איזה משולש הוא [[ABD]]?';
  c.opts = shuffle(r, Object.keys(SAY)).map((key2) => ({ key: key2, text: SAY[key2] }));
  c.right = eq ? 'eq' : 'iso';
  const head = ang === 'A' ? `[[${A}°]]` : `[[180° - ${whole}° = ${A}°]]`;
  c.why1 = eq ? `זווית הראש היא ${head} והצלעות [[AB]] ו-[[AD]] שוות, ולכן כל שלוש הזוויות הן [[60°]]` : `הצלעות [[AB]] ו-[[AD]] שוות, אבל זווית הראש היא ${head} ולא [[60°]]`;
  c.wrong1 = (x) => (x === 'right' ? 'במשולש הזה אין זווית של [[90°]]'
    : eq ? `זווית הראש היא ${head}, ולכן גם שתי זוויות הבסיס הן [[60°]] וכל הצלעות שוות` : `במשולש שווה-צלעות כל הזוויות הן [[60°]], וכאן זווית הראש היא ${head}`);
  const angs = ang === 'A' ? [] : ['A'], q = eq ? '|BD' : 'ABD', hid = [...angs, 'ABD', 'ADB', ...(eq ? ['|BD'] : []), ...(len === 's' ? [] : ['|AD'])];
  c.veil = (n) => (n === 2 ? veil({ found: hid }) : n === 1 ? veil({ hide: hid.filter((x) => x !== q && x !== 'A'), found: angs, ask: [q] }) : veil({ hide: hid }));
  c.states = (n) => (n === 0 && ang === 'B' ? { 'a:B': 'focus' } : {});
  c.figLabel = `מעוין ABCD עם האלכסון BD. ${len === 's' ? `אורך הצלע ${s} סנטימטרים` : `ההיקף ${P} סנטימטרים`}, ${ang === 'A' ? `זווית A ${A} מעלות` : `זווית ABC ${whole} מעלות`}`;
  c.row = eq ? ['BD', CM] : ['∢ABD', '°'];
  const msgE = (i, v) => {
    if (len === 'p' && v === P) return 'זה היקף המעוין. קודם מוצאים צלע אחת';
    if (len === 'p' && v === P / 2) return 'זה האורך של שתי צלעות יחד. במעוין יש ארבע צלעות שוות';
    if (len === 'p' && Math.abs(v - P / 3) < 0.006) return 'במעוין יש ארבע צלעות שוות, לא שלוש';
    if (len === 's' && v === 2 * s) return '[[BD]] היא צלע אחת של המשולש, לא שתי צלעות יחד';
    if (v === s / 2) return 'זה רק חצי מהאלכסון. מחפשים את כל [[BD]]';
    return len === 'p' ? 'כל ארבע צלעות המעוין שוות: מוצאים צלע אחת מתוך ההיקף, ו-[[BD]] שווה לה' : 'המשולש [[ABD]] שווה-צלעות, ולכן [[BD]] שווה לצלע המעוין';
  };
  const msgN = (i, v) => {
    if (v === whole) return ang === 'A' ? 'זה הסכום של שתי זוויות הבסיס יחד, והן שוות' : 'זו כל הזווית [[∢ABC]], והאלכסון [[BD]] חילק אותה לשתיים';
    if (v === A) return 'זו זווית הראש של המשולש. מחפשים את זווית הבסיס';
    if (v === 60) return 'רק במשולש שווה-צלעות כל זווית היא [[60°]]';
    return noAngle(v) || 'במשולש [[ABD]] שתי זוויות הבסיס שוות, וסכום שלוש הזוויות הוא [[180°]]';
  };
  c.check = checkNums(c, 2, { answers: [eq ? s : base], names: [eq ? { t: 'אורך [[BD]]', m: true } : 'זווית [[ABD]]'], msg: eq ? msgE : msgN });
  c.done = eq ? `[[BD = ${s}]]\u00a0${CM}, בדיוק כמו צלע המעוין` : `[[∢ABD = ${base}°]], וגם [[∢ADB]] שווה לה`;
  c.lesson = eq ? 'במעוין עם זווית של [[60°]] האלכסון הקצר יוצר משולש שווה-צלעות, ולכן הוא שווה לצלע'
    : 'האלכסון של מעוין יוצר תמיד משולש שווה-שוקיים. הוא שווה-צלעות רק כשזווית הראש היא [[60°]]';
  return c;
}
/* half of the cards are 60°, and of those only one in six prints the side AND the angle A (both steps would be reading) */
export const KINDS = { esA: 1, esB: 2, epA: 2, epB: 1, nsA: 2, nsB: 2, npA: 1, npB: 1 };
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: Object.keys(KINDS), weights: Object.values(KINDS), make: makeCard, prefix: 'ri' });
