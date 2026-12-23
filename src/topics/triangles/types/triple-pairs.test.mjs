// node --test src/topics/triangles/types/triple-pairs.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { checkDeck } from '../../../components/sort/sort-testkit.mjs';
import { sample, distinct, lint } from './tri-testkit.mjs';
import { makeDeck, spec, TEXT, NONE, LAZY, endLine } from './triple-pairs.js';

const N = 6000, cards = sample(makeDeck, seeded(41), N);
const nums = (t) => (t.match(/\d+/g) || []).map(Number);
const boxNums = (it) => it.boxes.slice(0, 3).map((b) => nums(b.title)[0]);
/** the only box whose square is the sum of the squares */
const boxOf = (shown, it) => { const [a, b] = nums(shown), h = boxNums(it).filter((n) => n * n === a * a + b * b); return h.length ? `h${h[0]}` : NONE; };
const near = (t, it, f) => { const [a, b] = nums(t), l = f(a, b); return l === undefined ? NONE : `h${l}`; };

test('every card in its box, reasons clean, no shortcut solves a round', () => {
  checkDeck({
    makeDeck: () => makeDeck(seeded(6)), spec, boxOf, n: 4000,
    rules: {
      ...Object.fromEntries(Object.entries(LAZY).map(([k, f]) => [k, (t, it) => near(t, it, (a, b) => f(a, b, boxNums(it)))])),
      'nothing fits': () => NONE,
    },
  });
});
test('each round: a sum box of a pair on the screen, two real hypotenuses in use, two or three cards without a box', () => {
  let two25 = 0, sumRight = 0, empty = 0;
  for (const it of cards) {
    const b = boxNums(it), legs = it.cards.map((c) => nums(c.text));
    assert.equal(new Set(b).size, 3); assert.deepEqual(b, [...b].sort((x, y) => x - y));
    assert.ok(legs.some(([p, q]) => b.includes(p + q)), 'no sum on the screen');
    const by = it.cards.map((c) => boxOf(c.text, it)), k = by.filter((x) => x === NONE).length;
    assert.ok(k >= 2 && k <= 3); assert.ok(new Set(by).size >= 3);
    legs.forEach(([p, q]) => assert.ok(Number.isInteger(Math.sqrt(p * p + q * q))));
    if (by.filter((x) => x === 'h25').length === 2) two25++;
    if (by.includes(`h${it.sum}`)) sumRight++; if (b.some((n) => !by.includes(`h${n}`))) empty++;
  }
  console.log(`different rounds ${distinct(cards)} of ${N}; two cards at 25 in ${(two25 / N).toFixed(2)}; the sum box is also right for another pair in ${(sumRight / N).toFixed(2)}; an empty box in ${(empty / N).toFixed(2)}`);
  assert.ok(two25 / N > 0.3 && sumRight / N > 0.3);
});
test('texts, the end line', () => {
  for (const t of [TEXT.ask, TEXT.hint, TEXT.lesson, ...[0, 1, 2, 3, 11].flatMap((w) => [900, 48000, 72400, 5e6].map((ms) => endLine(ms, w)))]) lint(t);
  assert.equal(endLine(72400, 2), 'זמן: [[1:12]] דקות, שתי טעויות'); assert.equal(endLine(48000, 0), 'זמן: [[0:48]] דקות, בלי טעויות');
});
