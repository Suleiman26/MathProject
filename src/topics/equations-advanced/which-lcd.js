/* "מה המכנה המשותף?" (qtypes ea-5-3-f), chapter 5 "ריבועית עם מכנה", unit "שני שברים", tab "תרגול נוסף" (batch M1; plan-match.md +
   Fable's review). Five equations, four boxes = simplest common denominators around one p = ±1..±6 (written here for p = 3):
     always (x − 3)(x + 3), (x − 3)², x − 3; the fourth is 2(x − 3) or x(x − 3), 1 : 1.
   Why (x − 3)² is there in EVERY round (Fable asked for half of them): without it the one extra sign in a denominator (a 2, a
   lone x, a 9) names the box, a whole round without factoring. With it x² − 9 and x² − 6x + 9 both show a 9; 1–3 cards of
   five are of that box.
   Every fraction is reduced (else its simplest denominator is another one); the equation has a real solution that is allowed.
   At least 3 of 5 cards have a denominator to factor or the same one twice, and on at least 3 a NUMERATOR shows the sign of
   another box (x, 2, 2x, 9, x + 3). Two kinds of reason: not a common denominator → what is missing in the chosen box;
   common but too big → what is not needed. Pure logic, no React. Tests: node --test src/topics/equations-advanced/which-lcd.test.mjs */
import { ri, pick, shuffle, wpick, mulPoly, addPoly, valAt, lin } from './more-kit.js';
import { roundOf, matchDeck } from './match-kit.js';
import { splitBoxes, MATCH_NOTE } from '../../components/sort/sort-core.js';

export const TEXT = {
  title: 'מה המכנה המשותף?',
  label: 'מיון המשוואות',
  ask: `מה המכנה המשותף הפשוט ביותר של כל משוואה?`,
  hint: MATCH_NOTE,
  lesson: 'מפרקים כל מכנה לגורמים. גורם שמופיע בשני המכנים לוקחים רק פעם אחת, וגורם בריבוע לוקחים בריבוע',
};
/* a denominator = how many times each factor is in it: t = 2, x, l = x − p, m = x + p */
const DEN = { T: { t: 1 }, X: { x: 1 }, L: { l: 1 }, M: { m: 1 }, TL: { t: 1, l: 1 }, XL: { x: 1, l: 1 }, D: { l: 1, m: 1 }, S: { l: 2 } };
const FS = ['t', 'x', 'l', 'm'];
export const BOX = { TWO: DEN.TL, X: DEN.XL, DIF: DEN.D, SQ: DEN.S, ONE: DEN.L };
const facText = (p) => ({ t: '2', x: 'x', l: lin(-p), m: lin(p) });
const facPoly = (p) => ({ t: [2], x: [1, 0], l: [1, -p], m: [1, p] });
const polyOf = (d, p) => FS.reduce((q, f) => { for (let i = 0; i < (d[f] || 0); i++) q = mulPoly(q, facPoly(p)[f]); return q; }, [1]);
export function denText(id, p) {
  const n = p * p, x = (c) => `${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}x`;
  return { T: '2', X: 'x', L: lin(-p), M: lin(p), TL: `2x ${p > 0 ? '-' : '+'} ${2 * Math.abs(p)}`, XL: `x^2 ${x(-p)}`, D: `x^2 - ${n}`, S: `x^2 ${x(-2 * p)} + ${n}` }[id];
}
export function boxText(id, p) {
  const l = `(${lin(-p)})`, m = `(${lin(p)})`;
  return { TWO: `2${l}`, X: `x${l}`, DIF: p > 0 ? `${l}${m}` : `${m}${l}`, SQ: `${l}^2`, ONE: lin(-p) }[id];
}
const FACTORED = ['TL', 'XL', 'D', 'S'];                 // denominators that must be factored first
/** the pairs of denominators of a box */
export const PAIRS = {
  TWO: [['L', 'TL'], ['TL', 'L'], ['T', 'L'], ['TL', 'T']],
  X: [['X', 'L'], ['XL', 'X'], ['XL', 'L']],
  DIF: [['L', 'M'], ['D', 'L'], ['D', 'M']],
  SQ: [['S', 'L'], ['L', 'S'], ['S', 'L']],
  ONE: [['L', 'L'], ['L', 'L'], ['L']],
};
const isWork = (dens) => dens.some((d) => FACTORED.includes(d)) || (dens.length === 2 && dens[0] === dens[1]);
/* the numerators: text, coefficients, the boxes whose sign it shows */
const NUM = (p) => ({
  x: { math: 'x', c: [1, 0], sign: ['X'] }, two: { math: '2', c: [2], sign: ['TWO'] }, twoX: { math: '2x', c: [2, 0], sign: ['TWO', 'X'] },
  nine: { math: String(p * p), c: [p * p], sign: ['DIF', 'SQ'] }, m: { math: lin(p), c: [1, p], sign: ['DIF'] },
});
/** may this numerator stand over this denominator (nothing to cancel)? */
export function reduced(c, den) {
  const d = DEN[den], zero = (x) => valAt(c, x) === 0;
  return (p) => !(d.t && c.every((v) => v % 2 === 0)) && !(d.x && zero(0)) && !(d.l && zero(p)) && !(d.m && zero(-p));
}
/** numerator · what is missing in its denominator, over the box: the equation without fractions, as coefficients */
function cleared(sides, box, p) {
  const rest = (den) => polyOf(Object.fromEntries(FS.map((f) => [f, (BOX[box][f] || 0) - (DEN[den][f] || 0)])), p);
  const L = polyOf(BOX[box], p);
  return sides.reduce((acc, t) => addPoly(acc, mulPoly(t.c, t.den ? rest(t.den) : L), t.s), [0]);
}
/** a real solution that no denominator forbids */
export function solvable(coefs, bad) {
  const c = [...coefs]; while (c.length && !c[0]) c.shift();
  if (c.length < 2 || c.length > 3) return false;
  const [a, b, k] = c.length === 3 ? c : [0, ...c];
  const xs = a ? (b * b - 4 * a * k < 0 ? [] : [-1, 1].map((s) => (-b + s * Math.sqrt(b * b - 4 * a * k)) / (2 * a))) : [-k / b];
  return xs.some((x) => bad.every((v) => Math.abs(v - x) > 1e-9));
}
const SHAPES = ['sum', 'sum', 'eq', 'minus'];
export function card(box, dens, nums, shape, k, p) {
  const f = (i) => `{${nums[i].math}|${denText(dens[i], p)}}`, t = (i, s) => ({ c: nums[i].c, den: dens[i], s });
  const [math, sides] = dens.length === 1 ? [`${f(0)} + ${k} = x`, [t(0, 1), { c: [k], s: 1 }, { c: [1, 0], s: -1 }]]
    : shape === 'eq' ? [`${f(0)} = ${f(1)} + ${k}`, [t(0, 1), t(1, -1), { c: [k], s: -1 }]]
      : [`${f(0)} ${shape === 'minus' ? '-' : '+'} ${f(1)} = ${k}`, [t(0, 1), t(1, shape === 'minus' ? -1 : 1), { c: [k], s: -1 }]];
  const hard = dens.find((d) => FACTORED.includes(d));
  const note = hard ? `[[${denText(hard, p)} = ${boxText({ TL: 'TWO', XL: 'X', D: 'DIF', S: 'SQ' }[hard], p)}]]`
    : dens.length === 1 ? 'יש רק מכנה אחד' : dens[0] === dens[1] ? 'אותו מכנה פעמיים' : 'אין גורם משותף למכנים';
  return { box, dens, p, math, sides, note, work: isWork(dens), nums };
}
/** the numerator shows the sign of another box that is on the screen, and not the sign of its own */
const decoy = (n, box, boxes) => !n.sign.includes(box) && n.sign.some((b) => boxes.includes(b));
function deal1(r, box, p, boxes, used) {
  const N = NUM(p), decoys = Object.values(N).filter((n) => decoy(n, box, boxes) && n.math !== '1');   // p = ±1: a 9 that is a plain 1 shows nothing
  const plain = [3, 4, 5, 7, 8].map((v) => ({ math: String(v), c: [v], sign: [] }));
  const bad = [p, ...(box === 'DIF' ? [-p] : []), ...(box === 'X' ? [0] : [])];
  for (let t = 0; t < 400; t++) {
    const free = PAIRS[box].filter((d) => used.filter((u) => u === String(d)).length < 1);
    const dens = pick(r, free.length ? free : PAIRS[box]);
    const nums = dens.map((d) => pick(r, (r() < 0.55 ? decoys : plain).filter((n) => reduced(n.c, d)(p))));
    if (nums.some((n) => !n) || (dens.length === 2 && nums[0].math === nums[1].math)) continue;
    const c = card(box, dens, nums, pick(r, SHAPES), ri(r, 1, 6), p);
    if (dens[0] === dens[1] && c.math.includes('} - {') && r() < 0.5) continue;
    if (solvable(cleared(c.sides, box, p), bad)) { used.push(String(dens)); return c; }
  }
  return null;
}
const decoyed = (c, boxes) => c.nums.some((n) => decoy(n, c.box, boxes) && n.math !== '1');
export function make(r = Math.random) {
  for (;;) {
    const p = pick(r, [-1, 1]) * ri(r, 1, 6), boxes = shuffle(r, [pick(r, ['TWO', 'X']), 'DIF', 'SQ', 'ONE']);
    const sq = wpick(r, [[1, 3], [2, 5], [3, 2]]), n = splitBoxes(r, boxes, 5);
    if (n.SQ !== sq) continue;
    const cards = boxes.flatMap((b) => { const used = []; return Array.from({ length: n[b] }, () => deal1(r, b, p, boxes, used)); });
    if (cards.some((c) => !c) || new Set(cards.map((c) => c.math)).size < 5) continue;
    if (cards.filter((c) => c.work).length < 3 || cards.filter((c) => decoyed(c, boxes)).length < 3) continue;
    return roundOf(r, { p, boxes }, cards);
  }
}
/** Sulaiman's equations 2/(x − 3) + 5/(2x − 6) = 1 and 3/x + 1/(x − 1) = 2, each with its neighbours */
const num = (v, p) => NUM(p)[v] || { math: String(v), c: [v], sign: [] };
const c1 = (p) => (box, dens, nums, shape, k) => card(box, dens, nums.map((v) => num(v, p)), shape, k, p);
const A = c1(3), B = c1(1);
export const FIRST = [
  roundOf(null, { p: 3, boxes: ['TWO', 'DIF', 'SQ', 'ONE'] }, [
    A('DIF', ['L', 'M'], [1, 1], 'sum', 1), A('TWO', ['L', 'TL'], ['two', 5], 'sum', 1), A('SQ', ['S', 'L'], ['two', 'nine'], 'sum', 1),
    A('ONE', ['L', 'L'], ['x', 'two'], 'eq', 4), A('DIF', ['D', 'L'], [8, 'x'], 'sum', 2),
  ]),
  roundOf(null, { p: 1, boxes: ['X', 'DIF', 'SQ', 'ONE'] }, [
    B('X', ['X', 'L'], [3, 1], 'sum', 2), B('SQ', ['L', 'S'], ['x', 5], 'sum', 3), B('X', ['XL', 'L'], ['m', 4], 'sum', 1),
    B('DIF', ['D', 'M'], ['x', 5], 'sum', 1), B('ONE', ['L', 'L'], ['m', 'x'], 'sum', 5),
  ]),
];

export function why(c, said) {
  const F = facText(c.p), need = BOX[c.box], has = BOX[said];
  const f = [...FS].sort((a, b) => (a === 'l') - (b === 'l')).find((q) => (need[q] || 0) > (has[q] || 0));
  if (!f) {
    const extra = FS.find((q) => (has[q] || 0) > 0 && !need[q]);
    return `זה מכנה משותף, אבל לא הפשוט ביותר: ${extra ? `הגורם [[${F[extra]}]] לא מופיע באף מכנה` : c.dens.length === 1 ? 'במשוואה יש רק מכנה אחד' : 'שני המכנים שווים, ואין צורך לכפול אותם'}`;
  }
  const den = c.dens.find((d) => (DEN[d][f] || 0) > (has[f] || 0));
  if (den === 'S') return `פרקו את [[${denText('S', c.p)}]] לגורמים: הגורם [[${F.l}]] מופיע שם פעמיים, ובמכנה שבחרתם רק פעם אחת`;
  if (FACTORED.includes(den)) return `פרקו את [[${denText(den, c.p)}]] לגורמים: מופיע שם גם [[${F[f]}]], והוא חסר במכנה שבחרתם`;
  return `גם [[${F[f]}]] הוא מכנה במשוואה, והוא חסר במכנה שבחרתם`;
}
export const spec = (it) => ({ cards: it.cards, boxes: it.boxes.map((id) => ({ id, title: `[[${boxText(id, it.p)}]]` })), why, layout: 'stack' });
export const makeDeck = (r = Math.random) => matchDeck(FIRST, make, r);
