/* qtype py-1-1-b "האם המשולש ישר-זווית?": three lengths in mixed order. The squares first (typed), then yes or no; only then the triangle
   is drawn, to scale. "No" cards: one side of a whole triple moved by 1 or 2, so that the drawn angle is at least 3° off 90°.
   Pure, no React. Test: node --test src/topics/pythagoras/types/is-right.test.mjs */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { checkBoxes, same } from '../../statistics/num-check.js';
import { onceCheck } from '../../statistics/once-check.js';
import { snugH } from '../../../components/geo/geo-core.js';
import { CM, RIGHT, onceMsgs } from './y1-kit.js';

export const TEXT = {
  title: `האם המשולש ${RIGHT}?`, labels: ['1. מחשבים ריבועים', '2. מחליטים'], ask: `האם המשולש ${RIGHT}?`,
  rows: ['סכום הריבועים של שתי הקצרות', 'הריבוע של הארוכה'],
  // the converse, as a plain sentence and not called a theorem (question to Sulaiman, his default)
  lesson: {
    yes: `אם סכום הריבועים של שתי הצלעות הקצרות שווה לריבוע של הצלע הארוכה, המשולש ${RIGHT}`,
    no: `אם סכום הריבועים של שתי הצלעות הקצרות לא שווה לריבוע של הצלע הארוכה, המשולש לא ${RIGHT}`,
  },
};
export const TRIPLES = [[3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25], [18, 24, 30], [21, 28, 35], [24, 32, 40], [5, 12, 13], [10, 24, 26],
  [15, 36, 39], [8, 15, 17], [16, 30, 34], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37]];
const up = (a, b) => a - b;
/** the angle opposite the longest side, in degrees */
export const topAngle = ([a, b, c]) => (Math.acos((a * a + b * b - c * c) / (2 * a * b)) * 180) / Math.PI;
/** every "no": [a, b, c] in order, from which triple. A real triangle, three different sides, clearly not a right angle */
export const NEAR = (() => {
  const out = new Map();
  TRIPLES.forEach((t, from) => [0, 1, 2].forEach((i) => [-2, -1, 1, 2].forEach((d) => {
    const s = t.map((x, k) => (k === i ? x + d : x)).sort(up), [a, b, c] = s;
    if (a < 3 || a === b || b === c || a + b <= c + 1 || a * a + b * b === c * c || Math.abs(topAngle(s) - 90) < 3) return;
    if (!out.has(String(s))) out.set(String(s), { s, from });
  })));
  return [...out.values()];
})();
export const KINDS = ['yes', 'no'];

/** the triangle, its longest side flat; no letters, the three lengths and the angle across from the longest side */
export function triFig([a, b, c], flip) {
  const x = (a * a + c * c - b * b) / (2 * c), y = Math.sqrt(a * a - x * x), k = flip ? -1 : 1, deg = topAngle([a, b, c]), right = Math.abs(deg - 90) < 1e-6;
  return {
    points: { P: [0, 0], Q: [k * c, 0], T: [k * x, y] }, hide: ['P', 'Q', 'T'], polys: [{ id: 't', pts: ['P', 'Q', 'T'] }],
    sides: [{ a: 'P', b: 'Q', value: String(c) }, { a: 'P', b: 'T', value: String(a) }, { a: 'Q', b: 'T', value: String(b) }],
    angles: [{ v: 'T', a: 'P', b: 'Q', ...(right ? { right: true } : { value: `≈${Math.round(deg)}°` }) }],
  };
}
export function makeCard(r, kind, key) {
  const yes = kind === 'yes', from = pick(r, TRIPLES), near = NEAR.filter((n) => String(TRIPLES[n.from]) === String(from));
  // a right triangle in whole numbers always has an even sum, so most "no" cards have one too: the parity says nothing
  const even = near.filter((n) => n.s.reduce((x, y) => x + y) % 2 === 0), s = yes ? from : pick(r, even.length && r() < 0.8 ? even : near).s, [a, b, c] = s, S = a * a + b * b, C = c * c, order = shuffle(r, s), fig = triFig(s, r() < 0.5), deg = Math.round(topAngle(s));
  const why = yes ? `שני המספרים שווים, [[${S}]], ולכן המשולש ${RIGHT}` : `[[${S}]] לא שווה ל-[[${C}]], ולכן המשולש לא ${RIGHT}. הזווית הגדולה שלו היא [[${deg}°]] בערך`;
  return {
    key, kind, s, order, S, C, deg, fig, h: snugH(fig), answers: [S, C], right: yes ? 'yes' : 'no', why, sig: `${kind}${s}`,
    text: `אורכי הצלעות של משולש הם [[${order[0]}]]\u00A0${CM}, [[${order[1]}]]\u00A0${CM} ו-[[${order[2]}]]\u00A0${CM}. האם המשולש ${RIGHT}?`,
    sticksLabel: `שלוש צלעות, האורכים ${order.join(', ')}`,
    figLabel: `המשולש בקנה מידה: ${yes ? 'יש בו זווית ישרה' : `הזווית הגדולה בו היא ${deg} מעלות בערך, אין בו זווית ישרה`}`,
    solved: [`${a}^2 + ${b}^2 = ${S}`, `${c}^2 = ${C}`],
  };
}
/** a wrong number in box i (0 the two short sides, 1 the longest). Names only the given sides and what was typed */
export function wrongMsg(it, i, v) {
  const [a, b, c] = it.s;
  if (v <= 0) return 'ריבוע של אורך הוא מספר גדול מ-[[0]]';
  if (i === 1) {
    if (same(v, 2 * c)) return `הריבוע של [[${c}]] הוא [[${c} * ${c}]], ולא [[${c} * 2]]`;
    if (same(v, c)) return 'זו הצלע עצמה. צריך את הריבוע שלה';
    if (same(v, a * a) || same(v, b * b)) return `זה הריבוע של צלע קצרה. הצלע הארוכה היא [[${c}]]`;
    if (same(v, it.S)) return 'זה סכום הריבועים של שתי הקצרות';
    return `כופלים את הצלע הארוכה, [[${c}]], בעצמה`;
  }
  if (same(v, a + b)) return 'חיברתם את הצלעות. צריך לחבר את הריבועים שלהן';
  if (same(v, 2 * a + 2 * b)) return `הריבוע של [[${a}]] הוא [[${a} * ${a}]], ולא [[${a} * 2]]`;
  if (same(v, (a + b) ** 2)) return 'קודם מעלים כל צלע בריבוע, ורק אחר כך מחברים';
  if (same(v, a * a + c * c) || same(v, b * b + c * c) || same(v, it.S + it.C)) return 'הצלע הארוכה עומדת לבדה. מחברים רק את הריבועים של שתי הקצרות';
  if (same(v, a * a) || same(v, b * b)) return 'זה הריבוע של צלע אחת. צריך גם את הריבוע של הצלע הקצרה השנייה';
  if (same(v, it.C)) return 'זה הריבוע של הצלע הארוכה. כאן מחברים את הריבועים של שתי הקצרות';
  return `מעלים בריבוע את [[${a}]] ואת [[${b}]], ומחברים`;
}
export const check = (it, vals) => onceCheck(it, 'sq', vals, (x) => onceMsgs(checkBoxes(it.answers, x, (i, v) => wrongMsg(it, i, v), ['סכום', 'ריבוע של הארוכה'])));
export function makeDeck(r = Math.random) {
  const next = bag(r, [...KINDS, ...KINDS]);
  let run = [];                                          // never more than two of a kind in a row
  const draw = () => { let k = next(); if (run.length === 2 && run.every((x) => x === k)) k = k === 'yes' ? 'no' : 'yes'; run = [...run, k].slice(-2); return k; };
  return deckOf(r, draw, makeCard, 'ir');
}
