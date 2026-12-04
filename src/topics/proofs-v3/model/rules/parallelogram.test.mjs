/* node --test src/topics/proofs-v3/model/rules/parallelogram.test.mjs
   The chapter 6 rules: the properties only for a known parallelogram (and only the opposite / adjacent parts they name);
   the ways to prove a parallelogram only from what is known — never from the drawing, never with a missing pair. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { figure } from '../figure.js';
import { eq, ang, par, shape, mid, val, seg } from '../claims.js';
import { justifies } from '../logic.js';

// parallelogram ABCD, the diagonals meet at O
const F = figure({ points: { A: [0, 0], B: [8, 0], C: [11, 4], D: [3, 4], O: [5.5, 2] }, draw: ['ABCDA', 'AOC', 'BOD'], tris: ['ABC', 'CDA'] });
const PG = shape('parallelogram', 'ABCD');
const J = (r, c, known, fig = F) => justifies(r, c, known, fig, known);

test('pgram-def: two parallel pairs ⇄ parallelogram', () => {
  assert.ok(J('pgram-def', PG, [par('AB', 'DC'), par('AD', 'BC')]));
  assert.ok(!J('pgram-def', PG, [par('AB', 'DC')]), 'one pair = maybe a trapezoid');
  assert.ok(J('pgram-def', par('AB', 'CD'), [PG]));
  assert.ok(J('pgram-def', par('DA', 'CB'), [PG]));
  assert.ok(!J('pgram-def', par('AC', 'BD'), [PG]), 'the diagonals are not parallel');
});

test('pgram-sides / pgram-angles / pgram-adjacent / pgram-diags: properties of a known parallelogram', () => {
  assert.ok(J('pgram-sides', eq('AB', 'DC'), [PG]));
  assert.ok(J('pgram-sides', eq('BC', 'AD'), [PG]));
  assert.ok(!J('pgram-sides', eq('AB', 'BC'), [PG]), 'adjacent sides are not equal');
  assert.ok(!J('pgram-sides', eq('AB', 'DC'), [par('AB', 'DC'), par('AD', 'BC')]), 'the shape line is not written yet');
  assert.ok(J('pgram-sides', val(seg('DC'), 8), [PG, val(seg('AB'), 8)]), 'a length from the opposite side');
  assert.ok(J('pgram-angles', eq(ang('DAB'), ang('BCD')), [PG]));
  assert.ok(J('pgram-angles', eq(ang('ABC'), ang('CDA')), [PG]));
  assert.ok(!J('pgram-angles', eq(ang('DAB'), ang('ABC')), [PG]), 'adjacent angles are not equal');
  const a = Math.atan2(4, 3) * 180 / Math.PI;                  // ∢DAB on this drawing
  assert.ok(J('pgram-angles', val(ang('BCD'), a, '°'), [PG, val(ang('DAB'), a, '°')]));
  assert.ok(J('pgram-adjacent', val(ang('ABC'), 180 - a, '°'), [PG, val(ang('DAB'), a, '°')]));
  assert.ok(!J('pgram-adjacent', val(ang('BCD'), 180 - a, '°'), [PG, val(ang('DAB'), a, '°')]), 'the opposite angle is not adjacent');
  assert.ok(!J('pgram-adjacent', val(ang('ABC'), 180 - a, '°'), [val(ang('DAB'), a, '°')]), 'no parallelogram known');
  assert.ok(J('pgram-diags', eq('AO', 'OC'), [PG]));
  assert.ok(J('pgram-diags', eq('BO', 'OD'), [PG]));
  assert.ok(J('pgram-diags', mid('O', 'BD'), [PG]));
  assert.ok(!J('pgram-diags', eq('AO', 'BO'), [PG]), 'the diagonals are not equal halves of each other');
});

test('the ways to prove a parallelogram', () => {
  assert.ok(J('pgram-by-sides', PG, [eq('AB', 'DC'), eq('AD', 'BC')]));
  assert.ok(!J('pgram-by-sides', PG, [eq('AB', 'DC')]), 'one pair is not enough');
  assert.ok(J('pgram-by-pair', PG, [eq('AB', 'DC'), par('AB', 'DC')]));
  assert.ok(!J('pgram-by-pair', PG, [eq('AB', 'DC'), par('AD', 'BC')]), 'equal and parallel must be the SAME pair');
  assert.ok(J('pgram-by-diags', PG, [eq('AO', 'OC'), eq('BO', 'OD')]));
  assert.ok(J('pgram-by-diags', PG, [mid('O', 'AC'), mid('O', 'BD')]));
  assert.ok(!J('pgram-by-diags', PG, [eq('AO', 'OC')]), 'only one diagonal is cut in half');
  assert.ok(J('pgram-by-angles', PG, [eq(ang('DAB'), ang('BCD')), eq(ang('ABC'), ang('CDA'))]));
  assert.ok(!J('pgram-by-angles', PG, [eq(ang('DAB'), ang('BCD'))]), 'one pair of opposite angles is not enough');
  const a = Math.atan2(4, 3) * 180 / Math.PI, v = (n, d) => val(ang(n), d, '°');
  assert.ok(J('pgram-by-adjacent', PG, [v('DAB', a), v('ABC', 180 - a), v('BCD', a), v('CDA', 180 - a)]));
  assert.ok(!J('pgram-by-adjacent', PG, [v('DAB', a), v('ABC', 180 - a)]), 'all four angles are needed');
});

test('pgram-diags: AC = BD from a half of one known equal to a half of the other (check 3 g9d #8)', () => {
  assert.ok(J('pgram-diags', eq('AC', 'BD'), [PG, eq('AO', 'DO')]), 'AO = DO → AC = 2·AO = 2·DO = BD');
  assert.ok(J('pgram-diags', eq('BD', 'AC'), [PG, eq('OB', 'OC')]));
  assert.ok(!J('pgram-diags', eq('AC', 'BD'), [PG]), 'nothing known about the halves');
  assert.ok(!J('pgram-diags', eq('AC', 'BD'), [PG, eq('AO', 'OC')]), 'two halves of ONE diagonal say nothing about the other');
  assert.ok(!J('pgram-diags', eq('AC', 'BD'), [eq('AO', 'DO')]), 'the parallelogram line is not written yet');
});
