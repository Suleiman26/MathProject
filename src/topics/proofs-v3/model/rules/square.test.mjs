/* node --test src/topics/proofs-v3/model/rules/square.test.mjs
   The chapter 9 rules: the properties only for a known square; the ways to prove a square only from what is known
   (all sides + all angles; a rectangle with adjacent sides equal; a rhombus with equal diagonals). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { figure } from '../figure.js';
import { eq, ang, shape, val, seg } from '../claims.js';
import { justifies } from '../logic.js';

// square ABCD, side 6, the diagonals meet at O
const F = figure({ points: { A: [0, 0], B: [6, 0], C: [6, 6], D: [0, 6], O: [3, 3] }, draw: ['ABCDA', 'AOC', 'BOD'], tris: ['ABC', 'ADC', 'AOB'] });
const SQ = shape('square', 'ABCD'), RE = shape('rectangle', 'ABCD'), RH = shape('rhombus', 'ABCD');
const J = (r, c, known, fig = F) => justifies(r, c, known, fig, known);
const v = (n, d) => val(ang(n), d, '°');
const SIDES = [eq('AB', 'BC'), eq('BC', 'CD'), eq('CD', 'DA')];
const RIGHT = [v('DAB', 90), v('ABC', 90), v('BCD', 90), v('CDA', 90)];

test('sq-def: all sides and all angles ⇄ square', () => {
  assert.ok(J('sq-def', SQ, [...SIDES, ...RIGHT]));
  assert.ok(!J('sq-def', SQ, SIDES), 'equal sides alone: a rhombus');
  assert.ok(!J('sq-def', SQ, RIGHT), 'right angles alone: a rectangle');
  assert.ok(J('sq-def', eq('AB', 'BC'), [SQ]));
  assert.ok(J('sq-def', v('BCD', 90), [SQ]));
  assert.ok(!J('sq-def', eq('AB', 'AC'), [SQ]), 'a diagonal is not a side');
  assert.ok(!J('sq-def', v('AOB', 90), [SQ]), 'not a corner of the square');
  assert.ok(!J('sq-def', eq('AB', 'BC'), [RE]), 'a rectangle is not enough');
  assert.ok(J('sq-def', val(seg('DA'), 6), [SQ, val(seg('AB'), 6)]));
});

test('sq-rect-rhom: a known square is a rectangle and a rhombus', () => {
  assert.ok(J('sq-rect-rhom', RE, [SQ]));
  assert.ok(J('sq-rect-rhom', RH, [SQ]));
  assert.ok(!J('sq-rect-rhom', RH, [RE]), 'a rectangle is not a rhombus');
  assert.ok(!J('sq-rect-rhom', shape('parallelogram', 'ABCD'), [SQ]), 'via the rectangle or the rhombus');
});

test('the ways to prove a square', () => {
  assert.ok(J('sq-by-rhom-diags', SQ, [RH, eq('AC', 'BD')]));
  assert.ok(J('sq-by-rhom-diags', SQ, [RH, eq('AO', 'BO')]), 'a half of one = a half of the other');
  assert.ok(!J('sq-by-rhom-diags', SQ, [eq('AC', 'BD')]), 'no rhombus known');
  assert.ok(!J('sq-by-rhom-diags', SQ, [RE, eq('AC', 'BD')]), 'a rectangle with equal diagonals is just a rectangle');
  assert.ok(J('sq-by-rect-adjacent', SQ, [RE, eq('AB', 'BC')]));
  assert.ok(J('sq-by-rect-adjacent', SQ, [RE, eq('DA', 'AB')]));
  assert.ok(!J('sq-by-rect-adjacent', SQ, [RE, eq('AB', 'DC')]), 'opposite sides are equal in every rectangle');
  assert.ok(!J('sq-by-rect-adjacent', SQ, [RH, eq('AB', 'BC')]), 'needs a rectangle');
});
