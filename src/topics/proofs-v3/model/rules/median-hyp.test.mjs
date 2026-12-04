/* node --test src/topics/proofs-v3/model/rules/median-hyp.test.mjs
   The median-to-the-hypotenuse rules: the theorem needs the right angle AND the middle of the hypotenuse, both known;
   the converse needs the middle AND the median known to be half of that side, and gives the right angle at the corner
   the median starts from — never from the drawing alone. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { figure } from '../figure.js';
import { eq, ang, seg, half, val, mid, median, perp, shape } from '../claims.js';
import { justifies } from '../logic.js';

// △ABC: AB = 10 on the x-axis, ∢C = 90° (C on the circle over AB), M the middle of AB; D below AB with ∢ADB = 90°;
// E on AB (not the middle) — the "M somewhere on AB" trap
const r = 5, at = (deg) => [r + r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];
const F = figure({
  points: { A: [0, 0], B: [10, 0], M: [5, 0], C: at(70), D: at(-130), E: [2, 0] },
  draw: ['AEMB', 'BC', 'CA', 'CM', 'AD', 'DB', 'DM', 'CE'], tris: ['AMC', 'BMC'],
});
// a NOT right triangle with its median: CM is not half of AB
const N = figure({ points: { A: [0, 0], B: [10, 0], M: [5, 0], C: [3.5, 6] }, draw: ['AMB', 'BC', 'CA', 'CM'], tris: ['AMC', 'BMC'] });
const J = (rs, c, known, fig = F) => justifies(rs, c, known, fig, known);
const R90 = (n) => val(ang(n), 90, '°');

test('med-hyp: a right angle + the middle of the hypotenuse → the median is half of it', () => {
  const k = [R90('ACB'), mid('M', 'AB')];
  assert.ok(J('med-hyp', half(seg('CM'), seg('AB')), k));
  assert.ok(J('med-hyp', eq('CM', 'AM'), k), 'the median = a half of the hypotenuse');
  assert.ok(J('med-hyp', eq('MB', 'MC'), k), 'any spelling');
  assert.ok(J('med-hyp', half(seg('CM'), seg('AB')), [R90('ACB'), eq('AM', 'MB')]), 'the middle as two equal halves');
  assert.ok(J('med-hyp', half(seg('CM'), seg('AB')), [R90('ACB'), median('CM', 'ABC')]), 'the middle from a known median');
  assert.ok(J('med-hyp', half(seg('CM'), seg('AB')), [perp('CA', 'CB'), mid('M', 'AB')]), 'the right angle from CA ⊥ CB');
  assert.ok(!J('med-hyp', half(seg('CM'), seg('AB')), [mid('M', 'AB')]), 'no right angle known');
  assert.ok(!J('med-hyp', half(seg('CM'), seg('AB')), [R90('ACB')]), 'the middle of AB not known');
  assert.ok(!J('med-hyp', half(seg('CE'), seg('AB')), [R90('ACB'), mid('M', 'AB')]), 'CE goes to another point of AB');
  assert.ok(!J('med-hyp', half(seg('AB'), seg('CM')), k), 'backwards');
  assert.ok(!J('med-hyp', eq('AM', 'MB'), k), 'the two halves are the midpoint, not this theorem');
  assert.ok(!J('med-hyp', eq('CM', 'AC'), k), 'a leg is not half the hypotenuse');
  assert.ok(!J('med-hyp', half(seg('CM'), seg('AB')), [R90('CBA'), mid('M', 'AB')]), 'a right angle at B: AB is not the hypotenuse');
  assert.ok(!J('med-hyp', half(seg('CM'), seg('AB')), [mid('M', 'AB'), eq(ang('CAB'), ang('CBA'))], N), 'no right angle in this triangle');
});

test('med-hyp: two right triangles on one hypotenuse, a known equal segment, the lengths', () => {
  const k = [R90('ACB'), R90('ADB'), mid('M', 'AB')];
  assert.ok(J('med-hyp', eq('CM', 'DM'), k), 'CM and DM are both ½AB');
  assert.ok(!J('med-hyp', eq('CM', 'DM'), [R90('ACB'), mid('M', 'AB')]), '∢ADB = 90° is not known');
  assert.ok(J('med-hyp', eq('CE', 'AM'), [...k, eq('CE', 'CM')]), 'CE = CM (known) = ½AB');
  assert.ok(J('med-hyp', half(seg('CE'), seg('AB')), [...k, eq('CE', 'CM')]), 'CE = CM = ½AB');
  assert.ok(J('med-hyp', val(seg('CM'), 5), [...k, val(seg('AB'), 10)]), 'AB = 10 → CM = 5');
  assert.ok(!J('med-hyp', val(seg('CM'), 10), [...k, val(seg('AB'), 10)]), 'CM is half, not all of it');
  assert.ok(!J('med-hyp', val(seg('CM'), 5), k), 'no length known');
});

test('med-hyp-conv: the median is half of the side it cuts → the right angle at its corner', () => {
  assert.ok(J('med-hyp-conv', R90('ACB'), [mid('M', 'AB'), half(seg('CM'), seg('AB'))]));
  assert.ok(J('med-hyp-conv', R90('ACB'), [mid('M', 'AB'), eq('CM', 'AM')]), 'CM = AM');
  assert.ok(J('med-hyp-conv', R90('BCA'), [mid('M', 'AB'), eq('MC', 'MB')]), 'another spelling, CM = MB');
  assert.ok(J('med-hyp-conv', shape('right-tri', 'ABC'), [mid('M', 'AB'), eq('CM', 'AM')]), '△ABC ישר זווית');
  assert.ok(J('med-hyp-conv', R90('ACB'), [mid('M', 'AB'), val(seg('CM'), 5), val(seg('AB'), 10)]), 'the lengths 5 and 10');
  assert.ok(J('med-hyp-conv', R90('ACB'), [median('CM', 'ABC'), eq('CM', 'AM')]), 'a known median');
  assert.ok(!J('med-hyp-conv', R90('ACB'), [half(seg('CM'), seg('AB'))]), 'M not known to be the middle');
  assert.ok(!J('med-hyp-conv', R90('ACB'), [mid('M', 'AB')]), 'the length of CM not known');
  assert.ok(!J('med-hyp-conv', R90('CMB'), [mid('M', 'AB'), eq('CM', 'AM')]), 'the right angle is at C, not at M');
  assert.ok(!J('med-hyp-conv', R90('CAB'), [mid('M', 'AB'), eq('CM', 'AM')]), 'nor at A');
  assert.ok(!J('med-hyp-conv', R90('ACB'), [mid('M', 'AB'), val(seg('CM'), 5), val(seg('AB'), 12)]), '5 is not half of 12');
  assert.ok(!J('med-hyp-conv', val(ang('ACB'), 60, '°'), [mid('M', 'AB'), eq('CM', 'AM')]), 'only 90°');
});
