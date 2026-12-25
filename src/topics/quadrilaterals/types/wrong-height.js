/* qtype qd-4-2-b "מצאו את הטעות": a student's solution for the area of a parallelogram, three lines, exactly one of them wrong. Tap it, then
   type the right area. The slanted side in the height's place (Sulaiman's mistake) stands in line 1 (the formula) or in line 2 (the numbers);
   the wrong line is 1, 2 or 3 equally often, on the first card too (lineDeck). Pure, no React. Screen: ./WrongHeight.jsx */
import { pick, lineDeck, LINE_TEXT } from '../../equations-advanced/more-kit.js';
import { para, withSides, height, checkNums, fitH, issues } from './qd-kit.js';
import { cm2, heightClear } from './measures.js';
import { mistake } from '../../../components/geo/story-core.js';

export const TEXT = {
  title: 'מצאו את הטעות',
  lesson: 'שטח מקבילית הוא הבסיס כפול הגובה לאותו בסיס, והצלע הנטויה אינה גובה',
};
export const H = 168;
/** the kinds: the line of the mistake + what the student did */
export const LINES = { 1: { '1side': 1, '1half': 1 }, 2: { '2side': 1, '2base': 1 }, 3: { '3sum': 1, '3times': 1 } };

/** b = the base (lying), h = the height to it, a = the slanted side */
export function figOf({ a, b, h }, lean) {
  for (const [from, side, slanted] of [['D', 'BC', 'AB'], ['A', 'BC', 'CD'], ['B', 'AD', 'CD'], ['C', 'AD', 'AB']]) {
    const f = height(withSides(para({ ab: a, bc: b, h, lean }, { marks: 'none' }), { BC: b, [slanted]: a }), from, side, { value: h });
    f.hide = Object.keys(f.points);
    const H0 = fitH(f, H);
    if (!issues(f, H0).length && heightClear(f, H0, from, '_H', side)) return f;
  }
  return null;
}
/** a wrong product a student really writes: the neighbour in the table (7 · 6 = 48 → 49), or a ten that was not carried (12 · 7 = 74) */
export function slip(r, b, h) {
  const P = b * h;
  if (b <= 9 && h <= 9) return b >= 6 && h >= 4 ? P + pick(r, [b, -b]) : null;
  return b > 10 && (b % 10) * h >= 10 ? P - 10 : null;
}
const nums = (r) => { for (;;) { const b = pick(r, [6, 7, 8, 9, 10, 11, 12, 13, 14, 15]), a = pick(r, [5, 6, 7, 8, 9, 10, 11, 12]), h = pick(r, [3, 4, 5, 6, 7, 8, 9, 10]); if (h < a && h !== b && a !== b) return { a, b, h }; } };

const WHY = {
  '1side': 'הצלע הנטויה [[a]] אינה הגובה. הנוסחה היא הבסיס כפול הגובה אליו',
  '1half': 'מחלקים ב-[[2]] בשטח של משולש. במקבילית לא מחלקים',
  '2side': 'הנוסחה נכונה, אבל במקום הגובה הוצבה הצלע הנטויה',
  '2base': 'הנוסחה נכונה, אבל במקום הבסיס הוצבה הצלע הנטויה',
  '3sum': 'ההצבה נכונה, אבל כאן חיברו את המספרים במקום לכפול אותם',
  '3times': 'ההצבה נכונה, אבל תוצאת הכפל לא',
};
export function solution(kind, { a, b, h }, wrong) {
  switch (kind) {
    case '1side': return ['S = a·b', `S = ${a}·${b}`, `S = ${a * b}`];
    case '1half': return ['S = {b·h|2}', `S = {${b}·${h}|2}`, `S = ${(b * h) / 2}`];
    case '2side': return ['S = b·h', `S = ${b}·${a}`, `S = ${a * b}`];
    case '2base': return ['S = b·h', `S = ${a}·${h}`, `S = ${a * h}`];
    case '3sum': return ['S = b·h', `S = ${b}·${h}`, `S = ${b + h}`];
    default: return ['S = b·h', `S = ${b}·${h}`, `S = ${wrong}`];
  }
}
export function makeCard(r, kind, key) {
  const his = kind === 'his'; if (his) kind = '2side';
  let x, fig, lean, w;
  do {
    x = his ? { a: 5, b: 8, h: 4 } : nums(r); lean = his || r() < 0.5 ? 1 : -1;
    w = slip(r, x.b, x.h);
    fig = (kind === '1half' && (x.b * x.h) % 2) || (kind === '3times' && !w) ? null : figOf(x, lean);
  } while (!fig);
  const { a, b, h } = x, S = b * h, lines = solution(kind, x, w), bad = Number(kind[0]), said = Number(lines[2].slice(4));
  const c = { key, kind, a, b, h, S, lines, bad, said, why: WHY[kind], fig, h0: fitH(fig, H), sig: `${a},${b},${h}`, answer: S };
  c.text = `במקבילית הבסיס הוא [[b = ${b}]], הגובה אליו [[h = ${h}]] והצלע הנטויה [[a = ${a}]] (בס"מ). תלמיד חישב את השטח, ובדיוק באחת השורות יש טעות. השורות שאחריה ממשיכות ממנה.`;
  c.figLabel = `מקבילית, הבסיס ${b} סנטימטרים, הגובה אליו ${h} סנטימטרים והצלע הנטויה ${a} סנטימטרים`;
  c.check = checkNums(c, 2, {
    answers: [S], names: [{ t: 'שטח', m: true }],
    msg: (i, v) => {
      if (v === said) return LINE_TEXT.same;
      if (v <= 0) return 'שטח גדול מ-[[0]]';
      return mistake(v, [
        [a * b, 'כפלתם צלע בצלע. הצלע הנטויה אינה הגובה'], [a * h, `הגובה [[${h}]] הוא הגובה לבסיס [[${b}]], לא לצלע [[${a}]]`],
        [S / 2, 'זה חצי מהשטח. במקבילית לא מחלקים ב-[[2]]'], [2 * (a + b), 'זה ההיקף. מחפשים את השטח'], [b + h, 'חיברתם את הבסיס והגובה, ולשטח כופלים'],
      ], 'שטח המקבילית הוא הבסיס כפול הגובה אליו');
    },
  });
  c.done = `[[${b} · ${h} = ${S}]], והשטח הוא ${cm2(S)}`;
  return c;
}
export const makeDeck = (r = Math.random) => lineDeck(r, LINES, makeCard, 'wh', { line: 2, card: (key) => makeCard(r, 'his', key) });
