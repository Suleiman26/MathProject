// node --test src/topics/triangles/types/where-right.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { snugH } from '../../../components/geo/geo-core.js';
import { ANG, makeDeck, TEXT } from './where-right.js';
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
test('step 2 stays in the triangle of step 1 (#225): the side without the letter, the letter without the side', () => {
  let same = 0;
  for (const c of cards) {
    const [x] = maths(c.two.ask), side = !x.startsWith('∢'), names = c.sticks.map((s) => s.name), letters = [...new Set(names.join(''))].sort();
    assert.equal(maths(c.text)[0], letters.join('')); assert.ok(/מול/.test(c.two.ask)); const L = x.replace('∢', '');
    // the asked part and all answers are parts of the triangle on the screen, and exactly one stands in front
    if (side) { assert.ok(names.includes(x)); assert.deepEqual(c.two.opts.map((o) => o.key), letters); } else { assert.ok(letters.includes(L)); assert.deepEqual(c.two.opts.map((o) => o.key).sort(), [...names].sort()); }
    const want = c.two.opts.map((o) => o.key).filter((k) => ![...k].some((q) => L.includes(q))); assert.deepEqual(want, [c.two.right]);
    assert.notEqual(L, c.one.right); assert.notEqual([...L].sort().join(''), names.find((n) => !n.includes(c.one.right)));      // not step 1 once more
    for (const o of c.two.opts) if (o.key !== c.two.right) lint(c.two.wrong(o.key)); lint(c.text);
    // the lit angle and side of the drawing are the ones of the question
    const g = c.fig.angles.find((a) => a.id === ANG), lit = c.legId.slice(2); assert.deepEqual(new Set([g.v, lit]), new Set([L, c.two.right])); same += side;
  }
  about(same / cards.length, 0.5);
});
test('drawings, texts, deck; no place of the answer wins', () => {
  [TEXT.ask1, TEXT.lesson].forEach((t) => lint(t));
  for (const c of cards.slice(0, 1500)) for (const f of [c.base, c.fig]) figOk(f, { shown: c.sticks.map((s) => s.name), at: c.sig });
  for (const c of cards.slice(0, 1500)) assert.equal(snugH(c.base), snugH(c.fig));      // nothing moves when the arc comes
  places(cards, (c) => c.one.opts.findIndex((o) => o.key === c.one.right), 3); places(cards, (c) => c.two.opts.findIndex((o) => o.key === c.two.right), 3);
  about(share(cards, (c) => c.sticks[2].len === Math.max(...c.sticks.map((s) => s.len))), 1 / 3);
  const n = deckRules(cards, 400, (c) => c.kind); console.log('different cards', n);
});
