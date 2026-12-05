/* node --test src/topics/proofs-v3/content/content.test.mjs
   Validates EVERY chapter in content/index.js. Chapter authors rely on this test: every failure names the place
   ("g8-congruence › lesson 3 (asa) › alone[1] a-a2 › line 2") and says what is wrong.
   It checks: the shape of the data · every given fact and every line is TRUE on the drawing's coordinates · every reason
   really proves its line from the given and the lines before it · the drawing does not look like it says more than it
   does · each stage's goal is its last line, the problem's goal is the last line · the chips hold the right answer,
   at most 4 at once, no duplicates · in לבד / exam the parts of every line can be tapped · the cards (full = אם + אז,
   their drawings, ≥ 4 memory questions per theorem) · ids are unique.
   Also: question-only lessons (kind:'pick': intro cards + questions) · explanation cards (`intro`) · calculation
   questions (kind:'num', in `calc`, `alone`, a question-only lesson's `pick`, or an exam part): the answer IS the
   measure of `of` on the drawing, every given and every step claim is true there, every step reason exists ·
   exams written with `parts` (2 parts, the proof parts next to each other) · a chapter with no exam (`exam: null`) ·
   a card's memory questions live in one chapter only, ≥ 4 of them. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { GRADES, BUILT, R } from './index.js';
import { text, same, key, KINDS, termText, angPart } from '../model/claims.js';
import { holds, lookalikes, crowded } from '../model/geo-check.js';
import { justifies, congConditions } from '../model/logic.js';
import { stagesOf, rowsOf, finalGoal, whyOf, claimChipsOf, reasonChipsOf, askOf, planOf, marksFor, knownFor, tryOf, valueChipsOf } from '../model/problem.js';
import { angKey, segKey } from '../../proofs/core.js';
import { measure } from '../model/geo-check.js';
import { isCalc, examParts, UNITS, TOL, valuesOfCalc } from '../model/calc.js';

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
  const letters = new Set(t.replace(/S(?=△)/g, '').replace(/[^A-Z]/g, ''));   // "S△ABC" = an area: S is not a point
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
  const DIRS = ['use', 'prove', 'prove-use'];
  F.need(!p.dir || DIRS.includes(p.dir), where, `dir must be 'use', 'prove' or 'prove-use' (is ${p.dir})`);
  for (const s of p.stages || []) F.need(!s.dir || DIRS.includes(s.dir), where, `a stage's dir must be 'use', 'prove' or 'prove-use' (is ${s.dir})`);
  for (const id of p.alsoPlans || []) F.need(R[id] && (chapter.reasons || []).includes(id), where, `alsoPlans "${id}" is not a reason of the chapter`);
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
        // a given fact that is also a line counts only once that line is written (the notebook order: premises first)
        F.need(justifies(r.reason, r.claim, knownFor(p, rows.filter((x) => x.i < r.i).map((x) => x.i)), fig, p.facts || []), w,
          `"${t}" leans on a given fact that is written as a LATER line — write that line first`);
      }
      F.need(whyOf(p, r, R).length > 3, w, 'no "why" sentence (write `why`, or use a reason that has an automatic one)');
      F.need(askOf(p, r).length > 3, w, 'no hint-1 question');
      // chips: the right one inside, at most 4, no two the same
      const cc = safe(() => claimChipsOf(p, r, 3), []);
      F.need(cc.length >= 2 && cc.length <= MAX_CHIPS, w, `claim chips: ${cc.length} (need 2–${MAX_CHIPS})`);
      F.need(cc.some((c) => same(c, r.claim, fig)), w, `claim chips do not hold the right claim "${t}"`);
      F.need(cc.filter((c) => same(c, r.claim, fig)).length === 1, w, 'the right claim appears twice among the chips');
      F.need(new Set(cc.map((c) => safe(() => key(c, fig), Math.random()))).size === cc.length, w, 'two claim chips say the same thing');
      F.need(new Set(cc.map((c) => safe(() => text(c), Math.random()))).size === cc.length, w, `two claim chips read the same (${cc.map((c) => safe(() => text(c), '?')).join(' · ')})`);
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
      // every side / angle a line names can be tapped (values, "greater than", halves, parallels too — check 3 g9b #2, g9c U6)
      if (tap && ['val', 'gt', 'half'].includes(r.claim.k)) {
        for (const x of [r.claim.x, r.claim.y].filter((y) => y && (y.t === 'seg' || y.t === 'ang'))) {
          if (x.t === 'seg') F.need(tapSegs.has(segKey(x.p)), w, `${x.p} cannot be tapped: add it to the drawing (draw, or long:['${x.p}'] when points lie on it)`);
          if (x.t === 'ang') F.need(tapAngs.has(safe(() => angKey(fig, x.p.length === 3 ? { v: x.p[1], r: [x.p[0], x.p[2]] } : angPart(fig, x.p)), '?')), w, `∢${x.p} cannot be tapped: add it to fig angles or make it a triangle corner`);
        }
      }
      if (tap && (r.claim.k === 'par' || r.claim.k === 'perp')) for (const sg of [r.claim.x, r.claim.y]) F.need(tapSegs.has(segKey(sg)), w, `${sg} cannot be tapped as one side (for "${t}"): add long:['${sg}'] to the drawing`);
      // a value line: its own value is among the chips of its tapped part (never cut off by the cap — check 3 g9b #1)
      if (tap && r.claim.k === 'val' && (r.claim.x.t === 'seg' || r.claim.x.t === 'ang')) {
        const chips = safe(() => valueChipsOf(p, r.claim.x, []), []);
        F.need(chips.some((c) => same(c, r.claim, fig)), w, `the value chips of ${termText(r.claim.x)} (${chips.map((c) => safe(() => text(c), '?')).join(' · ')}) do not hold "${t}"`);
      }
      if (tap && r.claim.k === 'cong') for (const tt of [r.claim.a, r.claim.b]) F.need(fig.tris.some((x) => [...x].sort().join('') === [...tt].sort().join('')), w, `△${tt} is not one of the drawing's triangles (fig tris)`);
      known.push(r.claim);
    }
    const last = st.rows[st.rows.length - 1];
    F.need(st.goal && same(st.goal, last.claim, fig), `${where}${st.title ? ` › ${st.title}` : ''}`, `the goal "${st.goal ? text(st.goal) : '—'}" is not the last line "${text(last.claim)}"`);
  }
  F.need(p.goal && same(p.goal, finalGoal(p), fig) && same(p.goal, rows[rows.length - 1].claim, fig), where, `the problem's goal "${p.goal ? text(p.goal) : '—'}" must be its last line "${text(rows[rows.length - 1].claim)}"`);
  F.need(typeof planOf(p) === 'string', where, 'no plan line');
  if (p.theorem != null) {
    F.need(R[p.theorem], where, `theorem "${p.theorem}" does not exist`);
    F.need(rows.some((r) => r.reason === p.theorem), where, `theorem "${p.theorem}" (the answer of "איזה משפט?") is the reason of none of its lines`);
  }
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
    for (const [i, m] of [...(q.marks || []), ...(q.marksAfter || [])].entries()) { const w = `${where} › mark ${i + 1}`; if (checkClaim(F, w, m, q.fig)) F.need(truthOf(q.fig, m), w, `the mark "${text(m)}" is NOT true on the drawing`); }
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

/** A calculation question (Calc.jsx schema). In an exam part, `q` already holds the exam's drawing and given. */
function checkCalc(F, where, q, RR = R) {
  if (!F.need(q && q.id, where, 'a calculation question needs an id')) return;
  F.need(q.kind === 'num', where, "kind must be 'num'");
  const fig = q.fig;
  if (!F.need(fig && fig.points && Array.isArray(fig.segs), where, 'no drawing (fig)')) return;
  F.need(typeof q.given === 'string' && q.given.trim().length > 0, where, 'no given text (`given`)');
  F.need(typeof q.ask === 'string' && q.ask.trim().length > 3, where, 'no question (`ask`, e.g. "חשבו את ∢ACD.")');
  F.need(typeof q.answer === 'number' && Number.isFinite(q.answer), where, '`answer` must be a number');
  F.need(UNITS.includes(q.unit), where, `unit must be '°' or '' (is ${JSON.stringify(q.unit)})`);
  F.need(Array.isArray(q.facts), where, '`facts` must list the given as claims (can be [])');
  for (const [i, f] of (q.facts || []).entries()) {
    const w = `${where} › fact ${i + 1}`;
    if (checkClaim(F, w, f, fig)) F.need(truthOf(fig, f), w, `the given "${text(f)}" is NOT true on the drawing's coordinates`);
  }
  for (const [i, m] of (q.marks || []).entries()) {
    const w = `${where} › mark ${i + 1}`;
    if (checkClaim(F, w, m, fig)) F.need(truthOf(fig, m), w, `the mark "${text(m)}" is NOT true on the drawing`);
  }
  if (q.of) {
    const t = q.of.t === 'seg' ? q.of.p : q.of.t === 'area' ? `S${q.of.p}` : `∢${q.of.p}`;
    const m = safe(() => measure(fig, q.of));
    if (F.need(typeof m === 'number', where, `cannot measure ${t} on the drawing: ${m && m.message}`)) {
      F.need(Math.abs(m - q.answer) < 1e-6 * Math.max(1, Math.abs(q.answer)), where, `the answer ${q.answer} is not ${t} on the drawing (it measures ${+m.toFixed(4)}${fig.scale ? '' : ' — give figure() a `scale` when lengths are numbers'})`);
      F.need((q.of.t === 'ang') === (q.unit === '°'), where, `unit '${q.unit}' does not fit ${t}`);
    }
    F.need(valuesOfCalc(q, fig).some((v) => v.ask), where, `the "?" for ${t} cannot be placed on the drawing`);
  }
  if (F.need(Array.isArray(q.steps) && q.steps.length > 0, where, 'no solution steps (`steps`)')) {
    q.steps.forEach((st, i) => {
      const w = `${where} › step ${i + 1}`;
      F.need(typeof st.text === 'string' && st.text.length > 2, w, 'no text');
      if (st.claim && checkClaim(F, w, st.claim, fig)) F.need(truthOf(fig, st.claim), w, `"${text(st.claim)}" is NOT true on the drawing's coordinates`);
      if (st.reason) F.need(RR[st.reason], w, `unknown reason id "${st.reason}"`);
    });
    F.need(q.steps.some((st) => st.reason), where, 'no step names a reason (the solution needs at least one card)');
  }
  if (q.tool) F.need(RR[q.tool], where, `tool "${q.tool}" does not exist`);
  for (const k of Object.keys(q.wrong || {})) {
    F.need(Number.isFinite(Number(k)), where, `wrong["${k}"]: the key must be a number`);
    F.need(Math.abs(Number(k) - q.answer) >= TOL, where, `wrong["${k}"] is the right answer`);
  }
  for (const msg of crowded(fig)) F.need(false, `${where} › drawing`, msg);
}

/** Explanation cards: 1–3 of { title, text, fig?, marks? }, every mark true on its drawing. */
function checkIntro(F, where, cards) {
  if (!F.need(Array.isArray(cards) && cards.length >= 1 && cards.length <= 3, where, `intro: 1–3 cards (has ${cards && cards.length})`)) return;
  cards.forEach((c, i) => {
    const w = `${where} › intro ${i + 1}`;
    F.need(typeof c.title === 'string' && c.title.length > 1 && typeof c.text === 'string' && c.text.length > 5, w, 'a card needs `title` and `text`');
    if (c.fig) for (const [j, m] of (c.marks || []).entries()) { if (checkClaim(F, `${w} › mark ${j + 1}`, m, c.fig)) F.need(truthOf(c.fig, m), `${w} › mark ${j + 1}`, `"${text(m)}" is NOT true on the drawing`); }
    else F.need(!c.marks, w, 'marks without a drawing');
  });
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
      F.need(l.theorem == null || R[l.theorem], LW, `theorem "${l.theorem}" does not exist`);
      for (const c of l.introduces || []) F.need(R[c], LW, `introduces "${c}" which does not exist`);
      if (l.intro) checkIntro(F, LW, l.intro);
      if (l.kind === 'pick') {                                   // a question-only lesson: explanation + questions
        F.need(!l.example && !l.complete && !l.alone && !l.calc, LW, "a question-only lesson (kind:'pick') has only `intro` and `pick`");
        F.need(Array.isArray(l.pick) && l.pick.length >= 2, LW, 'a question-only lesson needs 2 or more questions (`pick`)');
        (l.pick || []).forEach((q, i) => { id(q, LW); if (isCalc(q)) checkCalc(F, `${LW} › pick[${i}] ${q.id}`, q); else checkPick(F, `${LW} › pick[${i}] ${q.id}`, q); });
        return;
      }
      F.need(l.kind == null, LW, `unknown lesson kind "${l.kind}" (a proof lesson has none; a question-only lesson is 'pick')`);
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
      (l.calc || []).forEach((q, i) => { id(q, LW); checkCalc(F, `${LW} › calc[${i}] ${q.id}`, q); });
      F.need(Array.isArray(l.alone) && l.alone.length >= 3, LW, 'לבד needs 3 problems (2 + one more similar)');
      (l.alone || []).forEach((p, i) => {
        id(p, LW);
        if (isCalc(p)) checkCalc(F, `${LW} › alone[${i}] ${p.id}`, p);
        else checkProblem(F, `${LW} › alone[${i}] ${p.id}`, p, ch, { tap: true, step: 'alone' });
        F.need(shapes.get(shapeKey(p.fig)) !== 'example', `${LW} › alone[${i}] ${p.id}`, 'the same drawing as the example — לבד needs a new drawing');
      });
      (l.pick || []).forEach((q, i) => { id(q, LW); checkPick(F, `${LW} › pick[${i}] ${q.id}`, q); });
    });
    const noExam = ch.exam === null && ch.master === null;     // an introduction chapter (grade 8 ch.1): no exam
    for (const [name, p] of noExam ? [] : [['exam', ch.exam], ['master', ch.master]]) {
      if (!F.need(p, W, `no ${name} (a chapter with no exam says exam: null, master: null)`)) continue;
      id(p, W);
      if (p.parts) {
        const segs = safe(() => examParts(p), []);
        F.need(p.parts.length === 2, `${W} › ${name}`, 'כמו במבחן has two parts (parts: סעיף א, סעיף ב)');
        F.need(segs.filter((sg) => sg.kind === 'proof').length <= 1, `${W} › ${name}`, 'the proof parts must be next to each other (one board)');
        for (const pt of p.parts) F.need(typeof pt.label === 'string' && pt.label.length >= 1, `${W} › ${name}`, 'every part needs a label (א, ב)');
        F.need(Array.isArray(p.facts) && typeof p.given === 'string', `${W} › ${name}`, 'an exam needs `given` and `facts`');
        for (const [i, f] of (p.facts || []).entries()) if (checkClaim(F, `${W} › ${name} › fact ${i + 1}`, f, p.fig)) F.need(truthOf(p.fig, f), `${W} › ${name} › fact ${i + 1}`, `the given "${text(f)}" is NOT true on the drawing`);
        for (const sg of segs) {
          if (sg.kind === 'proof') checkProblem(F, `${W} › ${name}`, sg.problem, ch, { tap: true, step: name });
          else checkCalc(F, `${W} › ${name} › ${sg.label}`, sg.q);
        }
      } else {
        checkProblem(F, `${W} › ${name}`, p, ch, { tap: true, step: name });
        F.need(stagesOf(p).length === 2, `${W} › ${name}`, 'כמו במבחן has two parts (stages: סעיף א, סעיף ב — or parts)');
      }
    }
    // every later try (fix round 2): a new drawing, and the author's other numbers (`variants`) — all of it true
    for (const [name, p] of noExam ? [] : [['exam', ch.exam], ['master', ch.master]]) {
      if (!p) continue;
      const n = Math.max(2, (p.variants || []).length);
      for (let k = 1; k <= n; k++) {
        const v = safe(() => tryOf(p, k), null);
        if (!F.need(v && v.fig, `${W} › ${name} try ${k}`, 'the new drawing cannot be built')) continue;
        for (const sg of safe(() => examParts(v), [])) {
          if (sg.kind === 'proof') checkProblem(F, `${W} › ${name} try ${k}`, sg.problem, ch, { tap: true, step: name });
          else checkCalc(F, `${W} › ${name} try ${k} › ${sg.label}`, sg.q);
        }
        if (p.variants && k <= p.variants.length) {
          const a = examParts(p).find((x) => x.kind === 'num'), b = examParts(v).find((x) => x.kind === 'num');
          if (a && b) F.need(a.q.answer !== b.q.answer, `${W} › ${name} try ${k}`, 'the other numbers give the same answer — pick numbers with a new answer');
        }
      }
    }
    if (!noExam) F.need(ch.exam !== null && ch.master !== null, W, 'exam and master go together: both, or both null');
    if (ch.exam && ch.master) F.need(JSON.stringify(ch.exam.fig.points) !== JSON.stringify(ch.master.fig.points), `${W} › master`, 'the master question needs a different drawing from the exam');
    (ch.memory || []).forEach((q, i) => { id(q, W); checkPick(F, `${W} › memory[${i}] ${q.id}`, q, { memory: true }); F.need(R[q.theorem], `${W} › memory[${i}] ${q.id}`, `theorem "${q.theorem}" does not exist`); });
    for (const c of (ch.theorems || []).filter((x) => x.group === 'theorem' || x.group === 'follows')) {
      const n = (ch.memory || []).filter((m) => m.theorem === c.id).length;
      F.need(n >= 4, `${W} › memory`, `card ${c.id} has ${n} memory questions (need ≥ 4)`);
    }
    // a card this chapter writes memory questions for (e.g. a shared card it introduces) gets ≥ 4 of them
    for (const c of new Set((ch.memory || []).map((m) => m.theorem))) {
      const n = (ch.memory || []).filter((m) => m.theorem === c).length;
      F.need(n >= 4, `${W} › memory`, `card ${c} has ${n} memory questions here (need ≥ 4)`);
    }
    assert.deepEqual(F.out, [], `\n${F.out.join('\n')}\n`);
  });
}

test("a card's memory questions live in one chapter only", () => {
  const home = new Map(), out = [];
  for (const ch of BUILT) for (const c of new Set((ch.memory || []).map((m) => m.theorem))) {
    if (home.has(c)) out.push(`memory for "${c}" is in ${home.get(c)} and in ${ch.id}`);
    else home.set(c, ch.id);
  }
  assert.deepEqual(out, []);
});

test('grades: chapters in order, placeholders cannot be opened, every grade 9 chapter is built', () => {
  for (const g of Object.values(GRADES)) {
    const ns = g.chapters.map((c) => c.n);
    assert.deepEqual(ns, [...ns].sort((a, b) => a - b), `grade ${g.grade}: chapters not in order`);
    for (const c of g.chapters) if (c.soon) assert.equal(c.lessons.length, 0, `${c.id}: a placeholder has no lessons`);
  }
  assert.deepEqual(GRADES[8].chapters.map((c) => c.name), ['מה זו הוכחה', 'חפיפת משולשים', 'זווית חיצונית למשולש', 'משולש שווה שוקיים', 'דמיון משולשים']);
  assert.ok(!GRADES[9].building, 'grade 9 is complete: no "being built" note');
  assert.deepEqual(GRADES[9].chapters.filter((c) => c.soon).map((c) => c.id), []);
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
  const { DEMO_CALC } = await import('./g9/demo.js');
  checkCalc(F, 'demo calc', DEMO_CALC, RR);
  assert.deepEqual(F.out, [], `\n${F.out.join('\n')}\n`);
});

test('the validator catches a wrong calculation: answer ≠ the drawing, a false step, an unknown reason', async () => {
  const { DEMO_CALC: q } = await import('./g9/demo.js');
  const { val, ang } = await import('../model/claims.js');
  const run = (x) => { const F = fails(); checkCalc(F, 'C', x); return F.out.join('\n'); };
  assert.equal(run(q), '');
  assert.match(run({ ...q, answer: 45 }), /answer 45 is not ∢ACD/);
  assert.match(run({ ...q, steps: [...q.steps, { text: '∢ACD = 40°', claim: val(ang('ACD'), 40, '°'), reason: 'given' }] }), /step 4.*NOT true/);
  assert.match(run({ ...q, steps: [{ text: '∢ACD = ∢BAC', reason: 'nope' }] }), /unknown reason id "nope"/);
  assert.match(run({ ...q, facts: [val(ang('BAC'), 31, '°')] }), /fact 1.*NOT true/);
  assert.match(run({ ...q, unit: '' }), /unit '' does not fit/);
});

test('an exam written with parts: a proof part, then a calculation part on the same drawing', async () => {
  const { figure } = await import('../model/figure.js');
  const { eq, ang, cong, val, seg } = await import('../model/claims.js');
  const fig = figure({ points: { A: [2, 4.5], B: [0, 0], C: [7, 0], D: [9, 4.5] }, draw: ['ABCDA', 'BD'], tris: ['ABD', 'CDB'], scale: 6 / Math.hypot(2, 4.5) });
  const exam = { id: 'x', fig, given: 'AD = BC ו־∢ADB = ∢CBD.', facts: [eq('AD', 'BC'), eq(ang('ADB'), ang('CBD'))], parts: [
    { label: 'א', goal: cong('ABD', 'CDB'), rows: [{ claim: eq('AD', 'BC'), reason: 'given' }, { claim: eq(ang('ADB'), ang('CBD')), reason: 'given' }, { claim: eq('BD', 'DB'), reason: 'common-side' }, { claim: cong('ABD', 'CDB'), reason: 'sas' }] },
    { label: 'ב', kind: 'num', given: 'AB = 6.', facts: [val(seg('AB'), 6)], ask: 'חשבו את CD.', of: seg('CD'), answer: 6, unit: '', steps: [{ text: 'CD = AB', claim: eq('CD', 'AB'), reason: 'cp-sides' }, { text: 'CD = 6', claim: val(seg('CD'), 6) }] },
  ] };
  const segs = examParts(exam);
  assert.deepEqual(segs.map((s) => s.kind), ['proof', 'num']);
  assert.equal(segs[1].q.given, 'AD = BC ו־∢ADB = ∢CBD. נתון גם: AB = 6.');
  const F = fails();
  checkProblem(F, 'exam', segs[0].problem, { reasons: ['given', 'common-side', 'sas'] }, { tap: true });
  checkCalc(F, 'exam ב', segs[1].q);
  assert.deepEqual(F.out, []);
});

/* the admin's chapter list (בקרת תוכן) must match the real chapters */
import { CHAPTER_NAMES, chapterKey } from '../chapter-names.js';
import { GRADES as ALL_GRADES } from './index.js';
import { test as test2 } from 'node:test';
import assert2 from 'node:assert/strict';
test2('chapter-names.js matches content/index.js', () => {
  assert2.deepEqual(CHAPTER_NAMES['proofs-8'], ALL_GRADES[8].chapters.map(chapterKey));
  assert2.deepEqual(CHAPTER_NAMES['proofs-9'], ALL_GRADES[9].chapters.map(chapterKey));
});
