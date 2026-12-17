import test from 'node:test';
import assert from 'node:assert/strict';
import { SHAPES, SHAPE_KEYS, UNDER, BRICKS, exps, items, check, solvedLine, makeDeck, TEXT } from './mul-pyramid.js';

const B = BigInt;
const seeded = (s) => () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);

test('every brick is the product of the two under it (BigInt at v = 2, 3, 5)', () => {
  for (const it of items()) {
    const E = exps(it.p, it.q, it.r);
    for (const v of [2n, 3n, 5n]) for (const [top, [a, b]] of Object.entries(UNDER)) assert.equal(v ** B(E[a]) * v ** B(E[b]), v ** B(E[top]));
    assert.ok(BRICKS.every((b) => E[b] >= 1));
  }
});

test('each ask uses only bricks known before it, and the given bricks fix the pyramid', () => {
  for (const k of SHAPE_KEYS) {
    const S = SHAPES[k];
    const known = new Set(S.given);
    for (const [id, kind, x, y] of S.asks) {
      assert.ok(known.has(x) && known.has(y), `${k} ${id}`);
      if (kind === 'up') assert.deepEqual(UNDER[id], [x, y]);
      else assert.ok(UNDER[x].includes(id) && UNDER[x].includes(y) && id !== y);
      known.add(id);
    }
    assert.equal(known.size, 6);
  }
  // uniqueness: for every card, only one (p, q, r) in 1..12 gives the same given bricks
  for (const it of items().filter((_, i) => i % 7 === 0)) {
    const E = exps(it.p, it.q, it.r);
    const g = SHAPES[it.shape].given;
    let n = 0;
    for (let p = 1; p <= 12; p++) for (let q = 1; q <= 12; q++) for (let r = 1; r <= 12; r++) {
      const F = exps(p, q, r);
      if (g.every((b) => F[b] === E[b])) n++;
    }
    assert.equal(n, 1);
  }
});

test('checks: the answer is right, mistakes are counted with a message, notes are not', () => {
  for (const it of items()) {
    const E = exps(it.p, it.q, it.r);
    for (const ask of SHAPES[it.shape].asks) {
      assert.deepEqual(check(ask, E, 'x', [String(E[ask[0]])]), { ok: true });
      for (const w of [E[ask[0]] + 1, E[ask[0]] - 1, E[ask[2]] + E[ask[3]] + 7]) {
        const r = check(ask, E, 'x', [String(w)]);
        assert.ok(r.msg && !/undefined|NaN|  |\]\]\./.test(r.msg), r.msg);
        assert.equal((r.msg.match(/\[\[/g) || []).length, (r.msg.match(/\]\]/g) || []).length);
      }
      assert.ok(check(ask, E, 'x', ['']).empty);
      assert.ok(check(ask, E, 'x', ['2.5']).note);
      const s = solvedLine(ask, E, 'x');
      assert.ok(!/undefined|NaN/.test(s));
    }
  }
});

test('guessing shortcuts stay far below chance', () => {
  let big = 0, sum = 0, n = 0;
  for (const it of items()) {
    const E = exps(it.p, it.q, it.r);
    const S = SHAPES[it.shape];
    const known = S.given.map((b) => E[b]);
    for (const [id] of S.asks) {
      n++;
      if (Math.max(...known) === E[id]) big++;
      if (known.reduce((a, b) => a + b, 0) === E[id]) sum++;
      known.push(E[id]);
    }
  }
  assert.ok(big / n < 0.1, `biggest known ${big / n}`);
  assert.ok(sum / n < 0.1, `sum of known ${sum / n}`);
});

test('the deck: shapes balanced, no card twice within 10, letter never twice in a row, texts clean', () => {
  const d = makeDeck(seeded(7));
  const cnt = {};
  const seen = [];
  let last = null;
  for (let i = 0; i < 500; i++) {
    const c = d();
    cnt[c.it.shape] = (cnt[c.it.shape] || 0) + 1;
    const k = JSON.stringify(c.it);
    assert.ok(!seen.slice(-10).includes(k));
    seen.push(k);
    assert.notEqual(c.v, last); last = c.v;
    assert.equal(c.steps.length, 3);
    assert.ok(!/undefined|NaN/.test(c.qAria));
    for (const s of c.steps) assert.ok([TEXT.up, TEXT.down].includes(s.label));
  }
  for (const k of SHAPE_KEYS) assert.ok(cnt[k] >= 90 && cnt[k] <= 110, `${k} ${cnt[k]}`);
});
