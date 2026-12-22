/* qtype tri-3-5-b "שוק מתוך היקף": isosceles, the perimeter and the base (or one leg) given; the student picks the right
   equation, then solves it in the shared EqBox. All lengths whole; the drawing is exact. */
import { bag, deckOf, ri, shuffle } from '../../equations-advanced/more-kit.js';
import { isoFig, looksHonest } from './iso.js';

export const TEXT = {
  title: 'שוק מתוך היקף', label: 'בונים משוואה ופותרים',
  lesson: 'ההיקף הוא סכום שלוש הצלעות, ושתי השוקיים שוות: לכן אורך השוק נכנס לסכום פעמיים',
};
export const KINDS = ['leg', 'base'];   // what is missing
const baseAngle = (leg, base) => Math.acos(base / (2 * leg)) * 180 / Math.PI;
/** a triangle that may be drawn: base angles 32–72, honest look */
export const okSides = (leg, base) => { const b = baseAngle(leg, base); return base < 2 * leg && b >= 32 && b <= 72 && looksHonest(b); };
const cm = (n) => `${n} ס"מ`;

export function makeCard(r, kind, key) {
  let leg, base;
  do { leg = ri(r, 5, 20); base = ri(r, 4, 24); } while (!okSides(leg, base));
  const P = 2 * leg + base, ang = baseAngle(leg, base);
  const isLeg = kind === 'leg', answer = isLeg ? leg : base, given = isLeg ? base : leg;
  const right = isLeg ? `2x + ${base} = ${P}` : `x + ${2 * leg} = ${P}`;
  const msgs = isLeg ? {
    [`x + ${base} = ${P}`]: 'במשוואה הזאת יש רק שוק אחת, ובהיקף יש שתי שוקיים',
    [`x + ${2 * base} = ${P}`]: 'במשוואה הזאת הבסיס מופיע פעמיים והשוק פעם אחת. בדקו איזו צלע מופיעה פעמיים',
    [`2x = ${P}`]: 'במשוואה הזאת יש רק שתי שוקיים, וחסר הבסיס',
  } : {
    [`x + ${leg} = ${P}`]: 'במשוואה הזאת יש רק שוק אחת, ובהיקף יש שתי שוקיים',
    [`2x + ${leg} = ${P}`]: 'במשוואה הזאת הבסיס מופיע פעמיים והשוק פעם אחת. בדקו איזו צלע מופיעה פעמיים',
    [`2x + ${2 * leg} = ${P}`]: 'במשוואה הזאת גם הבסיס מופיע פעמיים, ובמשולש יש רק בסיס אחד',
  };
  const fig = isoFig({
    base: ang,
    sides: isLeg ? [{ a: 'A', b: 'B', ask: String(leg) }, { a: 'B', b: 'C', value: String(base) }] : [{ a: 'A', b: 'B', value: String(leg) }, { a: 'B', b: 'C', ask: String(base) }],
  });
  return {
    key, kind, leg, base, P, answer, fig, sig: `${kind}${leg}-${base}`,
    text: `ההיקף של משולש שווה שוקיים ([[AB = AC]]) הוא ${cm(`[[${P}]]`)}, ואורך ${isLeg ? 'הבסיס' : 'כל שוק'} הוא ${cm(`[[${given}]]`)}. מה אורך ${isLeg ? 'השוק' : 'הבסיס'}?`,
    ask: `סמנו ב-[[x]] את אורך ${isLeg ? 'השוק' : 'הבסיס'}. איזו משוואה מתאימה?`,
    pick: { opts: shuffle(r, [right, ...Object.keys(msgs)]), right, msg: (e) => msgs[e] },
    equation: right,
    // the drawing is laid out with the answer in its place; "x" stands there until it is found
    veil: (over) => ({ [isLeg ? 's:AB' : 's:BC']: over ? 'found' : { show: 'x' } }),
    solvedText: [`אורך ${isLeg ? 'השוק' : 'הבסיס'}: [[x = ${answer}]] ס"מ`, `בדיקה: [[${leg} + ${leg} + ${base} = ${P}]]`],
    figLabel: `משולש שווה שוקיים ABC. ${isLeg ? `הבסיס ${base}, השוק x` : `השוק ${leg}, הבסיס x`}`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'lp');
