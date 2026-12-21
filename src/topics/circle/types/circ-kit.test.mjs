// node --test src/topics/circle/types/circ-kit.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { pi, dec, near, rounded, boxes, piMsg, MORE_DIGITS, PI_THERE } from './circ-kit.js';
import { PIS, passes } from './circ-testkit.mjs';

const no = () => 'שגוי';
test('pi, dec', () => {
  assert.equal(pi(26), '26π'); assert.equal(pi(1), 'π'); assert.equal(pi(2.5), '2.5π');
  assert.equal(dec(81.64), '81.64'); assert.equal(dec(3.14 * 25), '78.5'); assert.equal(dec(3.14 * 100), '314'); assert.equal(dec(1234.5), '1234.5');
});
test('near: every usual π is right, 3 and 3.1 are not', () => {
  for (let c = 4; c <= 300; c++) {
    for (const p of PIS) { assert.ok(near(p * c, c)); assert.ok(near(Math.round(p * c * 100) / 100, c)); assert.ok(near(Math.round(p * c * 10) / 10, c)); assert.ok(near(p * c + 5, c, 5)); }
    assert.ok(!near(3 * c, c)); assert.ok(!near(3.1 * c, c));
  }
});
test('boxes: typed forms', () => {
  for (const t of ['26', '26π', '26 π', '26pi', ' 26 ', '26פאי']) assert.ok(passes(boxes([{ pi: 26 }], [t], no, ['ההיקף'])), t);
  for (const t of ['81.64', '81,64', '81,681', '81.681408', '81.71']) assert.ok(passes(boxes([{ dec: 26 }], [t], no, ['ההיקף'])), t);
  assert.ok(passes(boxes([{ dec: 26, plus: 5 }], ['86.64'], no, ['האורך'])));
  assert.ok(passes(boxes([{ num: 1080 }], ['1,080'], no, ['הזווית']))); assert.ok(passes(boxes([{ num: 75 }], ['75°'], no, ['הזווית'])));
  assert.ok(passes(boxes([{ num: 1.5 }], ['1,5'], no, ['x'])));
  assert.deepEqual(boxes([{ pi: 26 }], [''], no, ['ההיקף']), { empty: true });
  assert.equal(boxes([{ pi: 26 }, { pi: 3 }], ['26', ''], no, ['ההיקף', 'השטח']).note, 'השלימו גם את השטח');
  assert.equal(boxes([{ dec: 26 }], ['26π'], no, ['ההיקף']).note, 'בתיבה של ההיקף כתבו מספר בלבד');
  assert.deepEqual(boxes([{ pi: 26 }], ['π'], no, ['ההיקף']).ok, [false]);
});
test('a whole-rounded answer is a note, not a try; with another wrong box it is that box\'s line', () => {
  assert.ok(rounded(82, 26) && !rounded(81, 26) && !rounded(81.5, 26) && !rounded(83, 26));
  assert.deepEqual(boxes([{ dec: 26 }], ['82'], no, ['ההיקף']), { missing: [0], note: MORE_DIGITS });
  assert.deepEqual(boxes([{ dec: 26 }, { num: 3 }], ['82', '4'], no, ['ההיקף', 'x']).msgs, [MORE_DIGITS, 'שגוי']);
  for (let c = 4; c <= 200; c++) for (const p of PIS) { const v = Math.round(p * c); assert.ok(near(v, c) || rounded(v, c), `${c} ${p}`); }
});
test('piMsg: null for the right value; a decimal in a π box is told so', () => {
  for (let r = 2; r <= 200; r++) { assert.equal(piMsg(2 * r, r, 'C'), null); assert.equal(piMsg(r * r, r, 'S'), null); }
  assert.match(piMsg(6, 6, 'C'), /לכפול/); assert.match(piMsg(36, 6, 'C'), /שטח/);
  assert.match(piMsg(12, 6, 'S'), /ההיקף/); assert.match(piMsg(144, 6, 'S'), /הקוטר/); assert.match(piMsg(6, 6, 'S'), /בריבוע/);
  assert.deepEqual(boxes([{ pi: 7 }], ['21.98'], no, ['ההיקף']).msgs, [PI_THERE]);
});
