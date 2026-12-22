/* qtypes ix-3-2-e: node --test src/topics/intersection/zero-one-two.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, deck, spec, why, card, FIRST, TEXT } from './zero-one-two.js';
import { makeDeck } from '../linear-function/more-kit.js';
import { rng } from '../parabola-practice/types/pp-kit.js';
import { checkDeck, lint } from '../../components/sort/sort-testkit.mjs';

/** [a, b, c] of a shown formula, by putting numbers in */
function coefs(t) {
  const f = Function('x', `return ${t.replace(/^y = /, '').replace(/x\^2/g, '(x*x)').replace(/(\d)([x(])/g, '$1*$2').replace(/-\(/g, '-1*(')}`);
  const c = f(0), a = (f(1) + f(-1)) / 2 - c;
  return [a, f(1) - a - c, c];
}
const pairOf = (t) => t.match(/\[\[(.*?)\]\]/g).map((s) => coefs(s.slice(2, -2)));
/** how many common points: the difference is a quadratic, a line or a number */
function count(t) {
  const [f, g] = pairOf(t), [a, b, c] = f.map((v, i) => v - g[i]);
  if (!a) { assert.ok(b || c, 'the same parabola twice'); return b ? 'one' : 'none'; }
  const d = b * b - 4 * a * c;
  return d > 0 ? 'two' : d === 0 ? 'one' : 'none';
}
const lead = (t) => pairOf(t).map((p) => p[0]);

test('4000 rounds: the number of points from the shown pairs, messages, shortcuts', () => {
  const out = checkDeck({
    makeDeck: () => deck(makeDeck(make, rng(5))), spec, boxOf: count, n: 4000,
    rules: {
      'by the numbers before x^2 alone': (t) => { const [p, q] = lead(t); return p === q ? 'none' : p * q < 0 ? 'two' : 'one'; },
      'same number → none, other → two': (t) => { const [p, q] = lead(t); return p === q ? 'none' : 'two'; },
      'by the free numbers': (t) => { const [p, q] = pairOf(t); return p[2] === q[2] ? 'one' : 'two'; },
      'a bx is seen → one': (t) => (pairOf(t).some((p) => p[1]) ? 'one' : null),
    },
    max: 0.68,
  });
  assert.ok(out.empty > 0.1);
  for (const b of Object.values(out.boxes)) assert.ok(b > 0.2);
});
test('the note / message equation has the same solutions as the pair', () => {
  const r = rng(9);
  for (let t = 0; t < 3000; t++) for (const c of make(r).cards) {
    const [f, g] = pairOf(c.text), d = f.map((v, i) => v - g[i]);
    if (c.lost) { const [p, q] = c.lost.split(' = ').map(Number); assert.equal(p, f[2] + 0); assert.equal(q, g[2] + 0); assert.notEqual(p, q); continue; }
    const [l, v] = c.left.split(' = '), e = coefs(`y = ${l}`);
    e[2] -= Number(v);
    assert.ok(e[0] || e[1]);
    for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) assert.ok(Math.abs(e[i] * d[j] - e[j] * d[i]) < 1e-9, `${c.text} → ${c.left}`);
    assert.ok(c.lines.every((s) => s.replace('^', '').length <= 12));
  }
});
test('his four pairs come first; one message of every kind', () => {
  assert.deepEqual(FIRST[0].cards.map((c) => c.box), ['none', 'two', 'none', 'one']);
  assert.match(why(FIRST[0].cards[0]), /למעלה מהקודקוד \[\[\(0, 1\)\]\], והשנייה פתוחה למטה מהקודקוד \[\[\(0, -1\)\]\]/);
  assert.match(why(FIRST[0].cards[2]), /מתבטל ונשאר \[\[3 = -1\]\]$/);
  assert.match(why(FIRST[0].cards[3]), /מתבטל ונשאר \[\[-2x = 0\]\]$/);
  assert.match(why(card('wide0', [1, 0, 0], [2, 0, 3])), /\[\[x\^2 = -3\]\], וריבוע/);
  assert.match(why(card('wide1', [1, 0, 2], [3, 0, 2])), /\[\[x\^2 = 0\]\]/);
  assert.match(why(card('root', [1, 0, 0], [2, -3, 0])), /\[\[x\^2 - 3x = 0\]\]/);
  lint(TEXT.lesson); lint(TEXT.ask);
});
