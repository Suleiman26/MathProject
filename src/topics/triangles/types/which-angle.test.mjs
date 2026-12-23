// node --test src/topics/triangles/types/which-angle.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { checkDeck } from '../../../components/sort/sort-testkit.mjs';
import { sample, distinct, lint } from './tri-testkit.mjs';
import { makeDeck, spec, TEXT, VALUES, LAZY } from './which-angle.js';

const N = 6000, cards = sample(makeDeck, seeded(31), N);
/** the box from what is read: which corners of an isosceles triangle (apex A, base B C) can the wording mean? Each one gives three angles */
const MEANS = [
  [/בין שתי השוקיים|מול הבסיס|שאינה זווית בסיס|^זווית הראש/, ['A']],
  [/ליד הבסיס|מול אחת השוקיים|הזוויות השוות|בין שוק לבסיס|שאינה זווית הראש/, ['B', 'C']],
  [/מזוויות המשולש|ליד אחת השוקיים|החדות|שקטנה מ-90°/, ['A', 'B', 'C']],
];
const nums = (t) => (t.match(/\d+/g) || []).map(Number);
function boxOf(shown, it) {
  const v = nums(it.ask)[0], m = MEANS.filter(([re]) => re.test(shown)); assert.equal(m.length, 1, shown);
  const three = [...new Set(m[0][1].map((c) => (c === 'A' ? [v, (180 - v) / 2, (180 - v) / 2] : [v, v, 180 - 2 * v]).sort((a, b) => a - b).join()))];
  if (three.length > 1) { assert.ok(three.every((t) => t.split(',').every((x) => +x > 0))); return 'unk'; }
  const b = it.boxes.filter((x) => nums(x.title).join() === three[0]); assert.equal(b.length, 1, `${shown} ${three[0]}`); return b[0].id;
}
test('every card in its box (recomputed from the words and the numbers of the boxes), reasons clean, no shortcut solves a round', () => {
  checkDeck({ makeDeck: () => makeDeck(seeded(5)), spec, boxOf, n: 4000, max: 0.7, rules: { ...LAZY, 'all open': () => 'unk', 'all apex': () => 'apex', 'all base': () => 'base' } });
});
test('the two known boxes: whole angles, sum 180, different, never three equal; the open wordings are really open', () => {
  for (const c of cards) {
    const v = nums(c.ask)[0]; assert.ok(VALUES.includes(v) && v < 90 && v !== 60);
    const [a, b] = c.boxes.slice(0, 2).map((x) => nums(x.title));
    for (const t of [a, b]) { assert.equal(t.length, 3); assert.equal(t[0] + t[1] + t[2], 180); assert.ok(t.every((x) => Number.isInteger(x) && x > 0)); assert.equal(new Set(t).size, 2); assert.ok(t.includes(v)); }
    assert.notDeepEqual(a, b); assert.equal(c.boxes[2].id, 'unk');
  }
});
test('the deck', () => {
  cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); assert.equal(c.cards.length, 6); lint(c.ask); });
  lint(TEXT.lesson);
  const first = cards.filter((c) => c.boxes[0].id === 'apex').length / N; assert.ok(Math.abs(first - 0.5) < 0.03);
  console.log(`different rounds ${distinct(cards)} of ${N}; values ${new Set(cards.map((c) => c.v)).size}`);
});
