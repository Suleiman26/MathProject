/* qtype tri-3-1-a "איפה הזווית הישרה?": three lengths, no drawing → the vertex of the right angle; then the way back with other letters.
   The right angle stands opposite the longest side. */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { SETS, TRIPLES, rightFig, side, sideId, turnsFor, CLEAR_TRIPLES } from './right.js';

export const TEXT = {
  title: 'איפה הזווית הישרה?', label1: '1. הקודקוד', label2: '2. ומהזווית אל היתר',
  text: 'אלה שלוש הצלעות של משולש ישר זווית. האורכים בס"מ',
  ask1: 'באיזה קודקוד נמצאת הזווית הישרה?',
  lesson: 'היתר הוא הצלע הארוכה ביותר, והוא תמיד מול הזווית הישרה',
};
const tri = (r, letters, right, triple, marks) => {
  const [p, q] = shuffle(r, letters.filter((x) => x !== right)), legs = shuffle(r, triple.slice(0, 2));
  return { p, q, legs, c: triple[2], fig: rightFig({ r: right, p, q, legs, turn: pick(r, turnsFor(...legs)), marks: marks ? { rp: { value: String(legs[0]) }, rq: { value: String(legs[1]) }, pq: { value: String(triple[2]) } } : {} }) };
};

/** kind = 'xy': the place of the right angle in each step (0 1 2: the letter's place in its name) */
export function makeCard(r, kind, key) {
  const [s1, s2] = shuffle(r, SETS).slice(0, 2).map((s) => s.split(''));
  const R1 = s1[+kind[0]], R2 = s2[+kind[1]], triple = pick(r, TRIPLES);
  const a = tri(r, s1, R1, triple, true), b = tri(r, s2, R2, pick(r, CLEAR_TRIPLES), false);
  const hyp1 = side(a.p, a.q), hyp2 = side(b.p, b.q), name = s2.join('');
  const sticks = shuffle(r, [{ name: side(R1, a.p), len: a.legs[0] }, { name: side(R1, a.q), len: a.legs[1] }, { name: hyp1, len: a.c }]);
  return {
    key, kind, sticks, fig: a.fig, hypId: sideId(a.p, a.q), figLabel: `המשולש המחובר: זווית ישרה ב-${R1}, היתר ${hyp1}`,
    one: { opts: s1.map((x) => ({ key: x, text: `[[${x}]]` })), right: R1, why: `[[${R1}]] נמצא מול [[${hyp1}]], הצלע הארוכה ביותר`,
      wrong: (x) => `הזווית הישרה נמצאת מול הצלע הארוכה ביותר. [[${x}]] הוא קצה של הצלע הארוכה` },
    two: { ask: `איזו צלע היא היתר במשולש [[${name}]], אם הזווית הישרה ב-[[${R2}]]?`, opts: [side(s2[0], s2[1]), side(s2[1], s2[2]), side(s2[0], s2[2])].map((x) => ({ key: x, text: `[[${x}]]` })), right: hyp2,
      why: `[[${hyp2}]] נמצאת מול הזווית הישרה, ולכן היא היתר`, wrong: (x) => `[[${x}]] יוצאת מהקודקוד של הזווית הישרה, ולכן היא ניצב` },
    fig2: b.fig, hyp2Id: sideId(b.p, b.q), fig2Label: `משולש ${name}: זווית ישרה ב-${R2}, היתר ${hyp2}`,
    sig: `${s1.join('')}${R1}-${sticks.map((s) => `${s.name}${s.len}`).sort()}`,
  };
}
export const KINDS = ['00', '01', '02', '10', '11', '12', '20', '21', '22'];
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'wr');
