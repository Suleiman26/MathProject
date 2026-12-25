/* qtype qd-6-4-c "פתרון עם טעות": the area of a kite and one diagonal are given; a student looks for the other one, four lines, exactly one of
   them wrong. Tap it, then type the right diagonal. The forgotten 2 (Sulaiman's mistake) stands in line 1 (formula), 2 (numbers) or 3 (both
   sides times 2); the wrong line is 1, 2, 3 or 4 equally often, on the first card too (lineDeck). Pure, no React. Screen: ./WrongDiagonal.jsx */
import { pick, lineDeck, LINE_TEXT } from '../../equations-advanced/more-kit.js';
import { honestyIssues } from '../../../components/geo/geo-core.js';
import { diagId } from '../../../components/geo/ctx.js';
import { checkNums } from './qd-kit.js';
import { cm, cm2, near } from './measures.js';
import { withDiags } from './story-kit.js';

export const TEXT = {
  title: 'פתרון עם טעות',
  lesson: 'בנוסחה מחלקים ב-[[2]], ולכן בדרך חזרה מהשטח לאלכסון כופלים ב-[[2]]',
};
export const MAX = 176;
const NONE = () => [];
/** a lying kite, exact: p = the long diagonal (TB), q = the short one (RL), given = the one whose number is known ('p' or 'q') */
export function figOf(p, q) {
  for (const t of [0.34, 0.3, 0.37, 0.27, 0.4, 0.24]) {
    const names = ['T', 'R', 'B', 'L'];
    const f = { points: { T: [p * t, 0], R: [0, -q / 2], B: [-p * (1 - t), 0], L: [0, q / 2] }, polys: [{ id: 'q', pts: names }], hide: names, cross: t,
      segs: [{ a: 'T', b: 'B', kind: 'helper' }, { a: 'R', b: 'L', kind: 'helper' }], angles: [], allow: ['TR=TL', 'RB=BL'],
      sides: [['T', 'R', 1], ['T', 'L', 1], ['R', 'B', 2], ['B', 'L', 2]].map(([a, b, ticks]) => ({ a, b, ticks })) };
    if (!honestyIssues(f, { allow: f.allow }).length) return f;
  }
  return null;
}
export function drawing(p, q) {
  const fig = figOf(p, q); if (!fig) return null;
  const t = fig.cross, LONG = [[t + 0.03, 0.6], [t, 0.7], [t + 0.02, 0.5], [t + 0.05, 0.75]], SHORT = [[0.5, 0.95], [0.52, 0.86], [0.55, 0.8], [0.5, 0.75], [0.05, 0.5]];
  const d = withDiags(`wd${p},${q}`, fig, NONE, [[['T', 'B'], p, LONG], [['L', 'R'], q, SHORT, 'in']], MAX);
  return d.ok ? d : null;
}
export const PART = { p: diagId('T', 'B'), q: diagId('L', 'R') };

/** the kinds: the line of the mistake + what the student did. "the line where the 2 disappears" is right on half of the cards */
export const LINES = { 1: { '1half': 1, '1plus': 1 }, 2: { '2half': 1, '2plus': 1 }, 3: { '3same': 2, '3down': 1 }, 4: { '4minus': 1, '4times': 2 } };
const WHY = {
  '1half': 'בנוסחה של שטח דלתון מכפלת האלכסונים מחולקת ב-[[2]]',
  '1plus': 'בנוסחה של שטח דלתון כופלים את האלכסונים, וכאן הם חוברו',
  '2half': 'בנוסחה מחלקים ב-[[2]], ובהצבה החלוקה נעלמה',
  '2plus': 'בנוסחה כופלים את האלכסונים, ובהצבה הם חוברו',
  '3same': 'כדי לבטל את החלוקה ב-[[2]] כופלים ב-[[2]] את שני האגפים, וכאן השטח לא הוכפל',
  '3down': 'כדי לבטל את החלוקה ב-[[2]] כופלים ב-[[2]] את שני האגפים, וכאן השטח חולק ב-[[2]]',
  '4times': 'השורה שלפני כן נכונה, אבל תוצאת החילוק לא',
};
export function solution(kind, S, d, w) {
  const F = 'S = {d_1·d_2|2}', N = `${S} = {${d}·d_2|2}`, end = (v) => `d_2 = ${v}`;
  switch (kind) {
    case '1half': return ['S = d_1·d_2', `${S} = ${d}·d_2`, `{${S}|${d}} = d_2`, end(S / d)];
    case '1plus': return ['S = {d_1 + d_2|2}', `${S} = {${d} + d_2|2}`, `${2 * S} = ${d} + d_2`, end(2 * S - d)];
    case '2half': return [F, `${S} = ${d}·d_2`, `{${S}|${d}} = d_2`, end(S / d)];
    case '2plus': return [F, `${S} = {${d} + d_2|2}`, `${2 * S} = ${d} + d_2`, end(2 * S - d)];
    case '3same': return [F, N, `${S} = ${d}·d_2`, end(S / d)];
    case '3down': return [F, N, `${S / 2} = ${d}·d_2`, end(S / 2 / d)];
    case '4minus': return [F, N, `${2 * S} = ${d}·d_2`, end(2 * S - d)];
    default: return [F, N, `${2 * S} = ${d}·d_2`, end(w)];
  }
}
/** d = the given diagonal, e = the asked one: even, so that the area and every wrong result are whole */
export const PAIRS = [];
for (let d = 4; d <= 20; d++) for (let e = 4; e <= 20; e += 2) if (Math.min(d, e) >= 0.42 * Math.max(d, e) && Math.min(d, e) <= 0.88 * Math.max(d, e)) PAIRS.push([d, e]);
const r2 = (v) => Math.round(v * 100) / 100;

export function makeCard(r, kind, key) {
  const his = kind === 'his'; if (his) kind = '3same';
  let d, e, pic;
  do { [d, e] = his ? [12, 8] : pick(r, PAIRS); pic = kind === '3down' && e % 4 ? null : drawing(Math.max(d, e), Math.min(d, e)); } while (!pic);
  const S = (d * e) / 2, lines = solution(kind, S, d, e + pick(r, [1, -1])), bad = Number(kind[0]), said = Number(lines[3].slice(6)), mine = d > e ? ['p', 'q'] : ['q', 'p'];
  const c = { key, kind, d, e, S, lines, bad, said, answer: e, fig: pic.fig, h0: pic.h, sig: `${d},${e}` };
  c.why = kind === '4minus' ? `[[${d}·d_2]] הוא כפל, ולכן מחלקים ב-[[${d}]] ולא מחסרים` : WHY[kind];
  c.text = `שטח הדלתון שבציור הוא ${cm2(S)}, והאלכסון [[d_1]] הוא ${cm(d)}. תלמיד חישב את האלכסון [[d_2]], ובדיוק באחת השורות יש טעות. השורות שאחריה ממשיכות ממנה.`;
  c.figLabel = `דלתון, אלכסון אחד ${d} סנטימטרים, ומחפשים את האלכסון השני`;
  c.veil = (over) => ({ [PART[mine[1]]]: over ? 'found' : 'ask' });
  c.check = checkNums(c, 2, {
    answers: [e], names: [{ t: 'אלכסון', m: true }],
    msg: (i, v) => {
      if (v <= 0) return 'אורך של אלכסון גדול מ-[[0]]';
      const area = `עם [[d_2 = ${v}]] השטח יוצא [[${r2((d * v) / 2)}]] ולא [[${S}]]`;
      if (v === said) return `${LINE_TEXT.same}. ${area}`;
      if (near(v, 2 * S)) return 'זו מכפלת שני האלכסונים, ומחפשים רק אחד מהם';
      if (near(v, S)) return 'זה השטח של הדלתון, ומחפשים את האלכסון';
      if (near(v, d)) return `זה האלכסון הנתון. ${area}`;
      return area;
    },
  });
  c.done = `[[${2 * S} : ${d} = ${e}]], והאלכסון השני הוא ${cm(e)}`;
  return c;
}
export const makeDeck = (r = Math.random) => lineDeck(r, LINES, makeCard, 'wd', { line: 3, card: (key) => makeCard(r, 'his', key) });
