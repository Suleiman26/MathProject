/* qtype qd-5-1-d "המשולש שמעל הטרפז": the legs of a trapezoid go on until they meet. The angle there comes from the two angles at the long
   base; only then a slider makes the legs longer and the drawing measures it. Then the way back: an isosceles trapezoid, the angle at the
   meeting point is given. (Twin of qd-4-1-g, where one side goes on.) */
import { pick } from '../../equations-advanced/more-kit.js';
import { checkNums, deck, issues, fitH, veil, noAngle } from './qd-kit.js';

export const TEXT = {
  title: 'המשולש שמעל הטרפז', label1: '1. הזווית בנקודת המפגש', label2: '2. מאריכים ובודקים', label3: '3. טרפז אחר', slider: 'אורך ההמשכים',
  ask2: 'הזיזו את המחוון עד הסוף: ההמשכים של השוקיים נפגשים',
  lesson: 'טרפז הוא משולש שחתכו לו את הראש, ולכן הזוויות ליד הבסיס הארוך קובעות את הזווית בנקודת המפגש',
};
const R = Math.PI / 180, cot = (d) => 1 / Math.tan(d * R);
export const H = 240, STEPS = 10;
const CUTS = [0.5, 0.45, 0.55, 0.4, 0.6];
/** the trapezoid under a triangle with the angles B (right) and C (left): cut = how much of the triangle's height it has. E = the meeting point */
function figOf(B, C, cut, iso) {
  const y = 1 / (cot(B) + cot(C)), E = [y * cot(C), y], on = (p) => [p[0] + (E[0] - p[0]) * cut, y * cut], top = 180 - B - C;
  const at = (v, a, b, n) => ({ v, a, b, id: `a:${v}`, ...(n === 90 ? { right: true, value: '90°' } : { value: `${n}°` }) });
  return {
    points: { A: on([1, 0]), B: [1, 0], C: [0, 0], D: on([0, 0]), E }, polys: [{ id: 'q', pts: ['A', 'B', 'C', 'D'] }], hide: ['E'], allow: [],
    segs: [{ a: 'A', b: 'E', kind: 'ext' }, { a: 'D', b: 'E', kind: 'ext' }],
    sides: [{ a: 'A', b: 'D', par: 1 }, { a: 'B', b: 'C', par: 1 }, ...(iso ? [{ a: 'A', b: 'B', ticks: 1 }, { a: 'C', b: 'D', ticks: 1 }] : [])],
    angles: [at('B', 'A', 'C', B), at('C', 'D', 'B', C), at('E', 'A', 'D', top)],
  };
}
const FIG = new Map();
export function figure(B, C, iso = false) {
  const k = `${B},${C},${iso}`;
  if (!FIG.has(k)) FIG.set(k, CUTS.map((cut) => figOf(B, C, cut, iso)).find((f) => !issues(f, H).length) || null);
  return FIG.get(k);
}
const by5 = (a, b) => Array.from({ length: (b - a) / 5 + 1 }, (_, i) => a + 5 * i);
export const PAIRS = by5(40, 80).flatMap((B) => by5(40, 80).filter((C) => Math.abs(B - C) >= 10 && B + C <= 140 && 180 - B - C !== B && 180 - B - C !== C && ![60, 90].includes(180 - B - C)).map((C) => [B, C]));
export const TOPS = [40, 50, 70, 80, 90, 100];
export function makeCard(r, kind, key) {
  const his = kind === 'his'; let B = 70, C = 50, E2 = 50;
  if (!his) { do { [B, C] = pick(r, PAIRS); } while (!figure(B, C)); do { E2 = pick(r, TOPS); } while (E2 === 180 - B - C || !figure((180 - E2) / 2, (180 - E2) / 2, true)); }
  const E = 180 - B - C, b2 = (180 - E2) / 2, c = { key, kind, B, C, E, E2, b2, fig: figure(B, C), fig2: figure(b2, b2, true), sig: `${B},${C},${E2}` };
  c.h = fitH(c.fig, H); c.h2 = fitH(c.fig2, H);
  c.text = `בטרפז [[ABCD]] מאריכים את שתי השוקיים עד שהן נפגשות בנקודה [[E]] מעל הטרפז. מה תהיה הזווית [[∢E]]?`;
  c.figLabel = `טרפז ABCD, הזוויות ליד הבסיס הארוך: B ${B} מעלות, C ${C} מעלות`;
  c.veil = (met) => veil(met ? { found: ['E'] } : { hide: ['E'] });
  c.later = { 's:AE': 'later', 's:DE': 'later' };
  c.check1 = checkNums(c, 1, {
    answers: [E], names: ['זווית [[E]]'],
    msg: (i, v) => {
      if (v === 360 - B - C) return 'שתי השוקיים והבסיס יוצרים משולש. הסכום בו הוא [[180°]]';
      if (v === B + C) return 'זה הסכום של שתי הזוויות ליד הבסיס הארוך';
      if (v === B || v === C) return 'זו זווית שליד הבסיס הארוך, לא הזווית בנקודת המפגש';
      if (v === 180 - B || v === 180 - C) return 'החסרתם רק אחת משתי הזוויות שליד הבסיס הארוך';
      return noAngle(v) || 'ההמשכים של השוקיים והבסיס הארוך יוצרים משולש. חשבו את הזווית השלישית שלו';
    },
  });
  c.done1 = `[[180 - ${B} - ${C} = ${E}]], ולכן [[∢E = ${E}°]]`;
  c.met = `השוקיים נפגשו: [[∢E = ${E}°]]`;
  c.ask3 = `השוקיים של טרפז שווה-שוקיים נפגשות בזווית של [[${E2}°]] כשמאריכים אותן. כמה מעלות בכל אחת מהזוויות ליד הבסיס הארוך?`;
  c.figLabel3 = `טרפז שווה-שוקיים, ההמשכים של השוקיים נפגשים בזווית של ${E2} מעלות`;
  c.veil3 = (found) => veil({ [found ? 'found' : 'ask']: ['B', 'C'] });
  c.check3 = checkNums(c, 3, {
    answers: [b2], names: ['זווית'],
    msg: (i, v) => {
      if (v === 180 - E2) return 'זה הסכום של שתי הזוויות ליד הבסיס';
      if (v === E2) return 'זו הזווית בנקודת המפגש, לא הזווית ליד הבסיס';
      if (v === (360 - E2) / 2 || v === 360 - E2) return 'במשולש שנוצר סכום הזוויות הוא [[180°]]';
      if (v === E2 / 2) return 'חילקתם את הזווית שבנקודת המפגש. קודם מחסרים אותה מ-[[180°]]';
      return noAngle(v) || 'במשולש שנוצר סכום הזוויות הוא [[180°]], ושתי הזוויות ליד הבסיס שוות';
    },
  });
  c.done3 = `[[180 - ${E2} = ${180 - E2}]], ו-[[${180 - E2} : 2 = ${b2}]], ולכן [[∢B = ∢C = ${b2}°]]`;
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['card'], make: makeCard, prefix: 'rf' });
