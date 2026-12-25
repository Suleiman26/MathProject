// node --test --test-concurrency=2 src/topics/triangles/types/cev.test.mjs   (batch A3: the figure file and its six types)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { layout, snugH, toScreen } from '../../../components/geo/geo-core.js';
import { angle, about, deckRules, distinct, figOk, len, lint, nums, passes, places, printed, refused, sample, share } from './tri-testkit.mjs';
import { points } from './three-segments.js';
import { KINDS, NAMES, inside, halvesOut } from './cev.js';
import * as OG from './one-gives-three.js';
import * as NM from './name-to-mark.js';
import * as NN from './name-to-number.js';
import * as BA from './bisector-altitude.js';
import * as HB from './half-base.js';
import * as TH from './two-halves.js';

const says = (m) => nums(m).filter((x) => x);      // the zero of "greater than 0" is no answer
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} is not ${b}`);
/** what the segment v-f really is in the drawing */
function measured(fig, [v, b, c, f]) {
  const is = [];
  if (Math.abs(len(fig, b + f) - len(fig, f + c)) < 1e-9) is.push('med');
  if (Math.abs(angle(fig, f, v, b) - 90) < 1e-6) is.push('alt');
  if (Math.abs(angle(fig, v, b, f) - angle(fig, v, f, c)) < 1e-6) is.push('bis');
  return is;
}
/** on the screen of a phone the foot is far from the feet of the other two segments */
function clearFoot(fig, [v, b, c, f], kind, px) {
  const L = layout(fig, { H: snugH(fig) }), B = angle(fig, b, v, c), C = angle(fig, c, v, b), P = points({ B, C, turn: 0 }), k = (p) => (p[0] - P.B[0]) / (P.C[0] - P.B[0]);
  const X = L.pts[b], Y = L.pts[c], W = Math.hypot(X[0] - Y[0], X[1] - Y[1]);
  for (const o of KINDS.filter((x) => x !== kind)) assert.ok(Math.abs(k(P[o]) - k(P[kind])) * W >= px[o], `${kind} looks like ${o}: ${(Math.abs(k(P[o]) - k(P[kind])) * W).toFixed(1)}px`);
}
const PX = { med: { alt: 21.9, bis: 13.9 }, alt: { med: 21.9, bis: 13.9 }, bis: { alt: 15.9, med: 11.9 } };
/** every marked or printed thing of the drawing is true: equal marks are equal, a square is 90°, numbers are the measures (lengths in one scale) */
function trueFig(fig, given = {}) {
  const t = {}; for (const s of fig.sides) if (s.ticks) (t[s.ticks] = t[s.ticks] || []).push(len(fig, s.a + s.b));
  for (const g of Object.values(t)) g.forEach((x) => near(x, g[0]));
  const arcs = fig.angles.filter((a) => a.arcs === 2).map((a) => angle(fig, a.v, a.a, a.b)); arcs.forEach((x) => near(x, arcs[0]));
  for (const a of fig.angles) { if (a.right) near(angle(fig, a.v, a.a, a.b), 90); if (a.value) near(angle(fig, a.v, a.a, a.b), parseFloat(a.value)); }
  const L = fig.sides.filter((s) => s.value ?? s.ask).map((s) => [(s.a[0] === '_' ? Math.hypot(...[0, 1].map((i) => fig.points[s.a][i] - fig.points[s.b][i])) : len(fig, s.a + s.b)) / Number(s.value ?? s.ask), s]);
  if (!given.free) L.forEach(([q]) => near(q, L[0][0], 1e-6));
}
/** no angle's number stands outside its triangle */
const figIn = (fig, o) => { const L = figOk(fig, o); assert.ok(inside(L, fig), JSON.stringify(fig.points)); return L; };
/** every two sides / angles of one part of the figure (whole, two small triangles, halves, foot against 90°) are equal, or differ enough to be seen */
function noLookAlike(fig, [v, b, c, f], what) {
  const two = (n, x, y, least) => { const d = Math.abs(x - y); assert.ok(d < 1e-6 || d >= least, `${what}: ${n} look equal, ${x.toFixed(2)} and ${y.toFixed(2)}`); };
  for (const [x, y, z] of [[v, b, c], [v, b, f], [v, f, c]]) {
    const S = [x + y, y + z, x + z].map((n) => len(fig, n)), A = [angle(fig, x, y, z), angle(fig, y, x, z), angle(fig, z, x, y)];
    for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) { two(`sides of ${x}${y}${z}`, S[i], S[j], 0.05 * Math.max(S[i], S[j])); two(`angles of ${x}${y}${z}`, A[i], A[j], 3.01); }
  }
  const h = [len(fig, b + f), len(fig, f + c)]; two('halves of the side', ...h, 0.05 * Math.max(...h));
  two('halves of the angle', angle(fig, v, b, f), angle(fig, v, f, c), 3.01); two('the foot and 90', angle(fig, f, v, b), 90, 3.01);
}
const lintAll = (o, max) => o.forEach((x) => lint(x, max));
const byKey = (o) => Object.fromEntries(o.map((x) => [x.key, x.text]));
/** how often a rule that sees only the options picks the right one */
const rate = (cards, f) => cards.reduce((n, c) => n + f(c), 0) / cards.length;
const longest = (s) => { const m = Math.max(...s.opts.map((o) => o.text.length)), g = s.opts.filter((o) => o.text.length === m); return g.some((o) => o.key === s.right) ? 1 / g.length : 0; };
const wrongs = [0, -3, 1, 2.5, 7, 45, 90, 100, 179, 180, 400];

test('tri-3-7-a: one property gives three', () => {
  const cards = sample(OG.makeDeck, seeded(1), 700); const n = deckRules(cards, 650, (c) => c.kind);
  for (const { one, two } of cards) {
    const [v, b, c, f] = one.l; figIn(one.fig); trueFig(one.fig); assert.deepEqual(measured(one.fig, one.l).sort(), ['alt', 'bis', 'med']);
    lint(one.text); const [BC, apex] = nums(one.text); near(angle(one.fig, v, b, c), apex); assert.ok(one.text.endsWith(OG.ISO_NAME[one.given]));
    assert.ok(!one.parts.some((p) => p.k === one.given));
    for (const p of one.parts) {
      const want = p.k === 'med' ? BC / 2 : p.k === 'bis' ? apex / 2 : 90; assert.equal(p.answer, want);
      const L = layout(one.fig, { H: snugH(one.fig) }); assert.ok(L.texts.some((t) => t.for === p.id), p.id);
      for (const x of [...wrongs, apex, BC, 2 * BC, one.base]) if (x !== p.answer) { const m = p.msg(x, []); lint(m); if (p.answer !== 90) assert.ok(!nums(m).includes(p.answer) || p.answer === x, `says the answer: ${m}`); }
    }
    const k = OG.ISO_NAME; figIn(two.fig); trueFig(two.fig); lintAll([two.text, two.ask, two.why, ...two.opts.map((o) => o.text), ...two.opts.filter((o) => o.key !== two.right).map((o) => two.wrong(o.key))]);
    assert.notEqual(two.l[0], one.l[0]); const is = measured(two.fig, two.l); assert.ok(k);
    if (two.iso) { assert.equal(is.length, 3); assert.equal(two.right, OG.ALL); } else { assert.deepEqual(is, [two.given]); assert.equal(two.right, two.given); assert.ok(two.text.includes(NAMES[two.given])); clearFoot(two.fig, two.l, two.given, PX[two.given]); }
    // each option says what it says in the drawing
    const o = byKey(two.opts); for (const q of KINDS) { const [V, B, C, F] = two.l; assert.equal(o[q].replace(/[[\]]/g, ''), { med: `${B}${F} = ${F}${C}`, alt: `∢${V}${F}${B} = 90°`, bis: `∢${B}${V}${F} = ∢${F}${V}${C}` }[q]); }
    assert.ok([b, c, f].every(Boolean));
  }
  const T = cards.map((c) => c.two), r = { all: share(cards, (c) => c.two.right === OG.ALL), longest: rate(T, longest), step1: share(cards, (c) => c.two.right === c.one.given), med: share(cards, (c) => c.two.right === 'med') };
  console.log('3-7-a different', n, 'blind', r); assert.ok(r.step1 === 0); for (const x of Object.values(r)) assert.ok(x < 0.4);
});
test('tri-3-7-g: name to equality and back', () => {
  const cards = sample(NM.makeDeck, seeded(2), 3000); const n = deckRules(cards, 150);
  for (const { one, two } of cards) for (const s of [one, two]) {
    figIn(s.fig); trueFig(s.fig); lintAll([s.title, s.sub, s.ask, s.why, ...s.opts.map((o) => o.text), ...s.opts.filter((o) => o.key !== s.right).map((o) => s.wrong(o.key))]);
    const is = measured(s.fig, s.l); assert.deepEqual(is, s.k === NM.NONE ? [] : [s.k]); if (s.k !== NM.NONE) clearFoot(s.fig, s.l, s.k, PX[s.k]);
  }
  for (const { one, two } of cards) {
    assert.ok(one.title.endsWith(NAMES[one.right])); assert.notEqual(one.right, two.right); assert.notEqual(one.l[0], two.l[0]);
    // the message of step 1 must not name another segment (step 2 asks the names)
    for (const o of one.opts) if (o.key !== one.right) for (const k of KINDS) if (k !== one.right) assert.ok(!one.wrong(o.key).includes(NAMES[k]), one.wrong(o.key));
    const [x, y] = two.given.split(' = '), F = two.fig, val = (q) => (q.endsWith('°') ? parseFloat(q) : q[0] === '∢' ? angle(F, q[2], q[1], q[3]) : len(F, q)); near(val(x), val(y));
  }
  const r = { one: rate(cards.map((c) => c.one), longest), two: rate(cards.map((c) => c.two), longest), none: share(cards, (c) => c.two.right === NM.NONE), noneIfLengths: share(cards.filter((c) => !/∢/.test(c.two.given)), (c) => c.two.right === NM.NONE) };
  places(cards, (c) => c.one.opts.findIndex((o) => o.key === c.one.right), 4, 0.04);
  console.log('3-7-g different', n, 'blind', r); assert.ok(r.none < 0.27 && r.noneIfLengths < 0.53 && r.one < 0.5 && r.two < 0.4);
});
test('tri-3-7-h: the name gives a number', () => {
  const cards = sample(NN.makeDeck, seeded(3), 300); const n = deckRules(cards, 280); assert.equal(cards[0].kind, 'med-bis-alt');
  const used = {};
  for (const c of cards) { assert.equal(new Set(c.parts.map((p) => p.l[0])).size, 3); for (const p of c.parts) {
    figIn(p.fig, { shown: [] }); trueFig(p.fig); assert.deepEqual(measured(p.fig, p.l), [p.kind]); clearFoot(p.fig, p.l, p.kind, PX[p.kind]);
    lintAll([p.text, p.ask, p.solved], 32); assert.ok(p.kind === 'bis' ? p.text.includes('חוצה') : p.text.includes(NAMES[p.kind]));
    const g = nums(p.text).filter((x) => x === p.given); assert.ok(g.length); assert.equal(p.ans, p.kind === 'alt' ? 90 - p.given : p.given / 2);
    (used[p.kind] = used[p.kind] || new Set()).add(p.ans);
    assert.ok(passes(p.check([String(p.ans)])));
    for (const x of [...wrongs, p.given, 180 - p.given, p.given + 1]) if (x !== p.ans) for (const m of refused(p.check([String(x)]))) assert.ok(!nums(m).includes(p.ans) || p.ans === x || (p.ans === 90), m);
    const L = layout(p.fig, { H: snugH(p.fig) }); assert.ok(L.texts.some((t) => t.for === p.part), p.part);
    if (p.kind === 'med') assert.ok(halvesOut(L, p.fig, p.l), 'a half has its number inside the triangle');
  } }
  console.log('3-7-h different', n, 'answers', Object.fromEntries(Object.entries(used).map(([k, s]) => [k, s.size]))); assert.ok(Object.values(used).every((s) => s.size >= 8));
});
test('tri-3-9-c: a bisector that is not an altitude, on every card (#236)', () => {
  // every triangle that can be dealt: all rows of the table with all their turns
  for (const [B, C, turns] of BA.SCALENE) { const D = 180 - B - (180 - B - C) / 2; assert.ok(B !== C && Math.abs(D - 90) >= 12 && Number.isInteger(D), `${B}-${C}`); assert.ok(180 - B - C !== 90 && turns.length); }
  const cards = sample(BA.makeDeck, seeded(4), 3000); const n = deckRules(cards, BA.SCALENE.length, (c) => c.kind), drawn = new Set();
  assert.equal(n, BA.SCALENE.length);
  for (const c of cards) {
    const [v, b, C1, f] = c.l, look = `${c.sig} ${c.fig.points[b]}`, seenFig = drawn.has(look); drawn.add(look); trueFig(c.fig);
    if (!seenFig) {
      const t = figIn(c.fig).texts.filter((x) => Object.values(c.id).includes(x.for) || ['gb', 'gc'].includes(x.for)); t.forEach((p, i) => t.forEach((q, j) => assert.ok(j <= i || Math.hypot(p.x - q.x, p.y - q.y) >= (Object.values(c.id).includes(p.for) && Object.values(c.id).includes(q.for) ? 29.9 : 26.9), `${c.sig}: two texts in one place`)));
      clearFoot(c.fig, c.l, 'bis', PX.bis);
      // the drawing after step 2: the same triangle, a real altitude, well away from the bisector
      const L2 = figOk(c.fig2), F2 = c.fig2; for (const k of c.l) assert.deepEqual(F2.points[k], c.fig.points[k]); near(angle(F2, '_h', v, b), 90, 1e-6); trueFig(F2);
      assert.ok(Math.hypot(L2.pts._h[0] - L2.pts[f][0], L2.pts._h[1] - L2.pts[f][1]) >= 20, `${c.sig}: the altitude looks like the bisector`);
      assert.ok(F2.segs.some((s) => BA.ALT(c.l) === `s:${[s.a, s.b].sort().join('')}`));
    }
    lintAll([c.text, c.two.ask, c.two.why, ...c.two.opts.map((o) => o.text)]); const [B, C] = nums(c.text), A = 180 - B - C, D = 180 - B - A / 2;
    assert.deepEqual(c.parts.map((p) => p.answer), [A, A / 2, D]); assert.deepEqual(measured(c.fig, c.l), ['bis']); assert.ok(!c.fig.angles.some((a) => a.arcs === 2 || a.right));
    // where the altitude really is: measured along the side
    const at = len(c.fig2, `${b}_h`), foot = len(c.fig, b + f); assert.equal(c.two.right, at < foot ? 'b' : 'c'); assert.ok(at > 0 && at < len(c.fig, b + C1));
    for (const o of c.two.opts) if (o.key !== c.two.right) { const m = c.two.wrong(o.key); lint(m); const [x] = nums(m).filter((q) => q !== 90); if (o.key !== 'at') assert.ok(x > 90, m); else assert.equal(x, D); }
    assert.ok(nums(c.two.why)[0] < 90);
    if (cards.indexOf(c) >= 120) continue;                            // every message, with every set of parts already found
    const ids = c.parts.map((p) => p.id);
    c.parts.forEach((p, i) => { for (let k = 0; k < 8; k++) { const found = ids.filter((_, j) => j !== i && (k >> j) & 1); for (const x of [...wrongs, A, B, C, B + C, 180 - B, 180 - C, D, 180 - D, 180 - B - A, 90]) if (x !== p.answer) { const m = p.msg(x, found); lint(m); assert.ok(!nums(m).includes(p.answer) || p.answer === x || nums(c.text).includes(p.answer), `${m} | ${p.answer}`); } } });
  }
  console.log('3-9-c different', n, 'towards B', share(cards, (c) => c.two.right === 'b')); about(share(cards, (c) => c.two.right === 'b'), 0.5);
});
test('tri-3-10-g: perimeter from half the base', () => {
  const cards = sample(HB.makeDeck, seeded(5), 3000); const n = deckRules(cards, 90, (c) => c.kind);
  for (const c of cards) {
    figIn(c.fig, { shown: ['AB', 'AC', 'BC'] }); trueFig(c.fig); assert.equal(measured(c.fig, c.l).length, 3); lintAll([c.text, c.solved1, ...c.solved2], 24);
    const [h, z] = nums(c.text), L = c.kind === 'per' ? z : (z - 2 * h) / 2; assert.equal(c.base, 2 * h); assert.equal(c.L, L); assert.equal(c.P, 2 * L + 2 * h); assert.ok(L > h);
    const [a1, a2] = [2 * h, c.kind === 'per' ? c.P : L]; assert.ok(passes(c.check1([String(a1)]))); assert.ok(passes(c.check2([String(a2)])));
    const W = [...wrongs, h, h / 2, 2 * L, L, L + h, L + 2 * h, 2 * L + h, c.P, c.P / 2, c.P - h, (c.P - h) / 2, c.P + 4];
    for (const [f, a, i] of [[c.check1, a1, 0], [c.check2, a2, 1]]) for (const x of W) if (x !== a) for (const m of refused(f([String(x)]))) { assert.ok(!nums(m).includes(a) || a === x, `${m} | ${a}`); if (!i) assert.ok(!says(m).some((q) => q !== h && q !== x), m); assert.ok(!/גובה של|אורך הגובה/.test(m)); }
  }
  console.log('3-10-g different', n, 'pairs', HB.PAIRS.length);
});
test('tri-3-10-h: the area from two halves', () => {
  const cards = sample(TH.makeDeck, seeded(6), 3000); const n = deckRules(cards, 150, (c) => c.kind);
  for (const c of cards) {
    figIn(c.fig, { shown: ['AB', 'AC', 'BC'] }); trueFig(c.fig); lintAll([c.text, ...c.steps.flatMap((s) => s.solved)], 26); const [p, q] = nums(c.text);
    const want = { len: [(p * q) / 2, p * q], whole: [2 * q, (2 * q) / p], half: [q / 2, q / p] }[c.kind]; const got = c.steps.map((s) => s.rows[0].name);
    assert.ok(got[0].includes(c.kind === 'whole' ? c.name : c.tri));
    c.steps.forEach((s, i) => { assert.ok(Number.isInteger(want[i])); assert.ok(passes(s.check([String(want[i])]))); for (const x of [...wrongs, c.B, c.H, c.S, c.W, 2 * c.W, c.B * 2, c.H * 2, c.B / 2, c.H / 2, c.B + c.H]) if (x !== want[i]) for (const m of refused(s.check([String(x)]))) assert.ok(!nums(m).includes(want[i]) || x === want[i], `${m} | ${want[i]}`); });
    if (c.kind !== 'whole') assert.ok(TH.numberIn(c.fig, c.l, c.x === c.l[1] ? c.l[2] : c.l[1]), 'the altitude has its number in the asked half');
    // the notes are the area of a half
    for (const o of c.fig.notes) assert.equal(o.text, `S=${c.S}`);
    const s = printed(c.fig, [c.l[0], c.l[3]].sort().join('')); assert.equal(Number(s), c.H);
  }
  console.log('3-10-h different', n, 'pairs', TH.PAIRS.length); assert.ok(distinct(cards) >= 150); assert.ok(toScreen);
});
test('no part of any drawing looks isosceles, halved or upright when it is not', () => {
  const figs = {
    '3-7-a': sample(OG.makeDeck, seeded(11), 400).flatMap((c) => [c.one, c.two]), '3-7-g': sample(NM.makeDeck, seeded(12), 1200).flatMap((c) => [c.one, c.two]),
    '3-7-h': sample(NN.makeDeck, seeded(13), 150).flatMap((c) => c.parts), '3-9-c': sample(BA.makeDeck, seeded(14), 1500),
    '3-10-g': sample(HB.makeDeck, seeded(15), 800), '3-10-h': sample(TH.makeDeck, seeded(16), 800),
  };
  for (const [id, L] of Object.entries(figs)) for (const x of L) noLookAlike(x.fig, x.l, id);
  for (const p of figs['3-7-h']) if (p.kind === 'alt') assert.ok(Math.abs(p.given - 45) >= 3, `the altitude card has ${p.given}°`);
});
