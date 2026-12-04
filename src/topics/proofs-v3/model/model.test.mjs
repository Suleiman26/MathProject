/* node --test src/topics/proofs-v3/model/model.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { seg, ang, eq, cong, sim, par, perp, mid, bis, median, alt, on, val, gt, half, ratio, shape, text, key, same, sameTrisOtherOrder, marksOf, partsOf, relabel, angPart } from './claims.js';
import { holds, lookalikes } from './geo-check.js';
import { figure, turned, renamed } from './figure.js';
import { justifies, congConditions, corresponds } from './logic.js';
import { classifyClaim, classifyReason, orderHint, SENT } from './mistakes.js';
import { REASONS } from './reasons.js';
import * as P from './progress.js';
import { eligible, marksFor, whyOf, variantOf, rowsOf, finalGoal } from './problem.js';

// the slides' example: AB and CD cross at O, O the midpoint of both
const X = figure({ points: { A: [0, 6], B: [10, 0], C: [1, 0.6], D: [9, 5.4], O: [5, 3] }, draw: ['AOB', 'COD', 'AC', 'BD'], tris: ['AOC', 'BOD'] });
const xProblem = {
  id: 'x', fig: X, given: 'O אמצע AB ו־O אמצע CD.', facts: [mid('O', 'AB'), mid('O', 'CD')], goal: cong('AOC', 'BOD'),
  rows: [
    { claim: eq('AO', 'OB'), reason: 'midpoint' },
    { claim: eq('CO', 'OD'), reason: 'midpoint' },
    { claim: eq(ang('AOC'), ang('BOD')), reason: 'vertical' },
    { claim: cong('AOC', 'BOD'), reason: 'sas' },
  ],
};

test('text of every claim kind', () => {
  assert.equal(text(eq('AO', 'OB')), 'AO = OB');
  assert.equal(text(eq(ang('AOC'), ang('BOD'))), '∢AOC = ∢BOD');
  assert.equal(text(eq('∢ADB', '∢ADC', 90)), '∢ADB = ∢ADC = 90°');
  assert.equal(text(cong('AOC', 'BOD')), '△AOC ≅ △BOD');
  assert.equal(text(sim('ADE', 'ABC')), '△ADE ∼ △ABC');
  assert.equal(text(par('AB', 'CD')), 'AB ∥ CD');
  assert.equal(text(perp('AD', 'BC')), 'AD ⊥ BC');
  assert.equal(text(mid('O', 'AB')), 'O אמצע AB');
  assert.equal(text(bis('AD', 'BAC')), 'AD חוצה את ∢BAC');
  assert.equal(text(median('AD', 'ABC')), 'AD תיכון לצלע BC');
  assert.equal(text(alt('AD', 'ABC')), 'AD גובה לצלע BC');
  assert.equal(text(on('D', 'BC')), 'D על BC');
  assert.equal(text(val(ang('A'), 40, '°')), '∢A = 40°');
  assert.equal(text(gt('AB', 'AC')), 'AB > AC');
  assert.equal(text(half('AB', 'AC')), 'AB = ½AC');
  assert.equal(text(ratio([['AB', 'DE'], ['BC', 'EF']])), 'AB/DE = BC/EF');
  assert.equal(text(shape('parallelogram', 'ABCD')), 'ABCD מקבילית');
  assert.equal(text(shape('isosceles', 'ABC', 'A')), '△ABC שווה שוקיים\u00a0(הראש\u00a0A)');   // no-break spaces: "(הראש A)" never wraps alone (fix round 2)
  assert.equal(text(shape('isosceles', 'ABC')), '△ABC שווה שוקיים');
});

test('same(): equality is order-free, a congruence keeps its matching in every spelling', () => {
  assert.ok(same(eq('AO', 'OB'), eq('BO', 'OA')));
  assert.ok(same(eq(ang('AOC'), ang('BOD')), eq(ang('DOB'), ang('COA'))));
  assert.ok(same(cong('AOC', 'BOD'), cong('OCA', 'ODB')));
  assert.ok(same(cong('AOC', 'BOD'), cong('BOD', 'AOC')));
  assert.ok(!same(cong('AOC', 'BOD'), cong('AOC', 'DOB')));
  assert.ok(!same(cong('ABC', 'DEF'), cong('DBC', 'AEF')));            // other triangles, same letter pairs
  assert.ok(sameTrisOtherOrder(cong('AOC', 'BOD'), cong('AOC', 'DOB')));
  assert.ok(!sameTrisOtherOrder(cong('AOC', 'BOD'), cong('OCA', 'ODB')));
  assert.ok(same(shape('parallelogram', 'ABCD'), shape('parallelogram', 'CBAD')));
  // one angle, two names, on a figure with lines
  const F = figure({ points: { A: [0, 0], O: [3, 0], B: [6, 0], C: [2, 4] }, draw: ['AOB', 'AC', 'CO'], tris: ['AOC', 'ABC'] });
  assert.ok(same(eq(ang('OAC'), ang('BCA')), eq(ang('BAC'), ang('BCA')), F));
  assert.ok(!same(eq(ang('OAC'), ang('BCA')), eq(ang('BAC'), ang('BCA'))));            // without the figure: two names
});

test('one-letter angles resolve on the figure, and say so when ambiguous', () => {
  assert.deepEqual(angPart(X, 'A'), { v: 'A', r: ['O', 'C'] });
  assert.throws(() => angPart(X, 'O'), /ambiguous/);
});

test('holds(): numeric truth of every kind', () => {
  assert.ok(holds(X, mid('O', 'AB')) && holds(X, mid('O', 'CD')));
  assert.ok(holds(X, cong('AOC', 'BOD')));
  assert.ok(!holds(X, cong('AOC', 'DOB')));
  assert.ok(holds(X, eq(ang('AOC'), ang('BOD'))));
  assert.ok(!holds(X, eq('AO', 'CO')));
  const T = figure({ points: { A: [4, 6], B: [0, 0], C: [8, 0], D: [4, 0] }, draw: ['AB', 'AC', 'BDC', 'AD'], tris: ['ABD', 'ACD'] });
  assert.ok(holds(T, median('AD', 'ABC')) && holds(T, alt('AD', 'ABC')) && holds(T, bis('AD', 'BAC')) && holds(T, perp('AD', 'BC')));
  assert.ok(holds(T, eq(ang('ADB'), ang('ADC'), 90)) && holds(T, shape('isosceles', 'ABC', 'A')) && !holds(T, shape('isosceles', 'ABC', 'B')));
  assert.ok(holds(T, on('D', 'BC')) && holds(T, half('BD', 'BC')) && holds(T, gt('AB', 'BD')) && holds(T, val(ang('ADB'), 90)));
  const Q = figure({ points: { A: [0, 0], B: [6, 0], C: [8, 3], D: [2, 3] }, draw: ['ABCDA'] });
  assert.ok(holds(Q, shape('parallelogram', 'ABCD')) && !holds(Q, shape('rectangle', 'ABCD')) && holds(Q, par('AB', 'CD')) && !holds(Q, par('AB', 'AB')));
  const K = figure({ points: { A: [0, 0], B: [3, 2], C: [8, 0], D: [3, -2] }, draw: ['ABCDA'] });
  assert.ok(holds(K, shape('kite', 'ABCD')) && !holds(K, shape('parallelogram', 'ABCD')));
  assert.ok(holds(T, ratio([['BD', 'BC'], ['DC', 'BC']])));
});

test('lookalikes(): an almost-equal pair or an almost-right angle is reported', () => {
  const F = figure({ points: { A: [0, 0], B: [10, 0], C: [0.3, 9.8] }, draw: ['ABCA'] });
  assert.ok(lookalikes(F, { segs: ['AB', 'AC'] }).length === 1);
  assert.ok(lookalikes(F, { angs: ['BAC'] }).some((x) => /looks right/.test(x)));
  assert.equal(lookalikes(X, { segs: ['AO', 'OB'] }).length, 0);
});

test('marksOf / partsOf', () => {
  assert.deepEqual(marksOf(mid('O', 'AB'), X), [{ type: 'seg', parts: ['AO', 'OB'] }]);
  assert.deepEqual(marksOf(cong('AOC', 'BOD'), X)[0].type, 'tri');
  assert.equal(partsOf(eq(ang('AOC'), ang('BOD')), X).length, 2);
});

test('logic: every line of the slides example is justified, in order; the conditions of each theorem', () => {
  const known = [...xProblem.facts];
  for (const r of xProblem.rows) { assert.ok(justifies(r.reason, r.claim, known, X, xProblem.facts), r.reason); known.push(r.claim); }
  const c = congConditions(cong('AOC', 'BOD'), known, X);
  assert.ok(c.sas && !c.asa && !c.sss && !c.hl);
  assert.ok(!justifies('given', eq('AO', 'OB'), known, X, xProblem.facts));
  assert.ok(!justifies('vertical', eq(ang('OAC'), ang('OBD')), known, X));
  assert.ok(corresponds(cong('AOC', 'BOD'), eq('AC', 'BD'), X) && !corresponds(cong('AOC', 'BOD'), eq('AC', 'OD'), X));
  assert.ok(justifies('cp-sides', eq('AC', 'BD'), known, X));
});

test('hypotenuse-leg needs the right angles, the hypotenuse and a leg', () => {
  const T = figure({ points: { A: [3, 7], B: [0, 0], C: [6, 0], D: [3, 0] }, draw: ['AB', 'AC', 'BDC', 'AD'], tris: ['ABD', 'ACD'] });
  const k = [eq(ang('ADB'), ang('ADC'), 90), eq('AB', 'AC'), eq('AD', 'AD')];
  assert.ok(congConditions(cong('ABD', 'ACD'), k, T).hl);
  assert.ok(!congConditions(cong('ABD', 'ACD'), k.slice(1), T).hl);
});

test('mistakes: one sentence per kind', () => {
  const ctx = { fig: X, goal: cong('AOC', 'BOD'), done: [eq('AO', 'OB')], rows: [eq('CO', 'OD'), eq(ang('AOC'), ang('BOD')), cong('AOC', 'BOD')], focusReason: 'midpoint' };
  assert.equal(classifyClaim(cong('AOC', 'BOD'), ctx).kind, 'goal');
  assert.equal(classifyClaim(cong('AOC', 'DOB'), ctx).kind, 'order');
  assert.match(classifyClaim(cong('AOC', 'DOB'), ctx).text, /A מתאים ל־B|C מתאים ל־D/);
  assert.equal(classifyClaim(eq('AO', 'OB'), ctx).kind, 'done');
  assert.equal(classifyClaim(eq(ang('AOC'), ang('BOD')), ctx).kind, 'unknown');
  assert.equal(classifyClaim(eq('AO', 'CO'), ctx).kind, 'false');
  assert.equal(classifyClaim(eq('AC', 'BD'), ctx).kind, 'unknown');
  assert.equal(classifyClaim(eq('AO', 'CO'), { ...ctx, wrong: { 'AO = CO': 'goal' } }).kind, 'goal');
  assert.deepEqual(orderHint(cong('AOC', 'BOD'), cong('AOC', 'DOB')), { a: 'A', b: 'B' });
  const known = [...xProblem.facts, ...xProblem.rows.slice(0, 3).map((r) => r.claim)];
  assert.equal(classifyReason('sss', cong('AOC', 'BOD'), { fig: X, known }).text, SENT['missing.sss']);
  assert.equal(classifyReason('asa', cong('AOC', 'BOD'), { fig: X, known }).text, SENT['missing.asa']);
  // two sides and an angle that is not between them → the "בין" sentence
  const notBetween = [eq('AO', 'OB'), eq('AC', 'BD'), eq(ang('OAC'), ang('OBD'))];
  assert.equal(classifyReason('sas', cong('AOC', 'BOD'), { fig: X, known: notBetween }).text, SENT['notBetween.sas']);
  assert.equal(classifyReason('given', eq('AO', 'OB'), { fig: X, facts: xProblem.facts }).text, SENT.notGiven);
  assert.equal(classifyReason('vertical', eq('AO', 'OB'), { fig: X }).text, SENT.reason);
});

test('problem: lines in any honest order, marks keep their tick count, a variant still holds', () => {
  assert.deepEqual(eligible(xProblem, []).map((r) => r.i), [0, 1, 2]);
  assert.deepEqual(eligible(xProblem, [0, 2]).map((r) => r.i), [1]);
  assert.deepEqual(eligible(xProblem, [0, 1, 2]).map((r) => r.i), [3]);
  const m0 = marksFor(xProblem, []);
  assert.equal(m0.filter((m) => m.type === 'seg').length, 4);              // the given: both midpoints
  const ticks = Object.fromEntries(m0.filter((m) => m.type === 'seg').map((m) => [m.part, m.n]));
  assert.equal(ticks.AO, ticks.OB); assert.notEqual(ticks.AO, ticks.CO);
  assert.ok(marksFor(xProblem, [0, 1, 2, 3]).some((m) => m.type === 'tri'));
  assert.ok(marksFor(xProblem, [2]).some((m) => m.type === 'ang') && !m0.some((m) => m.type === 'ang'));
  assert.match(whyOf(xProblem, xProblem.rows[0]), /O אמצע AB/);
  assert.equal(finalGoal(xProblem), xProblem.goal);
  for (const [k, deg, flip] of [[1, 90, false], [2, 200, true], [3, 33, true]]) {
    const v = variantOf(xProblem, k, deg, flip);
    for (const f of v.facts) assert.ok(holds(v.fig, f), `${v.id} fact`);
    const known = [...v.facts];
    for (const r of rowsOf(v)) { assert.ok(holds(v.fig, r.claim), `${v.id} ${text(r.claim)}`); assert.ok(justifies(r.reason, r.claim, known, v.fig, v.facts)); known.push(r.claim); }
    assert.notEqual(v.given, xProblem.given);
    assert.equal(new Set(Object.keys(v.fig.points)).size, 5);
  }
});

test('relabel / renamed / turned keep the figure honest', () => {
  const r = relabel(cong('AOC', 'BOD'), { A: 'K', O: 'M' });
  assert.equal(text(r), '△KMC ≅ △BMD');
  const t = turned(X, 90, true);
  assert.ok(holds(t, cong('AOC', 'BOD')));
  assert.ok(renamed(X, { A: 'Z' }).points.Z);
});

test('progress: badge levels, master after 2 days, memory spacing', () => {
  const ch = { id: 'g8-x', lessons: [{ id: 'a' }, { id: 'b' }] };
  let s = P.empty();
  assert.equal(P.badgeOf(s, ch), 0);
  for (const l of ['a', 'b']) { s = P.recordStep(s, ch.id, l, 'alone', { id: 'p1' }); s = P.recordStep(s, ch.id, l, 'alone', { id: 'p2' }); }
  assert.equal(P.badgeOf(s, ch), 1);
  s = P.recordExam(s, ch.id, { shown: true }, '2027-01-10T10:00:00.000Z');
  assert.equal(P.badgeOf(s, ch), 1);
  s = P.recordExam(s, ch.id, { shown: false }, '2027-01-10T12:00:00.000Z');
  assert.equal(P.badgeOf(s, ch), 2);
  assert.ok(!P.masterOpen(s, ch.id, '2027-01-11T12:00:00.000Z'));
  assert.ok(P.masterOpen(s, ch.id, '2027-01-12T09:00:00.000Z'));
  let early = P.recordMaster(s, ch.id, { hints: 0 }, '2027-01-11T12:00:00.000Z');
  assert.equal(P.badgeOf(early, ch), 2);
  let withHint = P.recordMaster(s, ch.id, { hints: 1 }, '2027-01-13T12:00:00.000Z');
  assert.equal(P.badgeOf(withHint, ch), 2);
  s = P.recordMaster(s, ch.id, { hints: 0 }, '2027-01-13T12:00:00.000Z');
  assert.equal(P.badgeOf(s, ch), 3);
  s = P.recordExam(s, ch.id, { shown: true }, '2027-01-20T12:00:00.000Z');
  assert.equal(P.badgeOf(s, ch), 3);                                       // never taken away
  // memory: 1 → 4 → 14 days, wrong → 1 day
  let m = P.recordMemory(P.empty(), 'sas', true, '2027-01-01T10:00:00.000Z');
  assert.equal(P.daysBetween('2027-01-01T10:00:00.000Z', m.memory.sas.due), 1);
  m = P.recordMemory(m, 'sas', true, '2027-01-02T10:00:00.000Z');
  assert.equal(P.daysBetween('2027-01-02T10:00:00.000Z', m.memory.sas.due), 4);
  m = P.recordMemory(m, 'sas', true, '2027-01-06T10:00:00.000Z');
  assert.equal(P.daysBetween('2027-01-06T10:00:00.000Z', m.memory.sas.due), 14);
  m = P.recordMemory(m, 'sas', false, '2027-01-20T10:00:00.000Z');
  assert.equal(P.daysBetween('2027-01-20T10:00:00.000Z', m.memory.sas.due), 1);
  assert.deepEqual(P.dueCards(m, ['sas', 'asa', 'sss'], '2027-01-20T12:00:00.000Z'), ['asa', 'sss']);
  assert.deepEqual(P.dueCards(m, ['sas', 'asa'], '2027-01-21T12:00:00.000Z'), ['sas', 'asa']);
  assert.ok(P.needsRefresh(s, ch, ['sas']) === false);
  // the storage adapter survives a broken store
  assert.deepEqual(P.load({ getItem: () => '{bad' }), P.empty());
  // "down": two לבד questions that needed the line → chips
  let d = P.recordStep(P.empty(), 'c', 'l', 'alone', { id: 'p1', shown: true });
  d = P.recordStep(d, 'c', 'l', 'alone', { id: 'p2', shown: true });
  assert.ok(P.aloneWithChips(d, 'c', 'l'));
});

test('shared reasons: full = if + then, cards mark only true things', () => {
  for (const r of Object.values(REASONS)) {
    if (r.if) assert.equal(r.full, `${r.if} ${r.then}`, r.id);
    if (r.fig) for (const c of r.marks || []) assert.ok(holds(r.fig, c), `${r.id}: ${text(c)}`);
    if (r.example && r.fig) assert.ok(holds(r.fig, r.example.claim), r.id);
  }
  assert.equal(REASONS.vertical.full, 'זוויות קדקודיות שוות זו לזו.');
  assert.equal(REASONS.bisector.full, 'חוצה זווית הוא קרן העוברת בקודקוד הזווית ומחלקת אותה לשתי זוויות השוות זו לזו.');
  assert.equal(REASONS.median.full, 'תיכון במשולש הוא קטע המחבר קודקוד לאמצע הצלע שמולו.');
});
