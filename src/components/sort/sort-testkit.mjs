/* The checks every sorting type runs in its own test (qtypes sort plan 2026-12-21).
     checkDeck({ makeDeck, spec, boxOf, rules, n, oneBoxMayBeEmpty })
       spec(it) → { cards, boxes, why } (what the type gives sortStep); boxOf(shown text, it) → the box, RECOMPUTED from the
       text the student sees; rules = { name: (shown text, it) => box | null (the shortcut says nothing) }.
     checkOrderDeck({ makeDeck, spec, rankKey, n }): spec(it) → { cards, pair }; rankKey(shown text) → a number, ascending
       = first place to last, recomputed from the shown text.
   They fail on: a wrong box, a missing / empty / false-looking reason, a reason that names the right box (3–4 boxes), the same
   card twice, a maths piece over 18 characters as drawn (a fraction = the longer of its top and bottom; checkDeck({ piece })
   for one wide card a row), 4 boxes with a title or a card over 9 characters that are not in the layout 'stack'
   (grid: true = an older type, looked at at 320 as it is), a message mp-runtime would not count, a round a shortcut solves alone. */
import assert from 'node:assert/strict';
import { elCount } from '../../topics/parabola-practice/types/pp-kit.js';
import { emptyPlace, rightPlace, placeId, checkBoxes, checkOrder, boxMessage, orderMessage, tail, drawnLen } from './sort-core.js';

export function lint(text, { fb = false, piece = 18 } = {}) {
  const s = String(text), at = `«${s}»`;
  assert.ok(s.trim() && !/undefined|NaN|null|\[object/.test(s), at);
  assert.ok(!/(^|[^\d.])-?1[xπ](?![a-z])/.test(s), `1x ${at}`);
  assert.ok(!/\]\]\./.test(s), `full stop after maths ${at}`);
  assert.ok(!/\]\]\s*\[\[/.test(s), `two maths pieces side by side ${at}`);
  assert.ok(!/[א-ת]-\[\[-/.test(s), `a Hebrew dash touches a minus (ב-[[-): write «במספר [[-» ${at}`);
  assert.ok(!/\d\.\d{3,}/.test(s), `raw float ${at}`);
  assert.ok(!/\+ -|- -/.test(s), `two signs ${at}`);
  assert.ok(!/[\^*]/.test(s.replace(/\[\[.*?\]\]/g, '')), `^ or * outside maths ${at}`);
  for (const m of s.matchAll(/\[\[(.*?)\]\]/g)) assert.ok(drawnLen(m[1]) <= piece, `long maths piece ${m[1]} ${at}`);
  if (fb) assert.ok(elCount(s, 1) + 1 <= 40, `too many elements for the stats: ${elCount(s, 1) + 1} ${at}`);
}
/** what stands on a card; a drawing (card.art) is known by its spoken name, and boxOf / rules get the card itself as the third argument */
export const shownOf = (c) => c.math || c.text || c.say;
const lintCards = (cards, o) => {
  cards.forEach((c) => { if (c.art) { assert.ok(!c.math && !c.text, 'a drawing with a text'); assert.ok(typeof c.say === 'string' && c.say.trim().length > 5 && !/\[\[/.test(c.say), 'a drawing says in words what it shows (say)'); } });
  assert.equal(new Set(cards.map(shownOf)).size, cards.length, `the same card twice: ${cards.map(shownOf)}`);
  assert.equal(new Set(cards.map((c) => c.id)).size, cards.length);
  cards.forEach((c) => { lint(c.math ? `[[${c.math}]]` : shownOf(c), o); if (c.note) lint(c.note, o); });
};
const share = (x) => Number(x.toFixed(3));

export function checkDeck({ makeDeck, spec, boxOf, rules = {}, n = 3000, max = 0.65, piece = 18, grid = false, quiet }) {
  const deal = makeDeck();
  const hit = Object.fromEntries(Object.keys(rules).map((k) => [k, { card: 0, said: 0, round: 0 }]));
  const splits = new Set(), inBox = {};
  let cards = 0, empties = 0;
  for (let t = 0; t < n; t++) {
    const it = deal(), s = spec(it);
    lintCards(s.cards, { piece });
    assert.ok(s.boxes.length >= 2 && s.boxes.length <= 4);
    s.boxes.forEach((b) => { lint(b.title); if (b.art) assert.ok(b.title.trim(), 'a drawing without a name'); });
    if (s.boxes.length === 4 && s.layout !== 'stack' && !grid) {
      const long = [...s.boxes.filter((b) => !b.art).map((b) => b.title), ...s.cards.filter((c) => !c.art).map(shownOf)].find((x) => drawnLen(x.replace(/\[\[|\]\]/g, '')) > 9);
      assert.ok(!long, `«${long}» is too wide for boxes two by two: layout 'stack'`);
    }
    const ids = s.boxes.map((b) => b.id), counts = Object.fromEntries(ids.map((b) => [b, 0]));
    for (const c of s.cards) {
      assert.ok(ids.includes(c.box), `no such box ${c.box}`);
      assert.equal(boxOf(shownOf(c), it, c), c.box, `wrong box for ${shownOf(c)}`);
      counts[c.box]++; cards++; inBox[c.box] = (inBox[c.box] || 0) + 1;
      const own = s.boxes.find((b) => b.id === c.box).title;
      for (const b of ids) {
        if (b === c.box) continue;
        const w = s.why(c, b);
        lint(w, { piece });
        if (ids.length > 2) assert.ok(!w.includes(own), `the reason names the right box «${own}»: ${w}`);
        const place = { ...rightPlace(s.cards), [c.id]: b };
        const m = boxMessage(s.cards, place, checkBoxes(s.cards, place), s.why);
        lint(`${m}\n${tail(5)}`, { fb: true, piece });
      }
    }
    splits.add(ids.map((b) => counts[b]).join('-'));
    if (ids.some((b) => !counts[b])) empties++;
    assert.deepEqual(checkBoxes(s.cards, emptyPlace(s.cards)), { left: s.cards.length });
    for (const [k, f] of Object.entries(rules)) {
      let all = true;
      for (const c of s.cards) { const g = f(shownOf(c), it, c); if (g !== null) hit[k].said++; if (g === c.box) hit[k].card++; else all = false; }
      if (all) hit[k].round++;
    }
  }
  const out = { rounds: n, splits: splits.size, empty: share(empties / n), boxes: Object.fromEntries(Object.entries(inBox).map(([k, v]) => [k, share(v / cards)])), rules: Object.fromEntries(Object.entries(hit).map(([k, h]) => [k, { card: share(h.card / Math.max(1, h.said)), round: share(h.round / n) }])) };
  if (!quiet) console.log(JSON.stringify(out));
  assert.ok(splits.size > 2, 'the number of cards per box never changes');
  for (const [k, h] of Object.entries(out.rules)) {
    assert.equal(h.round, 0, `a whole round by the shortcut "${k}"`);
    assert.ok(h.card <= max, `the shortcut "${k}" is right on ${h.card} of the cards`);
  }
  return out;
}

const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
export function checkOrderDeck({ makeDeck, spec, rankKey, rules = {}, n = 3000, quiet }) {
  const deal = makeDeck(), hit = Object.fromEntries(Object.keys(rules).map((k) => [k, 0]));
  let asDealt = 0;
  for (let t = 0; t < n; t++) {
    const it = deal(), s = spec(it);
    lintCards(s.cards);
    const right = [...s.cards].sort((a, b) => a.rank - b.rank);
    right.forEach((c, i) => { assert.equal(c.rank, i); if (i) assert.ok(rankKey(shownOf(right[i - 1])) < rankKey(shownOf(c)), `order ${right.map(shownOf)}`); });
    if (s.cards.every((c, i) => c.rank === i)) asDealt++;
    for (const a of s.cards) for (const b of s.cards) if (a.rank > b.rank) lint(s.pair(a, b), { fb: true });
    if (t < 200) for (const q of perms(s.cards)) {
      const place = Object.fromEntries(q.map((c, i) => [c.id, placeId(i)])), r = checkOrder(s.cards, place);
      if (!r.ok) assert.ok(orderMessage(s.cards, place, r, s.pair).trim());
    }
    for (const [k, f] of Object.entries(rules)) {
      const g = [...s.cards].sort((a, b) => f(shownOf(a)) - f(shownOf(b)));
      if (g.every((c, i) => c.rank === i)) hit[k]++;
    }
  }
  const out = { rounds: n, asDealt: share(asDealt / n), rules: Object.fromEntries(Object.entries(hit).map(([k, v]) => [k, share(v / n)])) };
  if (!quiet) console.log(JSON.stringify(out));
  assert.equal(asDealt, 0, 'the cards are dealt already sorted');
  for (const [k, v] of Object.entries(out.rules)) assert.equal(v, 0, `a whole round by the shortcut "${k}"`);
  return out;
}
