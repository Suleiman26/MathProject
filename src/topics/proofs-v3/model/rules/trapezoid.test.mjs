/* node --test src/topics/proofs-v3/model/rules/trapezoid.test.mjs
   The chapter 5 rules: the parallel converses accept only the right pair of angles (Z / F) when it is known equal; a
   trapezoid needs one known parallel pair and legs that meet; the isosceles-trapezoid rules need the trapezoid AND its
   bases known. A theorem used backwards, a co-interior pair, or a drawing fact alone is rejected. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { figure } from '../figure.js';
import { eq, ang, par, shape, on, val } from '../claims.js';
import { justifies } from '../logic.js';

// two parallel lines AB (top) and CD (bottom), the transversal G–E–F–H (E on AB, F on CD)
const L = figure({ points: { A: [0, 6], E: [5, 6], B: [12, 6], C: [0, 0], F: [3, 0], D: [12, 0], G: [17 / 3, 8], H: [7 / 3, -2] },
  draw: ['AEB', 'CFD', 'GEFH'], angles: ['AEF', 'EFD', 'BEF', 'EFC', 'GEB', 'GEA', 'HFD'] });
// the same, but the lines are not parallel (CD tilted): equal-looking claims must not prove anything there either
const J = (r, c, known, fig = L) => justifies(r, c, known, fig, known);

test('par-by-alternate: equal alternate angles → parallel; the co-interior pair, an unknown pair, or the forward theorem → no', () => {
  assert.ok(J('par-by-alternate', par('AB', 'CD'), [eq(ang('AEF'), ang('EFD'))]));
  assert.ok(J('par-by-alternate', par('CD', 'AB'), [eq(ang('BEF'), ang('EFC'))]), 'the other Z, the lines in any order');
  assert.ok(J('par-by-alternate', par('EB', 'FD'), [eq(ang('AEF'), ang('EFD'))]), 'parts of the same lines');
  const v = (n, d) => val(ang(n), d, '°');
  assert.ok(J('par-by-alternate', par('AB', 'CD'), [v('AEF', 108.43494882), v('EFD', 108.43494882)]), 'the same known value');
  assert.ok(!J('par-by-alternate', par('AB', 'CD'), [eq(ang('GEB'), ang('EFD'))]), 'corresponding is the other theorem');
  assert.ok(!J('par-by-alternate', par('AB', 'CD'), [eq(ang('BEF'), ang('EFD'))]), 'co-interior angles are not alternate');
  assert.ok(!J('par-by-alternate', par('AB', 'CD'), []), 'nothing known');
  assert.ok(!J('par-by-alternate', par('AB', 'CD'), [par('AB', 'CD')]), 'parallel is the claim, not a reason');
  assert.ok(!J('alternate', par('AB', 'CD'), [eq(ang('AEF'), ang('EFD'))]), 'the forward theorem does not prove "parallel"');
  assert.ok(!J('par-by-alternate', eq(ang('AEF'), ang('EFD')), [par('AB', 'CD')]), 'the converse does not give angles');
});

test('par-by-corresponding: equal corresponding angles → parallel', () => {
  assert.ok(J('par-by-corresponding', par('AB', 'CD'), [eq(ang('GEB'), ang('EFD'))]));
  assert.ok(J('par-by-corresponding', par('AB', 'CD'), [eq(ang('AEF'), ang('CFH'))]), 'the pair below the lines');
  assert.ok(!J('par-by-corresponding', par('AB', 'CD'), [eq(ang('AEF'), ang('EFD'))]), 'alternate is the other theorem');
  assert.ok(!J('par-by-corresponding', par('AB', 'CD'), [eq(ang('GEA'), ang('EFD'))]), 'not the same position');
});

// triangle EAB cut by DC (D on EA, C on EB, DC ∥ AB): the trapezoid ABCD, legs AD and BC meet at E
const T = figure({ points: { E: [4, 8], A: [0, 0], B: [10, 0], D: [2, 4], C: [7, 4] }, draw: ['EDA', 'ECB', 'AB', 'DC'], tris: ['EDC', 'EAB'] });
const meet = [on('D', 'EA'), on('C', 'EB')];

test('trap-def: one known parallel pair + legs that meet at E → trapezoid', () => {
  const t = shape('trapezoid', 'ABCD');
  assert.ok(J('trap-def', t, [par('DC', 'AB'), ...meet], T));
  assert.ok(J('trap-def', shape('trapezoid', 'DCBA'), [par('AB', 'DC'), ...meet], T), 'any name');
  assert.ok(!J('trap-def', t, meet, T), 'the parallel pair is not known');
  assert.ok(!J('trap-def', t, [par('DC', 'AB'), on('D', 'EA')], T), 'only one leg is known to pass through E');
  assert.ok(!J('trap-def', t, [par('DC', 'AB')], T), 'nothing says the legs are not parallel');
});

// an isosceles trapezoid ABCD (AB ∥ DC, AD = BC), the diagonals meet at O
const I = figure({ points: { A: [0, 0], B: [10, 0], C: [7, 4], D: [3, 4], O: [5, 20 / 7] }, draw: ['ABCDA', 'AOC', 'BOD'], tris: ['ABD', 'BAC'] });
const ISO = shape('iso-trapezoid', 'ABCD'), TRAP = shape('trapezoid', 'ABCD');
const known = [ISO, par('AB', 'DC'), eq('AD', 'BC')];

test('iso-trap-def: trapezoid + parallel bases + equal legs ⇄ isosceles trapezoid', () => {
  assert.ok(J('iso-trap-def', ISO, [TRAP, par('AB', 'DC'), eq('AD', 'BC')], I));
  assert.ok(!J('iso-trap-def', ISO, [par('AB', 'DC'), eq('AD', 'BC')], I), 'a parallel pair + equal pair could be a parallelogram: the trapezoid must be known');
  assert.ok(!J('iso-trap-def', ISO, [TRAP, par('AB', 'DC'), eq('AB', 'DC')], I), 'the bases are not the legs');
  assert.ok(J('iso-trap-def', eq('AD', 'BC'), known, I));
});

test('iso-trap-angles / iso-trap-diags: only for a known isosceles trapezoid with known bases', () => {
  assert.ok(J('iso-trap-angles', eq(ang('DAB'), ang('CBA')), known, I));
  assert.ok(J('iso-trap-angles', eq(ang('ADC'), ang('BCD')), known, I), 'the other base too');
  assert.ok(!J('iso-trap-angles', eq(ang('DAB'), ang('BCD')), known, I), 'opposite angles are not base angles');
  assert.ok(!J('iso-trap-angles', eq(ang('DAB'), ang('CBA')), [ISO], I), 'the bases are not known');
  assert.ok(!J('iso-trap-angles', eq(ang('DAB'), ang('CBA')), [TRAP, par('AB', 'DC')], I), 'a trapezoid is not enough');
  assert.ok(J('iso-trap-diags', eq('AC', 'BD'), known, I));
  assert.ok(!J('iso-trap-diags', eq('AO', 'BO'), known, I), 'parts of the diagonals are not this theorem');
});

test('iso-trap-by-angles / iso-trap-by-diags: the converses need the trapezoid', () => {
  assert.ok(J('iso-trap-by-angles', ISO, [TRAP, par('AB', 'DC'), eq(ang('DAB'), ang('CBA'))], I));
  assert.ok(J('iso-trap-by-angles', ISO, [TRAP, par('AB', 'DC'), val(ang('ADC'), 126.86989765, '°'), val(ang('BCD'), 126.86989765, '°')], I), 'equal values');
  assert.ok(!J('iso-trap-by-angles', ISO, [par('AB', 'DC'), eq(ang('DAB'), ang('CBA'))], I), 'the trapezoid is not known');
  assert.ok(!J('iso-trap-by-angles', ISO, [TRAP, par('AB', 'DC'), eq(ang('DAB'), ang('BCD'))], I), 'not base angles');
  assert.ok(J('iso-trap-by-diags', ISO, [TRAP, par('AB', 'DC'), eq('AC', 'BD')], I));
  assert.ok(!J('iso-trap-by-diags', ISO, [TRAP, par('AB', 'DC'), eq('AD', 'BC')], I), 'equal legs = the definition, not this theorem');
});
