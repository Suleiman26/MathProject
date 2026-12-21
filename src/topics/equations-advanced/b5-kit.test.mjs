// qtypes batch 5, shared helpers (more-kit.js, more-testkit.mjs): node --test src/topics/equations-advanced/b5-kit.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { lcm, lcdPairs, notMult, sumQ, mulMsgs, slotBoxes, oneX, subMsg, fracTerm, lin, PRINTED_ONE, ONE_X, boxLin, kLin, ONE_X_SIGNED } from './more-kit.js';
import { lintW, widthOf } from './more-testkit.mjs';

test('lcdPairs: L is the least common multiple, the type is right', () => {
  const ps = lcdPairs(40);
  assert.equal(ps.length, 37);
  for (const { a, b, L, type } of ps) {
    let m = 1; while (m % a || m % b) m += 1;
    assert.equal(L, m); assert.equal(lcm(a, b), m); assert.ok(a < b && L <= 40);
    assert.equal(type, L === b ? 'DIV' : L === a * b ? 'COP' : 'SHARE');
  }
  for (const [t, n] of [['DIV', 12], ['COP', 17], ['SHARE', 8]]) assert.equal(ps.filter((p) => p.type === t).length, n);
});
test('notMult, sumQ, fracTerm, lin, subMsg with a fraction', () => {
  assert.equal(notMult(10, [4, 6]), '[[10]] לא מתחלק ב-[[4]]'); assert.equal(notMult(8, [4, 6]), '[[8]] לא מתחלק ב-[[6]]'); assert.equal(notMult(24, [4, 6]), null);
  assert.deepEqual(sumQ([[10, 4], [10, 6]]), [25, 6]); assert.deepEqual(sumQ([[6, -2], [6, 1]]), [3, 1]); assert.deepEqual(sumQ([[1, -4]]), [-1, 4]);
  assert.equal(fracTerm(-6, 'x', true), '-{6|x}'); assert.equal(fracTerm(-6, 'x + 2'), '- {6|x + 2}'); assert.equal(fracTerm(4, 'x'), '+ {4|x}');
  assert.equal(lin(-2), 'x - 2'); assert.equal(lin(3), 'x + 3');
  assert.equal(subMsg(10, sumQ([[10, 4], [10, 6]]), 5), 'בהצבה של [[x = 10]] אגף שמאל שווה [[{25|6}]], לא [[5]]');
});
test('mulMsgs / slotBoxes / oneX: a message for every wrong triple, never the right numbers', () => {
  const it = { a: 4, b: 6, L: 12, c: 5 };
  assert.match(mulMsgs(it, [2, 3, 60])[0], /השבר הראשון/);
  assert.equal(mulMsgs(it, [3, 2, 5])[0], 'גם את [[5]] כופלים ב-[[12]]');
  assert.match(mulMsgs(it, [12, 2, 60])[0], /מצמצמים במכנה$/); assert.match(mulMsgs(it, [-3, 2, 60])[0], /חיוביים/);
  for (const p of lcdPairs(40)) for (const c of [1, 5, 12]) for (let i = 0; i < 3; i++) for (const v of [-7, 0, 1, 2, 3, p.a, p.b, p.L, c, 7.5]) {
    const right = [p.L / p.a, p.L / p.b, c * p.L], t = [...right]; t[i] = v;
    if (v === right[i]) continue;
    const res = slotBoxes(right, t.map(String), (vs) => mulMsgs({ ...p, c }, vs));
    assert.equal(res.ok.filter((x) => !x).length, 1); assert.ok(res.msgs.length >= 1);
    for (const m of res.msgs) { assert.deepEqual(lintW(m), [], m); assert.ok(i !== 2 || !m.includes(`[[${right[2]}]]`) || right[2] === p.L, m); }
  }
  assert.ok(slotBoxes([3, -2], ['+3', '−2'], () => ['x']).ok.every(Boolean)); assert.ok(slotBoxes([0, 5], ['-0', '5'], () => ['x']).ok.every(Boolean));
  assert.ok(slotBoxes([0], ['0'], () => ['x']).ok.every(Boolean)); assert.match(slotBoxes([1, 2, 3], ['1', '', '3'], () => []).note, /תיבה ב/);
  assert.deepEqual(oneX(3, ['4'], (v) => `ערך ${v}`).msgs, ['ערך 4']); assert.ok(oneX(3, ['+3'], () => '').ok[0]);
  assert.equal(widthOf('{x + 3|x}'), 5); assert.equal(widthOf('x^2 + 4x'), 7);
  assert.deepEqual(lintW(PRINTED_ONE), []); assert.ok(PRINTED_ONE.endsWith(ONE_X));
});
test('batch 7: mulMsgs with another numerator, kLin / boxLin never write 1(x + 3)', () => {
  assert.match(mulMsgs({ a: 4, b: 6, L: 12, c: 1, top: 'x + 1' }, [2, 3, 12])[0], /השבר הראשון הוא \[\[\{x \+ 1\|4\}\]\]/);
  assert.equal(kLin(1, 3), '(x + 3)'); assert.equal(kLin(1, 3, true), 'x + 3'); assert.equal(kLin(4, -2, true), '4(x - 2)'); assert.equal(boxLin(-2), '(x-2)'); assert.equal(boxLin(5), '(x+5)');
  assert.deepEqual(lintW(ONE_X_SIGNED), []);
});
