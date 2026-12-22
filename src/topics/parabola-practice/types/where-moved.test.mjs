// node --test src/topics/parabola-practice/types/where-moved.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, make, spec, why, card, FIRST, TEXT } from './where-moved.js';
import { rng } from './pp-kit.js';
import { checkDeck, lint } from '../../../components/sort/sort-testkit.mjs';

/** the lowest point, found from the shown formula by trying x = -9..9 */
function low(text) {
  const f = Function('x', `return ${text.replace(/^y = /, '').replace(/\)\^2/, ')**2').replace('x^2', 'x*x')}`);
  let best = null;
  for (let x = -9; x <= 9; x++) if (!best || f(x) < best[1]) best = [x, f(x)];
  return best;
}
const boxOf = (t) => { const [x, y] = low(t); assert.ok((x === 0) !== (y === 0), t); return x > 0 ? 'right' : x < 0 ? 'left' : y > 0 ? 'up' : 'down'; };
const inside = (t) => /\(/.test(t), minus = (t) => /-/.test(t);

test('4000 rounds: boxes from the lowest point, messages, shortcuts', () => {
  const out = checkDeck({ grid: true,
    makeDeck: () => makeDeck(rng(7)), spec, boxOf, n: 4000,
    rules: {
      'minus = left / down, plus = right / up': (t) => (inside(t) ? (minus(t) ? 'left' : 'right') : minus(t) ? 'down' : 'up'),
      'always to the sides': (t) => (minus(t) ? 'right' : 'left'),
      'always up or down': (t) => (minus(t) ? 'down' : 'up'),
    },
  });
  assert.ok(out.empty > 0.1);
});
test('2–4 cards with brackets; the same number inside and outside in every round; the messages', () => {
  const r = rng(9);
  for (let t = 0; t < 4000; t++) {
    const { cards } = make(r), ins = cards.filter((c) => inside(c.math));
    assert.ok(ins.length >= 2 && ins.length <= 4);
    assert.ok(ins.some((c) => cards.some((d) => !inside(d.math) && d.n === c.n)));
    for (const c of cards) assert.deepEqual(low(c.math), c.v);
  }
  assert.match(why(card('right', 4), 'left'), /\[\[x - 4 = 0\]\]$/);
  assert.match(why(card('left', 5), 'right'), /\[\[x \+ 5 = 0\]\]$/);
  assert.match(why(card('down', 4), 'up'), /ושם \[\[y = -4\]\]$/);
  assert.deepEqual(FIRST[0].cards.map((c) => c.math), ['y = (x - 4)^2', 'y = (x + 1)^2', 'y = x^2 - 4', 'y = (x + 5)^2', 'y = (x - 2)^2', 'y = x^2 + 1']);
  lint(TEXT.lesson); lint(TEXT.ask);
});
