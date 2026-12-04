/* node --test src/topics/proofs-v3/model/rules/isosceles9.test.mjs
   E6: a median that is also the bisector (one segment, from one corner) → isosceles. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { figure } from '../figure.js';
import { eq, shape, bis, median, alt } from '../claims.js';
import { justifies } from '../logic.js';

// isosceles ABC (apex A), D the midpoint of BC
const F = figure({ points: { A: [0, 7], B: [-4, 0], C: [4, 0], D: [0, 0] }, draw: ['AB', 'AC', 'BDC', 'AD'], tris: ['ABD', 'ACD'] });
const J = (c, known, fig = F) => justifies('iso-conv-med-bis', c, known, fig, known);
const MB = [median('AD', 'ABC'), bis('AD', 'BAC')];

test('iso-conv-med-bis: median + bisector of one segment → isosceles (shape or legs)', () => {
  assert.ok(J(shape('isosceles', 'ABC', 'A'), MB));
  assert.ok(J(eq('AB', 'AC'), MB));
  assert.ok(J(eq('AC', 'AB'), MB), 'either order of the legs');
});

test('iso-conv-med-bis: rejects one of the two, the altitude instead, or the wrong apex', () => {
  assert.ok(!J(shape('isosceles', 'ABC', 'A'), [median('AD', 'ABC')]), 'a median alone is not enough');
  assert.ok(!J(shape('isosceles', 'ABC', 'A'), [bis('AD', 'BAC')]), 'a bisector alone is not enough');
  assert.ok(!J(shape('isosceles', 'ABC', 'A'), [median('AD', 'ABC'), alt('AD', 'ABC')]), 'median + altitude is E5, not this theorem');
  assert.ok(!J(eq('BA', 'BC'), MB), 'the legs of another apex');
  assert.ok(!J(shape('isosceles', 'ABC', 'B'), MB), 'the apex is where the segment starts');
});

test('iso-conv-med-bis: the median and the bisector must be the same segment', () => {
  // E the midpoint of AC; BE a median, AD a bisector — two different segments
  const G = figure({ points: { A: [1, 6], B: [-4, 0], C: [7, 0], D: [0.9, 0], E: [4, 3] }, draw: ['AB', 'AEC', 'BDC', 'AD', 'BE'], tris: ['ABD', 'ACD'] });
  assert.ok(!justifies('iso-conv-med-bis', shape('isosceles', 'ABC', 'A'), [median('BE', 'ABC'), bis('AD', 'BAC')], G, []));
  assert.ok(!justifies('iso-conv-med-bis', shape('isosceles', 'ABC', 'B'), [median('BE', 'ABC'), bis('AD', 'BAC')], G, []));
});
