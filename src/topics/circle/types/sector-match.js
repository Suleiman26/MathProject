/* "גזרות ושטחים" (qtypes cir-4-1-e), chapter "4. שטח", tab "תרגול נוסף" (batch M2; plan-match.md + Fable's review).
   Three boxes = areas (nπ), 5 or 6 cards = a radius and a central angle. Every area is a whole number of π; radii 2..12,
   angles 30°..270° (no 150°). The largest area of a round is at most 4 times the smallest. At most 3 cards in a box; a box
   may take one card, or none.
   Never a round that "a bigger radius" or "a bigger angle = a bigger area" sorts. A reason gives the part of the circle and the
   area of the whole circle, never the product; a card put on its part of the circumference hears that. Pure logic, no React.
   Tests: ./sector-match.test.mjs */
import { pi, shuffle, pick } from './circ-kit.js';
import { firstThen, MATCH_NOTE } from '../../../components/sort/sort-core.js';

export const TEXT = {
  title: 'גזרות ושטחים', label: 'מיון הגזרות', ask: 'מה השטח של כל גזרה?', hint: MATCH_NOTE,
  lesson: 'מוצאים איזה חלק מהמעגל היא הגזרה, וכופלים בשטח המעגל כולו. הרדיוס בריבוע, ולכן הוא משפיע יותר מהזווית',
};
export const ANGLES = [30, 45, 60, 90, 120, 180, 240, 270];
const PART = { 30: '1|12', 45: '1|8', 60: '1|6', 90: '1|4', 120: '1|3', 180: '1|2', 240: '2|3', 270: '3|4' };
export const ALL = [];
for (let r = 2; r <= 12; r++) for (const a of ANGLES) { const n = (r * r * a) / 360; if (Number.isInteger(n)) ALL.push({ r, a, n }); }
const by = {};
ALL.forEach((c) => { (by[c.n] = by[c.n] || []).push(c); });
const areas = Object.keys(by).map(Number).sort((x, y) => x - y);
/** areas that can share a round: at least two of them have two cards or more */
export const TRIPLES = [];
areas.forEach((x, i) => areas.slice(i + 1).forEach((y, j) => areas.slice(i + j + 2).forEach((z) => {
  if (z <= 4 * x && [x, y, z].filter((n) => by[n].length > 1).length > 1) TRIPLES.push([x, y, z]);
})));

/** does `key` sort the round alone (every card of a smaller area is smaller)? */
const sorts = (cards, key) => cards.every((c) => cards.every((d) => c.n >= d.n || c[key] < d[key]));
const card = ({ r, a, n }, i) => ({
  id: `k${i}`, box: `a${n}`, r, a, n, lines: [`r = ${r}`, `θ = ${a}°`], text: `[[r = ${r}]], [[θ = ${a}°]]`,
  say: `רדיוס ${r}, זווית ${a} מעלות`, note: `[[{${PART[a]}} * ${pi(r * r)}]]`,
});
const round = (ns, cs) => ({ ns, cards: cs.map(card), sig: cs.map((c) => `${c.r}/${c.a}`).sort().join() });
export function make(r = Math.random) {
  for (;;) {
    const ns = pick(r, TRIPLES), cs = shuffle(r, ns.flatMap((n) => by[n])).slice(0, pick(r, [5, 6, 6]));
    const k = ns.map((n) => cs.filter((c) => c.n === n).length);
    if (cs.length < 5 || Math.max(...k) > 3 || k.filter(Boolean).length < 2 || sorts(cs, 'r') || sorts(cs, 'a')) continue;
    return round(ns, cs);
  }
}
const at = (r, a) => ({ r, a, n: (r * r * a) / 360 });
/** his three sectors (radius 6) and one more for each area */
export const FIRST = [round([6, 12, 18], [at(6, 120), at(12, 45), at(6, 60), at(12, 30), at(6, 180), at(3, 240)])];

export const boxesOf = (it) => it.ns.map((n) => ({ id: `a${n}`, title: `[[${pi(n)}]]` }));
export function why(c, said) {
  const arc = (c.r * c.a) / 180;
  const own = `ברדיוס [[${c.r}]] ובזווית [[${c.a}°]]`;
  if (said === `a${arc}`) return `[[${pi(arc)}]] הוא חלק מההיקף של המעגל ${own}, לא חלק מהשטח שלו`;
  return `${own} הגזרה היא [[{${PART[c.a]}}]] מהמעגל, ושטח המעגל כולו הוא [[${pi(c.r * c.r)}]]`;
}
export const spec = (it) => ({ cards: it.cards, boxes: boxesOf(it), why });
export function makeDeck(r = Math.random) {
  let n = 0, last = '';
  return firstThen(FIRST, () => { let it; do { it = make(r); } while (it.sig === last); last = it.sig; return { ...it, key: `c${++n}` }; });
}
