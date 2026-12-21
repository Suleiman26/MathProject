// qtypes ea-5-1-a "לפעמים אין": node --test src/topics/equations-advanced/no-root.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, make, TEXT, check1, solved1, check2, msg2, solved2, OPTS3, reason3, check4, solved4, lesson } from './no-root.js';
import { fx, lintW, pieces } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };

test('3000 cards: the quadratic, the number under the root and the count re-derived from the SHOWN equation', () => {
  const cs = cards(81, 3000), n = cs.length, cnt = { NONE: 0, ONE: 0, TWO: 0, pos: 0, posNone: 0, two: 0 };
  let last = '';
  for (const it of cs) {
    assert.notEqual(it.sig, last); last = it.sig;
    const [L, R] = it.eq.split(' = ').map(fx), q = fx(it.quad);
    for (const x of [-7, -2, 1, 3, 10]) assert.ok(Math.abs(q(x) - (L(x) - R(x)) * x) < 1e-9, it.eq);
    const C = q(0), B = q(1) - 1 - C, D = B * B - 4 * C;
    assert.equal(D, it.D); assert.ok(B !== 0 && C !== 0);
    const kind = D < 0 ? 'NONE' : D === 0 ? 'ONE' : 'TWO'; assert.equal(kind, it.kind); cnt[kind] += 1;
    assert.equal(OPTS3.filter((o) => o.key === kind).length, 1); assert.equal(it.roots.length, { NONE: 0, ONE: 1, TWO: 2 }[kind]);
    for (const v of it.roots) assert.ok(Number.isInteger(v) && v !== 0 && Math.abs(L(v) - R(v)) < 1e-9);
    if (C > 0) { cnt.pos += 1; if (kind === 'NONE') cnt.posNone += 1; } if (kind === 'TWO' && C > 0) cnt.two += 1;
    assert.ok(check1(it, [String(B), String(C)]).ok.every(Boolean));
    for (const [va, vb] of [[-B, C], [B, -C], [B, 0], [C, B], [C, -B], [B + 1, C], [0, 0]]) { if (va === B && vb === C) continue; const r = check1(it, [String(va), String(vb)]); assert.ok(r.msgs.length >= 1); for (const m of r.msgs) assert.deepEqual(lintW(m), [], m); }
    assert.ok(check2(it, [String(D)]).ok[0]);
    for (const v of [B * B + 4 * C, -B * B - 4 * C, B * B, -D, 0, 1.5]) {
      if (v === D) continue; const [m] = check2(it, [String(v)]).msgs; assert.deepEqual(lintW(m), [], m);
      if (/ריבוע/.test(m)) assert.ok(B < 0, it.eq); if (/לא מוסיפים/.test(m)) assert.ok(C > 0); if (/כאן \[\[c\]\] שלילי/.test(m)) assert.ok(C < 0);
      if (/a = 1/.test(m)) assert.deepEqual(pieces(m), ['a = 1', `b = ${B}`, `c = ${C}`]);
      assert.ok(!pieces(m).includes(String(D)));
    }
    if (kind !== 'NONE') {
      assert.ok(check4(it, it.roots.map(String).reverse()).ok.every(Boolean));
      for (const v of [-it.roots[0], 11, B]) { if (it.roots.includes(v)) continue; const t = it.roots.map(String); t[0] = String(v); const [m] = check4(it, t).msgs; assert.deepEqual(lintW(m), [], m); assert.equal(Number(pieces(m)[1]), q(v)); }
      assert.deepEqual(lintW(solved4(it)), []);
    }
    for (const t of [`[[${it.eq}]]`, solved1(it), solved2(it), reason3(it), lesson(it)]) assert.deepEqual(lintW(t, 20), [], t);
  }
  for (const t of Object.values(TEXT)) { assert.deepEqual(lintW(t), [], t); assert.doesNotMatch(t, /דיסקרימיננטה/); }
  const pc = (v, d = n) => Math.round((100 * v) / d), none = new Set(), r = seeded(9); for (let i = 0; i < 20000; i++) none.add(make(r, 'NONE').sig);
  console.log(`  ea-5-1-a: none ${pc(cnt.NONE)}%, one ${pc(cnt.ONE)}%, two ${pc(cnt.TWO)}%; "plus → none" right on ${pc(cnt.posNone, cnt.pos)}% of the plus cards; NONE cards ${none.size}`);
  assert.equal(none.size, 100); assert.ok(Math.abs(cnt.NONE / n - 0.5) < 0.03 && Math.abs(cnt.two / cnt.TWO - 0.5) < 0.06);
  assert.match(msg2({ a: 4, b: 1, A: -1, B: 4 }, -17), /ריבוע/); assert.doesNotMatch(msg2({ a: 4, b: -1, A: 1, B: 4 }, -17), /ריבוע/);
});
test('his own card is dealt early', () => { for (let s = 1; s < 60; s++) assert.ok(cards(s, 8).some((it) => it.eq === 'x + {4|x} = 1' && it.D === -15)); });
