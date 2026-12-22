// node --test src/topics/parabola-practice/types/min-or-max.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, make, spec, why, card, FIRST, TEXT } from './min-or-max.js';
import { rng } from './pp-kit.js';
import { checkDeck, lint } from '../../../components/sort/sort-testkit.mjs';

/** a, read back from the shown formula: the second difference */
function aOf(text) {
  const js = text.replace(/^y = /, '').replace(/(\d)([x(])/g, '$1*$2').replace(/(\([^)]*\))\^2/, 'sq$1').replace(/x\^2/, 'sq(x)').replace(/-sq/g, '-1*sq');
  const f = Function('x', 'sq', `return ${js}`), g = (x) => f(x, (v) => v * v);
  return (g(1) - 2 * g(0) + g(-1)) / 2;
}
const free = (t) => { const m = /(^y = -?\d+(?= [+-]))|([+-] \d+$)/.exec(t); return m ? !/-/.test(m[0].replace('y = ', '')) : null; };

test('4000 rounds: boxes from the shown formula, reasons, shortcuts', () => {
  checkDeck({
    makeDeck: () => makeDeck(rng(7)), spec, boxOf: (t) => (aOf(t) > 0 ? 'min' : 'max'), n: 4000, max: 0.57,
    rules: {
      'a minus → biggest': (t) => (/-/.test(t) ? 'max' : 'min'),
      'the first sign': (t) => (/^y = -/.test(t) ? 'max' : 'min'),
      'the sign of the free number': (t) => { const f = free(t); return f === null ? null : f ? 'min' : 'max'; },
      'the last sign': (t) => (/- [^-+]*$/.test(t.replace(/\([^)]*\)/, 'q')) ? 'max' : 'min'),
    },
  });
});
test('the forms read right; the reasons; the first round', () => {
  assert.deepEqual([card('free', -1, 4), card('flip', -1, 6), card('sq', -1, 4, 1), card('sq', 1, -5, -2), card('free', 2, -3), card('flip', 1, -4), card('sqFree', -1, 4, 1)].map((c) => c.math),
    ['y = 4 - x^2', 'y = 6x - x^2', 'y = -(x - 1)^2 + 4', 'y = (x + 2)^2 - 5', 'y = -3 + 2x^2', 'y = -4x + x^2', 'y = 4 - (x - 1)^2']);
  assert.match(why(card('flip', -1, 6)), /^לפני \[\[x\^2\]\] יש מינוס\. הפרבולה פתוחה למטה/);
  assert.match(why(card('sq', 1, -5, -2)), /^לפני הסוגריים אין מינוס\. הפרבולה פתוחה למעלה/);
  assert.match(why(card('tidy', 0.5, -3)), /הוא \[\[0.5\]\], חיובי/);
  const r = rng(3);
  for (let t = 0; t < 3000; t++) for (const c of make(r).cards) { assert.equal(aOf(c.math), c.a); assert.ok(c.math.length <= 18); }
  assert.equal(FIRST[0].cards.length, 6);
  lint(TEXT.lesson); lint(TEXT.ask);
});
