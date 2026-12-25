/* qtype tri-3-7-g "מהשם אל הסימון": the name of a segment → the equality that follows from it; then the way back in another triangle: an
   equality → the name, or "cannot know". No drawing before the answer (it would give it away): whoever wants to draws it on the sketch pad (SketchPad.jsx, board #235); the marked drawing comes after the answer. */
import { bag, deckOf, pick, ri, shuffle } from '../../equations-advanced/more-kit.js';
import { KINDS, NAMES, LETTERS, drawCev, markOf, pickScalene, isoPoints, clean, lookAlike } from './cev.js';
import { claimOf, saysOf } from './one-gives-three.js';

export const TEXT = {
  title: 'מהשם אל הסימון', label1: '1. מהשם אל השוויון', label2: '2. מהשוויון אל השם', given: 'נתון',
  lesson: 'תיכון מגיע לאמצע הצלע, גובה מאונך לצלע, וחוצה זווית מחלק את הזווית לשתי זוויות שוות',
};
export const LEGS = 'legs', NONE = 'none';
const NOT = { med: 'תיכון לא חייב לעשות את זה', alt: 'גובה לא חייב לעשות את זה', bis: 'חוצה זווית לא חייב לעשות את זה' };
const NEED = { med: 'מגיע לאמצע הצלע', alt: 'מאונך לצלע', bis: 'מחלק את הזווית לשתי זוויות שוות' };

function first(r, k) {
  const l = pick(r, LETTERS), [v, b, c, f] = l, { tri, fig } = pickScalene(r, k, l, (t, P) => drawCev(P, l, markOf(k, l)));
  const legs = `${v}${b} = ${v}${c}`;
  return {
    k, l, tri, fig, title: `[[${v}${f}]] הוא ${NAMES[k]}`, sub: `במשולש שונה צלעות [[${v}${b}${c}]]`, ask: 'מה בטוח נובע מזה?',
    opts: shuffle(r, [...KINDS.map((x) => ({ key: x, text: `[[${claimOf(x, l)}]]` })), { key: LEGS, text: `[[${legs}]]` }]), right: k,
    why: `${NAMES[k]} ${NEED[k]}`,
    wrong: (x) => (x === LEGS ? `[[${legs}]] אומר שהמשולש שווה שוקיים, וכאן הצלעות שונות` : `לפי השוויון הזה ${saysOf(x, l)}. ${NOT[k]}`),
    figLabel: `משולש ${v}${b}${c}: ${v}${f} הוא ${NAMES[k]}, עם הסימון שלו`,
  };
}
/** equalities that say nothing about the segment: the two sides beside it · it equals a part of the side */
function unknown(r, l) {
  const [v, b, c, f] = l, legs = r() < 0.5;
  for (let t = 0; t < 3000; t++) {
    let P, sides, given;
    if (legs) {
      const base = ri(r, 48, 64), at = pick(r, [-1, 1]) * ri(r, 30, 46) / 100;
      P = { ...isoPoints({ base }, l), [f]: [at, 0] }; sides = [{ a: v, b, ticks: 1 }, { a: v, b: c, ticks: 1 }]; given = `${v}${b} = ${v}${c}`;
    } else {
      // VF = FB: F on the side with ∢FVB = ∢B
      const B = ri(r, 24, 66), C = ri(r, 24, 80), Q = Math.PI / 180, vb = Math.sin(C * Q) / Math.sin((B + C) * Q), x = vb / 2 / Math.cos(B * Q);
      if (180 - B - C < 40 || Math.abs(B - (180 - B - C) / 2) < 8) continue;               // the bisector's foot is somewhere else
      const swap = r() < 0.5, m = ([a, y]) => (swap ? [1 - a, y] : [a, y]), [p, q] = swap ? [c, b] : [b, c];
      if (Math.min(Math.abs(x - 0.5), Math.abs(x - vb * Math.cos(B * Q))) < 0.07 || Math.abs(180 - 2 * B - 90) < 8) continue;
      if (x > 0.86 || x < 0.14) continue;
      P = { [v]: m([vb * Math.cos(B * Q), vb * Math.sin(B * Q)]), [p]: m([0, 0]), [q]: m([1, 0]), [f]: m([x, 0]) };
      sides = [{ a: v, b: f, ticks: 1 }, { a: f, b: p, ticks: 1 }]; given = p === b ? `${v}${f} = ${b}${f}` : `${v}${f} = ${f}${c}`;
    }
    if (lookAlike(P, l)) continue;
    const fig = drawCev(P, l, { sides });
    if (clean(fig)) return { fig, given, legs };
  }
  throw new Error('no drawing');
}
function second(r, k, l1) {
  const l = pick(r, LETTERS.filter((x) => x[0] !== l1[0])), [v, b, c, f] = l, seg = `[[${v}${f}]]`;
  const opts = [...KINDS.map((x) => ({ key: x, text: NAMES[x] })), { key: NONE, text: 'אי אפשר לדעת' }];
  const base = { k, l, opts, right: k, sub: `במשולש אחר, [[${v}${b}${c}]], הנקודה [[${f}]] על הצלע [[${b}${c}]]`, ask: `מה בטוח על ${seg}?` };
  if (k !== NONE) {
    const { tri, fig } = pickScalene(r, k, l, (t, P) => drawCev(P, l, markOf(k, l))), what = `לפי הנתון ${saysOf(k, l)}`;
    return { ...base, tri, fig, given: claimOf(k, l), title: `[[${claimOf(k, l)}]]`, why: `${what}, ולכן הוא ${NAMES[k]}`, wrong: () => `${what}, ולכן הוא ${NAMES[k]}`, figLabel: `משולש ${v}${b}${c}: ${v}${f} הוא ${NAMES[k]}, עם הסימון שלו` };
  }
  const u = unknown(r, l), what = u.legs ? `הנתון הוא על הצלעות [[${v}${b}]] ו-[[${v}${c}]], והוא לא קובע איפה [[${f}]] נמצאת` : `הנתון משווה את ${seg} לחלק של הצלע, וזה לא קובע איזה קטע הוא`;
  return { ...base, fig: u.fig, legs: u.legs, given: u.given, title: `[[${u.given}]]`, why: `${what}. בציור הזה הוא אף אחד מהשלושה`, wrong: (x) => `${what}. ${NAMES[x]} ${NEED[x]}`, figLabel: `משולש ${v}${b}${c}: ${u.given}, ו-${v}${f} אינו תיכון, אינו גובה ואינו חוצה זווית` };
}
export function makeCard(r, kind, key) {
  const [a, b] = kind.split('-'), one = first(r, a), two = second(r, b, one.l);
  return { key, kind, one, two, sig: `${a}${one.l[0]}-${b}${two.l[0]}${two.given}` };
}
export const CARD_KINDS = KINDS.flatMap((a) => [...KINDS.filter((b) => b !== a), NONE].map((b) => `${a}-${b}`));
/** an equality of lengths is a median as often as it says nothing */
const WEIGHTS = CARD_KINDS.map((k) => (k.endsWith(NONE) ? 2 : 3));
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, CARD_KINDS, WEIGHTS), makeCard, 'nm');
