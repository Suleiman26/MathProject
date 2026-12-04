/* node --test src/topics/proofs-v3/model/fixes2.test.mjs
   Fix round 2 (design/proofs-v3/review/fix-round-2.md): the logic bugs of check 2 (check-2-g8a.md = "A", check-2-g8b-g9a.md
   = "B") and fix-list 16–37, each pinned by a test. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { eq, ang, seg, cong, sim, ratio, text, shape, area, val, termText } from './claims.js';
import { figure } from './figure.js';
import { measure, holds } from './geo-check.js';
import { classifyClaim, fillSent, SENT } from './mistakes.js';
import { justifies } from './logic.js';
import { rowsOf, knownFor, whyOf, claimChipsOf, planChoicesOf, keyTheorems, tryOf, variantOf, marksFor } from './problem.js';
import { examParts, valuesOfCalc } from './calc.js';
import { choiceOrder, pickStep } from './pick.js';
import { mathRuns } from './mathtext.js';
import * as P from './progress.js';
import { BUILT, R } from '../content/index.js';
import exterior from '../content/g8/exterior.js';
import isosceles from '../content/g8/isosceles.js';
import similarity from '../content/g8/similarity.js';
import areaRatio from '../content/g9/area-ratio.js';

const ch = (id) => BUILT.find((c) => c.id === id);

test('A3: a double tap on the same wrong choice counts once (the answer is not given away)', () => {
  const q = { id: 'x', choices: ['a', 'b', 'c'], answer: 1 };
  let st = { picked: [], end: null };
  st = pickStep(st, 0, q);
  const again = pickStep(st, 0, q);
  assert.equal(again, st, 'the same wrong choice again changes nothing');
  assert.equal(again.end, null);
  st = pickStep(st, 1, q);
  assert.deepEqual(st.end, { right: false, second: true }, 'right on the second try: "נכון (בניסיון השני)"');
  assert.deepEqual(pickStep({ picked: [], end: null }, 1, q).end, { right: true, second: false });
});

test('B8: the right choice is not always first (stable shuffle; yes/no pairs keep their order)', () => {
  const qs = BUILT.flatMap((c) => [...(c.memory || []), ...c.lessons.flatMap((l) => (l.pick || []).filter((x) => x.choices))]);
  const many = qs.filter((q) => q.choices.length >= 3);
  const first = many.filter((q) => choiceOrder(q)[0] === q.answer).length;
  assert.ok(first / many.length < 0.5, `the right one is first in ${first} of ${many.length}`);
  for (const q of qs) assert.deepEqual([...choiceOrder(q)].sort(), q.choices.map((_, i) => i), `${q.id}: every choice is shown once`);
  assert.deepEqual(choiceOrder({ id: 'y', choices: ['כן', 'לא בהכרח'], answer: 1 }), [0, 1]);
  assert.deepEqual(choiceOrder(many[0]), choiceOrder(many[0]), 'the same order every visit');
});

test('B9, fix-list 19/33: ≠, a decimal and "140° : 2" stay one maths island', () => {
  assert.deepEqual(mathRuns('AB ≠ AC כאן'), ['AB ≠ AC']);
  assert.deepEqual(mathRuns('יחס 1.5 כאן'), ['1.5']);
  assert.deepEqual(mathRuns('∢B = 140° : 2 = 70°'), ['∢B = 140° : 2 = 70°']);
  assert.deepEqual(mathRuns('AO = OB. CO = OD'), ['AO = OB', 'CO = OD'], 'a full stop still ends a sentence');
  assert.deepEqual(mathRuns('30°-60°-90°'), ['30°-60°-90°']);
});

test('A6: the automatic bisector "why" says שוות', () => {
  const p = ch('g8-intro').lessons.find((l) => l.id === 'line');
  const all = [p.example.problem, ...p.complete, ...p.alone].filter((x) => x.rows);
  const t = all.flatMap((x) => rowsOf(x).map((r) => whyOf(x, r, R))).join(' ');
  assert.ok(!t.includes('שווות'));
});

test('A7: another theorem that proves the key line is right in "איזה משפט?", and its own "why" is used', () => {
  const u = exterior.lessons[1].alone.find((x) => x.id === 'u-a3');
  const rows = rowsOf(u), ci = rows.findIndex((r) => r.reason === 'exterior');
  assert.ok(justifies('adjacent', rows[ci].claim, knownFor(u, rows.slice(0, ci).map((r) => r.i)), u.fig, u.facts));
  assert.ok(planChoicesOf(u, exterior, exterior.lessons[1], R).includes('adjacent'));
  assert.match(whyOf(u, rows[ci], R, 'adjacent'), /180°/);
  assert.doesNotMatch(whyOf(u, rows[ci], R, 'adjacent'), /זוויות חיצוניות/);
});

test('A13, fix-list 20: a false line with a congruence / similarity in the given names the matching, not "the marks"', () => {
  const fig = figure({ points: { A: [0, 0], B: [7, 0], C: [2, 4], D: [11, 0], E: [18, 0], F: [13, 4] }, draw: ['ABCA', 'DEFD'], tris: ['ABC', 'DEF'] });
  const g = cong('ABC', 'FED');
  const c = classifyClaim(eq('AB', 'EF'), { fig, goal: null, rows: [], marks: false, facts: [g] });
  assert.equal(c.kind, 'false');
  assert.equal(c.text, fillSent('falseCong', { x: 'AB', y: 'FE' }));
  const s = classifyClaim(ratio([['AB', 'DE'], ['BC', 'DF']]), { fig, rows: [], marks: false, facts: [sim('ABC', 'DEF')] });
  assert.equal(s.text, SENT.falseSim);
});

test('fix-list 25: a shared corner in the order sentence reads "משותף", never "A מתאים ל־A"', () => {
  const fig = figure({ points: { A: [0, 0], C: [10, 0], B: [4, 5], D: [4, -5] }, draw: ['ABCDA', 'AC'], tris: ['ABC', 'ADC'] });
  const c = classifyClaim(cong('ABC', 'CDA'), { fig, rows: [], target: cong('ABC', 'ADC') });
  assert.equal(c.kind, 'order');
  assert.doesNotMatch(c.text, /(\w) מתאים ל־\1/);
});

test('B2, B17: a later exam / master try has a new drawing AND new numbers (the calculation part too)', () => {
  for (const c of [similarity, exterior, areaRatio]) for (const p of [c.exam, c.master]) {
    if (!p.variants) continue;
    const a = examParts(p).find((s) => s.kind === 'num').q;
    for (let k = 1; k <= p.variants.length; k++) {
      const v = tryOf(p, k), b = examParts(v).find((s) => s.kind === 'num').q;
      assert.notEqual(b.answer, a.answer, `${c.id} ${p.id} try ${k}`);
      assert.notDeepEqual(Object.keys(v.fig.points).sort(), Object.keys(p.fig.points).sort(), 'other letters');
      if (b.of) assert.ok(Math.abs(measure(b.fig, b.of) - b.answer) < 1e-6, 'the new answer is true on the new drawing');
    }
  }
  assert.equal(tryOf(similarity.master, 0), similarity.master, 'the first try is the authored one');
  let s = P.empty();
  assert.equal(P.examDrawing(s, 'g8-similarity'), 0);
  s = P.recordExam(s, 'g8-similarity', { shown: true });
  assert.equal(P.examDrawing(s, 'g8-similarity'), 1, 'a retry after "הראו לי" is a new question');
});

test('B4: "ממשיכים" never opens a locked master; a chapter at level 3 goes on to the next chapter', () => {
  const built = BUILT.filter((c) => c.grade === 8);
  const iso = isosceles, next = built[built.indexOf(iso) + 1];
  let s = P.empty();
  const t0 = '2026-12-04T10:00:00.000Z';
  for (const l of iso.lessons) s = { ...s, lessons: { ...s.lessons, [P.lessonKey(iso.id, l.id)]: { done: true, doneAt: t0, c: [true, true], alone: { clean: 2, shown: 0, seen: [], cleanIds: [] } } } };
  s = P.recordExam(s, iso.id, { shown: false }, t0);
  const locked = P.continueTarget(s, built, iso.id, t0);
  assert.notEqual(locked && locked.screen, 'master');
  assert.equal(locked.ch, next.id);
  const open = P.continueTarget(s, built, iso.id, '2026-12-07T10:00:00.000Z');
  assert.deepEqual(open, { ch: iso.id, screen: 'master' });
  s = P.recordMaster(s, iso.id, { hints: 0 }, '2026-12-07T10:00:00.000Z');
  assert.equal(P.badgeOf(s, iso), 3);
  assert.equal(P.continueTarget(s, built, iso.id, '2026-12-07T10:00:00.000Z').ch, next.id);
});

test('A1: a master try with help counted as a hint never gives level 3', () => {
  const c = isosceles;
  let s = P.empty();
  const t0 = '2026-12-04T10:00:00.000Z';
  for (const l of c.lessons) s = { ...s, lessons: { ...s.lessons, [P.lessonKey(c.id, l.id)]: { done: true, c: [true, true], alone: { clean: 2, shown: 0, seen: [], cleanIds: [] } } } };
  s = P.recordExam(s, c.id, { shown: false }, t0);
  s = P.recordMaster(s, c.id, { hints: 1 }, '2026-12-07T10:00:00.000Z');      // the auto-opened help strip = 1 hint
  assert.equal(P.badgeOf(s, c), 2);
  assert.ok(P.masterWaits(s, c.id, '2026-12-07T18:00:00.000Z'));
});

test('B12: the goal straight from two equal angles (KL = KM) is a valid shorter line', () => {
  const v = isosceles.lessons[2].alone.find((x) => x.id === 'v-a1');
  assert.ok(justifies('iso-conv-angles', v.goal, v.facts, v.fig, v.facts));
});

test('B15/B16: ch.4 lessons 2–3 problems name their theorem; similarity has a real "איזה משפט?" choice', () => {
  for (const l of isosceles.lessons.slice(1)) for (const p of [l.example.problem, ...l.complete, ...l.alone]) assert.ok(p.theorem, `${p.id} has a theorem`);
  const z = similarity.lessons[1].alone[0];
  const pc = planChoicesOf(z, similarity, similarity.lessons[1], R);
  assert.ok(pc.length >= 3 && pc.includes('aa'), pc.join(' '));
});

test('fix-list 29: "מרשימה" never offers a line that cannot come yet', () => {
  const p = isosceles.lessons[2].alone.find((x) => x.id === 'v-a1');
  const rows = rowsOf(p), first = rows[0];
  const chips = claimChipsOf(p, first, 4, { noLater: true });
  assert.ok(chips.some((c) => text(c) === text(first.claim)));
  for (const r of rows.slice(1)) assert.ok(!chips.some((c) => text(c) === text(r.claim)), `${text(r.claim)} is a later line`);
});

test('fix-list 28: an area term is measured, written "S△ABC" and gets its "?" on the drawing', () => {
  const fig = figure({ points: { A: [0, 0], B: [4, 0], C: [0, 3], D: [4, 3] }, draw: ['ABCA'], tris: ['ABC'] });
  assert.equal(measure(fig, area('ABC')), 6);
  assert.equal(measure(fig, area('ABDC')), 12);
  assert.equal(termText(area('ABC')), 'S△ABC');
  assert.equal(termText(area('ABDC', 'שטח המלבן')), 'שטח המלבן');
  assert.ok(holds(fig, val(area('ABC'), 6)));
  const v = valuesOfCalc({ marks: [val(area('ABC'), 6)], of: area('ABDC'), answer: 12, unit: '' }, fig);
  assert.deepEqual(v.map((x) => [x.kind, x.ask]), [['area', false], ['area', true]]);
  const card = areaRatio.theorems.find((c) => c.id === 'sim-area');
  assert.equal(card.example.reason, 'sim-area', 'the area card has a real example row');
  assert.ok(holds(card.fig, card.example.claim));
});

test('fix-list 31: the plan / tool pill also knows the theorem cards a chapter reuses', () => {
  assert.ok(keyTheorems(areaRatio, R).includes('aa'));
  assert.ok(keyTheorems(areaRatio, R).includes('sim-area'));
});

test('fix-list 37: a second pair of parallel lines gets two arrows', () => {
  const fig = figure({ points: { A: [0, 0], B: [6, 0], C: [8, 4], D: [2, 4] }, draw: ['ABCDA'] });
  const m = marksFor({ fig, facts: [{ k: 'par', x: 'AB', y: 'DC' }, { k: 'par', x: 'AD', y: 'BC' }], rows: [] }, []).filter((x) => x.type === 'par');
  assert.deepEqual(m.map((x) => x.n), [1, 1, 2, 2]);
});

test('B24: "(הראש A)" never wraps alone', () => {
  assert.match(text(shape('isosceles', 'ABC', 'A')), / \(הראש A\)$/);
});

test('A10: the ch.3 master part ב shows the two other conditions of ז.צ.ז next to the congruence', () => {
  const st = exterior.master.stages[1];
  assert.equal(st.carry.length, 2);
  for (const x of st.carry) assert.ok(holds(exterior.master.fig, x.claim));
  const v = variantOf(exterior.master, 1, 67, true);
  assert.notEqual(text(v.stages[1].carry[0].claim), text(st.carry[0].claim), 'new letters on a new drawing');
});
