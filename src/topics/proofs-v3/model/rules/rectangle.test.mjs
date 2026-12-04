/* node --test src/topics/proofs-v3/model/rules/rectangle.test.mjs
   The chapter 7 rules: the properties only for a known rectangle; the ways to prove a rectangle only from what is known
   (a parallelogram first, then one right angle / equal diagonals; or three right angles) — never from the drawing. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { figure } from '../figure.js';
import { eq, ang, shape, val, seg, perp } from '../claims.js';
import { justifies } from '../logic.js';

// rectangle ABCD 8 × 6 (diagonals 10), the diagonals meet at O; E on BC
const F = figure({ points: { A: [0, 0], B: [8, 0], C: [8, 6], D: [0, 6], O: [4, 3], E: [8, 2] }, draw: ['AB', 'BEC', 'CD', 'DA', 'AOC', 'BOD', 'AE'], tris: ['ABC', 'BAD', 'ABE'] });
const RE = shape('rectangle', 'ABCD'), PG = shape('parallelogram', 'ABCD');
const J = (r, c, known, fig = F) => justifies(r, c, known, fig, known);
const v = (n, d) => val(ang(n), d, '°');

test('rect-def: a known rectangle has right corners; four right corners make a rectangle', () => {
  assert.ok(J('rect-def', v('DAB', 90), [RE]));
  assert.ok(J('rect-def', eq(ang('ABE'), ang('BCD'), 90), [RE]), 'a corner under another name (E on BC)');
  assert.ok(!J('rect-def', v('AOB', 90), [RE]), 'the angle between the diagonals is not a corner');
  assert.ok(!J('rect-def', v('DAB', 90), [PG]), 'a parallelogram is not enough');
  assert.ok(J('rect-def', RE, [v('DAB', 90), v('ABC', 90), v('BCD', 90), v('CDA', 90)]));
  assert.ok(!J('rect-def', RE, [v('DAB', 90), v('ABC', 90)]), 'two right angles are not enough');
});

test('rect-pgram and rect-diags: a known rectangle is a parallelogram; its diagonals are equal', () => {
  assert.ok(J('rect-pgram', PG, [RE]));
  assert.ok(!J('rect-pgram', PG, [shape('rhombus', 'ABCD')]));
  assert.ok(J('rect-diags', eq('AC', 'BD'), [RE]));
  assert.ok(J('rect-diags', eq('AO', 'BO'), [RE]), 'a half of one = a half of the other');
  assert.ok(J('rect-diags', eq('OC', 'OD'), [RE]));
  assert.ok(!J('rect-diags', eq('AO', 'OC'), [RE]), 'the two halves of one diagonal are the parallelogram theorem');
  assert.ok(!J('rect-diags', eq('AB', 'BC'), [RE]), 'adjacent sides are not equal');
  assert.ok(!J('rect-diags', eq('AC', 'BD'), [PG]), 'only in a rectangle');
  assert.ok(J('rect-diags', val(seg('BD'), 10), [RE, val(seg('AC'), 10)]));
  assert.ok(!J('rect-diags', val(seg('BD'), 10), [RE]), 'the other diagonal is not known');
});

test('the ways to prove a rectangle', () => {
  assert.ok(J('rect-by-right', RE, [PG, v('ABC', 90)]));
  assert.ok(!J('rect-by-right', RE, [v('ABC', 90)]), 'a quadrilateral with one right angle is not a rectangle');
  assert.ok(!J('rect-by-right', RE, [PG]), 'no right angle known');
  assert.ok(J('rect-by-diags', RE, [PG, eq('AC', 'BD')]));
  assert.ok(J('rect-by-diags', RE, [PG, eq('AO', 'DO')]), 'a half of one = a half of the other, in a parallelogram');
  assert.ok(!J('rect-by-diags', RE, [eq('AC', 'BD')]), 'equal diagonals alone: maybe an isosceles trapezoid');
  assert.ok(!J('rect-by-diags', RE, [PG, eq('AO', 'OC')]), 'halves of the same diagonal say nothing');
  assert.ok(J('rect-by-3right', RE, [v('DAB', 90), v('ABC', 90), v('BCD', 90)]));
  assert.ok(!J('rect-by-3right', RE, [v('DAB', 90), v('ABC', 90)]), 'two are not enough');
  assert.ok(!J('rect-by-3right', RE, [perp('AB', 'BC')]), 'a perpendicular is not yet an angle value');
});
