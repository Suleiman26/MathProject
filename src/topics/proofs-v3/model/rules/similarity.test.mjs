/* node --test src/topics/proofs-v3/model/rules/similarity.test.mjs
   The similarity rules: a right line is accepted from what is known; the same line without its condition, in the
   wrong vertex order, about the wrong sides, or a theorem used backwards, is rejected — even on a drawing where the
   triangles really are similar. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { figure } from '../figure.js';
import { eq, ang, sim, cong, ratio, par, on, val } from '../claims.js';
import { justifies } from '../logic.js';

const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
// △ABC with DE ∥ BC (D on AB, E on AC): △ADE ∼ △ABC
const A = [5.2, 8.542], B = [0, 0], C = [15, 0];
const F = figure({ points: { A, B, C, D: lerp(A, B, 0.4), E: lerp(A, C, 0.4) }, draw: ['ADB', 'AEC', 'BC', 'DE'], tris: ['ADE', 'ABC'] });
// two separate similar triangles: △KLM ∼ △RST (ratio 2/3)
const S = figure({ points: { K: [0, 0], L: [12, 0], M: [5.208, 7.34], R: [16, 0], S: [24, 0], T: [16 + 5.208 * 2 / 3, 7.34 * 2 / 3] }, draw: ['KLMK', 'RSTR'], tris: ['KLM', 'RST'] });
const J = (r, c, known, fig = F) => justifies(r, c, known, fig, known);

const common = eq(ang('DAE'), ang('BAC'));
const corr = eq(ang('ADE'), ang('ABC'));
const SIM = sim('ADE', 'ABC');

test('aa: two pairs of matching angles → similar, in that vertex order only', () => {
  assert.ok(J('aa', SIM, [common, corr]));
  assert.ok(J('aa', sim('AED', 'ACB'), [common, corr]), 'the same matching written in another order');
  assert.ok(J('aa', sim('ABC', 'ADE'), [common, eq(ang('ABC'), ang('ADE'))]), 'either triangle first');
  assert.ok(J('aa', SIM, [corr, eq(ang('AED'), ang('ACB'))]), 'the two angles that are not the common one');
  assert.ok(!J('aa', SIM, [common]), 'one pair is not enough');
  assert.ok(!J('aa', SIM, []), 'nothing known');
  assert.ok(!J('aa', sim('ADE', 'ACB'), [common, corr]), 'wrong order: D is matched to C, but ∢ADE = ∢ABC');
  assert.ok(!J('aa', cong('ADE', 'ABC'), [common, corr]), 'equal angles do not give congruence');
  assert.ok(!J('aa', SIM, [eq('AD', 'AE'), eq('DE', 'BC')]), 'sides are not angles');
});

test('aa: two given values that are the same number count as an equal pair', () => {
  const k = [val(ang('LKM'), 54.6, '°'), val(ang('SRT'), 54.6, '°'), eq(ang('KLM'), ang('RST'))];
  assert.ok(J('aa', sim('KLM', 'RST'), k, S));
  assert.ok(!J('aa', sim('KLM', 'RST'), [val(ang('LKM'), 54.6, '°'), val(ang('SRT'), 50, '°'), eq(ang('KLM'), ang('RST'))], S), 'different numbers');
});

test('sim-def: similar triangles → matching angles equal; not the other way round', () => {
  assert.ok(J('sim-def', eq(ang('ADE'), ang('ABC')), [SIM]));
  assert.ok(J('sim-def', eq(ang('AED'), ang('ACB')), [SIM]));
  assert.ok(J('sim-def', eq(ang('KML'), ang('RTS')), [sim('KLM', 'RST')], S));
  assert.ok(!J('sim-def', eq(ang('ADE'), ang('ACB')), [SIM]), 'not matching angles');
  assert.ok(!J('sim-def', eq(ang('ADE'), ang('ABC')), []), 'the similarity is not known');
  assert.ok(!J('sim-def', SIM, [common, corr]), 'the definition does not prove the similarity here (that is ז.ז)');
  assert.ok(!J('sim-def', eq('DE', 'BC'), [SIM]), 'matching sides are not equal');
});

test('sim-ratio: matching sides over matching sides, one direction, two different pairs', () => {
  assert.ok(J('sim-ratio', ratio([['AD', 'AB'], ['DE', 'BC']]), [SIM]));
  assert.ok(J('sim-ratio', ratio([['AB', 'AD'], ['BC', 'DE'], ['AC', 'AE']]), [SIM]), 'all flipped, three pairs');
  assert.ok(J('sim-ratio', ratio([['DA', 'BA'], ['ED', 'CB']]), [SIM]), 'letters of a side in any order');
  assert.ok(J('sim-ratio', ratio([['KL', 'RS'], ['KM', 'RT']]), [sim('KLM', 'RST')], S));
  assert.ok(!J('sim-ratio', ratio([['AD', 'AB'], ['BC', 'DE']]), [SIM]), 'one pair flipped');
  assert.ok(!J('sim-ratio', ratio([['AD', 'AC'], ['DE', 'BC']]), [SIM]), 'AD does not match AC');
  assert.ok(!J('sim-ratio', ratio([['AD', 'DB'], ['AE', 'EC']]), [SIM]), 'parts of the sides are not matching sides');
  assert.ok(!J('sim-ratio', ratio([['AD', 'AB'], ['DA', 'BA']]), [SIM]), 'the same pair twice');
  assert.ok(!J('sim-ratio', ratio([['AD', 'AB'], ['DE', 'BC']]), [common, corr]), 'the similarity is not written yet');
  assert.ok(!J('sim-ratio', ratio([['KL', 'RS'], ['KM', 'RT']]), [cong('KLM', 'RST')], S), 'a congruence is not a similarity');
  assert.ok(J('sim-def', ratio([['AD', 'AB'], ['DE', 'BC']]), [SIM]), 'the definition also gives the ratio');
});

test('the rules work through justifies() like the built-in reasons (the given stays the given)', () => {
  const facts = [on('D', 'AB'), on('E', 'AC'), par('DE', 'BC')];
  assert.ok(justifies('corresponding', corr, facts, F, facts));
  assert.ok(justifies('common-angle', common, facts, F, facts));
  assert.ok(justifies('aa', SIM, [...facts, common, corr], F, facts));
  assert.ok(!justifies('given', SIM, [...facts, common, corr], F, facts));
  assert.ok(!justifies('aa', SIM, facts, F, facts), 'parallel lines alone are not two equal angles yet');
});
