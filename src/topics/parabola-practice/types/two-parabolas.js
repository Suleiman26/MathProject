/* "שתי פרבולות" (qtypes pp-11-1-d), chapter 11 "חקירה מלאה", tab "תרגול נוסף" (batch M2; plan-match.md + Fable's review).
   Two functions that differ by signs and four boxes: only the first · only the second · both · neither. Six fact cards.
   Roots p < q whole, not 0, same parity (whole vertex), not opposite, −6..6. The four versions of one function:
     ID   (x − p)(x − q)     NEG  −ID (same roots and axis)     REFL  ID at −x (same y intercept, same opening)
     ROT  REFL of NEG (nothing in common)
   The first function is any version, the second its NEG / REFL / ROT (2 : 2 : 1). A fact is a vertex, a pair of roots, the
   meeting with the y axis, the axis of symmetry or the opening of ONE version; its box is found by checking it on both.
   A reason checks one function only, by putting a number in or by a coefficient. Pure logic. Tests: ./two-parabolas.test.mjs */
import { num } from '../../new/core.js';
import { fq, pt, pick, shuffle } from './pp-kit.js';
import { splitBoxes, firstThen, MATCH_NOTE } from '../../../components/sort/sort-core.js';

export const TEXT = {
  title: 'שתי פרבולות', label: 'מיון העובדות', ask: 'לאיזו פונקציה מתאימה כל עובדה?', hint: MATCH_NOTE,
  lesson: 'סימן אחד שמתחלף משנה חלק מהעובדות ומשאיר חלק. בודקים כל עובדה בכל פונקציה לחוד',
};
/** a version: sign of a, sign of the roots */
export const fn = (p, q, sa, sr) => {
  const [u, v] = sr > 0 ? [p, q] : [-q, -p], h = (u + v) / 2;
  const f = { a: sa, b: -sa * (u + v), c: sa * u * v, u, v, h, k: sa * (h - u) * (h - v), sa, sr };
  return { ...f, eq: `y = ${fq(f.a, f.b, f.c)}` };
};
export const at = (f, x) => f.a * x * x + f.b * x + f.c;
export const PAIRS = [];
for (let p = -6; p <= 6; p++) for (let q = p + 2; q <= 6; q += 2) if (p && q && p + q) PAIRS.push([p, q]);
const REL = { NEG: [-1, 1], REFL: [1, -1], ROT: [-1, -1] };

export const KINDS = ['vertex', 'roots', 'yint', 'axis', 'open'];
/** the fact `kind` of a version: its text, and test(f) = is it true for f? */
export function fact(kind, g) {
  const f = {
    vertex: [`קודקוד [[${pt(g.h, g.k)}]]`, (o) => o.h === g.h && o.k === g.k],
    roots: [`שורשים [[${num(g.u)}]] וגם [[${num(g.v)}]]`, (o) => at(o, g.u) === 0 && at(o, g.v) === 0],
    yint: [`חיתוך ציר [[y]]: [[${pt(0, g.c)}]]`, (o) => o.c === g.c],
    axis: [`ציר סימטריה [[x = ${num(g.h)}]]`, (o) => o.h === g.h],
    open: [`פתוחה כלפי ${g.a > 0 ? 'מעלה' : 'מטה'}`, (o) => o.a === g.a],
  }[kind];
  return { kind, g, text: f[0], holds: f[1] };
}
/** all different facts of the four versions, with their box for the functions A, B */
export function facts(p, q, A, B) {
  const out = new Map();
  for (const sa of [1, -1]) for (const sr of [1, -1]) for (const kind of KINDS) {
    const f = fact(kind, fn(p, q, sa, sr)), a = f.holds(A), b = f.holds(B);
    if (!out.has(f.text)) out.set(f.text, { ...f, box: a && b ? 'BOTH' : a ? 'A' : b ? 'B' : 'NONE' });
  }
  return [...out.values()];
}
export const IDS = ['A', 'B', 'BOTH', 'NONE'];
const round = (rel, A, B, cards) => ({ rel, A, B, cards: cards.map((c, i) => ({ ...c, id: `k${i}` })), sig: `${A.eq}|${B.eq}|${cards.map((c) => c.text).sort().join()}` });
export function make(r = Math.random, rel = pick(r, ['NEG', 'NEG', 'REFL', 'REFL', 'ROT'])) {
  const [p, q] = pick(r, PAIRS), sa = pick(r, [1, -1]), sr = pick(r, [1, -1]), [x, y] = REL[rel];
  const A = fn(p, q, sa, sr), B = fn(p, q, sa * x, sr * y), all = facts(p, q, A, B);
  for (;;) {
    const n = splitBoxes(r, IDS, 6), have = (b) => all.filter((f) => f.box === b);
    if (IDS.some((b) => have(b).length < n[b])) continue;
    const cards = IDS.flatMap((b) => shuffle(r, have(b)).slice(0, n[b]));
    if (cards.filter((c) => c.kind === 'open').length > 1 || KINDS.some((k) => cards.filter((c) => c.kind === k).length > 3)) continue;
    return round(rel, A, B, shuffle(r, cards));
  }
}
const F1 = fn(1, 3, 1, 1), F2 = fn(1, 3, -1, 1), F3 = fn(1, 3, 1, -1);
/** his first two functions with his facts; the vertex of his third function belongs to neither */
export const FIRST = [round('NEG', F1, F2, [['yint', F1], ['vertex', F2], ['roots', F1], ['vertex', F3], ['yint', F2], ['vertex', F1]].map(([k, g]) => ({ ...fact(k, g), box: facts(1, 3, F1, F2).find((f) => f.text === fact(k, g).text).box })))];
export const boxesOf = (it) => [
  { id: 'A', title: `רק [[${it.A.eq}]]` }, { id: 'B', title: `רק [[${it.B.eq}]]` }, { id: 'BOTH', title: 'שתיהן' }, { id: 'NONE', title: 'אף אחת' },
];
const claims = { A: [true, false], B: [false, true], BOTH: [true, true], NONE: [false, false] };
/** the check of a fact on one function g: true for the function whatever the fact says */
export function tested(c, g) {
  const f = `בפונקציה [[${g.eq}]]`, put = (x) => `בהצבה של [[x = ${num(x)}]]`;
  if (c.kind === 'open') return `${f} המקדם של [[x^2]] הוא [[${g.a}]]`;
  if (c.kind === 'yint') return `${f}, ${put(0)}, מתקבל [[y = ${num(g.c)}]]`;
  if (c.kind === 'axis') return `${f} מתקיים [[{-b|2a} = {${num(-g.b)}|${2 * g.a}}]]`;
  const y = (x) => `[[y = ${num(at(g, x))}]]`;
  if (c.kind === 'roots') return c.holds(g) ? `${f}, גם ${put(c.g.u)} וגם ${put(c.g.v)}, מתקבל [[y = 0]]` : `${f}, ${put(c.g.u)}, מתקבל ${y(c.g.u)}`;
  return `${f}, ${put(c.g.h)}, מתקבל ${y(c.g.h)}${c.holds(g) ? `, וזה הערך ${g.a > 0 ? 'הקטן' : 'הגדול'} ביותר שלה` : ''}`;
}
export function whyOf(it) {
  return (c, said) => {
    const g = [it.A, it.B].find((f, i) => c.holds(f) !== claims[said][i]);
    return `${c.text}\n${tested(c, g)}`;
  };
}
export const spec = (it) => ({ cards: it.cards, boxes: boxesOf(it), why: whyOf(it), layout: 'stack' });
export function makeDeck(r = Math.random) {
  let n = 0, last = '';
  return firstThen(FIRST, () => { let it; do { it = make(r); } while (it.sig === last); last = it.sig; return { ...it, key: `c${++n}` }; });
}
