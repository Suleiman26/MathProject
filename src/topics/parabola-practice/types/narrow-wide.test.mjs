// node --test src/topics/parabola-practice/types/narrow-wide.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, make, spec, pair, formula, FIRST, TEXT } from './narrow-wide.js';
import { rng } from './pp-kit.js';
import { checkOrderDeck, lint } from '../../../components/sort/sort-testkit.mjs';

/** a, read back from the shown text by putting numbers in */
function aOf(text) {
  const f = Function('x', `return ${text.replace(/^y = /, '').replace(/^-x/, '-1*x').replace(/(\d)x/, '$1*x').replace('x^2', '(x*x)')}`);
  return f(1) - f(0);
}
test('4000 rounds: the order from the shown text, every message, no shortcut by the sign', () => {
  checkOrderDeck({
    makeDeck: () => makeDeck(rng(7)), spec, rankKey: (t) => -Math.abs(aOf(t)), n: 4000,
    rules: { 'a with its sign, big first': (t) => -aOf(t), 'a with its sign, small first': (t) => aOf(t) },
  });
});
test('the mix: four sizes, 1–3 negative, 1–2 with a free number; his example first', () => {
  const r = rng(9);
  for (let t = 0; t < 4000; t++) {
    const { cards } = make(r);
    assert.equal(new Set(cards.map((c) => Math.abs(c.a))).size, 4);
    const neg = cards.filter((c) => c.a < 0).length, free = cards.filter((c) => c.c).length;
    assert.ok(neg >= 1 && neg <= 3 && free >= 1 && free <= 2);
  }
  assert.deepEqual(FIRST[0].cards.map((c) => c.math), ['y = x^2', 'y = 3x^2', 'y = 0.5x^2', 'y = -2x^2']);
  assert.deepEqual([...FIRST[0].cards].sort((a, b) => a.rank - b.rank).map((c) => c.a), [3, -2, 1, 0.5]);
});
test('a message starts with the two sizes; the extra line fits the pair', () => {
  const c = (a, k = 0) => ({ a, c: k, math: formula(a, k) });
  assert.match(pair(c(2), c(3)), /^\[\[3\]\] גדול מ-\[\[2\]\]: [^\n]*$/);
  assert.match(pair(c(2), c(-3)), /המינוס הופך/);
  assert.match(pair(c(-1), c(3)), /ב-\[\[y = -x\^2\]\] הגודל של \[\[a\]\] הוא \[\[1\]\]/);
  assert.match(pair(c(0.5, 4), c(3)), /המספר החופשי/);
  assert.equal(formula(-0.25, 3), 'y = -0.25x^2 + 3');
  lint(TEXT.lesson); lint(TEXT.ask);
});
