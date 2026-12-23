/* qtype tri-3-8-g "סכום של 90": isosceles ABC with the altitude AM; one line tells how much the base angle differs from the angle between
   the altitude and the leg → the equation in the right triangle ABM, x, and then the base angle and the apex angle. */
import { bag, deckOf, pick } from '../../equations-advanced/more-kit.js';
import { BASES, deg, isoFig, notAngle } from './iso.js';
import { noDeg } from './a2-kit.js';
import { boxes, grid, inFig, lin } from './a4-kit.js';

export const TEXT = {
  title: 'סכום של 90 במשולש הקטן', label2: '2. זוויות המשולש',
  lesson: 'הגובה לבסיס יוצר משולש ישר זווית, ולכן שתי הזוויות האחרות בו הן יחד [[90°]]',
};
const BASE = 'זווית הבסיס', HALF = 'הזווית שבין הגובה לשוק';
/** kind: which angle is x · which of the two wrong left sides. By turns, so a sign or a length of an equation tells nothing */
export const KINDS = ['half-sign', 'half-miss', 'base-sign', 'base-miss'];
/** "x - 16" between the altitude and the leg: far from the equal mark of the leg (beside it the mark reads as a minus), and it fits */
export const WIDE = BASES.filter((b) => b <= 51 || b === 63 || b === 64);
export function makeCard(r, kind, key) {
  // under or over 45° by a coin: the right equation has + and - equally often
  const [is, slip] = kind.split('-'), low = r() < 0.5, base = pick(r, (is === 'half' ? BASES : WIDE).filter((b) => (b < 45) === low)), half = 90 - base, d = Math.abs(base - half);
  const x = is === 'half' ? half : base, other = 90 - x, k = other > x ? d : -d, big = other > x;
  const said = r() < 0.5 ? [BASE, HALF, base > half] : [HALF, BASE, half > base];   // the same fact from either side: "גדולה" does not mean "+"
  const e = lin(1, k), L = `x + ${e}`, L2 = slip === 'sign' ? `x + ${lin(1, -k)}` : e;
  const [me, it2] = is === 'half' ? [HALF, BASE] : [BASE, HALF];
  const pk = grid(r, [L, L2], [90, 180],
    slip === 'sign' ? `לפי המשוואה הזאת ${it2} ${big ? 'קטנה' : 'גדולה'} ב-[[${deg(d)}]] מ-[[x]], ולפי הנתון היא ${big ? 'גדולה' : 'קטנה'} ממנה`
      : `במשוואה הזאת יש רק זווית אחת, ${it2}. חסרה הזווית השנייה`,
    'במשולש [[ABM]] יש גם זווית ישרה, ולכן לשתי הזוויות האחרות לא נשאר [[180°]]');
  const at = (v, a, b, id, more) => ({ v, a, b, id, ...more }), A = is === 'half' ? 'x' : e, B = is === 'half' ? e : 'x';
  // the lone "x" gets the room of the number that will take its place
  const put = (t, v) => (t === 'x' ? { value: deg(v) } : inFig(t));
  const fig = isoFig({ base, altitude: true, angles: [at('A', 'B', 'M', 'a:BAM', put(A, half)), at('A', 'M', 'C', 'a:MAC', { value: deg(half) }), at('B', 'A', 'C', 'a:B', put(B, base)), at('C', 'B', 'A', 'a:C', { value: deg(base) }), at('M', 'A', 'B', 'a:M', { right: true })] });
  const apex = 2 * half;
  return {
    key, kind, base, half, d, x, k, fig, sig: `${is}${base}`, equation: pk.right, pick: pk,
    text: `במשולש [[ABC]] השוקיים שוות ([[AB = AC]]), ו-[[AM]] הוא הגובה לבסיס. ${said[0]} ${said[2] ? 'גדולה' : 'קטנה'} ב-[[${deg(d)}]] מ${said[1]}. מה גודל זווית הבסיס, ומה גודל זווית הראש?`,
    ask: `סמנו ב-[[x]] את ${me}. איזו משוואה מתאימה?`,
    veil: (how) => (how ? { 'a:BAM': is === 'half' ? how : { show: deg(half) }, 'a:B': is === 'half' ? { show: deg(base) } : how }
      : { [is === 'half' ? 'a:BAM' : 'a:B']: { show: 'x' }, 'a:MAC': 'hide', 'a:C': 'hide' }),
    check: (vals) => boxes([base, apex], noDeg(vals), (i, v) => {
      const no = notAngle(v);
      if (no) return no;
      if (i === 0) {
        if (v === half) return `[[${deg(v)}]] היא ${HALF}, ומחפשים את זווית הבסיס`;
        if (v === apex) return `[[${deg(v)}]] היא זווית הראש, ומחפשים את זווית הבסיס`;
        return `זווית הבסיס ו${HALF} הן יחד [[90°]]. בדקו שוב`;
      }
      if (v === half) return `[[${deg(v)}]] היא רק הזווית בצד אחד של הגובה, וזווית הראש היא כל הזווית ליד [[A]]`;
      if (v === base) return `[[${deg(v)}]] היא זווית הבסיס, ומחפשים את זווית הראש`;
      if (v === 180 - base) return 'הורדתם רק זווית בסיס אחת, ובמשולש יש שתי זוויות בסיס שוות';
      if (v === 2 * base) return 'זה הסכום של שתי זוויות הבסיס. זווית הראש משלימה אותו ל-[[180°]]';
      return 'הגובה חוצה את זווית הראש: היא פעמיים הזווית שבין הגובה לשוק';
    }, ['גודל של זווית הבסיס', 'גודל של זווית הראש']),
    solved: `זווית הבסיס היא [[${deg(base)}]], וזווית הראש היא [[${deg(apex)}]]`, line: `${deg(base)} + ${deg(base)} + ${deg(apex)} = 180°`,
    figLabel: `משולש שווה שוקיים ABC עם הגובה AM לבסיס BC. הזווית BAM מסומנת ${inFig(A).expr}, והזווית B מסומנת ${inFig(B).expr}`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'sn');
