/* node --test src/topics/proofs-v3/model/fixes.test.mjs
   Fix round 1 (design/proofs-v3/review/fix-round-1.md): the logic bugs the checker found, each pinned by a test. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { eq, ang, cong, mid, text, shape } from './claims.js';
import { figure } from './figure.js';
import { classifyClaim, classifyReason, orderHint, escalates, SENT } from './mistakes.js';
import { eligible, knownFor, rowsOf, planChoicesOf, THEOREM_OF, keyTheorems } from './problem.js';
import * as P from './progress.js';
import { anglesAt, segsAt, pointAt, partsAt } from './hit.js';
import { layout } from '../../proofs/figure-core.js';
import { angKey } from '../../proofs/core.js';
import { REASONS } from './reasons.js';
import congruence from '../content/g8/congruence.js';
import isosceles from '../content/g8/isosceles.js';
import intro from '../content/g8/intro.js';
import { BUILT, R, introducedBy } from '../content/index.js';

const T = (deg) => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
const pairFig = figure({ points: { A: [0, 0], B: [7, 0], C: [2, 4], D: [11, 0], E: [18, 0], F: [13, 4] }, draw: ['ABCA', 'DEFD'], tris: ['ABC', 'DEF'] });

test('BUG 1: a vertex-order slip on the line asked (משלימים chips) gets the order sentence, not "not true"', () => {
  const target = cong('ABC', 'DEF');
  const c = classifyClaim(cong('ABC', 'EDF'), { fig: pairFig, goal: eq('BC', 'EF'), done: [], rows: [], target, focusReason: 'given' });
  assert.equal(c.kind, 'order');
  assert.match(c.text, /הסדר חשוב/);
  // the same pick written the other way round is still the same slip
  assert.equal(classifyClaim(cong('EDF', 'ABC'), { fig: pairFig, rows: [], target }).kind, 'order');
});

test('finding 25: the order sentence names a corner that really moved (never "P מתאים ל־P")', () => {
  const h = orderHint(cong('KPL', 'MPN'), cong('KPL', 'MNP'));
  assert.notEqual(h.a, h.b);
  assert.deepEqual(orderHint(cong('KPL', 'MPN'), cong('KPL', 'MNP')), { a: 'L', b: 'N' });
  assert.deepEqual(orderHint(cong('ABC', 'DEF'), cong('ABC', 'EDF')), { a: 'A', b: 'D' });
  // a drawing with no marks: the "false" sentence does not send the student to look at marks
  const f = classifyClaim(eq('AB', 'BC'), { fig: pairFig, rows: [], marks: false });
  assert.equal(f.kind, 'false');
  assert.equal(f.text, SENT.falseNoMarks);
});

test('BUG 2: a theorem line never comes before the given lines it needs (the notebook reads in order)', () => {
  const L3 = congruence.lessons.find((l) => l.id === 'asa');
  const p = L3.alone.find((x) => x.id === 'a-a2');
  const rows = rowsOf(p), congRow = rows.find((r) => r.claim.k === 'cong');
  assert.ok(!eligible(p, []).some((r) => r.i === congRow.i), 'the congruence is not eligible before its given lines');
  assert.ok(eligible(p, rows.filter((r) => r !== congRow).map((r) => r.i)).some((r) => r.i === congRow.i), '…and is, once they are written');
  // chapter 2 lesson 1: the congruence is given AND a line; the corresponding angles wait for it
  const L1 = congruence.lessons.find((l) => l.id === 'order');
  const a2 = L1.alone.find((x) => x.id === 'o-a2');
  assert.deepEqual(eligible(a2, []).map((r) => r.i), [0]);
  // a given fact that is NOT a line of the proof (O אמצע AB) may still be leaned on at once
  const L2 = congruence.lessons.find((l) => l.id === 'sas');
  assert.ok(eligible(L2.example.problem, []).some((r) => r.reason === 'midpoint'));
  assert.equal(knownFor(L2.example.problem, []).length, 2);
});

test('BUG 7: a goal / order / already-written slip never opens help or shows a line by itself', () => {
  for (const k of ['goal', 'order', 'done']) assert.equal(escalates(k), false, k);
  for (const k of ['false', 'unknown']) assert.equal(escalates(k), true, k);
});

test('finding 20: the two "זוויות מתאימות" and a side/angle mix-up name the mix-up', () => {
  const fig = pairFig, g = cong('ABC', 'DEF');
  const ctx = { fig, known: [g], facts: [g], R: REASONS };
  assert.match(classifyReason('cp-angles', eq('BC', 'EF'), ctx).text, /זו \*\*צלע\*\*/);
  assert.match(classifyReason('cp-sides', eq(ang('ABC'), ang('DEF')), ctx).text, /זו \*\*זווית\*\*/);
  assert.match(classifyReason('corresponding', eq(ang('ABC'), ang('DEF')), ctx).text, /מהחפיפה/);
  assert.match(classifyReason('cp-sides', eq('BC', 'EF'), { fig, known: [], facts: [] }).text, /קודם חפיפה/);
});

test('BUG 4: לבד resumes at the first problem not seen, and one problem solved twice counts once', () => {
  let s = P.empty();
  s = P.recordStep(s, 'c', 'l', 'alone', { id: 'p1', shown: false });
  assert.equal(P.aloneStart(s, 'c', 'l', (k) => ['p1', 'p2', 'p3'][k] || `p1~${k}`), 1);
  s = P.recordStep(s, 'c', 'l', 'alone', { id: 'p1', shown: false });
  assert.equal(P.lessonOf(s, 'c', 'l').alone.clean, 1);
  assert.equal(P.lessonDone(s, 'c', 'l'), false, 'the same problem twice does not finish the lesson');
  s = P.recordStep(s, 'c', 'l', 'alone', { id: 'p2', shown: false });
  assert.equal(P.lessonDone(s, 'c', 'l'), true);
  assert.ok(P.lessonOf(s, 'c', 'l').doneAt);
  // an old saved state (no cleanIds) still works
  const old = { ...P.empty(), lessons: { 'c/l': { ex: true, c: [true, true], alone: { clean: 1, shown: 0, seen: ['p1'] }, done: false } } };
  assert.equal(P.lessonDone(P.recordStep(old, 'c', 'l', 'alone', { id: 'p2', shown: false }), 'c', 'l'), true);
});

const CH = { id: 'ch', lessons: [{ id: 'a', n: 1 }, { id: 'b', n: 2 }], exam: {} };
const doneAll = (s, ch = CH, at) => ch.lessons.reduce((st, l) => P.recordStep(P.recordStep(st, ch.id, l.id, 'alone', { id: `${l.id}1` }, at), ch.id, l.id, 'alone', { id: `${l.id}2` }, at), s);

test('finding 22: level 2 stands on level 1; a clean exam before the lessons waits for them', () => {
  const d0 = '2027-01-10T10:00:00.000Z', d1 = '2027-01-11T10:00:00.000Z';
  let s = P.recordExam(P.empty(), 'ch', { shown: false, ready: false }, d0);
  assert.equal(P.badgeOf(s, CH), 0);
  assert.equal(P.chapterOf(s, 'ch').l2At, undefined);
  s = doneAll(s, CH, d1);
  s = P.settleLevel(s, CH, d1);
  assert.equal(P.badgeOf(s, CH), 2);
  assert.equal(P.chapterOf(s, 'ch').l2At, d1);
});

test('BUG 6: after a try with a hint, the master question counts only on a later day, on a new drawing', () => {
  const d0 = '2027-01-10T10:00:00.000Z', d2 = '2027-01-12T10:00:00.000Z', d2b = '2027-01-12T18:00:00.000Z', d3 = '2027-01-13T09:00:00.000Z';
  let s = doneAll(P.empty(), CH, d0);
  s = P.recordExam(s, 'ch', { shown: false, ready: true }, d0);
  assert.equal(P.masterDrawing(s, 'ch'), 0);
  s = P.recordMaster(s, 'ch', { hints: 1 }, d2);
  assert.equal(P.badgeOf(s, CH), 2);
  assert.equal(P.masterWaits(s, 'ch', d2b), true);
  assert.equal(P.masterDrawing(s, 'ch'), 1, 'the next try is a new drawing');
  s = P.recordMaster(s, 'ch', { hints: 0 }, d2b);
  assert.equal(P.badgeOf(s, CH), 2, 'the same day, right after seeing the proof: not level 3');
  assert.equal(P.masterWaits(s, 'ch', d3), false);
  s = P.recordMaster(s, 'ch', { hints: 0 }, d3);
  assert.equal(P.badgeOf(s, CH), 3);
});

test('BUG 8: the course opens where the student was, and "ממשיכים" goes on there', () => {
  const built = BUILT.filter((c) => c.grade === 8);
  let s = P.empty();
  for (const l of congruence.lessons.slice(0, 3)) {
    s = P.recordStep(s, congruence.id, l.id, 'alone', { id: 'x1' });
    s = P.recordStep(s, congruence.id, l.id, 'alone', { id: 'x2' });
  }
  assert.equal(P.openChapterOf(s, built, built[0]), congruence.id);
  assert.deepEqual(P.continueTarget(s, built, congruence.id), { ch: congruence.id, screen: 'lesson', lesson: congruence.lessons[3].id });
  // a fresh student: this month's chapter (or the first)
  assert.equal(P.openChapterOf(P.empty(), built, null), built[0].id);
  // a finished introduction chapter goes on to the next chapter
  let t = P.empty();
  for (const l of intro.lessons) t = P.recordStep(t, intro.id, l.id, 'pick', { i: 99, of: 1 });
  assert.equal(P.continueTarget(t, built, intro.id).ch, congruence.id);
});

test('finding 26: a memory card first comes back 1 day after the lesson that introduced it was finished', () => {
  const L2 = congruence.lessons[1], L3 = congruence.lessons[2];
  const d0 = '2027-01-10T10:00:00.000Z', same = '2027-01-10T18:00:00.000Z', next = '2027-01-11T09:00:00.000Z';
  const intro3 = introducedBy(congruence, L3);
  assert.ok(intro3.some((x) => x.card === 'sas' && x.lesson === L2.id));
  let s = P.empty();
  assert.deepEqual(P.memoryCards(s, intro3, next), [], 'nothing from lessons not finished');
  s = P.recordStep(P.recordStep(s, congruence.id, L2.id, 'alone', { id: 'a' }, d0), congruence.id, L2.id, 'alone', { id: 'b' }, d0);
  assert.ok(!P.memoryCards(s, intro3, same).includes('sas'), 'not the same day');
  assert.ok(P.memoryCards(s, intro3, next).includes('sas'), 'the next day');
});

test('BUG 5 / finding 19: every angle of the L8 trapezoid can be tapped (nested angles → the chooser)', () => {
  const p = congruence.lessons.find((l) => l.id === 'hidden').alone.find((x) => x.id === 'v-a1');
  const fig = p.fig, L = layout(fig, 320, 200);
  for (const a of L.angles) {
    // a tap a little inside the angle, on its bisector
    const at = [a.v[0] + a.bis[0] * 16, a.v[1] + a.bis[1] * 16];
    const got = anglesAt(L, at).map((h) => angKey(fig, h.ang.part));
    assert.ok(got.includes(angKey(fig, a.part)), `∢${a.part.r[0]}${a.part.v}${a.part.r[1]} cannot be reached`);
  }
  // a tap just outside a narrow angle still finds it (forgiving), a tap far away finds nothing
  const a = L.angles[0];
  assert.ok(anglesAt(L, [a.v[0] + a.bis[0] * 40, a.v[1] + a.bis[1] * 40]).length >= 1);
  assert.deepEqual(anglesAt(L, [-500, -500]), []);
  // sides and corners: the nearest one
  const g = L.segs.find((x) => x.tap !== false), mid2 = [(g.a[0] + g.b[0]) / 2, (g.a[1] + g.b[1]) / 2];
  assert.equal(segsAt(L, mid2)[0].seg, g);
  const [name, q] = Object.entries(L.pts)[0];
  assert.deepEqual(pointAt(L, [q[0] + 12, q[1] + 12]), [{ kind: 'pt', name }]);
  assert.deepEqual(partsAt(L, mid2, 'nope'), []);
});

test('fix-list 2: "איזה משפט?" offers the chapter\'s own theorems, never adds the answer only when it is right', () => {
  const lesson = (id) => congruence.lessons.find((l) => l.id === id);
  const sasP = lesson('sas').alone[0], hlP = lesson('hl').alone[0];
  assert.deepEqual(planChoicesOf(sasP, congruence, lesson('sas')), ['sas', 'asa', 'sss']);
  assert.deepEqual(planChoicesOf(hlP, congruence, lesson('hl')), ['sas', 'asa', 'sss', 'hl']);
  // a chapter that does not teach ניצב ויתר itself (isosceles): hl is in the list whatever the answer is
  const iso1 = isosceles.lessons[0];
  const asCong = (th) => ({ id: `x-${th}`, fig: pairFig, rows: [{ claim: cong('ABC', 'DEF'), reason: th }] });
  const a = planChoicesOf(asCong('sas'), isosceles, iso1), b = planChoicesOf(asCong('hl'), isosceles, iso1);
  assert.deepEqual([...a].sort(), [...b].sort());
  // with a `theorem` field: the chapter's key theorems, the answer inside, at most 4
  const withTh = { ...isosceles.lessons[0].alone[0], theorem: 'iso-base-angles' };
  assert.equal(THEOREM_OF(withTh), 'iso-base-angles');
  const ch = planChoicesOf(withTh, isosceles, iso1);
  assert.ok(ch.includes('iso-base-angles') && ch.length >= 2 && ch.length <= 4);
  for (const id of ch) assert.ok(keyTheorems(isosceles).includes(id) || ['sas', 'asa', 'sss', 'hl'].includes(id));
  // the same list for two problems of the lesson with different answers (from one pool)
  const other = { ...withTh, id: 'x2', theorem: 'sas' };
  const ch2 = planChoicesOf(other, isosceles, iso1);
  assert.ok(ch2.includes('sas'));
  // no theorem at all → no plan question
  assert.deepEqual(planChoicesOf({ id: 'n', rows: [{ claim: eq('AB', 'AB'), reason: 'common-side' }] }, intro, intro.lessons[0]), []);
});

test('fix-list 3: an isosceles claim names its apex', () => {
  assert.notEqual(text(shape('isosceles', 'ABC', 'A')), text(shape('isosceles', 'ABC', 'B')));
});

test('fix-list 9: the tool pill of a chapter with no theorems of its own is not a bare title', () => {
  assert.deepEqual(keyTheorems(congruence), ['sas', 'asa', 'sss', 'hl']);
  assert.ok(Array.isArray(keyTheorems(intro)));
  void R; void mid; void T;
});
