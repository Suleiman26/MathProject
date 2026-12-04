/* node --test src/topics/proofs-v3/model/rules/right30.test.mjs
   The 30°-60°-90° rules: a right line is accepted from what is known; the same line without the right angle, without
   the 30° (or with 60° there), about the wrong leg, or the theorem and its converse swapped, is rejected. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { figure } from '../figure.js';
import { eq, ang, seg, half, val, perp, alt, on } from '../claims.js';
import { justifies } from '../logic.js';

const S3 = Math.sqrt(3);
// △ABC: ∢C = 90°, ∢A = 30°, ∢B = 60°; AB = 12, BC = 6; CD the altitude to AB (D on AB), E past B on AB
const A = [0, 0], C = [6 * S3, 0], B = [6 * S3, 6];
const t = ((C[0] - A[0]) * (B[0] - A[0]) + (C[1] - A[1]) * (B[1] - A[1])) / 144;
const D = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
const F = figure({ points: { A, B, C, D, E: [B[0] + 1.5 * S3, B[1] + 1.5] }, draw: ['ADBE', 'BC', 'CA', 'CD'], tris: ['ABC', 'ACD', 'BCD'] });
// a triangle with ∢A = 30° that is NOT right: BC is not half of AB
const N = figure({ points: { A: [0, 0], B: [8, 0], C: [3 * Math.cos(Math.PI / 6), 3 * Math.sin(Math.PI / 6)] }, draw: ['ABCA'], tris: ['ABC'] });
const J = (r, c, known, fig = F) => justifies(r, c, known, fig, known);
const R90 = val(ang('ACB'), 90, '°');

test('r30: right angle + 30° → the leg opposite the 30° is half the hypotenuse', () => {
  assert.ok(J('r30', half(seg('BC'), seg('AB')), [R90, val(ang('BAC'), 30, '°')]));
  assert.ok(J('r30', half(seg('CB'), seg('BA')), [R90, val(ang('A'), 30, '°')]), 'any spelling of the two sides');
  assert.ok(J('r30', half(seg('BC'), seg('AB')), [R90, val(ang('CAD'), 30, '°')]), 'the 30° under another name (D on AB)');
  assert.ok(!J('r30', half(seg('BC'), seg('AB')), [val(ang('BAC'), 30, '°')]), 'no right angle known');
  assert.ok(!J('r30', half(seg('BC'), seg('AB')), [R90]), 'no 30° known');
  assert.ok(!J('r30', half(seg('BC'), seg('AB')), [R90, val(ang('ABC'), 60, '°')]), 'only 60° known: first find the 30°');
  assert.ok(!J('r30', half(seg('AC'), seg('AB')), [R90, val(ang('BAC'), 30, '°')]), 'the leg next to the 30°, not opposite it');
  assert.ok(!J('r30', half(seg('AB'), seg('BC')), [R90, val(ang('BAC'), 30, '°')]), 'backwards: the hypotenuse is not half the leg');
  assert.ok(!J('r30', half(seg('BC'), seg('AB')), [val(ang('ABC'), 90, '°'), val(ang('BAC'), 30, '°')], N), 'the right angle must be the corner of the leg');
});

test('r30: the right angle from ⊥, from an altitude, or from a written line ∢x = ∢y = 90°', () => {
  assert.ok(J('r30', half(seg('BC'), seg('AB')), [perp('AC', 'BC'), val(ang('A'), 30, '°')]));
  // △BCD: right angle at D (altitude), ∢BCD = 30° → BD = ½BC
  const base = [alt('CD', 'ABC'), val(ang('BCD'), 30, '°')];
  assert.ok(J('r30', half(seg('BD'), seg('BC')), base));
  assert.ok(J('r30', half(seg('BD'), seg('BC')), [eq(ang('CDB'), ang('CDA'), 90), val(ang('BCD'), 30, '°')]));
  assert.ok(!J('r30', half(seg('CD'), seg('BC')), base), 'CD is next to the 30°');
  assert.ok(!J('r30', half(seg('BD'), seg('BC')), [val(ang('BCD'), 30, '°'), on('D', 'AB')]), 'no right angle at D known');
});

test('r30-conv: right angle + a leg that is half the hypotenuse → the angle opposite it is 30°', () => {
  const k = [R90, half(seg('BC'), seg('AB'))];
  assert.ok(J('r30-conv', val(ang('BAC'), 30, '°'), k));
  assert.ok(J('r30-conv', val(ang('A'), 30, '°'), k));
  assert.ok(J('r30-conv', val(ang('CAD'), 30, '°'), k), 'the same angle, another name');
  assert.ok(!J('r30-conv', val(ang('ABC'), 30, '°'), k), 'the wrong angle (the 30° is opposite BC)');
  assert.ok(!J('r30-conv', val(ang('BAC'), 60, '°'), k), 'the converse gives 30°, not 60°');
  assert.ok(!J('r30-conv', val(ang('BAC'), 30, '°'), [half(seg('BC'), seg('AB'))]), 'no right angle known');
  assert.ok(!J('r30-conv', val(ang('BAC'), 30, '°'), [R90]), 'no half known');
  assert.ok(!J('r30-conv', val(ang('BAC'), 30, '°'), [R90, half(seg('AC'), seg('AB'))]), 'AC is not opposite ∢A');
  assert.ok(J('r30-conv', val(ang('BCD'), 30, '°'), [alt('CD', 'ABC'), half(seg('BD'), seg('BC'))]), 'in △BCD, right angle from the altitude');
});

test('the theorem and its converse are not the same reason', () => {
  assert.ok(!J('r30-conv', half(seg('BC'), seg('AB')), [R90, val(ang('BAC'), 30, '°')]));
  assert.ok(!J('r30', val(ang('BAC'), 30, '°'), [R90, half(seg('BC'), seg('AB'))]));
  assert.ok(!justifies('given', half(seg('BC'), seg('AB')), [R90], F, [R90]));
});
