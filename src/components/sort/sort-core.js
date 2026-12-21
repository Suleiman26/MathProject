/* The shared sorting step, pure logic (qtypes sort plan 2026-12-21; UI: ./SortStep.jsx; tests: ./sort-core.test.mjs).
   place = { cardId: boxId | null }. Boxes: card.box is the right one. Order: card.rank 0, 1, 2 … = its right place;
   the places are the boxes p0, p1, … with room for one card (so ../geo/interact-core.js binsMove swaps).
   One rule for every number of boxes (Fable): a wrong check marks ONLY the first wrong card (else "move the red ones"
   solves it); from the second wrong check on the right cards lock with ✓. An order marks its first wrong pair. */
export const LOCK_FROM = 2;                      // wrong checks before right cards lock
export const SHOW_FROM = 3;                      // wrong checks before "הצגת התשובה" (Go of ../geo/steps.jsx)

export const emptyPlace = (cards) => Object.fromEntries(cards.map((c) => [c.id, null]));
export const placeId = (i) => `p${i}`;
export const rightPlace = (cards) => Object.fromEntries(cards.map((c) => [c.id, c.box ?? placeId(c.rank)]));
export const samePlace = (cards, p, q) => cards.every((c) => (p[c.id] ?? null) === (q[c.id] ?? null));
const leftOf = (cards, place) => cards.filter((c) => (place[c.id] ?? null) === null).length;

/** → { left: n } (n cards are still out) | { ok, wrong: [card ids, in the cards' order] } */
export function checkBoxes(cards, place) {
  const left = leftOf(cards, place);
  if (left) return { left };
  const wrong = cards.filter((c) => place[c.id] !== c.box).map((c) => c.id);
  return { ok: !wrong.length, wrong };
}
/** the cards by place (null = an empty place) */
export const seqOf = (cards, place) => cards.map((_, i) => cards.find((c) => place[c.id] === placeId(i)) || null);
/** → { left: n } | { ok, badPairs: [j: places j and j + 1 are the wrong way round] }. Not sorted = at least one pair */
export function checkOrder(cards, place) {
  const left = leftOf(cards, place);
  if (left) return { left };
  const seq = seqOf(cards, place), badPairs = [];
  for (let j = 0; j + 1 < seq.length; j++) if (seq[j].rank > seq[j + 1].rank) badPairs.push(j);
  return { ok: !badPairs.length, badPairs };
}

export const leftNote = (n) => (n === 1 ? 'נשאר כרטיס אחד בחוץ' : `נשארו ${n} כרטיסים בחוץ`);
/** n more cards are wrong besides the one the message is about */
export const tail = (n) => (n < 1 ? '' : n === 1 ? 'יש עוד כרטיס אחד שלא במקום' : `יש עוד ${n} כרטיסים שלא במקום`);

/** what a wrong check of boxes marks: tries = wrong checks so far, this one included */
export function marksOf(cards, res, tries) {
  return { per: { [res.wrong[0]]: 'bad' }, fixed: tries >= LOCK_FROM ? cards.filter((c) => !res.wrong.includes(c.id)).map((c) => c.id) : [] };
}
/** the message of a wrong check: the card (maths cards by name, a text card's own why names it), why, the tail */
export function boxMessage(cards, place, res, why) {
  const c = cards.find((x) => x.id === res.wrong[0]);
  return [`${c.math ? `[[${c.math}]]: ` : ''}${why(c, place[c.id])}`, tail(res.wrong.length - 1)].filter(Boolean).join('\n');
}
export function orderMessage(cards, place, res, pair) {
  const seq = seqOf(cards, place), j = res.badPairs[0];
  return pair(seq[j], seq[j + 1]);
}
/** a deck whose first rounds are fixed (Sulaiman's example), then deal() */
export function firstThen(first, deal) {
  let n = 0;
  return () => { n += 1; return n <= first.length ? { ...first[n - 1], key: `first-${n}` } : deal(); };
}
