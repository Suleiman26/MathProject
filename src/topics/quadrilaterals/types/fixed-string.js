/* qtype qd-2-1-d "חוט באורך קבוע": a closed string of a fixed length is a rectangle. The slider sets the length, the width follows, both
   numbers are live, the area is not (only a checked rectangle tells its area). Which length gives the largest area? Then another string:
   its largest area, without a slider. No function here, only trying (pp-9-1-b has the parabola). */
import { pick } from '../../equations-advanced/more-kit.js';
import { checkNums, deck } from './qd-kit.js';
import { cm, near } from './measures.js';
import { apart, startFar, evenly, span } from '../../../components/slide/slide-range.js';
import { ring, text } from '../../../components/slide/live-pic.js';

export const TEXT = {
  title: 'חוט באורך קבוע', label1: '1. השטח הגדול ביותר', label2: '2. חוט אחר', slider: 'האורך',
  lesson: 'כשההיקף קבוע, מכל המלבנים לריבוע יש השטח הגדול ביותר',
};
/** [string, from, to]: the slider's range never has the answer in its middle or at an end */
export const RANGES = span(28, 48, 4).flatMap((P) => {
  const m = P / 2, s = P / 4, out = [];
  for (let a = 1; a < s; a++) for (let b = s + 1; b < m; b++) { const v = span(a, b); if (v.length >= 10 && v.length <= 16 && apart(v, s)) out.push([P, a, b]); }
  return out;
});
const STRINGS = span(28, 48, 4), SECOND = span(44, 84, 4);
const WIDE = 226, HIGH = 144, TOP = 12, X = 40;
/** the rectangle stands in one corner of the stage: a checked one and the live one share it, so they are easy to compare */
export function picOf({ P, a, b }) {
  const m = P / 2, u = Math.min(WIDE / b, HIGH / (m - a)), H = Math.round(TOP + (m - a) * u + 28), base = H - 28, x0 = X + (WIDE - b * u) / 2;
  const box = (v) => [[x0, base], [x0 + v * u, base], [x0 + v * u, base - (m - v) * u], [x0, base - (m - v) * u]];
  return ({ v, at = v, tested = null, over = false }) => {
    const pts = box(at), ok = over && v === P / 4;
    return {
      h: H, fills: [{ pts, ok }], lines: [...ring(pts, 'main', { ok }), ...(tested !== null && tested !== v && !over ? ring(box(tested), 'was') : [])],
      texts: [text(x0 + (at * u) / 2, base + 15, v), text(x0 - 15, base - ((m - at) * u) / 2, m - v)],
    };
  };
}
export function makeCard(r, kind, key) {
  const his = kind === 'his', P = his ? 24 : pick(r, STRINGS), [, a, b] = his ? [24, 3, 11] : evenly(r, RANGES.filter((x) => x[0] === P), ([, lo, hi]) => (P / 4 - lo) / (hi - lo)), m = P / 2, s = P / 4;
  const vals = span(a, b), P2 = pick(r, SECOND.filter((x) => x !== P)), s2 = P2 / 4, big = s2 * s2;
  const c = { key, kind, P, a, b, vals, answer: s, start: his ? 10 : startFar(r, vals, [s], 2), P2, s2, big, sig: `${P},${P2}` };
  c.text = `חוט באורך ${cm(P)} סוגר מלבן. כשמשנים את האורך, גם הרוחב משתנה. באיזה אורך השטח הוא הגדול ביותר?`;
  c.draw = picOf(c);
  c.figLabel = (v) => `מלבן: אורך ${v}, רוחב ${m - v}`;
  c.area = (v) => `[[${v} * ${m - v} = ${v * (m - v)}]]`;
  c.slide = {
    label: TEXT.label1, sliders: [{ label: TEXT.slider, min: a, max: b, start: c.start }], answer: s,
    check: (v) => (v === s ? { ok: true } : { msg: `באורך [[${v}]] וברוחב [[${m - v}]] השטח הוא [[${v * (m - v)}]], ויש מלבן עם שטח גדול יותר` }),
    line: (v, over) => (over ? `השטח: ${c.area(v)}` : null),
    solved: `באורך [[${s}]] וברוחב [[${s}]] השטח הוא [[${s * s}]], והמלבן הוא ריבוע`,
  };
  c.ask2 = `חוט אחר, באורך ${cm(P2)}, סוגר מלבן. מה השטח הגדול ביותר האפשרי?`;
  c.check2 = checkNums(c, 2, {
    answers: [big], names: [{ t: 'שטח', m: true }],
    msg: (i, v) => {
      if (near(v, s2)) return 'זו הצלע. מה השטח?';
      if (near(v, (P2 / 2) ** 2)) return 'חילקתם את החוט רק לשתי צלעות. במלבן יש ארבע';
      if (near(v, P2)) return 'זה האורך של החוט. מה השטח?';
      return v > big ? 'השטח הזה גדול מדי: אין מלבן כזה עם החוט הזה' : 'אפשר לקבל שטח גדול יותר. חשבו איזה מלבן נתן קודם את השטח הגדול ביותר';
    },
  });
  c.done2 = `[[${P2} : 4 = ${s2}]], והשטח הוא [[${s2} * ${s2} = ${big}]]`;
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['card'], make: makeCard, prefix: 'fs' });
