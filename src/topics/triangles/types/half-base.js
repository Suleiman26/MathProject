/* qtype tri-3-10-g "היקף מחצי בסיס": an isosceles triangle with the altitude to its base, BM given. Leg given → the base, the perimeter;
   perimeter given → the base, the leg. The altitude's own length is never given. */
import { bag, deckOf, pick } from '../../equations-advanced/more-kit.js';
import { checkBoxes } from '../../statistics/num-check.js';
import { ISO_LETTERS, POSITIVE, DIM, sid, drawCev, isoPoints, legTicks, honestRatio, clean, eq } from './cev.js';

export const TEXT = {
  title: 'היקף מחצי בסיס', label1: '1. אורך הבסיס',
  lesson: 'הגובה לבסיס מגיע לאמצע הבסיס. בהיקף סופרים את כל הבסיס ואת שתי השוקיים, אבל לא את הגובה',
};
const CM = 'ס"מ';
/** [leg, half of the base] */
export const PAIRS = []; for (let h = 3; h <= 18; h++) for (let L = h + 1; L <= 36; L++) if (L <= 2.2 * h && honestRatio(Math.sqrt(L * L - h * h) / h)) PAIRS.push([L, h]);

export function makeCard(r, kind, key) {
  const l = pick(r, ISO_LETTERS), [v, b, c, f] = l; let L, h, fig, x, y;
  do {
    [L, h] = pick(r, PAIRS); [x, y] = r() < 0.5 ? [b, c] : [c, b];      // the given half and the leg of the numbers are on the same side or not
    const leg = pick(r, [b, c]), sides = legTicks(l).map((s) => (s.b === leg ? { ...s, ...(kind === 'per' ? { value: String(L) } : { ask: String(L) }) } : s));
    fig = drawCev(isoPoints({ ratio: Math.sqrt(L * L - h * h) / h }, l), l, { sides: [...sides, { a: x, b: f, value: String(h) }, { a: y, b: f, value: String(h) }], angles: [{ id: 'sq', v: f, a: v, b: y, right: true }], dim: { ask: String(2 * h) } });
    fig.leg = leg;
  } while (!clean(fig));
  const base = 2 * h, P = 2 * L + base, leg = `${v}${fig.leg}`, half = x === b ? `${b}${f}` : `${f}${c}`, BC = `${b}${c}`, per = kind === 'per';
  const m1 = (n) => {
    if (n <= 0) return POSITIVE;
    if (eq(n, h)) return `[[${h}]] הוא רק חצי מהבסיס, מ-[[${x}]] עד [[${f}]]`;
    if (eq(n, h / 2)) return `[[${half}]] הוא כבר חצי מהבסיס, והבסיס כולו ארוך ממנו`;
    if (n < h) return `[[${half}]] הוא חלק מהבסיס, ולכן הבסיס ארוך מ-[[${h}]]`;
    return `הגובה לבסיס הוא גם תיכון, לכן [[${b}${f} = ${f}${c}]]`;
  };
  const mP = (n) => {
    if (n <= 0) return POSITIVE;
    if (eq(n, 2 * L + h)) return `[[${h}]] הוא רק חצי מהבסיס, ובהיקף נמצא כל הבסיס`;
    if (eq(n, 2 * L)) return 'זה אורך שתי השוקיים יחד. חסר הבסיס';
    if (eq(n, L + base)) return 'חיברתם רק שוק אחת, ובמשולש יש שתי שוקיים שוות';
    if (eq(n, L + h)) return 'חיברתם רק שוק אחת וחצי מהבסיס';
    return 'ההיקף הוא סכום שלוש הצלעות: שתי שוקיים ובסיס';
  };
  const mL = (n) => {
    if (n <= 0) return POSITIVE;
    if (eq(n, 2 * L)) return `[[${2 * L}]] הוא האורך של שתי השוקיים יחד`;
    if (eq(n, (P - h) / 2)) return `הורדתם מההיקף רק [[${h}]], חצי מהבסיס`;
    if (eq(n, P - h)) return `הורדתם רק חצי מהבסיס, ונשארו עוד שתי שוקיים וחצי בסיס`;
    if (eq(n, P / 2)) return 'חילקתם את ההיקף כולו. קודם מורידים ממנו את הבסיס';
    if (n >= P) return `השוק היא חלק מההיקף, ולכן היא קצרה מ-[[${P}]]`;
    return 'מההיקף מורידים את הבסיס, ומה שנשאר הוא שתי שוקיים שוות';
  };
  return {
    key, kind, l, L, h, base, P, fig, partBase: DIM, partLeg: sid(v, fig.leg), other: sid(y, f), sig: `${kind}${L}-${h}`,
    text: `[[${v}${f}]] הוא הגובה לבסיס במשולש שווה שוקיים ([[${v}${b} = ${v}${c}]]). נתון: [[${half} = ${h}]] ${per ? `ו-[[${leg} = ${L}]]` : `וההיקף הוא [[${P}]]`} (בס"מ)`,
    label2: per ? '2. ההיקף' : '2. אורך השוק', rows1: [{ name: 'הבסיס', unit: CM }], rows2: [{ name: per ? 'ההיקף' : 'השוק', unit: CM }],
    check1: (vals) => checkBoxes([base], vals, (i, n) => m1(n), ['בסיס']),
    check2: (vals) => checkBoxes([per ? P : L], vals, (i, n) => (per ? mP(n) : mL(n)), [per ? 'היקף' : 'שוק']),
    solved1: `הבסיס: [[${BC} = 2 * ${h} = ${base}]] ${CM}`,
    solved2: per ? [`ההיקף: [[${L} + ${L} + ${base} = ${P}]] ${CM}`] : [`השוק: [[${leg} = ${L}]] ${CM}`, `בדיקה: [[${L} + ${L} + ${base} = ${P}]]`],
    figLabel: `משולש שווה שוקיים ${v}${b}${c} והגובה ${v}${f} לבסיס. ${half} שווה ${h}${per ? `, ${leg} שווה ${L}` : ''}`,
  };
}
export const KINDS = ['per', 'leg'];
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'hb');
