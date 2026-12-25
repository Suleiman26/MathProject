/* qtype tri-3-3-i "צלע, היקף ושטח": two sides of a right triangle → the third, then the perimeter, then the area (one question at a time). */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { checkBoxes } from '../../statistics/num-check.js';
import { SETS, TRIPLES, CLEAR_TRIPLES, SAY, areaMsg, rightFig, side, sideId, turnsFor } from './right.js';

export const TEXT = {
  title: 'צלע, היקף ושטח', label1: '1. הצלע החסרה', label2: '2. ההיקף', label3: '3. השטח',
  lesson: 'קודם משלימים את הצלע החסרה. ההיקף הוא סכום שלוש הצלעות, והשטח הוא מכפלת הניצבים חלקי [[2]]',
};
const CM = 'ס"מ', CM2 = 'סמ"ר';
const eq = (a, b) => Math.abs(a - b) < 1e-6;
/** kind 'hyp' = both legs are given; 'leg' = the hypotenuse and a leg */
export function makeCard(r, kind, key) {
  const L = pick(r, SETS).split(''), [R, p, q] = shuffle(r, L), name = L.join('');
  const triple = pick(r, kind === 'hyp' ? TRIPLES : CLEAR_TRIPLES), legs = shuffle(r, triple.slice(0, 2)), c = triple[2], [a, b] = legs;
  const ans = kind === 'hyp' ? c : b, miss = kind === 'hyp' ? side(p, q) : side(R, q), P = a + b + c, S = (a * b) / 2;
  const fig = rightFig({ r: R, p, q, legs, turn: pick(r, turnsFor(a, b)),
    marks: { rp: { value: String(a) }, rq: { value: String(b) }, pq: { value: String(c) } } });
  const given = kind === 'hyp' ? [[side(R, p), a], [side(R, q), b]] : [[side(R, p), a], [side(p, q), c]];
  const m1 = (v) => {
    if (v <= 0) return SAY.positive;
    if (kind === 'hyp') {
      if (eq(v, a + b)) return 'חיברתם את האורכים. במשפט פיתגורס מחברים את הריבועים שלהם';
      if (eq(v, c * c)) return `[[${c * c}]] הוא הריבוע של הצלע החסרה. עכשיו מוציאים שורש`;
      if (v <= Math.max(a, b)) return `הצלע החסרה היא היתר, ולכן היא ארוכה מ-[[${Math.max(a, b)}]]`;
      return 'הצלע החסרה היא היתר: הריבוע שלה שווה לסכום ריבועי הניצבים';
    }
    if (eq(v, b * b)) return `[[${b * b}]] הוא הריבוע של הצלע החסרה. עכשיו מוציאים שורש`;
    if (v >= c) return `[[${c}]] הוא היתר, ולכן הוא ארוך מהצלע החסרה`;
    if (eq(v, c - a)) return 'חיסרתם את האורכים. במשפט פיתגורס מחסרים את הריבועים שלהם';
    return 'הצלע החסרה היא ניצב: הריבוע שלה שווה לריבוע היתר פחות ריבוע הניצב הנתון';
  };
  const mP = (v) => {
    if (v <= 0) return SAY.positive;
    if ([a + b, a + c, b + c].some((x) => eq(v, x))) return 'חיברתם רק שתי צלעות, ולמשולש יש שלוש';
    if (eq(v, S)) return `זה השטח. ${SAY.perim}`;
    return SAY.perim;
  };
  return {
    key, kind, fig, ans, P, S, missId: sideId(miss[0], miss[1]), miss,
    text: `במשולש [[${name}]] הזווית הישרה ב-[[${R}]], ונתון: ${given.map(([n, v]) => `[[${n} = ${v}]]`).join(' ו-')} (בס"מ)`,
    check1: (vals) => checkBoxes([ans], vals, (i, v) => m1(v), ['אורך של הצלע']),
    check2: (vals) => checkBoxes([P], vals, (i, v) => mP(v), ['היקף']),
    check3: (vals) => checkBoxes([S], vals, (i, v) => areaMsg(v, [a, b, c]), ['שטח']),
    rows1: [{ name: 'האורך', unit: CM }], rows2: [{ name: 'ההיקף', unit: CM }], rows3: [{ name: 'השטח', unit: CM2 }],
    // the helper "מוסיפים משוואה" of the missing side (board #231): src/components/eqbox/pyth-core.js
    eqSpec: { kind, known: kind === 'hyp' ? [a, b] : [a, c], what: 'הצלע החסרה', name: miss },
    ask2: `מצאו את היקף המשולש [[${name}]]`, ask3: `מצאו את שטח המשולש [[${name}]]`,
    solved1: [kind === 'hyp' ? `[[${a}^2 + ${b}^2 = x^2]]` : `[[x^2 + ${a}^2 = ${c}^2]]`, `הצלע החסרה: [[${miss} = ${ans}]] ${CM}`],
    solved2: [`היקף המשולש [[${name}]] הוא [[${a} + ${b} + ${c} = ${P}]] ${CM}`],
    solved3: [`שטח המשולש [[${name}]] הוא [[{${a} * ${b}|2} = ${S}]] ${CM2}`],
    figLabel: `משולש ${name} עם זווית ישרה ב-${R}. ${given.map(([n, v]) => `${n} שווה ${v}`).join(', ')}, ו-${miss} חסרה`,
    sig: `${kind}${kind === 'hyp' ? triple : `${a}-${c}`}`,
  };
}
export const KINDS = ['hyp', 'leg'];
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'sp');
