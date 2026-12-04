/* node --test src/topics/proofs-v3/model/rules/rhombus.test.mjs
   The chapter 8 rules: the properties only for a known rhombus; the ways to prove a rhombus only from what is known
   (all four sides, or a parallelogram first and then adjacent sides / perpendicular diagonals / a bisected angle). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { figure } from '../figure.js';
import { eq, ang, shape, val, seg, perp, bis } from '../claims.js';
import { justifies } from '../logic.js';

// rhombus ABCD, side 5: A [0,0], B [5,0], D [3,4], C [8,4]; the diagonals meet at O [4,2]; E on AB
const F = figure({ points: { A: [0, 0], B: [5, 0], C: [8, 4], D: [3, 4], O: [4, 2], E: [2, 0] }, draw: ['AEB', 'BC', 'CD', 'DA', 'AOC', 'BOD', 'EC'], tris: ['ABC', 'ADC', 'AOB', 'AOD'] });
const RH = shape('rhombus', 'ABCD'), PG = shape('parallelogram', 'ABCD');
const J = (r, c, known, fig = F) => justifies(r, c, known, fig, known);
const v = (n, d) => val(ang(n), d, '°');

test('rhom-def: four equal sides ⇄ rhombus', () => {
  assert.ok(J('rhom-def', RH, [eq('AB', 'BC'), eq('BC', 'CD'), eq('CD', 'DA')]), 'a chain of equalities');
  assert.ok(J('rhom-def', RH, [val(seg('AB'), 5), val(seg('BC'), 5), val(seg('CD'), 5), val(seg('DA'), 5)]), 'equal lengths');
  assert.ok(!J('rhom-def', RH, [eq('AB', 'BC'), eq('CD', 'DA')]), 'two pairs that are not joined: maybe a kite');
  assert.ok(J('rhom-def', eq('AB', 'BC'), [RH]));
  assert.ok(J('rhom-def', eq('AB', 'CD'), [RH]));
  assert.ok(!J('rhom-def', eq('AB', 'AC'), [RH]), 'a diagonal is not a side');
  assert.ok(!J('rhom-def', eq('AB', 'BC'), [PG]), 'a parallelogram is not enough');
  assert.ok(J('rhom-def', val(seg('CD'), 5), [RH, val(seg('AB'), 5)]));
});

test('rhom-pgram, rhom-diags-perp, rhom-diags-bisect: properties of a known rhombus', () => {
  assert.ok(J('rhom-pgram', PG, [RH]));
  assert.ok(J('rhom-diags-perp', perp('AC', 'BD'), [RH]));
  assert.ok(J('rhom-diags-perp', perp('AO', 'OD'), [RH]), 'parts of the diagonals');
  assert.ok(J('rhom-diags-perp', v('AOB', 90), [RH]));
  assert.ok(J('rhom-diags-perp', eq(ang('AOB'), ang('AOD'), 90), [RH]));
  assert.ok(!J('rhom-diags-perp', perp('AC', 'BD'), [PG]), 'only in a rhombus');
  assert.ok(!J('rhom-diags-perp', perp('AB', 'BC'), [RH]), 'the sides are not perpendicular');
  assert.ok(J('rhom-diags-bisect', bis('AC', 'BAD'), [RH]));
  assert.ok(J('rhom-diags-bisect', eq(ang('BAC'), ang('DAC')), [RH]));
  assert.ok(J('rhom-diags-bisect', eq(ang('EAC'), ang('DAO')), [RH]), 'the halves under other names');
  assert.ok(J('rhom-diags-bisect', eq(ang('ABD'), ang('CBD')), [RH]));
  assert.ok(!J('rhom-diags-bisect', eq(ang('BAC'), ang('DAC')), [PG]), 'only in a rhombus');
  assert.ok(!J('rhom-diags-bisect', eq(ang('BAC'), ang('ABD')), [RH]), 'halves of different corners');
  const half = Math.atan2(4, 8) * 180 / Math.PI;               // ∢BAC on this drawing
  assert.ok(J('rhom-diags-bisect', v('BAC', half), [RH, v('DAC', half)]));
});

test('the ways to prove a rhombus', () => {
  assert.ok(J('rhom-by-adjacent', RH, [PG, eq('AB', 'BC')]));
  assert.ok(J('rhom-by-adjacent', RH, [PG, eq('DA', 'AB')]));
  assert.ok(!J('rhom-by-adjacent', RH, [PG, eq('AB', 'DC')]), 'opposite sides are equal in every parallelogram');
  assert.ok(!J('rhom-by-adjacent', RH, [eq('AB', 'BC')]), 'no parallelogram known');
  assert.ok(J('rhom-by-perp', RH, [PG, perp('AC', 'BD')]));
  assert.ok(J('rhom-by-perp', RH, [PG, v('AOB', 90)]), 'a right angle where the diagonals meet');
  assert.ok(!J('rhom-by-perp', RH, [perp('AC', 'BD')]), 'perpendicular diagonals alone: maybe a kite');
  assert.ok(J('rhom-by-bisect', RH, [PG, bis('AC', 'BAD')]));
  assert.ok(J('rhom-by-bisect', RH, [PG, eq(ang('EAC'), ang('DAC'))]), 'the two halves known equal');
  assert.ok(!J('rhom-by-bisect', RH, [bis('AC', 'BAD')]), 'no parallelogram known');
  assert.ok(!J('rhom-by-bisect', RH, [PG, eq(ang('BAC'), ang('ABD'))]), 'not the two halves of one corner');
});
