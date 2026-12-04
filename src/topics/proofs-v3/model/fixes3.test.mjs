/* node --test src/topics/proofs-v3/model/fixes3.test.mjs
   Fix round 3 (design/proofs-v3/review/fix-round-3.md): the logic bugs of check 3 (check-3-g9b.md = "b", check-3-g9c.md
   = "c", check-3-g9d.md = "d") and fix-list 35, 42–45, each pinned by a test. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { eq, ang, seg, cong, shape, mid, val, half, par, perp, text, bis, median, marksOf } from './claims.js';
import { figure } from './figure.js';
import { justifies } from './logic.js';
import { rowsOf, stagesOf, freeClaim, planAccepts, planChoicesOf, valueChipsOf, marksFor, eligible, whyOf, reasonFull, stripWords } from './problem.js';
import { classifyClaim, classifyReason } from './mistakes.js';
import { anglesAt } from './hit.js';
import { mathRuns } from './mathtext.js';
import { examParts } from './calc.js';
import { BUILT, R } from '../content/index.js';

const ch = (id) => BUILT.find((c) => c.id === id);
const problem = (cid, pid) => ch(cid).lessons.flatMap((l) => [l.example.problem, ...l.complete, ...l.alone]).find((x) => x && x.id === pid);
const reasons = (cid) => ch(cid).reasons.filter((id) => R[id]);

test('b#3: the ch.2 exam may end "AB = AC (צלעות מתאימות) → שווה שוקיים (הגדרה)"', () => {
  const p = examParts(ch('g9-isosceles').exam)[0].problem, rows = rowsOf(p);
  const partA = stagesOf(p)[0].rows.map((r) => r.i);
  // AB = AC is no line of the authored proof, but צלעות מתאימות proves it now: the student's own line
  const got = freeClaim(p, reasons('g9-isosceles'), partA, [], eq('AB', 'AC'));
  assert.ok(got && got.row.extra, 'accepted as an extra line');
  assert.equal(got.row.reason, 'cp-sides');
  assert.equal(got.row.i, rows.length);
  // …and the goal follows from it by the definition (the stage's goal by a shorter honest way)
  const goal = freeClaim(p, reasons('g9-isosceles'), [...partA, got.row.i], [got.row], rows[rows.length - 1].claim);
  assert.equal(goal && goal.row.i, rows.length - 1);
  assert.ok(justifies('iso-def', rows[rows.length - 1].claim, [...p.facts, ...partA.map((i) => rows[i].claim), eq('AB', 'AC')], p.fig, p.facts));
  // a true line nobody can prove yet is still refused
  assert.equal(freeClaim(p, reasons('g9-isosceles'), [], [], eq('AB', 'AC')), null);
});

test('b#4, c#M1: "איזה משפט?" accepts every theorem the proof uses, and the author\'s other routes', () => {
  const a1 = problem('g9-sides-angles', 'as-a1');
  assert.ok(planAccepts(a1).has('exterior'), 'the exterior angle of its first line');
  assert.ok(planAccepts(a1).has('angle-side'));
  const pa1 = problem('g9-trapezoid', 'p-a1');
  assert.ok(planAccepts(pa1).has('par-by-alternate'), 'alsoPlans: the "Z" route');
  const sa1 = problem('g9-parallelogram', 's-a1');
  assert.ok(planAccepts(sa1).has('pgram-by-sides'));
  assert.ok(planAccepts(sa1).has('par-by-alternate'), 'the converse its second line uses');
  // the question always keeps a wrong choice (never "everything is right")
  for (const c of BUILT) for (const l of c.lessons) for (const p of l.alone || []) {
    if (!p.rows && !p.stages) continue;
    const pc = planChoicesOf(p, c, l, R);
    if (pc.length) assert.ok(pc.some((id) => !planAccepts(p).has(id)), `${c.id} ${p.id}: no wrong choice in ${pc.join(', ')}`);
  }
});

test('b#9: ch.4 lesson 1 plan has a real choice, without the converse taught in lesson 2', () => {
  const c = ch('g9-right30'), l = c.lessons[0];
  for (const p of l.alone.filter((x) => x.rows || x.stages)) {
    const pc = planChoicesOf(p, c, l, R);
    assert.ok(pc.length >= 3, `${p.id}: ${pc.join(', ')}`);
    const later = c.lessons.slice(1).flatMap((x) => x.introduces || []);
    assert.ok(!pc.some((id) => later.includes(id)), `${p.id}: a theorem of a later lesson (${pc.join(', ')})`);
  }
});

test('c#M5: the goal shortcut writes the given lines it leans on (the notebook proof stays complete)', () => {
  const p = problem('g9-parallelogram', 's-a1'), rows = rowsOf(p);
  const goal = rows[rows.length - 1];
  const given = rows.find((r) => r.reason === 'given' && text(r.claim) === 'KL = MN');
  const got = freeClaim(p, reasons('g9-parallelogram'), [0, 1], [], goal.claim);
  assert.equal(got.row.i, goal.i);
  assert.deepEqual(got.auto, [given.i]);
});

test('c#M1c: the by-sides route of s-a1 works line by line (congruence → LM = NK → the goal)', () => {
  const p = problem('g9-parallelogram', 's-a1'), rs = reasons('g9-parallelogram'), rows = rowsOf(p);
  const given = rows.filter((r) => r.reason === 'given').map((r) => r.i);
  let extras = [], done = [...given];
  for (const c of [eq('KM', 'KM'), cong('KLM', 'MNK'), eq('LM', 'NK')]) {
    const got = freeClaim(p, rs, done, extras, c);
    assert.ok(got && got.row.extra, `${text(c)} is a line of the other route`);
    extras = [...extras, got.row]; done = [...done, got.row.i];
  }
  const goal = freeClaim(p, rs, done, extras, rows[rows.length - 1].claim);
  assert.equal(goal && goal.row.i, rows.length - 1);
});

test('b#1: the value chips of a tapped part hold its own value (never cut by the cap)', () => {
  const p = problem('g9-sides-angles', 'as-a1');
  const chips = valueChipsOf(p, ang('KNM'));
  assert.ok(chips.some((c) => c.v === 75), chips.map(text).join(' · '));
  assert.ok(chips.length === 3);
});

test('fix-list 42: a tick group never merges with another before the line that makes them equal', () => {
  const fig = figure({ points: { A: [0, 0], B: [8, 0], C: [8, 5], D: [0, 5], O: [4, 2.5] }, draw: ['ABCDA', 'AOC', 'BOD'], tris: ['AOB'] });
  const p = { id: 't', fig, given: '', facts: [mid('O', 'AC'), mid('O', 'BD')], goal: eq('AO', 'BO'), rows: [{ claim: eq('AO', 'BO'), reason: 'given' }] };
  const n = (ms, s) => ms.find((m) => m.type === 'seg' && [...m.part].sort().join('') === [...s].sort().join('')).n;
  const before = marksFor(p, []);
  assert.notEqual(n(before, 'AO'), n(before, 'BO'), 'AO = OC and BO = OD keep different ticks');
  const after = marksFor(p, [0]);
  assert.equal(n(after, 'AO'), n(after, 'BO'));
  assert.equal(n(after, 'OD'), n(after, 'OC'));
});

test('d#11: a given half joins the tick group of the two halves it equals', () => {
  const fig = figure({ points: { K: [0, 0], L: [10, 0], N: [5, 0], M: [5, 5] }, draw: ['KNL', 'MN', 'KM', 'LM'], tris: ['KMN', 'LMN'] });
  const p = { id: 't', fig, given: '', facts: [mid('N', 'KL'), half(seg('MN'), seg('KL'))], goal: eq('MN', 'KN'), rows: [{ claim: eq('MN', 'KN'), reason: 'given' }] };
  const ms = marksFor(p, []);
  const n = (s) => (ms.find((m) => m.type === 'seg' && [...m.part].sort().join('') === [...s].sort().join('')) || {}).n;
  assert.ok(n('MN'), 'MN carries ticks');
  assert.equal(n('MN'), n('KN'));
  assert.equal(n('NL'), n('KN'));
});

test('b#10, c#B3: a tap inside two corners\' openings (or between two wedges at one corner) asks "איזו?"', () => {
  const u = (a) => [Math.cos(a), Math.sin(a)];
  // two corners 39 units apart; the tap is 24 units into ∢F and ~20 from G
  const L = { angles: [
    { vn: 'F', v: [0, 0], u1: u(-0.6), u2: u(0.6), part: { v: 'F' } },
    { vn: 'G', v: [39, 0], u1: u(Math.PI - 0.9), u2: u(Math.PI + 0.9), part: { v: 'G' } },
  ] };
  const hits = anglesAt(L, [24, 2]);
  assert.equal(hits.length, 2, 'both corners offered');
  // two wedges at one corner, the tap just outside the narrow one
  const M = { angles: [
    { vn: 'L', v: [0, 0], u1: u(0), u2: u(0.25), part: { v: 'L', id: 'n' } },
    { vn: 'L', v: [0, 0], u1: u(0.25), u2: u(1.4), part: { v: 'L', id: 'w' } },
  ] };
  assert.equal(anglesAt(M, [30 * Math.cos(0.32), 30 * Math.sin(0.32)]).length, 2);
  // a clear tap deep in one wide angle stays one
  assert.equal(anglesAt(M, [30 * Math.cos(0.9), 30 * Math.sin(0.9)]).length, 1);
});

test('b#12: a wrong apex gets its own sentence', () => {
  const fig = figure({ points: { K: [0, 0], L: [4, 6], M: [8, 0] }, draw: ['KLMK'], tris: ['KLM'] });
  const c = classifyClaim(shape('isosceles', 'KLM', 'K'), { fig, goal: shape('isosceles', 'KLM', 'L'), rows: [], done: [] });
  assert.match(c.text, /הראש/);
});

test('d#13: theorem vs converse mix-up names the direction', () => {
  const pairs = Object.values(R).filter((c) => c.converseOf && R[c.converseOf]);
  assert.ok(pairs.length > 3);
  const c = pairs.find((x) => x.id === 'med-hyp-conv') || pairs[0];
  const t = classifyReason(c.converseOf, eq('AB', 'AB'), { fig: null, known: [], facts: [], R, right: c.id }).text;
  assert.match(t, /הפוך/);
  const t2 = classifyReason(c.id, eq('AB', 'AB'), { fig: null, known: [], facts: [], R, right: c.converseOf }).text;
  assert.match(t2, /הפוך/);
});

test('d#16: a false value or shape claim says what is wrong with it', () => {
  const fig = figure({ points: { A: [0, 0], B: [8, 0], C: [10, 5], D: [2, 5] }, draw: ['ABCDA'], tris: ['ABD'] });
  const v = classifyClaim(val(ang('DAB'), 60, '°'), { fig, rows: [], done: [], marks: true });
  assert.match(v.text, /∢DAB/);
  const s = classifyClaim(shape('rectangle', 'ABCD'), { fig, rows: [], done: [], marks: true });
  assert.match(s.text, /מלבן/);
});

test('c#U5: a parallel-lines reason for a ∥ line names the converse', () => {
  const fig = figure({ points: { A: [0, 0], B: [8, 0], C: [0, 4], D: [8, 4] }, draw: ['AB', 'CD'], tris: [] });
  assert.match(classifyReason('corresponding', par('AB', 'CD'), { fig, known: [], facts: [], R }).text, /ההפוך/);
});

test('c#U4: an automatic "why" is never a question', () => {
  for (const c of BUILT) for (const l of c.lessons) for (const p of [l.example && l.example.problem, ...(l.complete || []), ...(l.alone || [])]) {
    if (!p || (!p.rows && !p.stages)) continue;
    for (const r of rowsOf(p)) { const w = whyOf(p, r, R); assert.ok(!/\?\s*$/.test(w.split('.')[0]) || !!r.why, `${c.id} ${p.id} line ${r.i + 1}: "${w}"`); assert.ok(!w.includes('?') || !!r.why, `${c.id} ${p.id} line ${r.i + 1}: "${w}"`); }
  }
});

test('fix-list 35: the definitions work backwards (equal halves → bisector / median / midpoint)', () => {
  const fig = figure({ points: { A: [4, 6], B: [0, 0], C: [8, 0], D: [4, 0] }, draw: ['AB', 'AC', 'BDC', 'AD'], tris: ['ABD', 'ACD'] });
  assert.ok(justifies('bisector', bis('AD', 'BAC'), [eq(ang('BAD'), ang('DAC'))], fig, []));
  assert.ok(!justifies('bisector', bis('AD', 'BAC'), [], fig, []));
  assert.ok(justifies('median', median('AD', 'ABC'), [eq('BD', 'DC')], fig, []));
  assert.ok(justifies('midpoint', mid('D', 'BC'), [eq('BD', 'DC')], fig, []));
  assert.ok(!justifies('midpoint', mid('D', 'BC'), [eq('AB', 'AC')], fig, []));
});

test('fix-list 44: "²" stays inside its maths island', () => {
  assert.deepEqual(mathRuns('לפי פיתגורס: KM² + LM² = KL²'), ['KM² + LM² = KL²']);
});

test('fix-list 26 / d course: "30°, 60°, 90°" is one island (the ch.4 title never reverses); letter lists stay apart', () => {
  assert.deepEqual(mathRuns('משולש ישר זווית 30°, 60°, 90°'), ['30°, 60°, 90°']);
  assert.deepEqual(mathRuns('AB = 3, ו־AC = 4'), ['AB = 3', 'AC = 4']);
  assert.deepEqual(mathRuns('הצלעות AB, AC'), ['AB', 'AC']);
});

test('d#7: a halves line by "האלכסונים במלבן" names both parts of the property', () => {
  assert.match(reasonFull('rect-diags', eq('AO', 'BO'), R), /שווים.*חוצים/);
  assert.equal(reasonFull('rect-diags', eq('AC', 'BD'), R), R['rect-diags'].full);
  // a card whose wording only repeats its name shows its plain words in the strip (d#21)
  for (const c of Object.values(R)) if (c.full && c.short && c.full.replace(/[.\s]/g, '') === c.short.replace(/[.\s]/g, '')) assert.ok(stripWords(c) !== c.full || !c.plain);
});

test('d#4: a student already at level 3 who practises with a hint keeps level 3 and never waits', async () => {
  const P = await import('./progress.js');
  const ch1 = ch('g9-rectangle');
  let st = { chapters: { [ch1.id]: { l2At: '2026-12-01T10:00:00.000Z', masterClean: true } } };
  st = P.recordMaster(st, ch1.id, { hints: 1 }, '2026-12-09T10:00:00.000Z');
  assert.ok(!P.masterWaits(st, ch1.id, '2026-12-09T12:00:00.000Z'));
  assert.ok(st.chapters[ch1.id].masterClean);
});

test('fix-list 43 / d#3: a ⊥ line and two right angles keep "= 90°"', () => {
  const fig = figure({ points: { A: [0, 0], B: [6, 0], C: [6, 4], D: [0, 4] }, draw: ['ABCDA'], tris: ['ABC', 'CDA'] });
  assert.equal(text(eq(ang('ABC'), ang('CDA'), 90)), '∢ABC = ∢CDA = 90°');
  assert.ok(marksOf(perp('AB', 'BC'), fig).length);
});

test('stage closing: once a stage\'s goal is written, the next stage\'s lines may come', () => {
  const p = examParts(ch('g9-isosceles').exam)[0].problem, st = stagesOf(p);
  const goalA = st[0].rows[st[0].rows.length - 1].i;
  const el = eligible(p, [...st[0].rows.filter((r) => r.reason === 'given').map((r) => r.i), goalA]);
  assert.ok(el.every((r) => r.si === 1), 'only part ב');
});
