/* node --test src/topics/proofs-v3/model/rules/isosceles.test.mjs
   The isosceles rules: a right line is accepted from what is known; the same line without its condition, a line about
   the wrong angles / the wrong triangle, or a theorem used backwards, is rejected — even on an isosceles drawing. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { figure } from '../figure.js';
import { eq, ang, shape, bis, median, alt, on } from '../claims.js';
import { justifies } from '../logic.js';

// △ABC with AB = AC (apex A), D the foot / midpoint on BC, E another point on BC
const F = figure({ points: { A: [0, 6.5], B: [-4, 0], C: [4, 0], D: [0, 0], E: [2, 0] }, draw: ['AB', 'AC', 'BDEC', 'AD', 'AE'], tris: ['ABD', 'ACD'] });
// a triangle that is not isosceles, with the bisector, the median and the altitude from A
const S = figure({ points: { A: [-1, 5.5], B: [-3.5, 0], C: [7, 0], M: [1.75, 0], H: [-1, 0] }, draw: ['AB', 'AC', 'BHMC', 'AM', 'AH'], tris: ['ABM', 'ACM'] });
const ISO = shape('isosceles', 'ABC', 'A');
const legs = eq('AB', 'AC');
const J = (r, c, known, fig = F) => justifies(r, c, known, fig, known);

test('iso-def: the shape gives the legs, the legs give the shape — only with apex A', () => {
  assert.ok(J('iso-def', legs, [ISO]));
  assert.ok(J('iso-def', eq('CA', 'BA'), [ISO]));
  assert.ok(J('iso-def', ISO, [legs]));
  assert.ok(!J('iso-def', legs, []), 'nothing known');
  assert.ok(!J('iso-def', eq('AB', 'BC'), [ISO]), 'AB and BC are not the legs of apex A');
  assert.ok(!J('iso-def', shape('isosceles', 'ABC', 'B'), [legs]), 'the apex is A, not B');
  assert.ok(!J('iso-def', eq(ang('ABC'), ang('ACB')), [ISO]), 'angles are a theorem, not the definition');
});

test('iso-base-angles: from the legs or the shape, only the base angles, any name of them', () => {
  assert.ok(J('iso-base-angles', eq(ang('ABC'), ang('ACB')), [legs]));
  assert.ok(J('iso-base-angles', eq(ang('ABD'), ang('ACD')), [ISO]), '∢ABD is ∢B (D on BC)');
  assert.ok(J('iso-base-angles', eq(ang('ACE'), ang('ABE')), [legs]), '∢ACE is ∢C (E on BC)');
  assert.ok(!J('iso-base-angles', eq(ang('ABC'), ang('ACB')), []), 'the legs are not known');
  assert.ok(!J('iso-base-angles', eq(ang('BAD'), ang('CAD')), [legs]), 'not base angles');
  assert.ok(!J('iso-base-angles', eq(ang('ABC'), ang('BAC')), [legs]), 'a base angle and the apex angle');
  assert.ok(!J('iso-base-angles', eq(ang('ABC'), ang('ACB')), [eq('AB', 'BC')]), 'other legs → other base angles');
  // the converse direction does not work: equal angles do not give equal angles "by the theorem"
  assert.ok(!J('iso-base-angles', legs, [eq(ang('ABC'), ang('ACB'))]));
});

test('iso-apex: isosceles + one of bisector / altitude / median → the other two', () => {
  const b = bis('AD', 'BAC'), h = alt('AD', 'ABC'), m = median('AD', 'ABC');
  assert.ok(J('iso-apex', m, [legs, b]));
  assert.ok(J('iso-apex', h, [legs, b]));
  assert.ok(J('iso-apex', b, [ISO, h]));
  assert.ok(J('iso-apex', m, [ISO, h]));
  assert.ok(J('iso-apex', b, [legs, m]));
  assert.ok(J('iso-apex', h, [legs, m]));
  assert.ok(!J('iso-apex', m, [b]), 'not known to be isosceles');
  assert.ok(!J('iso-apex', m, [legs]), 'no line from the apex is known');
  assert.ok(!J('iso-apex', alt('AE', 'ABC'), [legs, b]), 'AE is another segment');
  assert.ok(!J('iso-apex', eq('BD', 'DC'), [legs, b]), 'the equal halves come from the median definition, a line later');
  // a non-isosceles triangle: the bisector is not the median
  assert.ok(!J('iso-apex', median('AM', 'ABC'), [bis('AM', 'BAC')], S));
});

test('iso-conv-angles: two equal angles → isosceles (or its legs); not the other way round', () => {
  const base = eq(ang('ABC'), ang('ACB'));
  assert.ok(J('iso-conv-angles', ISO, [base]));
  assert.ok(J('iso-conv-angles', legs, [base]));
  assert.ok(J('iso-conv-angles', ISO, [eq(ang('ABD'), ang('ACE'))]), 'other names of ∢B and ∢C');
  assert.ok(!J('iso-conv-angles', ISO, []));
  assert.ok(!J('iso-conv-angles', shape('isosceles', 'ABC', 'B'), [base]), 'equal angles at B and C make A the apex');
  assert.ok(!J('iso-conv-angles', eq('AB', 'BC'), [base]));
  assert.ok(!J('iso-conv-angles', ISO, [legs]), 'the legs are the definition, not this theorem');
});

test('iso-conv-bis-alt and iso-conv-med-alt: the two conditions together, from the same vertex', () => {
  const b = bis('AD', 'BAC'), h = alt('AD', 'ABC'), m = median('AD', 'ABC');
  assert.ok(J('iso-conv-bis-alt', ISO, [b, h]));
  assert.ok(J('iso-conv-bis-alt', legs, [b, h]));
  assert.ok(J('iso-conv-med-alt', ISO, [m, h]));
  assert.ok(!J('iso-conv-bis-alt', ISO, [b]), 'a bisector alone');
  assert.ok(!J('iso-conv-bis-alt', ISO, [m, h]), 'median + altitude is the other theorem');
  assert.ok(!J('iso-conv-med-alt', ISO, [h]), 'an altitude alone');
  assert.ok(!J('iso-conv-med-alt', ISO, [b, h]), 'bisector + altitude is the other theorem');
  assert.ok(!J('iso-conv-med-alt', shape('isosceles', 'ABC', 'B'), [m, h]), 'the apex is where the segment starts');
  // on a triangle that is not isosceles nothing gives it, even with a true median
  assert.ok(!J('iso-conv-med-alt', shape('isosceles', 'ABC', 'A'), [median('AM', 'ABC')], S));
});

test('the rules work through justifies() like the built-in reasons (no false positives on facts)', () => {
  const facts = [legs, on('D', 'BC'), bis('AD', 'BAC')];
  assert.ok(justifies('iso-apex', alt('AD', 'ABC'), facts, F, facts));
  assert.ok(!justifies('given', alt('AD', 'ABC'), facts, F, facts));
  assert.ok(!justifies('iso-def', eq('BD', 'DC'), facts, F, facts));
});
