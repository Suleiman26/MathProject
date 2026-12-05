/* node --test src/topics/proofs-v3/model/fixes4.test.mjs
   Final check (design/proofs-v3/review/final-check-g9.md, final-check-g8.md): B1 — "זוויות מתחלפות" / "זוויות מתאימות
   בין מקבילים" only for a real Z / F pair on two lines already known parallel; every repro of both checkers pinned. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { eq, ang, par, text } from './claims.js';
import { figure } from './figure.js';
import { justifies } from './logic.js';
import { rowsOf, freeClaim, planChoicesOf, planAccepts } from './problem.js';
import { classifyReason } from './mistakes.js';
import { examParts } from './calc.js';
import { segsAt } from './hit.js';
import { BUILT, R } from '../content/index.js';

const ch = (id) => BUILT.find((c) => c.id === id);
const problem = (cid, pid) => ch(cid).lessons.flatMap((l) => [l.example && l.example.problem, ...(l.complete || []), ...(l.alone || [])]).find((x) => x && x.id === pid);
const reasons = (cid) => ch(cid).reasons.filter((id) => R[id]);
const exam = (cid, which = 'exam') => examParts(ch(cid)[which]).find((s) => s.kind === 'proof').problem;
/** everything the problem ever knows: the given + every line (the most a lax rule could lean on) */
const all = (p) => [...(p.facts || []), ...rowsOf(p).map((r) => r.claim)];
const A = (x, y) => eq(ang(x), ang(y));
const LAX = ['alternate', 'corresponding'];

/* two parallels y = 0 (A…B) and y = 4 (C…D), the transversal P–Q (P on AB, Q on CD), extra points along each line:
   E beyond Q on the transversal, F beyond P, G between P and B, H between C and Q */
const zf = figure({
  points: { A: [0, 0], G: [5, 0], B: [9, 0], C: [0, 4], H: [3, 4], D: [9, 4], P: [2, 0], Q: [4, 4], E: [5, 6], F: [1, -2] },
  draw: ['APGB', 'CHQD', 'FPQE'],
  angles: ['BPQ', 'CQP', 'APQ', 'DQP', 'BPF', 'DQP', 'EQD'],
});
const zfKnown = [par('AB', 'CD')];

test('B1: a real Z pair is "מתחלפות", a real F pair is "מתאימות" — also named by points further along the lines', () => {
  // Z: ∢BPQ (right, up the transversal) and ∢CQP (left, down the transversal)
  for (const c of [A('BPQ', 'CQP'), A('GPQ', 'CQP'), A('GPQ', 'HQP'), A('GPE', 'HQF'), A('APQ', 'DQP'), A('APE', 'DQF')]) {
    assert.ok(justifies('alternate', c, zfKnown, zf), `alternate: ${text(c)}`);
    assert.ok(!justifies('corresponding', c, zfKnown, zf), `not corresponding: ${text(c)}`);
  }
  // F: ∢BPQ and ∢DQE (both up the transversal, both to the right)
  for (const c of [A('BPQ', 'DQE'), A('GPE', 'DQE'), A('BPF', 'DQP'), A('APQ', 'CQE'), A('APE', 'HQE')]) {
    assert.ok(justifies('corresponding', c, zfKnown, zf), `corresponding: ${text(c)}`);
    assert.ok(!justifies('alternate', c, zfKnown, zf), `not alternate: ${text(c)}`);
  }
});

test('B1: no Z / F without a known ∥, and never for vertical / co-interior / other pairs', () => {
  assert.ok(!justifies('alternate', A('BPQ', 'CQP'), [], zf), 'the ∥ must be known first');
  assert.ok(!justifies('corresponding', A('BPQ', 'DQE'), [], zf));
  for (const c of [A('BPQ', 'APF'), A('BPQ', 'DQP'), A('APQ', 'CQP'), A('BPQ', 'BPQ')]) for (const r of LAX) {
    assert.ok(!justifies(r, c, zfKnown, zf), `${r}: ${text(c)}`);
  }
});

test('B1 g9 ch5 exam: base angles, the angles at D / C and the right angles are not "מתחלפות"', () => {
  const p = exam('g9-trapezoid'), K = all(p), rs = reasons('g9-trapezoid');
  for (const c of [A('DAE', 'CBF'), A('ADE', 'BCF'), A('AED', 'BFC')]) for (const r of LAX) {
    assert.ok(!justifies(r, c, K, p.fig, p.facts), `${r}: ${text(c)}`);
  }
  // in the sheet: not a line, not an extra line, not a shortcut
  const rows = rowsOf(p);
  assert.equal(freeClaim(p, rs, [0], [], A('DAE', 'CBF'))?.row.reason, 'iso-trap-angles', 'only by its own theorem');
  const got = freeClaim(p, rs, [0, 1], [], A('ADE', 'BCF'));
  assert.ok(got && got.row.reason === 'angle-sum' && got.row.i === 2);
  assert.ok(rows.length > 2);
});

test('B1 g9 ch5 master: "∢EDC = ∢ECD" (base angles of △EDC) is not a first line by "מתחלפות"', () => {
  const p = exam('g9-trapezoid', 'master'), rs = reasons('g9-trapezoid');
  for (const r of LAX) assert.ok(!justifies(r, A('EDC', 'ECD'), all(p), p.fig, p.facts), r);
  assert.equal(freeClaim(p, rs, [], [], A('EDC', 'ECD')), null);
  // the honest route: ∢ADC = ∢BCD first, then the adjacent angles
  assert.ok(freeClaim(p, rs, [0], [], A('EDC', 'ECD')));
  // its true F pair on DC ∥ AB still is one (∢EDC, ∢EAB)
  assert.ok(justifies('corresponding', A('EDC', 'EAB'), p.facts, p.fig, p.facts));
  assert.ok(!justifies('alternate', A('EDC', 'EAB'), p.facts, p.fig, p.facts));
});

test('B1 g9 ch6 exam: "∢AEF = ∢CFE · מתחלפות" before AE ∥ CF is circular — refused; the authored Z on AB ∥ DC stays', () => {
  const p = exam('g9-parallelogram'), rs = reasons('g9-parallelogram'), rows = rowsOf(p);
  const upToAE = rows.filter((r) => r.i <= 4).map((r) => r.i);            // … AE = CF written, AE ∥ CF not yet
  const before = [...p.facts, ...upToAE.map((i) => rows[i].claim)];
  assert.ok(!justifies('alternate', A('AEF', 'CFE'), before, p.fig, p.facts));
  const got = freeClaim(p, rs, upToAE, [], A('AEF', 'CFE'));
  assert.ok(!got || got.row.reason !== 'alternate', 'not by מתחלפות');
  // once AE ∥ CF is known it is a real Z pair (E, F on the transversal BD)
  assert.ok(justifies('alternate', A('AEF', 'CFE'), [...before, par('AE', 'CF')], p.fig, p.facts));
  // the authored line 1: ∢ABE = ∢CDF (arms named by E, F on the diagonal BD)
  assert.ok(justifies('alternate', rows[1].claim, p.facts, p.fig, p.facts));
});

test('B1 g9 ch7 master, ch5 L3 and every g9 problem: no vertical / same-line pair passes as Z / F', () => {
  const m = exam('g9-rectangle', 'master');
  for (const c of [A('OAE', 'ODE'), A('AEO', 'DEO')]) for (const r of LAX) assert.ok(!justifies(r, c, all(m), m.fig, m.facts), `${r}: ${text(c)}`);
  // ch5 L3 iso: the vertical angles at K
  const iso = ch('g9-trapezoid').lessons.find((l) => l.id === 'iso');
  const withK = [iso.example && iso.example.problem, ...(iso.complete || []), ...(iso.alone || [])].filter((p) => p && p.fig && p.fig.points.K && p.fig.points.D);
  assert.ok(withK.length, "ch5 L3 problems with K");
  for (const p of withK) for (const r of LAX) {
    try { assert.ok(!justifies(r, A('AKD', 'BKC'), all(p), p.fig, p.facts), `${p.id} ${r}`); } catch (e) { if (!/claims:/.test(e.message)) throw e; }
  }
});

test('B1 g8 ch5: vertical and common angles are never "מתחלפות" / "מתאימות"; F is not Z', () => {
  for (const [lesson, pid] of [['aa', 'z-c1'], ['then', 't-c1']]) {
    const p = problem('g8-similarity', pid);
    const v = rowsOf(p).find((r) => r.reason === 'vertical');
    assert.ok(v, `${pid}: has its vertical line`);
    for (const r of LAX) assert.ok(!justifies(r, v.claim, all(p), p.fig, p.facts), `${lesson} ${pid}: ${text(v.claim)} by ${r}`);
    const said = classifyReason('alternate', v.claim, { fig: p.fig, known: all(p), facts: p.facts, R, right: 'vertical' });
    assert.match(said.text, /לא זוויות מתחלפות/);
  }
  const z3 = problem('g8-similarity', 'z-a3');
  for (const r of LAX) assert.ok(!justifies(r, A('TPU', 'RPS'), all(z3), z3.fig, z3.facts), `common angle by ${r}`);
  assert.ok(justifies('corresponding', A('PUT', 'PSR'), z3.facts, z3.fig, z3.facts));
  assert.ok(justifies('corresponding', A('PUT', 'USR'), z3.facts, z3.fig, z3.facts), 'named by U on PS');
  assert.ok(!justifies('alternate', A('PUT', 'PSR'), all(z3), z3.fig, z3.facts), 'F is not Z');
  const z2 = problem('g8-similarity', 'z-a2');
  for (const r of LAX) assert.ok(!justifies(r, A('LOK', 'MON'), all(z2), z2.fig, z2.facts), `vertical by ${r}`);
  assert.ok(justifies('alternate', A('LKO', 'MNO'), z2.facts, z2.fig, z2.facts));
});

test('B1: every authored "מתחלפות" / "מתאימות" line is a real pair on a ∥ known before it', () => {
  let n = 0;
  for (const c of BUILT) {
    const ps = c.lessons.flatMap((l) => [l.example && l.example.problem, ...(l.complete || []), ...(l.alone || [])]).filter((p) => p && (p.rows || p.stages));
    for (const b of [c.exam, c.master].filter(Boolean)) for (const s of examParts(b)) if (s.kind === 'proof') ps.push(s.problem);
    for (const p of ps) {
      const rows = rowsOf(p);
      for (const r of rows) if (LAX.includes(r.reason)) {
        n++;
        const other = r.reason === 'alternate' ? 'corresponding' : 'alternate';
        assert.ok(!justifies(other, r.claim, all(p), p.fig, p.facts), `${c.id} ${p.id}: "${text(r.claim)}" is both Z and F`);
      }
    }
  }
  assert.ok(n > 10, `${n} authored lines`);
});

test('g8 S1: a congruence / similarity goal never auto-writes its given pairs — the student names every pair', () => {
  for (const pid of ['s-a3', 'a-a2', 'c-a2', 'h-a3']) {
    const p = problem('g8-congruence', pid), rows = rowsOf(p), rs = reasons('g8-congruence');
    const ci = rows.findIndex((r) => r.claim.k === 'cong');
    assert.ok(ci > 0, pid);
    assert.equal(freeClaim(p, rs, [], [], rows[ci].claim), null, `${pid}: the congruence first is refused`);
    const got = freeClaim(p, rs, rows.slice(0, ci).map((r) => r.i), [], rows[ci].claim);
    assert.ok(got && got.row.i === ci && !got.auto, `${pid}: after the pairs it is the line itself`);
  }
  // the shortcut stays where the goal is not a congruence (ch.2 g9 exam: AB = AC → the isosceles definition)
  const p = examParts(ch('g9-isosceles').exam)[0].problem, rows = rowsOf(p);
  const goal = rows[rows.length - 1];
  assert.notEqual(goal.claim.k, 'cong');
});

test('g8 S2 + S3: no "רואים בציור" group; every wrong choice of a grade 8 short question has its own sentence', () => {
  for (const id of ['common-side', 'common-angle']) assert.ok(!/רואים בציור/.test(R[id].name), id);
  for (const c of BUILT.filter((x) => x.grade === 8)) for (const l of c.lessons) for (const q of [...(l.pick || []), ...(l.picks || [])].filter((x) => x && Array.isArray(x.choices))) {
    const wt = q.wrongText;
    q.choices.forEach((_, i) => { if (i !== q.answer) assert.ok(typeof wt === 'string' || (wt && wt[i]), `${c.id} ${q.id} choice ${i}`); });
  }
  const p6 = ch('g8-intro').lessons[0].pick.find((q) => q.id === 'gg-p6');
  assert.match(p6.wrongText[0], /לא נימוק/);
});

test('g9 S1: a tap at the diagonals\' crossing offers both whole diagonals (and the halves)', () => {
  const P = { A: [0, 100], C: [200, 100], B: [100, 0], D: [100, 200], O: [100, 100] };
  const S = (n) => ({ n, id: n, a: P[n[0]], b: P[n[1]] });
  const L = { segs: ['AB', 'BC', 'CD', 'DA', 'AO', 'OC', 'BO', 'OD', 'AC', 'BD'].map(S) };
  const got = segsAt(L, [101, 100]).map((x) => x.seg.n);
  assert.ok(got.includes('AC') && got.includes('BD'), got.join(' / '));
  assert.ok(got.length <= 6);
  // a plain side with a point on it keeps the short list (piece first, then the whole)
  const L2 = { segs: [S('AO'), S('OC'), S('AC'), S('AB')] };
  assert.deepEqual(segsAt(L2, [50, 101]).map((x) => x.seg.n), ['AO', 'AC']);
});

test('g9 S3: "איזה משפט?" shows exactly one right choice (ch.4 offered 2 of 3)', () => {
  let n = 0;
  for (const c of BUILT) for (const l of c.lessons) for (const p of l.alone || []) {
    if (!p.rows && !p.stages) continue;
    const pc = planChoicesOf(p, c, l, R);
    if (!pc.length) continue;
    n++;
    const right = pc.filter((id) => planAccepts(p).has(id));
    assert.equal(right.length, 1, `${c.id} ${p.id}: ${pc.join(', ')}`);
    assert.ok(pc.length >= 3, `${c.id} ${p.id}: a real choice`);
  }
  assert.ok(n > 50);
});
