// node --test src/topics/circle/types/parts-tf.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, CLAIMS, TEXT, FIXED, right } from './parts-tf.js';
import { seeded } from './circ-kit.js';
import { lint, noStop, sample, deckRules, share, about } from './circ-testkit.mjs';

const cards = sample(makeDeck, seeded(43), 4000);
const deck = cards.filter((c) => !c.key.startsWith('fixed'));
test('18 claims: 8 true, 10 false; three different groups on every card', () => {
  deckRules(makeDeck, seeded, 1);
  assert.equal(CLAIMS.length, 18); assert.equal(CLAIMS.filter((c) => c.ok).length, 8);
  assert.equal(new Set(CLAIMS.map((c) => c.t)).size, 18);
  for (const it of deck) { assert.equal(it.claims.length, 3); assert.equal(new Set(it.claims.map((c) => c.g)).size, 3); }
  assert.ok(CLAIMS.every((c) => cards.some((it) => it.claims.includes(c))));
  const f = FIXED[0]('t'); assert.deepEqual(f.claims.map((c) => c.t), ['כל קוטר הוא מיתר', 'כל מיתר עובר במרכז', 'הקוטר הוא המיתר הארוך ביותר']); assert.deepEqual(f.claims.map(right), ['T', 'F', 'T']);
  assert.ok(!/מרכז/.test(f.claims[0].why));
});
test('texts', () => { lint(TEXT.lesson); for (const c of CLAIMS) { lint(c.t); lint(c.why, { fb: true }); noStop(c.why); } });
test('rates', () => {
  [1 / 8, 3 / 8, 3 / 8, 1 / 8].forEach((w, n) => about(share(deck, (it) => it.n === n), w));
  const all = deck.flatMap((it) => it.claims), T = share(all, (c) => c.ok);
  const kol = share(all.filter((c) => /(^|\s)כל\s/.test(c.t)), (c) => c.ok), rak = share(all.filter((c) => /רק|בלבד/.test(c.t)), (c) => c.ok);
  const pos = [0, 1, 2].map((i) => share(deck, (it) => it.claims[i].ok));
  console.log(`cir-1-1-a: true ${T.toFixed(3)}, "כל" → true ${kol.toFixed(3)}, "רק / בלבד" → true ${rak.toFixed(3)}, by place ${pos.map((x) => x.toFixed(2))}`);
  about(T, 0.5); assert.ok(kol >= 0.4 && kol <= 0.6); assert.ok(rak >= 0.4 && rak <= 0.6);
});
