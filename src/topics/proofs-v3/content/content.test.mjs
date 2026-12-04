/* node --test src/topics/proofs-v3/content/content.test.mjs
   Validates EVERY chapter in content/index.js. Chapter authors rely on this test: every failure names the place
   ("g8-congruence › lesson 3 (asa) › alone[1] a-a2 › line 2") and says what is wrong.
   It checks: the shape of the data · every given fact and every line is TRUE on the drawing's coordinates · every reason
   really proves its line from the given and the lines before it · the drawing does not look like it says more than it
   does · each stage's goal is its last line, the problem's goal is the last line · the chips hold the right answer,
   at most 4 at once, no duplicates · in לבד / exam the parts of every line can be tapped · the cards (full = אם + אז,
   their drawings, ≥ 4 memory questions per theorem) · ids are unique. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { GRADES, BUILT, R } from './index.js';
import { text, same, key, KINDS } from '../model/claims.js';
import { holds, lookalikes, crowded } from '../model/geo-check.js';
import { justifies, congConditions } from '../model/logic.js';
import { stagesOf, rowsOf, finalGoal, whyOf, claimChipsOf, reasonChipsOf, askOf, planOf, marksFor } from '../model/problem.js';
import { angKey, segKey } from '../../proofs/core.js';

const MAX_CHIPS = 4;
const STEPS = ['example', 'complete', 'alone'];

/** Collects every problem as one list of failures (so one run shows them all). */
function fails() {
  const out = [];
  return { out, need: (ok, where, msg) => { if (!ok) out.push(`${where}: ${msg}`); return !!ok; } };
}
const safe = (f, fallback) => { try { return f(); } catch (e) { return fallback === undefined ? e : fallback; } };

/** The claim is well formed and talks only about points of the drawing. */
function checkClaim(F, where, c, fig) {
  if (!F.need(c && KINDS.includes(c.k), where, `not a claim (${JSON.stringify(c)})`)) return false;
  const t = safe(() => text(c));
  if (!F.need(typeof t === 'string', where, `its text cannot be built: ${t && t.message}`)) return false;
  const letters = new Set(t.replace(/[^A-Z]/g, ''));
  for (const q of letters) if (!F.need(fig.points[q], where, `"${t}" names the point ${q}, which is not in the drawing`)) return false;
  const k = safe(() => key(c, fig));
  return F.need(typeof k === 'string', where, `"${t}": ${k && k.message}`);
}
const truthOf = (fig, c) => safe(() => holds(fig, c), false);

function checkProblem(F, where, p, chapter, { tap = false, step } = {}) {
  if (!F.need(p && p.id, where, 'a problem needs an id')) return;
  const fig = p.fig;
  if (!F.need(fig && fig.points && Array.isArray(fig.segs), where, 'no drawing (fig) — build it with figure({ points, draw, tris })')) return;
  F.need(typeof p.given === 'string' && p.given.trim().length > 0, where, 'no given text (`given`)');
  F.need(Array.isArray(p.facts), where, '`facts` must list the given as claims');
  F.need(!p.dir || ['use', 'prove'].includes(p.dir), where, `dir must be 'use' or 'prove' (is ${p.dir})`);
  for (const [i, f] of (p.facts || []).entries()) {
    const w = `${where} › fact ${i + 1}`;
    if (checkClaim(F, w, f, fig)) F.need(truthOf(fig, f), w, `the given "${text(f)}" is NOT true on the drawing's coordinates`);
  }
  const stages = safe(() => stagesOf(p), null);
  if (!F.need(Array.isArray(stages) && stages.length && stages.every((s) => s.rows.length), where, 'no lines (`rows`, or `stages` with rows)')) return;
  for (const t of p.tris || []) F.need(false, where, `tris belong in fig, not in the problem (${t})`);
  const known = [...(p.facts || [])];
  const rows = rowsOf(p);
  // drawing honesty: the sides and corners of the triangles the student compares
  const triSegs = [], triAngs = [];
  for (const t of fig.tris) for (let i = 0; i < 3; i++) { triSegs.push(t[i] + t[(i + 1) % 3]); triAngs.push(t[(i + 2) % 3] + t[i] + t[(i + 1) % 3]); }
  const uniqSegs = [...new Map(triSegs.map((s) => [segKey(s), s])).values()];
  const uniqAngs = [...new Map(triAngs.map((a) => [safe(() => angKey(fig, { v: a[1], r: [a[0], a[2]] }), a), a])).values()];
  for (const msg of lookalikes(fig, { segs: uniqSegs, angs: uniqAngs })) F.need(false, `${where} › drawing`, `${msg} — move a point so the drawing says only what is true`);
  for (const msg of crowded(fig)) F.need(false, `${where} › drawing`, msg);
  const tapSegs = new Set(fig.segs.map(segKey)), tapAngs = new Set(fig.angles.map((a) => angKey(fig, a)));
  for (const [si, st] of stages.entries()) {
    for (const r of st.rows) {
      const w = `${where} › line ${r.i + 1}`;
      if (!checkClaim(F, w, r.claim, fig)) continue;
      const t = text(r.claim);
      F.need(truthOf(fig, r.claim), w, `"${t}" is NOT true on the drawing's coordinates`);
      if (F.need(R[r.reason], w, `unknown reason id "${r.reason}"`)) {
        F.need(chapter.reasons.includes(r.reason), w, `reason "${r.reason}" is not in the chapter's reason list (chapter.reasons)`);
        F.need(justifies(r.reason, r.claim, known, fig, p.facts || []), w,
          `"${R[r.reason].short}" does not prove "${t}" from the given and the lines before it` + (r.claim.k === 'cong' ? ` (known: ${known.map(text).join(' · ')})` : ''));
      }
      F.need(whyOf(p, r, R).length > 3, w, 'no "why" sentence (write `why`, or use a reason that has an automatic one)');
      F.need(askOf(p, r).length > 3, w, 'no hint-1 question');
      // chips: the right one inside, at most 4, no two the same
      const cc = safe(() => claimChipsOf(p, r, 3), []);
      F.need(cc.length >= 2 && cc.length <= MAX_CHIPS, w, `claim chips: ${cc.length} (need 2–${MAX_CHIPS})`);
      F.need(cc.some((c) => same(c, r.claim, fig)), w, `claim chips do not hold the right claim "${t}"`);
      F.need(cc.filter((c) => same(c, r.claim, fig)).length === 1, w, 'the right claim appears twice among the chips');
      F.need(new Set(cc.map((c) => safe(() => key(c, fig), Math.random()))).size === cc.length, w, 'two claim chips say the same thing');
      for (const c of cc) if (!same(c, r.claim, fig)) checkClaim(F, `${w} › chip`, c, fig);
      const rc = safe(() => reasonChipsOf(p, r, chapter.reasons, 3), []);
      F.need(rc.length >= 2 && rc.length <= MAX_CHIPS, w, `reason chips: ${rc.length} (need 2–${MAX_CHIPS})`);
      F.need(rc.includes(r.reason), w, `reason chips do not hold the right reason "${r.reason}"`);
      F.need(new Set(rc).size === rc.length, w, 'a reason chip appears twice');
      for (const id of rc) F.need(R[id], w, `reason chip "${id}" does not exist`);
      if (r.wrong) for (const [k2, v] of Object.entries(r.wrong)) F.need(['goal', 'unknown', 'reason', 'notBetween', 'order', 'false', 'done'].includes(v), w, `wrong["${k2}"] = "${v}" is not a mistake kind`);
      // לבד / exam: the student builds the line by tapping the drawing
      if (tap && r.claim.k === 'eq') {
        const parts = [r.claim.x, r.claim.y];
        for (const x of parts) {
          if (x.t === 'seg') F.need(tapSegs.has(segKey(x.p)), w, `${x.p} cannot be tapped: add it to the drawing (draw, or long:['${x.p}'] when points lie on it)`);
          if (x.t === 'ang') F.need(tapAngs.has(safe(() => angKey(fig, x.p.length === 3 ? { v: x.p[1], r: [x.p[0], x.p[2]] } : null), '?')), w, `∢${x.p} cannot be tapped: add it to fig angles or make it a triangle corner`);
        }
      }
      if (tap && r.claim.k === 'cong') for (const tt of [r.claim.a, r.claim.b]) F.need(fig.tris.some((x) => [...x].sort().join('') === [...tt].sort().join('')), w, `△${tt} is not one of the drawing's triangles (fig tris)`);
      known.push(r.claim);
    }
    const last = st.rows[st.rows.length - 1];
    F.need(st.goal && same(st.goal, last.claim, fig), `${where}${st.title ? ` › ${st.title}` : ''}`, `the goal "${st.goal ? text(st.goal) : '—'}" is not the last line "${text(last.claim)}"`);
  }
  F.need(p.goal && same(p.goal, finalGoal(p), fig) && same(p.goal, rows[rows.length - 1].claim, fig), where, `the problem's goal "${p.goal ? text(p.goal) : '—'}" must be its last line "${text(rows[rows.length - 1].claim)}"`);
  F.need(typeof planOf(p) === 'string', where, 'no plan line');
  F.need(Array.isArray(safe(() => marksFor(p, rows.map((r) => r.i)))), where, 'the drawing marks cannot be built');
  // the same drawing never comes back in לבד as the example (checked by the caller with the figure's points)
  void step;
}

function checkPick(F, where, q, { memory = false } = {}) {
  if (!F.need(q && q.id, where, 'a question needs an id')) return;
  F.need(typeof q.q === 'string' && q.q.length > 3, where, 'no question text (`q`)');
  F.need(Array.isArray(q.choices) && q.choices.length >= 2 && q.choices.length <= MAX_CHIPS, where, `choices: need 2–${MAX_CHIPS} (has ${q.choices && q.choices.length})`);
  F.need(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < (q.choices || []).length, where, `answer must be the index of the right choice (is ${q.answer})`);
  F.need(new Set(q.choices || []).size === (q.choices || []).length, where, 'two choices are the same');
  F.need(typeof q.why === 'string' && q.why.length > 3, where, 'no one-line explanation (`why`) for after the answer');
  if (memory) F.need(['which', 'complete', 'follows', 'enough'].includes(q.kind), where, `memory kind must be which / complete / follows / enough (is ${q.kind})`);
  if (q.fig) {
    for (const msg of crowded(q.fig)) F.need(false, `${where} › drawing`, msg);
    for (const [i, m] of (q.marks || []).entries()) { const w = `${where} › mark ${i + 1}`; if (checkClaim(F, w, m, q.fig)) F.need(truthOf(q.fig, m), w, `the mark "${text(m)}" is NOT true on the drawing`); }
    if (q.check) {
      const c = q.check.cong, cond = safe(() => congConditions(c, q.marks || [], q.fig), {});
      if (q.check.by === 'none') {
        F.need(!cond.sas && !cond.asa && !cond.sss && !cond.hl, where, 'the marks DO give a congruence theorem, but the answer says "not enough"');
        if (q.check.different) F.need(!truthOf(q.fig, c), where, `"${text(c)}" is true on the drawing — draw two triangles that really differ`);
      } else {
        F.need(truthOf(q.fig, c), where, `"${text(c)}" is not true on the drawing`);
        F.need(cond[q.check.by], where, `the marks do not give ${q.check.by}`);
      }
    }
  } else F.need(!q.marks, where, 'marks without a drawing');
  if (q.counter) {
    F.need(q.counter.fig && q.counter.note, where, 'counter-example needs fig and note');
    for (const m of q.counter.marks || []) F.need(truthOf(q.counter.fig, m), `${where} › counter`, `"${text(m)}" is not true on the counter-example drawing`);
  }
}

function checkCard(F, where, c, RR = R) {
  F.need(c.id && c.short && c.group, where, 'a card needs id, short, group');
  if (c.kind === 'shape') {                                    // grade 9: two columns, properties | "to prove it, enough"
    F.need(Array.isArray(c.props) && c.props.length, where, 'shape card: no properties (`props`)');
    F.need(Array.isArray(c.suffices) && c.suffices.length, where, 'shape card: nothing under "כדי להוכיח… מספיק" (`suffices`)');
    return;
  }
  if (c.if) F.need(c.full === `${c.if} ${c.then}`, where, 'full must be exactly `${if} ${then}` (the two colours)');
  F.need(typeof c.full === 'string' && c.full.length > 1, where, 'no full wording');
  if (c.group !== 'written') {
    F.need(c.plain && c.when, where, 'a card needs `plain` (simple words) and `when` (מתי משתמשים)');
    F.need(c.fig && c.example, where, 'a card needs a drawing (fig) and an example row');
    if (c.fig) for (const msg of crowded(c.fig)) F.need(false, `${where} › drawing`, msg);
    if (c.fig) for (const m of c.marks || []) F.need(truthOf(c.fig, m), where, `the card mark "${text(m)}" is not true on its drawing`);
    if (c.fig && c.example) { F.need(truthOf(c.fig, c.example.claim), where, `the example "${text(c.example.claim)}" is not true on its drawing`); F.need(RR[c.example.reason], where, `example reason "${c.example.reason}" does not exist`); }
  }
}

for (const ch of BUILT) {
  test(`chapter ${ch.id}: data, truth, reasons, chips, cards`, () => {
    const F = fails();
    const W = ch.id;
    F.need(ch.grade === 8 || ch.grade === 9, W, `grade must be 8 or 9 (is ${ch.grade})`);
    F.need(Number.isInteger(ch.n) && ch.name && ch.when, W, 'a chapter needs n, name, when');
    F.need(Array.isArray(ch.months) && ch.months.length, W, 'a chapter needs `months` (for "בכיתה עכשיו")');
    F.need(Array.isArray(ch.reasons) && ch.reasons.length, W, 'no reason list (`reasons`: the full list for לבד)');
    for (const id of ch.reasons || []) F.need(R[id], W, `reason "${id}" in the chapter list does not exist`);
    for (const id of ch.cards || []) F.need(R[id], W, `card "${id}" does not exist`);
    for (const c of ch.theorems || []) checkCard(F, `${W} › card ${c.id}`, c);
    const ids = [];
    const id = (x, where) => { if (x && x.id) { F.need(!ids.includes(x.id), where, `duplicate id "${x.id}"`); ids.push(x.id); } };
    const shapes = new Map();                                  // drawing → where it was used (לבד must not repeat the example)
    const shapeKey = (fig) => Object.values(fig.points).map((p) => p.map((v) => v.toFixed(3)).join(',')).sort().join(';');
    F.need(Array.isArray(ch.lessons) && ch.lessons.length, W, 'no lessons');
    ch.lessons.forEach((l, li) => {
      const LW = `${W} › lesson ${l.n} (${l.id})`;
      id(l, LW);
      F.need(l.n === li + 1, LW, `lessons must be numbered 1, 2, 3… in order (is ${l.n} at place ${li + 1})`);
      F.need(l.name, LW, 'no name');
      F.need(l.theorem === null || R[l.theorem], LW, `theorem "${l.theorem}" does not exist`);
      for (const c of l.introduces || []) F.need(R[c], LW, `introduces "${c}" which does not exist`);
      const ex = l.example;
      if (F.need(ex && ex.problem, LW, 'no example (example.problem)')) {
        id(ex.problem, LW);
        checkProblem(F, `${LW} › example ${ex.problem.id}`, ex.problem, ch, { step: 'example' });
        shapes.set(shapeKey(ex.problem.fig), 'example');
        const rows = rowsOf(ex.problem), row = rows[ex.whyRow];
        if (F.need(row, `${LW} › example`, `whyRow ${ex.whyRow} is not a line`)) {
          F.need(Array.isArray(ex.whyChoices) && ex.whyChoices.length === 2, `${LW} › example`, '"למה מותר?" needs exactly 2 whyChoices');
          F.need((ex.whyChoices || []).includes(row.reason), `${LW} › example`, `whyChoices do not hold the line's reason "${row.reason}"`);
          for (const r of ex.whyChoices || []) F.need(R[r], `${LW} › example`, `whyChoice "${r}" does not exist`);
        }
      }
      F.need(Array.isArray(l.complete) && l.complete.length === 2, LW, 'משלימים needs exactly 2 questions (complete)');
      (l.complete || []).forEach((p, i) => { id(p, LW); checkProblem(F, `${LW} › complete[${i}] ${p.id}`, p, ch, { step: 'complete' }); F.need(rowsOf(p).length >= 2, `${LW} › complete[${i}]`, 'Q2 needs at least two lines (the student writes the last two)'); });
      F.need(Array.isArray(l.alone) && l.alone.length >= 3, LW, 'לבד needs 3 problems (2 + one more similar)');
      (l.alone || []).forEach((p, i) => {
        id(p, LW);
        checkProblem(F, `${LW} › alone[${i}] ${p.id}`, p, ch, { tap: true, step: 'alone' });
        F.need(shapes.get(shapeKey(p.fig)) !== 'example', `${LW} › alone[${i}] ${p.id}`, 'the same drawing as the example — לבד needs a new drawing');
      });
      (l.pick || []).forEach((q, i) => { id(q, LW); checkPick(F, `${LW} › pick[${i}] ${q.id}`, q); });
    });
    for (const [name, p] of [['exam', ch.exam], ['master', ch.master]]) {
      if (!F.need(p, W, `no ${name}`)) continue;
      id(p, W);
      checkProblem(F, `${W} › ${name}`, p, ch, { tap: true, step: name });
      F.need(stagesOf(p).length === 2, `${W} › ${name}`, 'כמו במבחן has two parts (stages: סעיף א, סעיף ב)');
    }
    if (ch.exam && ch.master) F.need(JSON.stringify(ch.exam.fig.points) !== JSON.stringify(ch.master.fig.points), `${W} › master`, 'the master question needs a different drawing from the exam');
    (ch.memory || []).forEach((q, i) => { id(q, W); checkPick(F, `${W} › memory[${i}] ${q.id}`, q, { memory: true }); F.need(R[q.theorem], `${W} › memory[${i}] ${q.id}`, `theorem "${q.theorem}" does not exist`); });
    for (const c of (ch.theorems || []).filter((x) => x.group === 'theorem' || x.group === 'follows')) {
      const n = (ch.memory || []).filter((m) => m.theorem === c.id).length;
      F.need(n >= 4, `${W} › memory`, `card ${c.id} has ${n} memory questions (need ≥ 4)`);
    }
    assert.deepEqual(F.out, [], `\n${F.out.join('\n')}\n`);
  });
}

test('grades: chapters in order, placeholders cannot be opened, grade 9 says it is being built', () => {
  for (const g of Object.values(GRADES)) {
    const ns = g.chapters.map((c) => c.n);
    assert.deepEqual(ns, [...ns].sort((a, b) => a - b), `grade ${g.grade}: chapters not in order`);
    for (const c of g.chapters) if (c.soon) assert.equal(c.lessons.length, 0, `${c.id}: a placeholder has no lessons`);
  }
  assert.deepEqual(GRADES[8].chapters.map((c) => c.name), ['מה זו הוכחה', 'חפיפת משולשים', 'זווית חיצונית למשולש', 'משולש שווה שוקיים', 'דמיון משולשים']);
  assert.ok(GRADES[9].building);
});

test('the slides example (lesson 2) is exactly the approved one', async () => {
  const ch = (await import('./g8/congruence.js')).default;
  const ex = ch.lessons.find((l) => l.id === 'sas').example.problem;
  assert.deepEqual(rowsOf(ex).map((r) => [text(r.claim), r.reason]), [['AO = OB', 'midpoint'], ['CO = OD', 'midpoint'], ['∢AOC = ∢BOD', 'vertical'], ['△AOC ≅ △BOD', 'sas']]);
  assert.equal(R.sas.full, 'אם שתי צלעות במשולש אחד שוות לשתי צלעות במשולש אחר, וגם הזוויות הכלואות בין הצלעות שוות זו לזו, אז המשולשים חופפים (צלע-זווית-צלע).');
  assert.equal(R.asa.full, 'אם שתי זוויות במשולש אחד שוות לשתי זוויות במשולש אחר, וגם הצלעות הנמצאות בין הזוויות שוות זו לזו, אז המשולשים חופפים (זווית-צלע-זווית).');
  assert.equal(R.sss.full, 'אם שלוש צלעות במשולש אחד שוות לשלוש צלעות במשולש אחר אז שני המשולשים חופפים (צלע-צלע-צלע).');
  assert.equal(R.hl.full, 'שני משולשים ישרי זווית שלהם ניצב שווה ויתר שווה חופפים זה לזה.');
  assert.equal(R.vertical.full, 'זוויות קדקודיות שוות זו לזו.');
});

test('the validator itself catches a wrong line, a false given, a missing chip and a look-alike drawing', async () => {
  const { figure } = await import('../model/figure.js');
  const { eq, cong, mid, ang } = await import('../model/claims.js');
  const ch = { id: 't', reasons: ['given', 'midpoint', 'vertical', 'sas', 'common-side'] };
  const fig = figure({ points: { A: [0, 6], B: [10, 0], C: [1.2, 1], D: [8.8, 5], O: [5, 3] }, draw: ['AOB', 'COD', 'AC', 'BD'], tris: ['AOC', 'BOD'] });
  const base = { id: 'p', fig, given: 'x', facts: [mid('O', 'AB'), mid('O', 'CD')], goal: cong('AOC', 'BOD'), rows: [
    { claim: eq('AO', 'OB'), reason: 'midpoint' }, { claim: eq('CO', 'OD'), reason: 'midpoint' },
    { claim: eq(ang('AOC'), ang('BOD')), reason: 'vertical' }, { claim: cong('AOC', 'BOD'), reason: 'sas' }] };
  const run = (p) => { const F = fails(); checkProblem(F, 'P', p, ch, { tap: true }); return F.out.join('\n'); };
  assert.equal(run(base), '');
  assert.match(run({ ...base, rows: [base.rows[0], base.rows[1], { claim: eq(ang('AOC'), ang('BOD')), reason: 'given' }, base.rows[3]] }), /line 3.*"נתון" does not prove/);
  assert.match(run({ ...base, facts: [mid('O', 'AB'), eq('AO', 'CO')] }), /fact 2.*NOT true/);
  assert.match(run({ ...base, rows: [...base.rows.slice(0, 3), { claim: cong('AOC', 'BOD'), reason: 'sas', claimChips: [eq('AO', 'CO'), eq('AC', 'BD')] }] }), /do not hold the right claim/);
  assert.match(run({ ...base, rows: base.rows.slice(0, 3) }), /goal .* must be its last line/);
  const lean = figure({ points: { A: [0, 6], B: [10, 0], C: [1.2, 1], D: [8.8, 5], O: [5, 3], E: [0.1, 6.05] }, draw: ['AOB', 'COD', 'AC', 'BD', 'OE'], tris: ['AOC', 'BOD', 'AOE'] });
  assert.match(run({ ...base, fig: lean }), /look/);
});

test('grade 9 engine demo (?demo=1): every claim true, stages, direction, shape card, counter-example', async () => {
  const { DEMO_CARDS, DEMO_PROOF, DEMO_ENOUGH } = await import('./g9/demo.js');
  const F = fails();
  const p = DEMO_PROOF, fig = p.fig;
  for (const f of p.facts) F.need(truthOf(fig, f), 'demo fact', text(f));
  const known = [...p.facts];
  for (const r of rowsOf(p)) {
    F.need(truthOf(fig, r.claim), `demo line ${r.i + 1}`, `"${text(r.claim)}" not true`);
    if (R[r.reason]) F.need(justifies(r.reason, r.claim, known, fig, p.facts), `demo line ${r.i + 1}`, `${r.reason} does not prove it`);
    known.push(r.claim);
  }
  F.need(p.dir === 'prove' && stagesOf(p).length === 2, 'demo', 'needs a direction and two stages');
  const RR = { ...R, ...Object.fromEntries(DEMO_CARDS.map((c) => [c.id, c])) };
  for (const c of DEMO_CARDS) checkCard(F, `demo card ${c.id}`, c, RR);
  checkPick(F, 'demo enough', DEMO_ENOUGH);
  assert.deepEqual(F.out, [], `\n${F.out.join('\n')}\n`);
});
