// node --test src/topics/triangles/types/where-right.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT } from './where-right.js';
import { sample, deckRules, lint, figOk, len, places, rightAt, maths, share, about } from './tri-testkit.mjs';

const cards = sample(makeDeck, seeded(11), 5400);
test('step 1: the truth from the three lengths on the screen', () => {
  for (const c of cards) {
    const long = c.sticks.reduce((a, s) => (s.len > a.len ? s : a)), letters = [...new Set(c.sticks.flatMap((s) => s.name.split('')))];
    const [x, y, z] = c.sticks.map((s) => s.len).sort((a, b) => a - b); assert.equal(x * x + y * y, z * z); assert.equal(letters.length, 3);
    const want = letters.find((l) => !long.name.includes(l));
    assert.equal(c.one.right, want); assert.deepEqual(c.one.opts.map((o) => o.key), letters.sort());
    for (const o of letters) if (o !== want) { assert.ok(long.name.includes(o)); lint(c.one.wrong(o)); assert.ok(c.one.wrong(o).includes(`[[${o}]]`)); }
    assert.equal(rightAt(c.fig), want); for (const s of c.sticks) assert.ok(Math.abs(len(c.fig, s.name) - s.len) < 1e-6);
    assert.ok(c.one.why.includes(`[[${long.name}]]`)); [c.one.why, c.two.why, c.two.ask].forEach((t) => lint(t));
  }
});
test('step 2: the hypotenuse is the side without the letter of the right angle; other letters than step 1', () => {
  for (const c of cards) {
    const [name, R] = maths(c.two.ask), want = c.two.opts.map((o) => o.key).filter((k) => !k.includes(R));
    assert.deepEqual(want, [c.two.right]); assert.equal(rightAt(c.fig2), R); assert.equal(new Set(c.two.opts.map((o) => o.key)).size, 3);
    assert.ok(!c.sticks.some((s) => s.name.split('').some((l) => name.includes(l))));
    for (const o of c.two.opts) if (o.key !== c.two.right) { assert.ok(o.key.includes(R)); lint(c.two.wrong(o.key)); }
  }
});
test('drawings, texts, deck; no place of the answer wins', () => {
  [TEXT.text, TEXT.ask1, TEXT.lesson].forEach((t) => lint(t));
  for (const c of cards.slice(0, 1500)) { figOk(c.fig, { shown: c.sticks.map((s) => s.name), at: c.sig }); figOk(c.fig2, { at: c.sig }); }
  places(cards, (c) => c.one.opts.findIndex((o) => o.key === c.one.right), 3); places(cards, (c) => c.two.opts.findIndex((o) => o.key === c.two.right), 3);
  about(share(cards, (c) => c.sticks[2].len === Math.max(...c.sticks.map((s) => s.len))), 1 / 3);
  const n = deckRules(cards, 250, (c) => c.kind); console.log('different cards', n);
});
