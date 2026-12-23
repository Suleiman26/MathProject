// node --test --test-concurrency=2 src/topics/triangles/types/lay-over.test.mjs   (batch B7: tri-4-1-d)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded, ri } from '../../equations-advanced/more-kit.js';
import { about, deckRules, lint, maths, sample, share } from './tri-testkit.mjs';
import { sceneErrors } from '../../../components/slide/live-pic.js';
import { EDGE, H, H2, MAGNET, START, STEP, TEXT, anglesOf, bound, clockwise, keyOf, makeDeck, onCorners, pieceLetters, plain, put, same, settle, sidesOf } from './lay-over.js';

const cards = sample(makeDeck, seeded(42), 3000), near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} is not ${b}`);
const segs = (P) => P.map((p, i) => ({ a: p, b: P[(i + 1) % 3], k: 'main' })), sorted = (l) => [...l].sort((x, y) => x - y);
const errors = (h, tris, texts) => sceneErrors({ h, lines: tris.flatMap(segs), texts }, 1);
/** congruent, measured in the drawing */
const congruent = (P, Q) => { const a = sorted(sidesOf(P)), b = sorted(sidesOf(Q)); return a.every((x, i) => Math.abs(x - b[i]) < 1e-6); };

test('congruent or not, measured in the drawing; a "no" card is clearly different', () => {
  for (const c of cards) {
    assert.equal(congruent(c.P, c.T), c.fit); assert.ok(plain(c.P) && plain(c.T));
    if (c.fit) continue;
    const [ab, , ca] = sidesOf(c.P), [de, , fd] = sidesOf(c.T), [a] = anglesOf(c.P), [d] = anglesOf(c.T); near(ab, de);
    if (c.kind === 'long' || c.kind === 'short') { near(a, d); assert.equal(ca > fd ? 'long' : 'short', c.kind); assert.ok(Math.abs(ca - fd) >= 18); } else { near(ca, fd); assert.equal(a > d ? 'wide' : 'narrow', c.kind); assert.ok(Math.abs(a - d) >= 18); }
  }
});
test('the right place: reached with the buttons, exactly, inside the stage; the letters match', () => {
  for (const c of cards) {
    assert.equal(((c.turn % STEP) + STEP) % STEP, 0); const Q = put(c.P, c.lay);
    assert.deepEqual(bound(c.P, c.lay), c.lay); assert.ok(same(Q[0], c.T[0], 1e-6) && same(Q[1], c.T[1], 1e-6)); assert.equal(onCorners(Q, c.T), c.fit ? 3 : 2);
    if (c.fit) { assert.equal(clockwise(c.P) === clockwise(c.T), c.kind === 'turn'); c.names.forEach((n, i) => { assert.equal(c.order.right[i], n); assert.ok(same(Q[i], c.T[i], 1e-6)); }); assert.ok(c.kind === 'flip' || c.turn % 360 !== 0); }
    assert.ok(c.check(c.answer).ok);
    const none = c.check({ ...START, none: true }); assert.equal(!!none.ok, !c.fit); if (c.fit) lint(none.msg);
    assert.ok(c.check(START).empty);
  }
});
test('any other place is refused, with a true message; the magnet works in every card alike', () => {
  const r = seeded(5); let two = 0;
  for (const c of cards.slice(0, 1200)) for (let k = 0; k < 12; k++) {
    const turn = STEP * ri(r, 0, 7), flip = r() < 0.5, i = ri(r, 0, 2), j = ri(r, 0, 2), Q0 = put(c.P, { turn, flip, d: [0, 0] }), off = [ri(r, -8, 8), ri(r, -8, 8)];
    const p0 = bound(c.P, { turn, flip, d: [c.T[j][0] - Q0[i][0] + off[0], c.T[j][1] - Q0[i][1] + off[1]] }), p = settle(c.P, c.T, p0), Q = put(c.P, p), n = onCorners(Q, c.T), res = c.check({ ...p, none: false, moved: true });
    assert.ok(Math.hypot(p.d[0] - p0.d[0], p.d[1] - p0.d[1]) <= MAGNET + 1e-9);
    if (p !== p0) assert.ok(n >= 2, 'one corner alone never pulls');
    if (n === 3) { assert.ok(res.ok && c.fit); continue; }
    lint(res.msg); assert.ok(!res.ok);
    if (n === 2) {
      two++; const m = maths(res.msg); assert.equal(m[0].length, 2);
      [...m[0]].forEach((l) => assert.ok(c.T.some((t) => same(Q['ABC'.indexOf(l)], t)))); assert.ok(!c.T.some((t) => same(Q['ABC'.indexOf(m[2])], t)));
    } else assert.equal(res.msg, TEXT.far);
  }
  assert.ok(two > 300);
  // near the right place it goes there, also in a card that is not congruent (there: two corners)
  for (const c of cards.slice(0, 400)) { const p = settle(c.P, c.T, { ...c.lay, d: [c.lay.d[0] + 6, c.lay.d[1] - 7] }); near(p.d[0], c.lay.d[0]); near(p.d[1], c.lay.d[1]); }
});
test('every letter is clear: at the start, laid, and in the pair of the last step', () => {
  for (const c of cards) {
    const Q = put(c.P, c.lay), at = JSON.stringify(c.sig);
    assert.deepEqual(errors(H, [c.P, c.T], [...c.letters, ...pieceLetters(c.P, c.T, c.letters)]), [], at);
    assert.deepEqual(errors(H, [Q, c.T], [...c.over, ...pieceLetters(Q, c.T, c.over)]), [], at);
    c.P.concat(c.T, Q).forEach(([x, y]) => assert.ok(x >= EDGE - 1e-6 && y >= EDGE - 1e-6 && x <= 288 - EDGE + 1e-6 && y <= H - EDGE + 1e-6));
    if (c.fit) { assert.deepEqual(errors(H2, [c.last.P, c.last.T], c.last.letters), [], at); assert.deepEqual(c.last.letters.map((t) => t.t).sort(), [...'ABCKLM']); }
  }
});
test('the last step', () => {
  for (const c of cards) {
    const { step } = c.last;
    if (c.fit) {
      // the letters are in the matching order, and the way round decides
      sidesOf(c.last.P).forEach((x, i) => near(x, sidesOf(c.last.T)[i])); assert.ok(plain(c.last.P));
      const a = clockwise(c.last.P), b = clockwise(c.last.T); assert.equal(step.right, a === b ? 'turn' : 'flip');
      const say = step.why.match(/עם כיוון|נגד כיוון/g).map((x) => x.startsWith('עם')); assert.deepEqual(say, a === b ? [a] : [a, b]);
    } else {
      assert.equal(step.right, c.kind); const Q = put(c.P, c.lay), F = c.T[2], C = Q[2], A = Q[0], dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (c.kind === 'long') near(dist(A, F) + dist(F, C), dist(A, C), 1e-5); if (c.kind === 'short') near(dist(A, C) + dist(C, F), dist(A, F), 1e-5);
      if (c.kind === 'wide' || c.kind === 'narrow') near(dist(A, C), dist(A, F));
    }
    [step.ask, step.why, ...step.opts.map((o) => o.text), ...step.opts.filter((o) => o.key !== step.right).map((o) => (typeof step.wrong === 'function' ? step.wrong(o.key) : step.wrong))].forEach((x) => lint(x));
    // the message of a wrong answer does not state the right one
    step.opts.filter((o) => o.key !== step.right).forEach((o) => { const m = typeof step.wrong === 'function' ? step.wrong(o.key) : step.wrong; assert.ok(!/מספיק לסובב|צריך גם להפוך|גדולה יותר|קטנה יותר/.test(m) && !m.includes(step.opts.find((x) => x.key === step.right).text), m); });
    lint(c.lesson); lint(c.order.solved);
    for (const v of ['DEF', 'DFE', 'EDF', 'EFD', 'FDE', 'FED']) { const q = c.order.check(v); if (v === c.order.right) assert.ok(q.ok); else { lint(q.msg); const [x, y] = maths(q.msg); assert.notEqual(c.order.right['ABC'.indexOf(x)], y); } }
    assert.ok(c.order.check('DE').empty);
  }
  Object.entries(TEXT).forEach(([, x]) => lint(x));
});
test('two poses that show the same are one try', () => { const c = cards[0], k = keyOf(c.P); assert.equal(k({ ...START, turn: 45 }), k({ ...START, turn: 405 })); assert.notEqual(k({ ...START, turn: 45 }), k({ ...START, turn: 90 })); });
test('the deck: variety and what a blind tap gets', () => {
  console.log('4-1-d different cards', deckRules(cards, 2900));
  const fit = cards.filter((c) => c.fit), no = cards.filter((c) => !c.fit); about(fit.length / cards.length, 0.5);
  about(share(fit, (c) => c.kind === 'flip'), 0.5); about(share(fit, (c) => c.last.step.right === 'flip'), 0.5, 0.04); about(share(fit, (c) => (c.kind === 'flip') === (c.last.step.right === 'flip')), 0.5, 0.05);
  for (const k of ['long', 'short', 'wide', 'narrow']) about(share(no, (c) => c.kind === k), 0.25);
  const names = {}; fit.forEach((c) => { names[c.order.right] = (names[c.order.right] || 0) + 1; }); assert.equal(Object.keys(names).length, 6); Object.values(names).forEach((n) => about(n / fit.length, 1 / 6, 0.03));
  // nothing at the start tells: the bigger triangle, the side of the stage, letters in the order round the clock
  const area = (P) => { const s = sidesOf(P), p = s.reduce((a, b) => a + b) / 2; return Math.sqrt(p * (p - s[0]) * (p - s[1]) * (p - s[2])); };
  console.log('"no" by a difference of 10% in area', share(no, (c) => Math.abs(area(c.P) / area(c.T) - 1) > 0.1).toFixed(2)); about(share(no, (c) => area(c.P) > area(c.T)), 0.5, 0.12);
  about(share(fit, (c) => clockwise(c.last.P)), 0.5, 0.05); about(share(fit, (c) => c.last.P[0][0] < c.last.T[0][0]), 0.5, 0.06);
});
test('a card is quick to make', () => { const d = makeDeck(seeded(7)); d(); let top = 0; for (let i = 0; i < 300; i++) { const t = performance.now(); d(); top = Math.max(top, performance.now() - t); } console.log('slowest card ms', top.toFixed(1)); assert.ok(top < 60); });
