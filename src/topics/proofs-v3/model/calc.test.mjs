/* node --test src/topics/proofs-v3/model/calc.test.mjs — calculation questions (model/calc.js) and the progress of a
   question-only lesson (model/progress.js 'intro' / 'pick'). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseNum, isRight, wrongOf, answerText, lookOfCalc, toolOfCalc, valuesOfCalc, calcVariant, examParts, examLabels } from './calc.js';
import { holds, measure } from './geo-check.js';
import * as P from './progress.js';
import { DEMO_CALC as Q } from '../content/g9/demo.js';

test('parseNum reads what a student types on a phone', () => {
  assert.equal(parseNum('120'), 120);
  assert.equal(parseNum(' 7,5 '), 7.5);
  assert.equal(parseNum('120°'), 120);
  assert.equal(parseNum('15/2'), 7.5);
  assert.equal(parseNum('-3'), -3);
  assert.equal(parseNum('.5'), 0.5);
  for (const bad of ['', 'abc', '1/0', '12a', '1.2.3', null]) assert.equal(parseNum(bad), null, String(bad));
});

test('right / wrong: the tolerance, the author sentence, a number from the given, not a number', () => {
  assert.ok(isRight(Q, 30));
  assert.ok(isRight(Q, 30.004));
  assert.ok(!isRight(Q, 31));
  assert.equal(answerText(Q), '30°');
  assert.equal(wrongOf(Q, '45').kind, 'author');
  assert.match(wrongOf(Q, '45').text, /∢ACB/);
  assert.equal(wrongOf({ ...Q, wrong: {} }, '45').kind, 'given');
  assert.equal(wrongOf(Q, '60').kind, 'calc');
  assert.equal(wrongOf(Q, 'שלושים').kind, 'nan');
});

test('hints: what to light, which tool; the numbers on the drawing', () => {
  assert.ok(lookOfCalc(Q).length >= 3);
  assert.equal(toolOfCalc(Q), 'alternate');
  const v = valuesOfCalc(Q);
  assert.deepEqual(v.map((x) => x.text), ['30°', '45°', '?']);
  assert.equal(valuesOfCalc(Q, Q.fig, { solved: true }).find((x) => x.ask === false && x.text === '30°' && x.part.v === 'C').kind, 'ang');
});

test('one more similar: new letters, turned — the answer is still the measure, every step still true', () => {
  const v = calcVariant(Q, 2, 120, true);
  assert.notEqual(v.id, Q.id);
  assert.notDeepEqual(Object.keys(v.fig.points).sort(), Object.keys(Q.fig.points).sort());
  assert.ok(Math.abs(measure(v.fig, v.of) - v.answer) < 1e-6);
  for (const f of v.facts) assert.ok(holds(v.fig, f));
  for (const s of v.steps) if (s.claim) assert.ok(holds(v.fig, s.claim), s.text);
  assert.doesNotMatch(v.given, /ABCD/);
});

test('examParts: stages stay one board; parts become a board and a calc screen', () => {
  const old = { id: 'e', fig: Q.fig, given: 'g', facts: [], stages: [{ title: 'סעיף א', goal: null, rows: [] }, { title: 'סעיף ב', goal: null, rows: [] }] };
  assert.deepEqual(examParts(old).map((s) => s.kind), ['proof']);
  assert.deepEqual(examLabels(old), ['סעיף א', 'סעיף ב']);
  const parts = { id: 'e', fig: Q.fig, given: 'g.', facts: [], parts: [{ label: 'א', goal: 'G', rows: [] }, { label: 'ב', kind: 'num', ask: 'a', answer: 1, unit: '', steps: [] }] };
  const s = examParts(parts);
  assert.deepEqual(s.map((x) => x.kind), ['proof', 'num']);
  assert.equal(s[0].problem.stages[0].title, 'סעיף א');
  assert.equal(s[1].q.fig, Q.fig);
  assert.deepEqual(examLabels(parts), ['סעיף א', 'סעיף ב']);
});

test('progress: a question-only lesson is done when every question is answered; the explanation counts as read', () => {
  const ch = { id: 'g8-intro', lessons: [{ id: 'a' }] };
  let s = P.recordStep(P.empty(), ch.id, 'a', 'intro');
  assert.ok(P.lessonOf(s, ch.id, 'a').ex);
  assert.equal(P.stepOf(s, ch.id, 'a'), 1);
  for (let i = 0; i < 4; i++) s = P.recordStep(s, ch.id, 'a', 'pick', { i, of: 5 });
  assert.equal(P.lessonOf(s, ch.id, 'a').pk, 4);
  assert.ok(!P.lessonDone(s, ch.id, 'a'));
  s = P.recordStep(s, ch.id, 'a', 'pick', { i: 4, of: 5 });
  assert.ok(P.lessonDone(s, ch.id, 'a'));
  assert.equal(P.badgeOf(s, ch), 1);
});
