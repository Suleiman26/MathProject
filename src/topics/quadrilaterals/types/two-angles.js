/* qtype qd-5-1-a "רק שתי זוויות": a trapezoid with one angle given at each leg → which angle is beside the same leg, then the
   two missing angles. Only the rule of the leg works here (three angles and 360 are not enough). */
import { shuffle } from '../../equations-advanced/more-kit.js';
import { trap, withAngles, issues, veil, checkNums, deck, sumLine, noAngle, sideId, QUAD, fitH, draw } from './qd-kit.js';

export const TEXT = {
  title: 'רק שתי זוויות', label1: '1. מי ליד אותה שוק?', label2: '2. שתי הזוויות החסרות',
  lesson: 'בטרפז, שתי זוויות ליד אותה שוק משלימות זו את זו ל-[[180°]]',
};
/** the highest the drawing may be; a low figure gets less (fitH) */
export const H = 200;
export const VALUES = [50, 55, 60, 65, 70, 75, 80, 100, 105, 110, 115, 120, 125, 130];
export const MATE = { A: 'B', B: 'A', C: 'D', D: 'C' };          // the other angle beside the same leg
const BASE = { A: 'D', D: 'A', B: 'C', C: 'B' };                  // the other angle beside the same base
const LEG = { A: 'AB', B: 'AB', C: 'DC', D: 'DC' };
export const figOf = (A, C) => withAngles(trap({ A, C }), { A, B: 180 - A, C, D: 180 - C });
/** every [A, C] that may be dealt: no parallelogram (A = C), no equal legs (A + C = 180), and an honest drawing (clean) */
const PAIRS = VALUES.flatMap((A) => VALUES.filter((C) => C !== A && A + C !== 180).map((C) => [A, C]));
const clean = ([A, C]) => !issues(figOf(A, C), H).length;
export const POOL = () => PAIRS.filter(clean);
export function makeCard(r, kind, key) {
  const his = kind === 'his', [A, C] = his ? [75, 120] : draw(r, PAIRS, clean), ang = { A, B: 180 - A, C, D: 180 - C };
  const given = his || kind[0] === 'A' ? ['A', 'C'] : ['B', 'D'], ask = his ? 'A' : given[Number(kind[1])];
  const miss = QUAD.filter((n) => !given.includes(n)), mate = MATE[ask], opp = given.find((n) => n !== ask);
  const c = { key, kind, ang, given, ask, miss, mate, fig: figOf(A, C), sig: `${given}${A},${C}` };
  c.h = fitH(c.fig, H);
  c.text = 'הבסיסים של הטרפז [[ABCD]] הם [[AD]] ו-[[BC]], ונתונות רק שתי זוויות. מצאו את שתי האחרות';
  c.ask1 = `איזו זווית נמצאת יחד עם [[∢${ask}]] ליד אותה שוק?`;
  c.opts = shuffle(r, QUAD.filter((n) => n !== ask)).map((n) => ({ key: n, text: `[[∢${n}]]` }));
  c.wrong1 = (n) => (n === BASE[ask] ? `[[∢${ask}]] ו-[[∢${n}]] נמצאות ליד אותו בסיס, לא ליד אותה שוק` : `[[∢${ask}]] ו-[[∢${n}]] נגדיות: הן לא ליד אותה שוק`);
  c.why1 = `השוק היא [[${LEG[ask]}]], ובשני הקצוות שלה נמצאות [[∢${ask}]] ו-[[∢${mate}]]`;
  c.states = (n) => (n === 1 ? { [sideId(LEG[ask])]: 'focus' } : {});
  c.veil = (n) => veil(n === 0 ? { wait: miss } : n === 1 ? { ask: miss } : { found: miss });
  c.figLabel = `טרפז ABCD, הבסיסים AD ו-BC. זווית ${given[0]} ${ang[given[0]]} מעלות, זווית ${given[1]} ${ang[given[1]]} מעלות`;
  const sum = 360 - ang[given[0]] - ang[given[1]];
  c.check = checkNums(c, 2, {
    answers: miss.map((n) => ang[n]), names: miss.map((n) => `זווית [[${n}]]`),
    msg: (i, v) => {
      const m = miss[i], near = MATE[m], far = given.find((n) => n !== near);
      if (v === ang[near]) return 'זוויות ליד אותה שוק משלימות ל-[[180°]], הן לא שוות';
      if (v === 180 - ang[far]) return 'חישבתם עם הזווית שליד השוק השנייה';
      if (v === ang[far]) return 'זוויות ליד אותו בסיס שוות רק בטרפז שווה-שוקיים, וכאן השוקיים לא שוות';
      if (v === sum) return 'זה הסכום של שתי הזוויות החסרות יחד';
      if (v === 360 - ang[near]) return 'שתי הזוויות ליד אותה שוק הן יחד [[180°]], לא [[360°]]';
      return noAngle(v) ? 'בטרפז כל זווית גדולה מ-[[0°]] וקטנה מ-[[180°]]' : `[[∢${m}]] ו-[[∢${near}]] נמצאות ליד אותה שוק: יחד הן [[180°]]`;
    },
  });
  c.done = `[[∢${miss[0]} = ${ang[miss[0]]}°]] וגם [[∢${miss[1]} = ${ang[miss[1]]}°]]`;
  c.line = sumLine(QUAD.map((n) => ang[n]));
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['A0', 'A1', 'B0', 'B1'], make: makeCard, prefix: 'ta' });
