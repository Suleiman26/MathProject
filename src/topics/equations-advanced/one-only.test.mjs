// qtypes ea-5-1-f "כמה פתרונות יש?": node --test src/topics/equations-advanced/one-only.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { lintW, pieces, toJs } from './more-testkit.mjs';
import { makeDeck, TEXT, line1, PARTS1, check1, solved1, check2, solved2, ask3, opts3, why3, wrong3, PAIRS } from './one-only.js';

const N = 4000, deal = makeDeck(seeded(9)), cards = Array.from({ length: N }, deal), pass = (r) => !!r.ok && r.ok.every(Boolean), fine = (t, w) => assert.deepEqual(lintW(t, w), [], t);
/** from the SHOWN equation: how many x solve it for this k (sign changes of the quadratic, or its tip on the axis) */
function count(it, k) {
  const m = /^(\d*)x \+ \{(\d+)\|x\} = k$/.exec(it.eq), p = Number(m[1] || 1), c = Number(m[2]), tip = k / (2 * p), low = p * tip * tip - k * tip + c;
  return Math.abs(low) < 1e-9 ? 1 : low > 0 ? 0 : 2;
}
const nOf = (t) => (t.includes(TEXT.none) ? 0 : t.includes(TEXT.two) ? 2 : 1);
test('from the shown equation: the quadratic, the number under the root, the two k, the four answers', () => {
  for (const it of cards) {
    const [l, r] = it.eq.split(' = '), Q = new Function('x', 'k', `return ${toJs(it.quad.split(' = ')[0]).replace('kx', 'k*x')};`), E = new Function('x', 'k', `return ${toJs(l)} - ${r};`);
    for (const x of [-3, 0.5, 2, 7]) for (const k of [-5, 3]) assert.ok(Math.abs(Q(x, k) - x * E(x, k)) < 1e-9);
    const B = it.B; assert.ok(Number.isInteger(B)); assert.equal(count(it, B), 1); assert.equal(count(it, -B), 1);
    assert.ok(pass(check1(it, [String(B * B)]))); assert.ok(pass(check2(it, [String(B), String(-B)])) && pass(check2(it, [`−${B}`, `+${B}`])));
    const [a, b] = it.ks; assert.ok(a !== b && Math.abs(a) !== B && Math.abs(b) !== B);
    const m = pieces(ask3(it)).map((s) => Number(s.slice(4))); assert.deepEqual(m, it.ks);
    const right = opts3(it).filter((o) => o.text.split('\n').every((t, i) => nOf(t) === count(it, m[i]))); assert.deepEqual(right.map((o) => o.key), [it.right]); assert.equal(new Set(opts3(it).map((o) => o.text)).size, 4);
    wrong3(it).split('. ').forEach((t, i) => { const q = pieces(t); assert.equal(Number(q[0].slice(4)), it.ks[i]); assert.equal(Number(q[1]), it.ks[i] ** 2 - B * B); assert.equal(nOf(t), count(it, it.ks[i])); });
    [TEXT.head, line1(it), TEXT.ask1, solved1(it), TEXT.ask2, solved2(it), ask3(it), why3(it), wrong3(it), TEXT.lesson, ...opts3(it).flatMap((o) => o.text.split('\n'))].forEach((t) => fine(t)); assert.equal(PARTS1.join(''), 'k^2 - א');
  }
});
test('every typed number −150..150: accepted only when right, a true message that never holds the wanted k', () => {
  const seen = new Set();
  for (const it of cards) {
    if (seen.has(it.sig)) continue; seen.add(it.sig);
    for (let v = -150; v <= 150; v++) {
      const r = check1(it, [String(v)]); assert.equal(pass(r), v === it.F); if (!pass(r)) { r.msgs.forEach((t) => fine(t)); assert.ok(!r.msgs.join().includes(`[[${it.F}]]`)); }
      for (const w of [[v, it.B], [-it.B, v], [v, v]]) {
        const q = check2(it, w.map(String)), ok = new Set(w).size === 2 && w.every((x) => Math.abs(x) === it.B); assert.equal(pass(q), ok); if (ok) continue;
        assert.ok(q.msgs.length);
        for (const t of q.msgs) {
          fine(t); if (t === TEXT.twice) { assert.ok(w[0] === w[1]); continue; }
          const m = pieces(t), k = Number(m[0].slice(4)); assert.equal(Number(m[1]), k * k - it.B * it.B); assert.equal(nOf(t), count(it, k)); assert.notEqual(Math.abs(k), it.B);
        }
      }
    }
    assert.ok(check2(it, ['', '']).empty); fine(check2(it, ['3', '']).note); fine(check2(it, ['x', '3']).note); assert.deepEqual(check2(it, ['2.5', '3.5']).msgs, [TEXT.whole]);
  }
  assert.equal(seen.size, PAIRS.length);
});
test('rates and deck', () => {
  const share = (f) => cards.filter(f).length / N, key = (it, f) => it.ks.map((k) => (f(k) ? 'N' : 'T')).join('');
  const best = Math.max(...['NN', 'NT', 'TN', 'TT'].map((k) => share((c) => c.right === k))), neg = share((c) => key(c, (k) => k < 0) === c.right), small = share((c) => key(c, (k) => Math.abs(k) < 6) === c.right);
  console.log(`  ea-5-1-f: 15 equations; fixed answer ${(100 * best).toFixed(1)}%, "negative k = none" ${(100 * neg).toFixed(1)}%, "a small k = none" ${(100 * small).toFixed(1)}%`);
  assert.ok(best < 0.28 && neg < 0.3 && small < 0.7);
  assert.equal(cards[0].eq, 'x + {4|x} = k'); assert.equal(new Set(cards.map((c) => c.key)).size, N); cards.forEach((c, i) => i && assert.notEqual(c.sig, cards[i - 1].sig));
});
