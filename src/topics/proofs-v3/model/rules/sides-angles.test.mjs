/* node --test src/topics/proofs-v3/model/rules/sides-angles.test.mjs
   C7 (side-angle) and its converse C8 (angle-side): the comparison must be known (given, a line, values, or one step
   through a known equality); the two parts must be in one triangle; and the theorem must not be used backwards. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { figure } from '../figure.js';
import { eq, ang, seg, gt, val } from '../claims.js';
import { justifies } from '../logic.js';

// △ABC with AB = 8, AC = 5, BC ≈ 9.93; D on BC with AD = AC
const F = figure({ points: { A: [0, 4], B: [-Math.sqrt(48), 0], C: [3, 0], D: [-3, 0] }, draw: ['AB', 'AC', 'BDC', 'AD'], tris: ['ABD', 'ADC'] });
const J = (r, c, known, fig = F) => justifies(r, c, known, fig, known);

test('side-angle: the bigger side → the bigger angle opposite it', () => {
  assert.ok(J('side-angle', gt(ang('ACB'), ang('ABC')), [gt('AB', 'AC')]), 'AB > AC → ∢C > ∢B');
  assert.ok(J('side-angle', gt(ang('C'), ang('ABD')), [gt('AB', 'AC')]), 'the same angles under other names');
  assert.ok(J('side-angle', gt(ang('ACB'), ang('ABC')), [val(seg('AB'), 8), val(seg('AC'), 5)]), 'from values');
  assert.ok(J('side-angle', gt(ang('ADB'), ang('ABD')), [val(seg('AB'), 8), val(seg('AC'), 5), eq('AD', 'AC')]), 'AD = AC = 5 < AB = 8');
  assert.ok(J('side-angle', gt(ang('ADB'), ang('ABD')), [gt('AB', 'AC'), eq('AD', 'AC')]), 'AB > AC = AD');
});

test('side-angle: rejects a backwards claim, an unknown comparison, the converse direction, two triangles', () => {
  assert.ok(!J('side-angle', gt(ang('ABC'), ang('ACB')), [gt('AB', 'AC')]), 'the smaller angle is opposite the smaller side');
  assert.ok(!J('side-angle', gt(ang('ACB'), ang('ABC')), []), 'nothing known');
  assert.ok(!J('side-angle', gt(ang('ACB'), ang('ABC')), [val(seg('AB'), 5), val(seg('AC'), 5)]), 'equal values are not bigger');
  assert.ok(!J('side-angle', gt('AB', 'AC'), [gt(ang('ACB'), ang('ABC'))]), 'that is the converse (angle-side)');
  assert.ok(!J('side-angle', gt(ang('ADB'), ang('ACB')), [gt('AB', 'AD')]), '∢ADB and ∢ACB are not in one triangle');
});

test('angle-side: the bigger angle → the bigger side opposite it', () => {
  assert.ok(J('angle-side', gt('AB', 'AC'), [gt(ang('ACB'), ang('ABC'))]));
  assert.ok(J('angle-side', gt('AB', 'AD'), [val(ang('ADB'), 70, '°'), val(ang('ABC'), 50, '°')]), '∢ADB = 70° > ∢B = 50° in △ABD');
  assert.ok(J('angle-side', gt('DC', 'AD'), [val(ang('DAC'), 70, '°'), eq(ang('ABD'), ang('ACD'), 40)]), 'a value through ∢B = ∢C = 40°');
});

test('angle-side: rejects a backwards claim, the theorem used for angles, sides not in one triangle', () => {
  assert.ok(!J('angle-side', gt('AC', 'AB'), [gt(ang('ACB'), ang('ABC'))]), 'backwards');
  assert.ok(!J('angle-side', gt('AB', 'AC'), [gt('AB', 'AC')]), 'a side comparison does not prove itself by this theorem');
  assert.ok(!J('angle-side', gt(ang('ACB'), ang('ABC')), [gt(ang('ACB'), ang('ABC'))]), 'angles are side-angle territory');
  assert.ok(!J('angle-side', gt('AB', 'DC'), [gt(ang('ACB'), ang('ABC'))]), 'AB and DC share no corner');
});
