/* qtype tri-3-3-d "מנחשים על הציר": guess the missing side of a right triangle on a number line (is it possible at all?), then calculate it.
   Pure, no React; the number line: src/components/line/. */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { checkBoxes } from '../../statistics/num-check.js';
import { points } from '../../../components/line/line-core.js';
import { SETS, TRIPLES, CLEAR_TRIPLES, rightFig, side, sideId, turnsFor } from './right.js';
import { apart, noRepeat, span } from './b5-kit.js';

const CM = 'ס"מ';
export const TEXT = {
  title: 'מנחשים על הציר', label1: '1. הניחוש', label2: '2. האורך המדויק',
  lesson: 'היתר ארוך מכל ניצב, וקצר משני הניצבים יחד. כך אפשר לבדוק אם התשובה הגיונית עוד לפני החישוב',
};
export const STEP = 0.5, WIDE = 24;
const eq = (a, b) => Math.abs(a - b) < 1e-6;
/** every card: hyp = both legs given · leg = the hypotenuse and a leg. lo, hi = the missing side lies between them */
export const CARDS = [
  ...TRIPLES.map(([a, b, c]) => ({ kind: 'hyp', a, b, c, ans: c, lo: b, hi: a + b })),
  ...CLEAR_TRIPLES.flatMap(([p, q, c]) => [[p, q], [q, p]].map(([a, b]) => ({ kind: 'leg', a, b, c, ans: b, lo: c - a, hi: c }))),
];
/** the axis: 24 units (short lengths: 16), the answer neither in the middle nor near an end, places outside the possible range on it */
export function windowsOf({ kind, ans, lo, hi, a, b }) {
  const out = [];
  for (const w of hi <= 16 ? [14, 16, 18] : [WIDE]) for (const min of span(0, 40)) {
    const max = min + w; if (!apart(min, max, ans, 0.12)) continue;
    // hyp: a counted wrong place is left of the longer leg; leg: right of the hypotenuse
    const wrong = kind === 'hyp' ? Math.max(a, b) - min : max - hi;
    if (wrong >= 3 && (kind === 'hyp' ? max >= Math.min(hi, ans + 5) : min <= Math.max(lo, ans - 3))) out.push([min, max]);
  }
  return out;
}
/** a guess: possible (accepted), or why not. A place past the way along both legs is a yellow note, not a try */
export function judge(c, g) {
  if (c.kind === 'hyp') {
    const big = Math.max(c.a, c.b);
    if (g >= c.hi) return { empty: true, note: `הדרך הישרה קצרה יותר מהדרך דרך שני הניצבים, שהיא [[${c.a} + ${c.b} = ${c.hi}]]` };
    if (g <= big) return { msg: `היתר ארוך מכל ניצב, ו-[[${g}]] ${g === big ? 'הוא בדיוק אורך הניצב הארוך' : `קצר מהניצב [[${big}]]`}`, mark: { x: g } };
    return { ok: true };
  }
  if (g >= c.c) return { msg: `כל ניצב קצר מהיתר, ו-[[${g}]] ${g === c.c ? 'הוא בדיוק אורך היתר' : `ארוך מהיתר [[${c.c}]]`}`, mark: { x: g } };
  if (g <= c.lo) return { empty: true, note: `שני הניצבים יחד ארוכים מהיתר [[${c.c}]], וכאן [[${c.a} + ${g} = ${c.a + g}]]` };
  return { ok: true };
}
/** the place of the exact length's number, in the row of the guess (its circle has a radius of 9): beside the circle when the two are close */
export const exactAt = (e, g) => (Math.abs(e - g) >= 23 ? e : e < g ? g - 23 : g + 23);
/** the line of the end (Fable): how far the guess was */
export const farLine = (c, g) => (eq(g, c.ans) ? 'הניחוש שלכם היה בדיוק התשובה' : `הניחוש שלכם היה רחוק [[${Math.abs(g - c.ans)}]] מהתשובה`);

export function makeCard(r, base, key) {
  const c = { ...base }, [R, p, q] = shuffle(r, pick(r, SETS).split('')), hyp = c.kind === 'hyp', [x, y] = r() < 0.5 ? [c.a, c.b] : [c.b, c.a];
  // legs of the drawing: rp = x, rq = y (hyp); rp = the given leg (leg)
  const legs = hyp ? [x, y] : [c.a, c.b], miss = hyp ? side(p, q) : side(R, q), missId = hyp ? sideId(p, q) : sideId(R, q), [min, max] = pick(r, windowsOf(c));
  const marks = hyp ? { rp: { value: String(x) }, rq: { value: String(y) }, pq: { ask: String(c.ans) } } : { rp: { value: String(c.a) }, pq: { value: String(c.c) }, rq: { ask: String(c.ans) } };
  const given = hyp ? [[side(R, p), x], [side(R, q), y]] : [[side(R, p), c.a], [side(p, q), c.c]], word = hyp ? 'היתר' : 'הניצב';
  // "הצגת התשובה": one possible guess that is not the exact length
  const fair = span(c.lo + 1, c.hi - 1).filter((v) => v > min && v < max && Math.abs(v - c.ans) >= Math.min(2, (c.hi - c.lo) / 4));
  const m2 = (v) => {
    if (v <= 0) return 'אורך הוא מספר גדול מ-[[0]]';
    if (hyp) {
      if (eq(v, c.a + c.b)) return 'חיברתם את האורכים. במשפט פיתגורס מחברים את הריבועים שלהם';
      if (eq(v, c.c * c.c)) return `[[${c.c * c.c}]] הוא הריבוע של היתר. עכשיו מוציאים שורש`;
      return v <= Math.max(c.a, c.b) || v >= c.hi ? `האורך צריך להיות בתחום הצבוע, בין [[${c.lo}]] ל-[[${c.hi}]]` : 'הריבוע של היתר שווה לסכום ריבועי הניצבים';
    }
    if (eq(v, c.c - c.a)) return 'חיסרתם את האורכים. במשפט פיתגורס מחסרים את הריבועים שלהם';
    if (eq(v, c.b * c.b)) return `[[${c.b * c.b}]] הוא הריבוע של הניצב. עכשיו מוציאים שורש`;
    return v >= c.c || v <= c.lo ? `האורך צריך להיות בתחום הצבוע, בין [[${c.lo}]] ל-[[${c.hi}]]` : 'הריבוע של הניצב שווה לריבוע היתר פחות ריבוע הניצב הנתון';
  };
  return {
    ...c, key, min, max, miss, missId, sig: `${c.kind}${c.a}-${c.c}`,
    fig: rightFig({ r: R, p, q, legs, turn: pick(r, turnsFor(...legs)), marks }),
    figLabel: `משולש עם זווית ישרה ב-${R}. ${given.map(([n, v]) => `${n} שווה ${v}`).join(', ')}, ו-${miss} חסרה`,
    text: `במשולש [[${[R, p, q].sort().join('')}]] הזווית הישרה ב-[[${R}]], ונתון: ${given.map(([n, v]) => `[[${n} = ${v}]]`).join(' ו-')} (בס"מ)`,
    ask1: `נחשו בלי לחשב: מה האורך של ${word} [[${miss}]]? סמנו את הניחוש על הציר`,
    line: { min, max, step: STEP, ends: 1, dots: 'full', parts: 'none', nudge: true },
    sample: pick(r, fair), solved1: `האורך הוא בין [[${c.lo}]] ל-[[${c.hi}]]`,
    rows2: [{ name: word, unit: CM }], check2: (vals) => checkBoxes([c.ans], vals, (i, v) => m2(v), ['אורך']),
    // the helper "מוסיפים משוואה" of the exact length (board #233): src/components/eqbox/pyth-core.js
    eqSpec: { kind: c.kind, known: hyp ? [x, y] : [c.a, c.c], what: `${word} [[${miss}]]`, name: miss },
    solved2: [hyp ? `[[${x}^2 + ${y}^2 = x^2]]` : `[[x^2 + ${c.a}^2 = ${c.c}^2]]`, `${word}: [[${miss} = ${c.ans}]] ${CM}`],
  };
}
export const answer1 = (it) => points(it.sample);
export const makeDeck = (r = Math.random) => deckOf(r, noRepeat(bag(r, CARDS)), makeCard, 'gl');
