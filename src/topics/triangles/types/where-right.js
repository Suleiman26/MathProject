/* qtype tri-3-1-a "איפה הזווית הישרה?": three lengths, no drawing → the vertex of the right angle (it stands opposite the longest side); then, in the
   SAME triangle, who stands opposite whom: the side opposite one of the other two angles, or the angle opposite one of the legs (board #225). */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { SETS, TRIPLES, rightFig, side, sideId, turnsFor } from './right.js';

export const TEXT = {
  title: 'איפה הזווית הישרה?', label1: '1. הקודקוד', label2: '2. מה נמצא מול מה?',
  ask1: 'באיזה קודקוד נמצאת הזווית הישרה?',
  lesson: 'היתר הוא הצלע הארוכה ביותר, והוא תמיד מול הזווית הישרה',
};
/** the id of the asked / found angle in the drawing */
export const ANG = 'a:two';

/** kind = [the place of the right angle among the letters: 0 1 2][s: which side stands opposite an angle · a: which angle stands opposite a side][which of the other two corners: 0 1] */
export function makeCard(r, kind, key) {
  const l = pick(r, SETS).split(''), name = l.join(''), R = l[+kind[0]], rest = l.filter((x) => x !== R), triple = pick(r, TRIPLES);
  const [p, q] = shuffle(r, rest), legs = shuffle(r, triple.slice(0, 2)), hyp = side(p, q);
  const base = rightFig({ r: R, p, q, legs, turn: pick(r, turnsFor(...legs)), marks: { rp: { value: String(legs[0]) }, rq: { value: String(legs[1]) }, pq: { value: String(triple[2]) } } });
  // step 2: the corner V (not the right angle) and the leg in front of it
  const V = rest[+kind[2]], W = rest[1 - +kind[2]], leg = side(R, W), bySide = kind[1] === 's';
  const fig = { ...base, angles: [...base.angles, { id: ANG, v: V, a: R, b: W, arcs: 1 }] };
  const sticks = shuffle(r, [{ name: side(R, p), len: legs[0] }, { name: side(R, q), len: legs[1] }, { name: hyp, len: triple[2] }]);
  const two = bySide
    ? { ask: `איזו צלע נמצאת מול הזווית [[∢${V}]]?`, opts: [side(l[0], l[1]), side(l[1], l[2]), side(l[0], l[2])].map((x) => ({ key: x, text: `[[${x}]]` })), right: leg,
      why: `[[${leg}]] היא הצלע היחידה שלא יוצאת מהקודקוד [[${V}]]`, wrong: (x) => `[[${x}]] יוצאת מהקודקוד [[${V}]], ולכן היא לא מולו` }
    : { ask: `איזו זווית נמצאת מול הצלע [[${leg}]]?`, opts: l.map((x) => ({ key: x, text: `[[∢${x}]]` })), right: V,
      why: `[[${V}]] הוא הקודקוד היחיד שלא נמצא על הצלע [[${leg}]]`, wrong: (x) => `[[${x}]] הוא קצה של הצלע [[${leg}]], ולכן [[∢${x}]] לא נמצאת מולה` };
  return {
    key, kind, name, sticks, base, fig, legId: sideId(R, W), bySide, text: `המשולש [[${name}]] הוא ישר זווית, ואלה שלוש הצלעות שלו. האורכים בס"מ`,
    figLabel: `משולש ${name}: זווית ישרה ב-${R}, היתר ${hyp}`,
    one: { opts: l.map((x) => ({ key: x, text: `[[${x}]]` })), right: R, why: `[[${R}]] נמצא מול [[${hyp}]], הצלע הארוכה ביותר`,
      wrong: (x) => `הזווית הישרה נמצאת מול הצלע הארוכה ביותר. [[${x}]] הוא קצה של הצלע הארוכה` },
    two, sig: `${name}${R}${kind.slice(1)}-${sticks.map((s) => `${s.name}${s.len}`).sort()}`,
  };
}
export const KINDS = ['0', '1', '2'].flatMap((a) => ['s0', 's1', 'a0', 'a1'].map((b) => a + b));
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'wr');
