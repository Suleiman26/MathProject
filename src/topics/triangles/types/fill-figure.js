/* qtype tri-3-9-a "ממלאים את כל הציור": isosceles ABC with the altitude AM, ONE angle given; the student types the other
   five (∢BAM, ∢MAC, ∢BAC, ∢B, ∢C, ∢AMB, less the given one). The figure is laid out once with the final values. */
import { bag, deckOf, pick } from '../../equations-advanced/more-kit.js';
import { BASES, isoFig, deg, notAngle } from './iso.js';

export const TEXT = {
  title: 'ממלאים את כל הציור', label: 'מצאו את כל הזוויות',
  lesson: 'מזווית אחת מגיעים לכל השאר: הגובה לבסיס מאונך לבסיס וחוצה את זווית הראש, וזוויות הבסיס שוות',
};
export const IDS = { BAM: 'a:BAM', MAC: 'a:MAC', BAC: 'a:BAC', B: 'a:ABC', C: 'a:BCA', AMB: 'a:AMB' };
/** neither the flattest nor the narrowest ones: five texts live in the drawing, and two of them must never sit on top of each other */
export const FILL_BASES = BASES.filter((b) => b >= 40 && b <= 64);
const KINDS = ['BAM', 'MAC', 'B', 'C'];
export const nameOf = (k) => `∢${k}`;
export const valueOf = (base, k) => ({ BAM: 90 - base, MAC: 90 - base, BAC: 180 - 2 * base, B: base, C: base, AMB: 90 })[k];
// the order of the questions: from what is given to what follows from it (the student may change it by a tap)
const ORDER = { BAM: ['MAC', 'BAC', 'AMB', 'B', 'C'], MAC: ['BAM', 'BAC', 'AMB', 'C', 'B'], B: ['C', 'BAC', 'AMB', 'BAM', 'MAC'], C: ['B', 'BAC', 'AMB', 'MAC', 'BAM'] };

/** the message for a wrong v of angle k; known = the angles whose value is on the screen (given + found). No value that is
    not on the screen is ever named. */
export function msgFor(base, k, v, known) {
  const no = notAngle(v);
  if (no) return no;
  const has = (x) => known.includes(x), half = 90 - base;
  if (k === 'AMB') return '[[AM]] הוא גובה: חשבו איזו זווית יש בין גובה לבסיס';
  if (k === 'BAM' || k === 'MAC') {
    const other = k === 'BAM' ? 'MAC' : 'BAM', at = k === 'BAM' ? 'B' : 'C';
    if (has(other)) return `הגובה לבסיס הוא גם חוצה זווית הראש, לכן הוא מחלק את [[∢BAC]] לשתי זוויות שוות`;
    if (has('BAC')) return v === 2 * half ? `[[${deg(v)}]] היא כל זווית הראש, ו-[[∢${k}]] היא רק חלק ממנה` : 'הגובה לבסיס הוא גם חוצה זווית הראש';
    if (v === base) return `[[${deg(v)}]] היא זווית הבסיס, ומחפשים את [[∢${k}]] שליד [[A]]`;
    return has(at) ? `במשולש [[A${k === 'BAM' ? 'BM' : 'MC'}]] סכום הזוויות הוא [[180°]], ו-[[AM]] מאונך לבסיס`
      : 'הגובה לבסיס הוא גם חוצה זווית הראש';
  }
  if (k === 'BAC') {
    if (has('BAM') || has('MAC')) return v === half ? `[[${deg(v)}]] היא הזווית בצד אחד של הגובה, ומחפשים את כל זווית הראש` : '[[∢BAC]] מורכבת משתי זוויות שוות, אחת מכל צד של הגובה';
    if (v === 180 - base) return 'הורדתם רק זווית בסיס אחת, ובמשולש יש שתי זוויות בסיס שוות';
    if (v === 2 * base) return 'זה הסכום של שתי זוויות הבסיס. זווית הראש משלימה אותו ל-[[180°]]';
    return 'סכום הזוויות במשולש [[ABC]] הוא [[180°]], ושתי זוויות הבסיס שוות';
  }
  const other = k === 'B' ? 'C' : 'B', side = k === 'B' ? 'BAM' : 'MAC';
  if (has(other)) return 'במשולש שווה שוקיים זוויות הבסיס שוות';
  if (v === half) return `[[${deg(v)}]] היא זווית ליד [[A]], ומחפשים את זווית הבסיס [[∢${k}]]`;
  if (v === 2 * base) return 'זה הסכום של שתי זוויות הבסיס יחד, והן שוות';
  return has(side) ? `במשולש [[A${k === 'B' ? 'BM' : 'MC'}]] סכום הזוויות הוא [[180°]], ו-[[AM]] מאונך לבסיס`
    : `במשולש [[A${k === 'B' ? 'BM' : 'MC'}]] יש גם זווית ליד [[A]]: מצאו קודם את [[∢${side}]]`;
}

export function figOf(base) {
  const a = (v, p, q, k, more) => ({ v, a: p, b: q, id: IDS[k], ...(more || { value: deg(valueOf(base, k)) }) });
  return isoFig({
    base, altitude: true,
    angles: [a('A', 'B', 'M', 'BAM'), a('A', 'M', 'C', 'MAC'), a('A', 'B', 'C', 'BAC', { wide: true }), a('B', 'A', 'M', 'B'), a('C', 'M', 'A', 'C'), a('M', 'A', 'B', 'AMB', { right: true, value: '90°' })],
  });
}
export function makeCard(r, kind, key) {
  const base = pick(r, FILL_BASES), given = valueOf(base, kind);
  const parts = ORDER[kind].map((k) => ({
    k, id: IDS[k], name: nameOf(k), answer: valueOf(base, k), unit: '°',
    msg: (v, found) => msgFor(base, k, v, [kind, ...ORDER[kind].filter((x) => found.includes(IDS[x]))]),
  }));
  return {
    key, kind, base, given, parts, fig: figOf(base), sig: `${kind}${base}`,
    text: `במשולש [[ABC]] השוקיים שוות ([[AB = AC]]), ו-[[AM]] הוא הגובה לבסיס. נתון: [[∢${kind} = ${deg(given)}]]`,
    figLabel: `משולש שווה שוקיים ABC עם הגובה AM לבסיס BC. זווית ${kind} היא ${given} מעלות`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'tf');
