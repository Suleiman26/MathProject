/* qtype tri-3-11-h "היקף נתון": an equilateral triangle, its side is an expression in x, its perimeter is given → the equation with brackets,
   x, and the side. The live exercise compares one side with a number, without the perimeter. */
import { deckOf, pick, ri } from '../../equations-advanced/more-kit.js';
import { SETS } from './right.js';
import { sidesOf, triFig, turnsOf } from './a2-kit.js';
import { POSITIVE, boxes, cm, fromExpr, inFig, lin, pickOf } from './a4-kit.js';

export const TEXT = {
  title: 'היקף נתון', label2: '2. אורך הצלע', row: 'אורך הצלע',
  lesson: 'במשולש שווה צלעות ההיקף הוא [[3]] פעמים הצלע. מכפילים ב-[[3]] את כל הביטוי, ולכן כותבים אותו בסוגריים',
};
function numbers(r) {
  for (;;) {
    const x = ri(r, 2, 12), k = pick(r, [1, 2, 2, 3, 3, 4]), c = ri(r, -9, 9), s = k * x + c;
    if (c && s >= 4 && s <= 30 && s !== x) return { x, k, c, s };
  }
}
export function makeCard(r, kind, key) {
  const names = pick(r, SETS).split(''), S = sidesOf(names), { x, k, c, s } = numbers(r), on = pick(r, S), e = lin(k, c), P = 3 * s;
  const angs = Object.fromEntries(names.map((n) => [n, 60]));
  const fig = triFig({ names, angs, turn: pick(r, turnsOf(names, angs)), equal: S, lens: Object.fromEntries(S.map((n) => [n, s])) });
  for (const d of fig.sides) if (d.a + d.b === on) { delete d.value; Object.assign(d, inFig(e)); }
  // 3 sides or 2 × the whole expression in brackets or not; the fourth has neither
  const right = `3(${e}) = ${P}`;
  const pk = pickOf(r, right, {
    [`2(${e}) = ${P}`]: 'במשוואה הזאת יש רק שתי צלעות, ובהיקף של משולש יש שלוש',
    [`${lin(3 * k, c)} = ${P}`]: `כאן רק [[${lin(k)}]] נכפל ב-[[3]], אבל צריך להכפיל את כל הצלע, גם את המספר שבביטוי`,
    [`${e} = ${P}`]: `[[${P}]] הוא האורך של שלוש צלעות יחד, לא של צלע אחת`,
  });
  return {
    key, kind, names, x, k, c, s, P, on, fig, equation: right, pick: pk, sig: `${k},${c},${x}`,
    text: `המשולש [[${names.join('')}]] הוא שווה צלעות. אורך הצלע [[${on}]] הוא [[${e}]] (בס"מ), וההיקף הוא ${cm(P)}. מה אורך הצלע?`,
    veil: (how) => Object.fromEntries(S.map((n) => [`s:${n}`, n === on ? (how ? { show: String(s) } : '') : how || 'hide'])),
    check: (vals) => boxes([s], vals, (i, v) => {
      if (v <= 0) return POSITIVE;
      if (v === P) return `[[${P}]] הוא ההיקף, ומחפשים צלע אחת`;
      if (v === 2 * s) return 'זה האורך של שתי צלעות יחד, ומחפשים צלע אחת';
      return fromExpr(v, x, k, c) || `עם צלע של ${cm(Math.round(v * 100) / 100)} ההיקף הוא ${cm(Math.round(300 * v) / 100)}, ולא ${cm(P)}`;
    }, ['אורך']),
    solved: `אורך הצלע הוא ${cm(s)}`, line: `${s} + ${s} + ${s} = ${P}`,
    figLabel: `משולש שווה צלעות ${names.join('')}. הצלע ${on} מסומנת ${inFig(e).expr}`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, () => 'one', makeCard, 'sp');
