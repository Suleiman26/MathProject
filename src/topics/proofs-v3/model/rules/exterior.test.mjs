/* node --test src/topics/proofs-v3/model/rules/exterior.test.mjs
   The rules of grade 8 chapter 3 (זווית חיצונית למשולש) and the two grade 7 facts it uses (זוויות צמודות, סכום זוויות
   במשולש): a right line is accepted from what is known; the same line without its condition, with the wrong angles,
   or about an angle that is not exterior / not next to the known one, is rejected. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { figure } from '../figure.js';
import { eq, ang, val, bis, on } from '../claims.js';
import { justifies } from '../logic.js';
import { holds } from '../geo-check.js';

const DEG = Math.PI / 180;
/** △ABC on B = [0,0], C = [L,0] with ∢B = b°, ∢C = c°. */
const apexOf = (b, c, L = 6) => { const ab = (L * Math.sin(c * DEG)) / Math.sin((b + c) * DEG); return [ab * Math.cos(b * DEG), ab * Math.sin(b * DEG)]; };

// △ABC: ∢B = 60°, ∢C = 50°, ∢A = 70°; BC extended both ways: E beyond B, D beyond C
const F = figure({ points: { A: apexOf(60, 50), B: [0, 0], C: [6, 0], D: [9, 0], E: [-3, 0] }, draw: ['EBCD', 'AB', 'AC'], tris: ['ABC'], angles: ['ABE', 'ACD'] });
// the crossing segments: D on AB, E on AC with ∢ABE = ∢ACD = 20°
const XA = apexOf(64, 52), XB = [0, 0], XC = [6, 0];
const hit = (V, from, deg, P, Q) => {           // the ray from V, turned `deg` from V→from (toward the inside), meets the line PQ
  const a = Math.atan2(from[1] - V[1], from[0] - V[0]) + deg * DEG * (V[0] < 3 ? -1 : 1);
  const d = [Math.cos(a), Math.sin(a)], s = [Q[0] - P[0], Q[1] - P[1]], den = d[0] * s[1] - d[1] * s[0];
  const t = ((P[0] - V[0]) * s[1] - (P[1] - V[1]) * s[0]) / den;
  return [V[0] + d[0] * t, V[1] + d[1] * t];
};
const X = figure({ points: { A: XA, B: XB, C: XC, E: hit(XB, XA, 20, XA, XC), D: hit(XC, XA, 20, XA, XB) }, draw: ['ADB', 'AEC', 'BC', 'BE', 'CD'], tris: ['ABE', 'ACD'], angles: ['BEC', 'CDB'] });
// an isosceles triangle with the bisector AD of the apex angle
const I = figure({ points: { A: [0, 6], B: [-4, 0], C: [4, 0], D: [0, 0] }, draw: ['AB', 'AC', 'BDC', 'AD'], tris: ['ABD', 'ACD'] });
// D on AB, E on AC with ∢AED = ∢ABC (DE "turned"), BC extended beyond C to F
const TA = apexOf(70, 48), TB = [0, 0], TC = [6, 0];
const tE = [TA[0] + (TC[0] - TA[0]) * 0.55, TA[1] + (TC[1] - TA[1]) * 0.55];
const tAD = (Math.hypot(tE[0] - TA[0], tE[1] - TA[1]) * Math.sin(70 * DEG)) / Math.sin(48 * DEG), tAB = Math.hypot(TA[0], TA[1]);
const T = figure({ points: { A: TA, B: TB, C: TC, F: [9, 0], E: tE, D: [TA[0] * (1 - tAD / tAB), TA[1] * (1 - tAD / tAB)] }, draw: ['ADB', 'AEC', 'BCF', 'DE'], tris: ['ADE', 'ABC'], angles: ['BDE', 'ACF'] });

const J = (r, c, known, fig = F) => justifies(r, c, known, fig, known);

test('the test drawings say what they should', () => {
  assert.ok(holds(F, val(ang('ACD'), 130, '°')) && holds(F, val(ang('BAC'), 70, '°')));
  assert.ok(holds(X, eq(ang('ABE'), ang('ACD'), 20)) && holds(X, eq(ang('BEC'), ang('CDB'))));
  assert.ok(holds(T, eq(ang('AED'), ang('ABC'))) && holds(T, eq(ang('BDE'), ang('ACF'))));
});

test('exterior: the exterior angle from its two remote angles, a remote angle from the exterior one', () => {
  assert.ok(J('exterior', val(ang('ACD'), 130, '°'), [val(ang('BAC'), 70, '°'), val(ang('ABC'), 60, '°')]));
  assert.ok(J('exterior', val(ang('ACD'), 130, '°'), [val(ang('A'), 70, '°'), eq(ang('ABC'), ang('ABC'), 60)]), 'one-letter names, a value inside an equality');
  assert.ok(J('exterior', val(ang('ABE'), 120, '°'), [val(ang('BAC'), 70, '°'), val(ang('ACB'), 50, '°')]), 'the exterior angle at B');
  assert.ok(J('exterior', val(ang('ABC'), 60, '°'), [val(ang('ACD'), 130, '°'), val(ang('BAC'), 70, '°')]));
  assert.ok(J('exterior', val(ang('BAC'), 70, '°'), [val(ang('ACD'), 130, '°'), val(ang('ABC'), 60, '°')]));
  assert.ok(!J('exterior', val(ang('ACD'), 130, '°'), [val(ang('BAC'), 70, '°')]), 'only one remote angle is known');
  assert.ok(!J('exterior', val(ang('ACD'), 110, '°'), [val(ang('BAC'), 70, '°'), val(ang('ACB'), 50, '°')]), '∢ACB is next to ∢ACD, not remote');
  assert.ok(!J('exterior', val(ang('ACB'), 50, '°'), [val(ang('ACD'), 130, '°'), val(ang('BAC'), 70, '°')]), 'the angle next to the exterior one is not a remote angle');
  assert.ok(!J('exterior', val(ang('ACD'), 131, '°'), [val(ang('BAC'), 70, '°'), val(ang('ABC'), 60, '°')]), 'the sum is wrong');
});

test('exterior: two exterior angles are equal when their remote angles are equal in pairs', () => {
  assert.ok(J('exterior', eq(ang('ABE'), ang('ACD')), [eq(ang('ABC'), ang('ACB'))]), 'remote: ∢A (the same) and ∢C = ∢B');
  assert.ok(!J('exterior', eq(ang('ABE'), ang('ACD')), []), 'nothing known about ∢B and ∢C');
  assert.ok(J('exterior', eq(ang('BEC'), ang('CDB')), [eq(ang('ABE'), ang('ACD'))], X), 'the crossing segments: ∢A is common');
  assert.ok(J('exterior', eq(ang('CEB'), ang('BDC')), [eq(ang('EBA'), ang('DCA'))], X), 'other names of the same angles');
  assert.ok(!J('exterior', eq(ang('BEC'), ang('CDB')), [], X));
  assert.ok(!J('exterior', eq(ang('AEB'), ang('ADC')), [eq(ang('ABE'), ang('ACD'))], X), '∢AEB and ∢ADC are inside the triangles, not exterior');
  assert.ok(J('exterior', eq(ang('BDE'), ang('ACF')), [eq(ang('AED'), ang('ABC'))], T), '∢BDE of △ADE and ∢ACF of △ABC');
  assert.ok(!J('exterior', eq(ang('BDE'), ang('ACF')), [eq(ang('ADE'), ang('ABC'))], T), 'the wrong pair is known');
});

test('adjacent: 180° − the angle next to it; angles next to equal angles; two equal angles on a line are right', () => {
  assert.ok(J('adjacent', val(ang('ACD'), 130, '°'), [val(ang('ACB'), 50, '°')]));
  assert.ok(J('adjacent', val(ang('ACB'), 50, '°'), [val(ang('ACD'), 130, '°')]));
  assert.ok(!J('adjacent', val(ang('ACD'), 130, '°'), [val(ang('BAC'), 70, '°')]), '∢BAC is not next to ∢ACD');
  assert.ok(!J('adjacent', val(ang('ACD'), 120, '°'), [val(ang('ACB'), 50, '°')]), 'the sum must be 180°');
  assert.ok(J('adjacent', eq(ang('ABE'), ang('ACD')), [eq(ang('ABC'), ang('ACB'))]));
  assert.ok(!J('adjacent', eq(ang('ABE'), ang('ACD')), []));
  assert.ok(J('adjacent', eq(ang('ADB'), ang('ADC'), 90), [eq(ang('ADB'), ang('ADC'))], I));
  assert.ok(J('adjacent', val(ang('ADB'), 90, '°'), [eq(ang('ADC'), ang('ADB'))], I));
  assert.ok(!J('adjacent', eq(ang('ADB'), ang('ADC'), 90), [], I), 'not known equal');
  assert.ok(!J('adjacent', eq(ang('ADB'), ang('ADC'), 90), [eq(ang('ABD'), ang('ACD'))], I), 'other angles are equal');
  assert.ok(!J('adjacent', eq(ang('ABD'), ang('ACD')), [bis('AD', 'BAC')], I), 'base angles are not next to anything known');
});

test('angle-sum: the third angle from two, the third angles of two triangles', () => {
  assert.ok(J('angle-sum', val(ang('ACB'), 50, '°'), [val(ang('BAC'), 70, '°'), val(ang('ABC'), 60, '°')]));
  assert.ok(J('angle-sum', val(ang('C'), 50, '°'), [val(ang('A'), 70, '°'), val(ang('B'), 60, '°')]));
  assert.ok(!J('angle-sum', val(ang('ACB'), 50, '°'), [val(ang('BAC'), 70, '°')]));
  assert.ok(!J('angle-sum', val(ang('ACD'), 130, '°'), [val(ang('BAC'), 70, '°'), val(ang('ABC'), 60, '°')]), '∢ACD is not an angle of the triangle');
  assert.ok(J('angle-sum', eq(ang('ADE'), ang('ACB')), [eq(ang('AED'), ang('ABC'))], T), '△ADE and △ACB: ∢A common, ∢AED = ∢ABC');
  assert.ok(!J('angle-sum', eq(ang('ADE'), ang('ACB')), [], T));
  assert.ok(J('angle-sum', eq(ang('ADB'), ang('ADC')), [eq(ang('ABD'), ang('ACD')), eq(ang('BAD'), ang('CAD'))], I));
  assert.ok(!J('angle-sum', eq(ang('ADB'), ang('ADC')), [eq(ang('ABD'), ang('ACD'))], I), 'one pair only');
});

test('the rules work through justifies() like the built-in reasons (no false positives on the given)', () => {
  const facts = [eq(ang('ABE'), ang('ACD')), on('D', 'AB'), on('E', 'AC')];
  assert.ok(justifies('exterior', eq(ang('BEC'), ang('CDB')), facts, X, facts));
  assert.ok(!justifies('given', eq(ang('BEC'), ang('CDB')), facts, X, facts));
  assert.ok(!justifies('vertical', eq(ang('BEC'), ang('CDB')), facts, X, facts));
  assert.ok(!justifies('adjacent', eq(ang('BEC'), ang('CDB')), facts, X, facts), 'the angles next to them (∢AEB, ∢ADC) are not known equal yet');
});
