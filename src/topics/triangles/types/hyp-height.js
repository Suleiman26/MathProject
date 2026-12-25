/* qtype tri-3-2-a "הגובה ליתר": one triangle, two ways to its area. Legs → the area → the height to the hypotenuse; or the hypotenuse and its
   height → the area → the leg that is missing. Multiples of 3-4-5: every height has at most one decimal. */
import { bag, deckOf, pick, ri, shuffle } from '../../equations-advanced/more-kit.js';
import { checkBoxes } from '../../statistics/num-check.js';
import { SETS, SAY, areaMsg, rightFig, turnsFor } from './right.js';

export const TEXT = {
  title: 'הגובה ליתר', note: 'הגובה ליתר יוצא מהזווית הישרה ומאונך ליתר',
  label1: '1. שטח המשולש',
  lesson: 'לאותו משולש יש שטח אחד: מכפלת הניצבים חלקי [[2]] שווה ליתר כפול הגובה ליתר, חלקי [[2]]',
};
const CM = 'ס"מ', CM2 = 'סמ"ר';
const eq = (a, b) => Math.abs(a - b) < 1e-6;
export const tenth = (v) => Math.round(v * 10) / 10;

/** kind 'h' = the height is asked · 'leg' = the hypotenuse, its height and the leg `a` are given, the leg `b` is asked */
export function makeCard(r, kind, key) {
  const [R, p, q] = shuffle(r, pick(r, SETS).split('')), k = ri(r, 1, 10), legs = shuffle(r, [3 * k, 4 * k]), [a, b] = legs;
  const c = 5 * k, h = tenth(2.4 * k), S = 6 * k * k, askH = kind === 'h';
  // the asked height is an `expr` (its one use here): an `ask` of the kit has no place for a wide number such as 14.4 beside an upright line
  const fig = rightFig({ r: R, p, q, legs, turn: pick(r, turnsFor(a, b, true)), altitude: true,
    marks: { rp: { value: String(a) }, rq: askH ? { value: String(b) } : { ask: String(b) }, pq: { value: String(c) }, rh: askH ? { expr: String(h) } : { value: String(h) } } });
  const id = askH ? `s:${['_H', R].sort().join('')}` : `s:${[R, q].sort().join('')}`, x = askH ? 'h' : 'x', ans = askH ? h : b, base = askH ? c : a;
  const mS = (v) => {
    if (askH) return areaMsg(v, [a, b, c]);
    if (v <= 0) return SAY.positive;
    if (eq(v, c * h)) return 'זו מכפלת היתר בגובה ליתר, והשטח הוא חצי ממנה';
    if (eq(v, a * c) || eq(v, a * c / 2)) return `הניצב [[${a}]] אינו מאונך ליתר. מה כן מאונך לו?`;
    if (eq(v, a * h) || eq(v, a * h / 2)) return `הגובה [[${h}]] מאונך ליתר, ולא לניצב [[${a}]]`;
    return 'השטח הוא היתר כפול הגובה ליתר, חלקי [[2]]';
  };
  const mX = (v) => {
    if (v <= 0) return SAY.positive;
    if (eq(v, S / base)) return `[[${base} * ${x}]] הוא פעמיים השטח, לא השטח`;
    if (askH) {
      if (eq(v, a) || eq(v, b)) return 'ניצב הוא גובה לניצב השני, לא ליתר';
      if (v > Math.min(a, b)) return `הגובה ליתר קצר משני הניצבים, ולכן הוא קטן מ-[[${Math.min(a, b)}]]`;
    } else {
      if (v >= c) return `[[${c}]] הוא היתר, ולכן הוא ארוך מכל ניצב`;
      if (eq(v, h)) return `[[${h}]] הוא הגובה ליתר, ומחפשים את הניצב השני`;
      if (eq(v, a)) return `[[${a}]] הוא הניצב הנתון, ומחפשים את הניצב השני`;
    }
    return `היעזרו בשטח שמצאתם: [[{${base} * ${x}|2} = ${S}]]`;
  };
  // the equation of step 2 (board #227): the same area, with the base and the length that is asked. Judged in every right triangle, not by its root
  const name = [R, p, q].sort().join(''), hyp = (t) => Math.hypot(t.a, t.b), area = (t) => (t.a * t.b) / 2, high = (t) => (t.a * t.b) / hyp(t), sides = askH ? [(t) => t.a, (t) => t.b, hyp] : [(t) => t.a, hyp, high];
  const equation = {
    standard: `${base}*${x}/2 = ${S}`, ask: askH ? `כתבו משוואה לשטח המשולש [[${name}]], ובה הגובה ליתר הוא [[h]]` : `כתבו משוואה לשטח המשולש [[${name}]], ובה הניצב השני הוא [[x]]`,
    spec: {
      at: [{ a, b }, { a: a + 1.3, b: b + 0.4 }, { a: a + 0.7, b: b + 2.9 }], letter: x, what: askH ? 'הגובה ליתר' : 'הניצב השני', where: 'בתרגיל', done: 'זו כבר תשובה, ולא משוואה. אם מצאתם את האורך, כתבו אותו בתיבת התשובה',
      x: askH ? high : (t) => t.b, known: [...sides, area, (t) => 2 * area(t), ...sides.map((f) => (t) => f(t) / 2)],
      wrong: [
        { x: (t) => area(t) / (askH ? hyp(t) : t.a), msg: `[[${base} * ${x}]] הוא פעמיים השטח, לא השטח` },
        ...(askH ? [(t) => t.a, (t) => t.b].map((f) => ({ x: f, msg: 'הגובה [[h]] מאונך ליתר, ולכן כופלים אותו ביתר ולא בניצב' })) : [{ x: high, msg: 'הניצב [[x]] מאונך לניצב הנתון, ולא ליתר' }]),
      ],
      rule: `השטח של המשולש [[${name}]] הוא [[${S}]] ${CM2}. כתבו שהוא שווה ${askH ? 'ליתר כפול הגובה ליתר, חלקי [[2]]' : 'למכפלת הניצבים חלקי [[2]]'}`,
    },
  };
  return {
    key, kind, k, fig, S, ans, partId: id, letter: x, name, eq: equation,
    text: askH ? `במשולש [[${name}]] נתונים הניצבים [[${a}]] ו-[[${b}]] והיתר [[${c}]] (בס"מ). מצאו את שטח המשולש [[${name}]], ואז את הגובה ליתר [[h]]`
      : `במשולש [[${name}]] נתונים היתר [[${c}]], הגובה ליתר [[${h}]] והניצב [[${a}]] (בס"מ). מצאו את שטח המשולש [[${name}]], ואז את הניצב השני [[x]]`,
    label2: askH ? '2. הגובה ליתר' : '2. הניצב השני',
    rows1: [{ name: 'השטח', unit: CM2 }], rows2: [{ name: askH ? 'הגובה' : 'הניצב', unit: CM }],
    check1: (vals) => checkBoxes([S], vals, (i, v) => mS(v), ['שטח']),
    check2: (vals) => checkBoxes([ans], vals, (i, v) => mX(v), [askH ? 'גובה' : 'ניצב']),
    solved1: askH ? `[[S = {${a} * ${b}|2} = ${S}]] ${CM2}` : `[[S = {${c} * ${h}|2} = ${S}]] ${CM2}`,
    solved2: [`משוואה לשטח: [[{${base} * ${x}|2} = ${S}]]`, `${askH ? 'הגובה ליתר' : 'הניצב השני'}: [[${x} = ${ans}]] ${CM}`],
    figLabel: `משולש ישר זווית והגובה ליתר. ניצב ${a}, ${askH ? `ניצב ${b}, יתר ${c}, הגובה h` : `יתר ${c}, גובה ${h}, הניצב השני x`}`,
    sig: askH ? `h${k}` : `leg${k}-${a}`,
  };
}
export const KINDS = ['h', 'leg'];
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'hh');
