// qtypes ea-5-1-g "מספר ו-1 חלקיו": node --test src/topics/equations-advanced/num-and-over.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, TEXT, wrong1, why1, line2, hint2, check2, solved2, check3, solved3, lesson } from './num-and-over.js';
import { fx, ev, lint, lintW, pieces } from './more-testkit.mjs';

const N = 3000, deal = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); }, cs = deal(57, N), near = (a, b) => Math.abs(a - b) < 1e-9;
test('3000 cards from the SHOWN text: the riddle, one right option, the quadratic, both solutions, messages', () => {
  let last = ''; const seen = new Set();
  for (const it of cs) {
    assert.notEqual(it.sig, last); last = it.sig; seen.add(it.sig);
    const v = ev(pieces(it.story)[1]), plus = /מוסיפים/.test(it.story), f = (x) => (plus ? x + 1 / x : x - 1 / x), xs = it.roots.map(([n, d]) => n / d); // read as the riddle says: 1 / x first, then + or -
    assert.ok(xs[0] > xs[1] && xs.every((x) => near(f(x), v))); assert.notEqual(it.v, '2.05'); assert.ok(near(xs[1], (plus ? 1 : -1) / xs[0]));
    // exactly one option is the riddle; a wrong one is false at both solutions
    assert.deepEqual(new Set(it.opts.map((o) => o.key)).size, 4);
    for (const o of it.opts) { const [L, R] = o.text.slice(2, -2).split(' = ').map(fx), is = [2, -3, 0.5].every((x) => near(L(x), f(x))); assert.equal(is, o.key === it.right); assert.ok(near(R(0), v)); if (!is) assert.ok(xs.every((x) => !near(L(x), v)), o.text); assert.deepEqual(lintW(o.text), []); }
    for (const k of ['xp', 'xm', 'fp', 'fm']) if (k !== it.right) assert.deepEqual(lintW(wrong1(it, k)), []);
    // step 2
    const [Q] = it.quad.split(' = ').map(fx), pq = Number(/^(\d+)x\^2/.exec(it.parts2[0])[1]);
    for (const x of [-3, 0.5, 2]) { assert.ok(Math.abs(Q(x) - pq * x * (f(x) - v)) < 1e-6); assert.ok(near(Q(x), pq * x * x + it.A * x + it.B)); }
    assert.ok(check2(it, [it.A, it.B].map(String)).ok.every(Boolean) && Number.isInteger(it.A) && Number.isInteger(it.B));
    for (const w of [[-it.A, it.B], [it.A, -it.B], [it.A, 1], [7, 0], [-it.A, -it.B], [it.A + 1, it.B]]) { if (w[0] === it.A && w[1] === it.B) continue; const r = check2(it, w.map(String)); assert.equal(r.msgs.length, r.ok.filter((x) => !x).length); r.msgs.forEach((t) => assert.deepEqual(lintW(t), [], t)); }
    // step 3
    const s = (r) => r.map((p) => p.map(String)), [a, b] = it.roots;
    assert.ok(check3(it, s([a, b])).ok.every(Boolean) && check3(it, s([a.map((z) => 2 * z), b.map((z) => -z)])).ok.every(Boolean)); assert.deepEqual(check3(it, s([b, a])).msgs, [TEXT.order]);
    for (const w of [[a, [b[1], b[0]]], [[7, 3], b], [a, [0, 5]], [[a[0] + 1, a[1]], [b[0], b[1] + 1]], [[-a[0], a[1]], b]]) {
      const r = check3(it, s(w)); if (r.ok.every(Boolean)) continue; assert.ok(r.msgs.length);
      for (const t of r.msgs) { assert.deepEqual(lintW(t), [], t); if (/^בהצבה/.test(t)) { const z = pieces(t); assert.ok(near(fx(z[1])(ev(z[0].slice(4))), ev(z[2])) && !near(ev(z[2]), ev(z[3])), t); } }
    }
    for (const t of [it.story, `[[${it.eq}]]`, why1(it), line2(it), hint2, solved3(it), lesson(it), TEXT.line3, TEXT.hint3, TEXT.order, TEXT.zero, TEXT.ask1]) assert.deepEqual(lintW(t), [], t);
    assert.deepEqual(lintW(solved2(it), 20), []); assert.deepEqual(lint(`[[${it.parts2.join('')}]]`), []);
  }
  const places = it => it.opts.findIndex((o) => o.key === it.right), sh = [0, 1, 2, 3].map((i) => cs.filter((c) => places(c) === i).length / N), sum = cs.filter((c) => c.kind === 'SUM').length / N;
  console.log(`  ea-5-1-g: cards ${seen.size}; SUM ${(100 * sum).toFixed(1)}%; place of the right option ${sh.map((x) => (100 * x).toFixed(1)).join(' ')}`);
  assert.equal(seen.size, 31); assert.ok(Math.abs(sum - 0.6) < 0.02 && Math.max(...sh) < 0.3); assert.equal(new Set(cs.map((c) => c.key)).size, N);
});
test('his own card early: 2.5 → 2x^2 - 5x + 2 = 0 → 2 and {1|2}', () => {
  for (let s = 1; s < 60; s++) assert.ok(deal(s, 9).some((c) => c.v === '2.5' && c.quad === '2x^2 - 5x + 2 = 0' && solved3(c) === '[[x = 2]] או [[x = {1|2}]]'));
});
