/* node --test src/topics/proofs-v3/model/rules/kite.test.mjs
   The kite rules: a right line is accepted from what is known; the same line without the kite (or without its two
   pairs), about the wrong corners, or a theorem used backwards, is rejected — even on a kite drawing. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { figure } from '../figure.js';
import { eq, ang, cong, shape, bis, mid, perp, on, val } from '../claims.js';
import { justifies } from '../logic.js';

// kite ABCD: heads A [0,0] and C [10,0], side corners B [2.5,3.5] and D [2.5,-3.5]; the diagonals meet at O; E on AC
const F = figure({ points: { A: [0, 0], B: [2.5, 3.5], C: [10, 0], D: [2.5, -3.5], O: [2.5, 0], E: [6, 0] },
  draw: ['ABCDA', 'AOEC', 'BOD', 'BE', 'DE'], tris: ['ABE', 'ADE', 'AOB', 'AOD'] });
// a quadrilateral with perpendicular diagonals that is NOT a kite (O is the midpoint of neither)
const Q = figure({ points: { A: [0, 0], B: [3, 3], C: [10, 0], D: [3, -5], O: [3, 0] }, draw: ['ABCDA', 'AOC', 'BOD'], tris: ['AOB', 'AOD'] });
const KITE = shape('kite', 'ABCD');
const pairs = [eq('AB', 'AD'), eq('CB', 'CD')];
const K = [KITE, ...pairs];
const J = (r, c, known, fig = F) => justifies(r, c, known, fig, known);

test('kite-def: two disjoint pairs of adjacent sides → kite; a known kite → its pairs', () => {
  assert.ok(J('kite-def', KITE, pairs));
  assert.ok(J('kite-def', shape('kite', 'BCDA'), pairs), 'any name of the same quadrilateral');
  assert.ok(!J('kite-def', KITE, [eq('AB', 'AD')]), 'one pair is not enough');
  assert.ok(!J('kite-def', KITE, [eq('AB', 'AD'), eq('AB', 'BC')]), 'two pairs that share the side AB are not disjoint');
  assert.ok(!J('kite-def', KITE, [eq('AB', 'CD'), eq('BC', 'DA')]), 'opposite sides are not adjacent pairs');
  assert.ok(J('kite-def', eq('AB', 'AD'), K));
  assert.ok(!J('kite-def', eq('AB', 'AD'), [KITE]), 'the shape alone does not say which corners are the heads');
  assert.ok(!J('kite-def', eq('AB', 'CB'), K), 'not a pair of the kite');
});

test('kite-side-angles: only the angles at the side corners, only for a known kite', () => {
  assert.ok(J('kite-side-angles', eq(ang('ABC'), ang('ADC')), K));
  assert.ok(J('kite-side-angles', eq(ang('ADC'), ang('ABC')), K));
  assert.ok(!J('kite-side-angles', eq(ang('ABC'), ang('ADC')), pairs), 'the kite is not written yet');
  assert.ok(!J('kite-side-angles', eq(ang('ABC'), ang('ADC')), [KITE]), 'the heads are not known');
  assert.ok(!J('kite-side-angles', eq(ang('BAD'), ang('BCD')), K), 'the head angles are not equal');
  assert.ok(!J('kite-side-angles', eq(ang('ABO'), ang('ADO')), K), 'half of a side angle is not this theorem');
});

test('kite-main-diag: bisects the head angles, bisects BD, is perpendicular to it', () => {
  assert.ok(J('kite-main-diag', bis('AC', 'BAD'), K));
  assert.ok(J('kite-main-diag', bis('CA', 'BCD'), K));
  assert.ok(J('kite-main-diag', eq(ang('BAE'), ang('DAE')), K), 'the halves of the head angle, E on AC');
  assert.ok(J('kite-main-diag', eq(ang('BCA'), ang('DCA')), K));
  assert.ok(J('kite-main-diag', mid('O', 'BD'), K));
  assert.ok(J('kite-main-diag', eq('BO', 'OD'), K));
  assert.ok(J('kite-main-diag', perp('AC', 'BD'), K));
  assert.ok(J('kite-main-diag', eq(ang('AOB'), ang('AOD'), 90), K));
  assert.ok(J('kite-main-diag', eq(ang('EOB'), ang('EOD'), 90), K));
  assert.ok(!J('kite-main-diag', bis('BD', 'ABC'), K), 'the secondary diagonal does not bisect the side angles');
  assert.ok(!J('kite-main-diag', eq('AO', 'OC'), K), 'the main diagonal is not bisected');
  assert.ok(!J('kite-main-diag', eq(ang('ABO'), ang('CBO')), K), 'not a head angle');
  assert.ok(!J('kite-main-diag', perp('AC', 'BD'), [KITE]), 'the heads are not known');
  assert.ok(!J('kite-main-diag', perp('AC', 'BD'), pairs), 'the kite is not written yet');
  // perpendicular diagonals do not make a kite: no rule gives BO = OD there
  assert.ok(!J('kite-main-diag', eq('BO', 'OD'), [shape('kite', 'ABCD'), eq('AB', 'AD')], Q));
});

test('kite-cong: the main diagonal splits the kite into two congruent triangles, in the right order', () => {
  assert.ok(J('kite-cong', cong('ABC', 'ADC'), K));
  assert.ok(J('kite-cong', cong('CBA', 'CDA'), K));
  assert.ok(!J('kite-cong', cong('ABC', 'CDA'), K), 'wrong matching');
  assert.ok(!J('kite-cong', cong('ABD', 'CBD'), K), 'the secondary diagonal does not split it into congruent triangles');
  assert.ok(!J('kite-cong', cong('ABC', 'ADC'), pairs), 'the kite is not written yet');
});

test('perp-def: a known ⊥ gives right angles where the lines meet, one arm on each', () => {
  const facts = [perp('AC', 'BD'), on('O', 'AC'), mid('O', 'BD')];
  assert.ok(J('perp-def', eq(ang('AOB'), ang('AOD'), 90), facts));
  assert.ok(J('perp-def', eq(ang('COB'), ang('COD'), 90), facts));
  assert.ok(J('perp-def', val(ang('AOB'), 90, '°'), facts));
  assert.ok(!J('perp-def', eq(ang('AOB'), ang('AOD'), 90), [mid('O', 'BD')]), 'no ⊥ known');
  assert.ok(!J('perp-def', eq(ang('ABO'), ang('ADO')), facts), 'not right angles');
  assert.ok(!J('perp-def', eq(ang('BAO'), ang('DAO'), 90), facts), 'not where the lines meet');
});

test('the rules work through justifies() like the built-in reasons', () => {
  assert.ok(justifies('kite-main-diag', perp('AC', 'BD'), K, F, K));
  assert.ok(!justifies('given', perp('AC', 'BD'), K, F, K));
  assert.ok(justifies('given', eq('AB', 'AD'), K, F, K));
});
