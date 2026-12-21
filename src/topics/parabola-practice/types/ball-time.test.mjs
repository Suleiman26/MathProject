// node --test src/topics/parabola-practice/types/ball-time.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, TEXT, head, formula, question, tidy, check1, msgB, msgC, solved1, check2, solved2, opts3, wrong3, why3 } from './ball-time.js';
import { rng } from './pp-kit.js';
import { lint, lintRes, near } from './pp-5.testkit.mjs';

const N = 4000, r = rng(812);
const cards = Array.from({ length: N }, (_, i) => make(r, `b${i}`));
const share = (f) => cards.filter(f).length / N;
const h = (it, t) => -5 * t * t + it.h1 * t + it.h0;

test('cards: the two times are the solutions of h = H; the right option by the meaning of the question', () => {
  for (const it of cards) {
    const [p, q] = it.roots;
    assert.equal(h(it, p), it.H); assert.equal(h(it, q), it.H); assert.ok(p < q);
    assert.equal(it.h1, -5 * it.b); assert.equal(it.H - it.h0, 5 * it.c);
    if (it.kind === 'L') { assert.ok(p < 0 && q > 0 && it.H === 0 && it.h0 > 0 && it.h0 <= 50); assert.equal(it.right, 'late'); }
    else {
      assert.ok(p > 0 && it.h0 === 0 && it.H >= 10);
      assert.ok(h(it, p + 0.01) > it.H && h(it, q + 0.01) < it.H);          // up at p, down at q
      assert.ok(it.h1 * it.h1 / 20 <= 45, 'top of the flight');
      assert.equal(it.right, { U: 'early', D: 'late', B: 'both' }[it.kind]);
    }
    assert.deepEqual(check1(it, [String(it.b), String(it.c)]), { ok: [true, true], msgs: [] });
    assert.deepEqual(check2(it, [String(q), String(p)]).ok, [true, true]);
  }
});
test('kinds 40/35/10/15; "always the bigger" 50%, "always the first" 35%', () => {
  near(share((it) => it.kind === 'L'), 0.4); near(share((it) => it.kind === 'U'), 0.35); near(share((it) => it.kind === 'D'), 0.1); near(share((it) => it.kind === 'B'), 0.15);
  const big = share((it) => it.right === 'late'); near(big, 0.5); assert.ok(big <= 0.55);
  console.log('  8-1-c: always bigger', big.toFixed(3), '| always first', share((it) => it.right === 'early').toFixed(3));
});
test('messages of steps 1 and 2: true for the card', () => {
  for (const it of cards) {
    const { b, c } = it;
    for (const t of [-b, 5 * b, -5 * b, b + 2, 0]) if (t !== b) {
      const m = msgB(it, t); lint(m, { msg: true });
      if (/הופך/.test(m)) assert.equal(t, -b); if (/גם את המקדם/.test(m)) assert.equal(Math.abs(t), 5 * Math.abs(b));
    }
    for (const t of [-c, 5 * c, -5 * c, c + 2, 0]) if (t !== c) {
      const m = msgC(it, t); lint(m, { msg: true });
      if (/אותו מעבירים/.test(m)) assert.ok(it.H > 0 && t === 0);
      if (/הופך/.test(m)) assert.equal(t, -c);
    }
    lintRes(check1(it, [String(-5 * b), String(c === 1 ? 2 : 0)])); lintRes(check1(it, ['', '3'])); lintRes(check2(it, ['', '3']));
    const [p, q] = it.roots;
    for (const v of [[p, p], [-p, q], [p, -q], [0, 0], [p + 0.5, 7], [q, q], [-p, -q]]) {
      const res = check2(it, v.map(String)); lintRes(res);
      for (const m of res.msgs || []) { const g = /t = (-?[\d.]+)\]\] באגף שמאל מקבלים \[\[(-?[\d.]+)\]\]/.exec(m); if (g) { const t = Number(g[1]); assert.ok(Math.abs(t * t + b * t + c - Number(g[2])) < 1e-3 && Number(g[2]) !== 0, m); } }
    }
  }
});
test('step 3: every wrong option has its own true line; texts', () => {
  for (const it of cards) {
    const o = opts3(it); assert.equal(o.filter((x) => x.key === it.right).length, 1); assert.equal(new Set(o.map((x) => x.text)).size, 3);
    for (const x of o) if (x.key !== it.right) lint(wrong3(it, x.key), { msg: true });
    for (const s of [head(it), formula(it), question(it), solved1(it), solved2(it), why3(it), ...Object.values(TEXT)]) lint(s, { max: 20 });
  }
});
test('fixed card: his ball', () => {
  const d = makeDeck(rng(5)); const f = Array.from({ length: 8 }, () => d()).find((c) => c.key.startsWith('fixed'));
  assert.equal(formula(f), '[[h = -5t^2 + 10t + 15]]'); assert.equal(tidy(f), 't^2 - 2t - 3 = 0'); assert.deepEqual(f.roots, [-1, 3]); assert.equal(f.right, 'late');
});
