// node --test src/topics/quadrilaterals/types/rhombus-or-not.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { checkDeck } from '../../../components/sort/sort-testkit.mjs';
import { makeDeck, spec, TEXT } from './rhombus-or-not.js';
import { shown } from './four-angles.js';
import { textOk, different } from './qd-testkit.mjs';

const nums = (t) => t.match(/\d+/g).map(Number);
const boxOf = (t) => { const [A, B, C, D] = nums(t); assert.equal(A + B + C + D, 360); assert.ok([A, B, C, D].every((x) => x > 0 && x < 180)); return A === C && B === D ? 'yes' : 'no'; };
const testSpec = (it) => { const s = spec(it); return { ...s, cards: s.cards.map((c) => ({ ...c, text: shown(c.v) })) }; };
// one pair checked, not both: right on 5 of 6 cards, never on a whole round (from every side)
test('every card in its box from the numbers alone; no shortcut solves a round', () => {
  const yes = (f) => (t) => (f(nums(t)) ? 'yes' : 'no');
  checkDeck({ makeDeck: () => makeDeck(seeded(47)), spec: testSpec, boxOf, n: 5000, max: 0.85, rules: {
    'two different numbers → yes': yes((v) => new Set(v).size <= 2), 'neighbours A, B differ → yes': yes(([a, b]) => a !== b), 'neighbours A, D differ → yes': yes(([a, , , d]) => a !== d),
    'only ∢A = ∢C → yes': yes(([a, , c]) => a === c), 'only ∢B = ∢D → yes': yes(([, b, , d]) => b === d), 'all yes': () => 'yes', 'all no': () => 'no' } });
});
test('neighbours that add up to 180°, from both sides: about one round in five', () => {
  const d = makeDeck(seeded(57)), n = 6000, hit = { 'A + B': 0, 'A + D': 0 }; for (let i = 0; i < n; i++) { const it = d(); for (const [k, j] of [['A + B', 1], ['A + D', 3]]) hit[k] += it.cards.every((c) => (c.v[0] + c.v[j] === 180) === (c.box === 'yes')); }
  for (const k of Object.keys(hit)) assert.ok(hit[k] / n < 0.23, `${k}: ${hit[k] / n}`); console.log('whole rounds by one neighbour pair', JSON.stringify(hit), 'of', n);
});
test('the same four numbers come in two orders in every round; messages; many rounds', () => {
  const d = makeDeck(seeded(48)), cards = []; for (let i = 0; i < 4000; i++) cards.push(d());
  const kinds = {};
  for (const it of cards) {
    const key = (c) => [...c.v].sort((a, b) => a - b).join(), y = it.cards.filter((c) => c.box === 'yes').map(key), n = it.cards.filter((c) => c.box === 'no').map(key);
    assert.ok(y.some((k) => n.includes(k))); assert.equal(it.cards.length, 6); assert.equal(new Set(it.cards.map((c) => c.v.join())).size, 6);
    it.cards.forEach((c) => { kinds[c.kind] = (kinds[c.kind] || 0) + 1; const w = spec(it).why(c); textOk(w); if (c.note) textOk(c.note);
      const m = w.match(/∢([AB])\]\] ו-\[\[∢([CD])\]\] נגדיות, והן שונות: \[\[(\d+)°\]\] ו-\[\[(\d+)°/); if (c.box === 'no') { assert.ok(m, w); const i = 'ABCD'.indexOf(m[1]); assert.equal('ABCD'[i + 2], m[2]); assert.equal(c.v[i], +m[3]); assert.equal(c.v[i + 2], +m[4]); assert.notEqual(m[3], m[4]); } });
  }
  textOk(TEXT.text, TEXT.ask, TEXT.lesson);
  console.log(`different rounds ${different(cards)} of ${cards.length}; kinds ${JSON.stringify(kinds)}`);
});
