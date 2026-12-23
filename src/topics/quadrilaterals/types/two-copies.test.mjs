// node --test src/topics/quadrilaterals/types/two-copies.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { angleDeg, interiorAngles, inPoly } from '../../../components/geo/geo-core.js';
import { makeDeck, LIST, TRI, TEXT, H, PAD } from './two-copies.js';
import { textOk, wrongTexts, different, anglesTrue } from './qd-testkit.mjs';
import { area, common, covers, stage, inStage } from './pieces-testkit.mjs';
import { put, dropAt, SNAP } from './pieces-kit.js';

const cards = []; { const d = makeDeck(seeded(42)); for (let i = 0; i < 4000; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig + c.t, c])).values()];
const same = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-9;

test('on every side: two triangles, no overlap, together a parallelogram; on the marked one its angles are the answers', () => {
  for (const c of uniq) for (let i = 0; i < 3; i++) {
    const copy = put(c.home, c.to(i)), F = c.tri, u = F[(i + 1) % 3], v = F[(i + 2) % 3], far = copy.find((p) => !same(p, u) && !same(p, v)), Q = [F[i], u, far, v];
    assert.equal(copy.filter((p) => same(p, u) || same(p, v)).length, 2); assert.ok(common(copy, F) < 1e-9); covers(Q, [F, copy]);
    const d = (a, b) => [b[0] - a[0], b[1] - a[1]]; assert.ok(same(d(Q[0], Q[1]), d(Q[3], Q[2])), 'a parallelogram');
    const deg = interiorAngles(Q); if (i === c.k) { assert.ok(Math.abs(deg[0] - c.small) < 1e-6 && Math.abs(deg[1] - c.big) < 1e-6); assert.ok(c.small < 85); }
    // the arcs of the copy: corner j of the copy has the angle of corner j of the triangle
    for (let j = 0; j < 3; j++) assert.ok(Math.abs(angleDeg(copy[(j + 1) % 3], copy[j], copy[(j + 2) % 3]) - c.t[j]) < 1e-6);
  }
});
test('the check: only the marked side; the note, the other sides, not turned, turned and loose', () => {
  for (const c of uniq) {
    const L = stage(c.fig, H, PAD), turned = c.turned({ d: [0, 0], turn: 180 });
    assert.ok(c.check1(c.home0).empty); assert.ok(c.check1(turned).empty); assert.equal(c.check1({ d: [0.2, 0.2], turn: 0 }).msg, TEXT.flat);
    for (let i = 0; i < 3; i++) {
      const r = c.check1(c.to(i)); assert.equal(!!r.ok, i === c.k); if (i !== c.k) assert.equal(r.msg, TEXT.other);
      inStage(L, c.home, c.to(i));
      const near = { ...c.to(i), d: [c.to(i).d[0] + (SNAP - 3) / L.fit.s, c.to(i).d[1]] }; assert.equal(dropAt(L, c.home, near, c.slots).slot, String(i));
      // a copy that was not turned fits no side
      assert.equal(dropAt(L, c.home, { ...c.to(i), turn: 0 }, c.slots).slot, null);
    }
    const at = inStage(L, c.home, c.home0); assert.ok(common(at, c.tri) < 1e-9, 'the copy waits beside the triangle');
    assert.ok(common(put(c.home, turned), c.tri) / area(c.tri) < 0.12, 'turned, it does not cover the triangle');
  }
});
test('the drawing: true angles, every number free', () => {
  let low = 999;
  for (const c of uniq) { anglesTrue(c.fig); const L = stage(c.fig, H, PAD); assert.deepEqual(L.errors, [], c.sig); low = Math.min(low, L.fit.s); 
    // (the kit's issues() lays out with its own padding, so the numbers are checked here on the real drawing: inside the triangle, nearest to their corner)
    const V = ['_A', '_B', '_C'].map((n) => L.pts[n]), far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    L.texts.forEach((t) => { const i = Number(t.for.slice(2)), P = [t.x, t.y]; assert.ok(inPoly(P, V)); V.forEach((v, k) => assert.ok(k === i || far(P, v) > far(P, V[i]) + 6, `${c.sig}: ${t.text}`)); });
  }
  console.log('smallest base', low.toFixed(0), 'px'); assert.ok(low >= 100);
});
test('messages true and clean', () => {
  for (const c of uniq) {
    assert.deepEqual(c.check2([String(c.small), String(c.big)]).ok, [true, true]);
    for (const [i, v, t] of wrongTexts(c.check2, [c.small, c.big], [...c.parts, c.small, c.big, c.parts[0] + c.small, c.parts[1] + c.small, 90, 0, 180, 200, 10], [...c.t])) {
      if (/חדה קטנה/.test(t)) assert.ok(v >= 90); if (/קהה גדולה/.test(t)) assert.ok(v <= 90); if (/מחברים אותן/.test(t)) assert.equal(i, 1);
    }
    textOk(c.done2, c.intro);
  }
  textOk(TEXT.text, TEXT.ask1, TEXT.hint, TEXT.solved, TEXT.lesson, TEXT.other, TEXT.flat, TEXT.still, TEXT.loose);
});
test('cards and guesses', () => {
  cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); });
  assert.equal(different(cards), LIST.length); assert.equal(LIST.length, TRI.length * 3 - TRI.filter((t) => t.includes(85)).length);
  const share = (f) => cards.filter(f).length / cards.length, top = (f) => { const n = {}; for (const c of cards) n[f(c)] = (n[f(c)] || 0) + 1; return Math.max(...Object.values(n)) / cards.length; };
  const out = { small: share((c) => c.small === Math.min(...c.t)), middle: share((c) => c.small === [...c.t].sort((a, b) => a - b)[1]), large: share((c) => c.small === Math.max(...c.t)), value: top((c) => c.small), k: top((c) => c.k) };
  console.log('cards', different(cards), out); for (const x of Object.values(out)) assert.ok(x < 0.45);
});
