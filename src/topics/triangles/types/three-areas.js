/* qtype tri-3-2-e "שלושה משולשים, שטח אחד": two sliders set the legs of a right triangle; three different ones with the same area.
   The area is never on the screen before a check. Pure, no React. */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { SETS, side } from './right.js';
import { W, noRepeat, ring, square, text } from './b5-kit.js';

export const MIN = 2, MAX = 20;
export const TEXT = {
  title: 'שלושה משולשים, שטח אחד', labels: ['1. משולש ראשון', '2. משולש שני', '3. משולש שלישי'], empty: 'עוד לא נמצא',
  lesson: 'השטח של משולש ישר זווית תלוי רק במכפלת הניצבים. לכן משולשים שונים מאוד יכולים להיות שווים בשטח',
};
/** the pairs of whole legs with the area S, short leg first */
export const pairsOf = (S) => { const out = []; for (let a = MIN; a <= MAX; a++) for (let b = a; b <= MAX; b++) if (a * b === 2 * S) out.push([a, b]); return out; };
export const AREAS = Array.from({ length: 200 }, (_, i) => i + 1).filter((S) => pairsOf(S).length >= 3);
export const sameLegs = (p, q) => (p[0] === q[0] && p[1] === q[1]) || (p[0] === q[1] && p[1] === q[0]);
const isFound = (found, a, b) => found.some((f) => sameLegs(f, [a, b]));

/** found = the legs of the steps before, [[a, b], …] */
export function judge(it, found, { a, b }) {
  if (a * b === 2 * it.S) return isFound(found, a, b) ? { empty: true, note: `זה אותו משולש: הניצבים [[${a}]] ו-[[${b}]] כבר ברשימה` } : { ok: true };
  if (a * b === it.S) return { msg: `המכפלה היא [[${it.S}]], והשטח הוא חצי ממנה` };
  return { msg: `השטח כאן הוא [[${(a * b) / 2}]], לא [[${it.S}]]` };
}
/** what "הצגת התשובה" shows: a triangle that is not on the list yet */
export const nextOf = (it, found) => { const [a, b] = it.order.find((p) => !isFound(found, p[0], p[1])); return { a, b }; };

const U = 8.5, TOP = 26, LOW = 28, SIDE = (W - MAX * U) / 2;
export const H = Math.round(MAX * U + TOP + LOW);
/** one scale for all legs; the right angle stays where it is */
export function scene(it, [a, b], { was = null, over = false } = {}) {
  const d = it.flip ? -1 : 1, x0 = it.flip ? W - SIDE : SIDE, y0 = H - LOW, R = [x0, y0], at = (p, q) => [[x0 + d * p * U, y0], [x0, y0 - q * U]], [X, Y] = at(a, b);
  const t = was && at(was.a, was.b);
  return {
    h: H, fills: [{ pts: [R, X, Y], ok: over }], marks: [square(R, X, Y)],
    lines: [...(t ? ring([R, ...t], 'was') : []), ...ring([R, X, Y], 'main', { ok: over })],
    texts: [text(x0 - d * 13, y0 + 13, it.l[0], 'letter'), text(X[0] + d * 14, y0, it.l[1], 'letter'), text(x0, Y[1] - 13, it.l[2], 'letter'),
      text((x0 + X[0]) / 2, y0 + 14, Math.round(a)), text(x0 - d * 15, (y0 + Y[1]) / 2 - (b < 3.2 ? 3 : 0), Math.round(b))],
  };
}
export const slidersOf = (it, start) => [['a', 1], ['b', 2]].map(([key, i], k) => ({ key, label: `הניצב ${side(it.l[0], it.l[i])}`, min: MIN, max: MAX, start: start[k] }));

export function makeCard(r, S, key) {
  const l = shuffle(r, pick(r, SETS).split('')), order = shuffle(r, pairsOf(S)).map((p) => shuffle(r, p));
  let start;
  // the first start: a triangle whose area is not near, and no leg of an answer in its place
  do start = [2, 3].map(() => 3 + Math.floor(r() * 16)); while (start[0] === start[1] || Math.abs(start[0] * start[1] - 2 * S) < S / 2 || start[0] * start[1] === S || order.some((p) => p.some((v) => start.includes(v))));
  const flip = r() < 0.5, name = [...l].sort().join('');
  return {
    key, S, l, flip, order, start, sig: `${S}`,
    text: `במשולש [[${name}]] הזווית [[∢${l[0]}]] ישרה. כוונו את הניצבים ומצאו שלושה משולשים שונים ששטחם [[${S}]] סמ"ר`,
    solved: [0, 1].map(() => `השטח הוא [[${S}]] סמ"ר`).concat(`בכל שלושת המשולשים מכפלת הניצבים היא [[${2 * S}]], פי [[2]] מהשטח`),
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, noRepeat(bag(r, AREAS)), makeCard, 'ta');
