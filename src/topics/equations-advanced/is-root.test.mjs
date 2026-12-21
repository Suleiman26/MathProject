// qtypes ea-5-3-c "פתרון או לא?": node --test src/topics/equations-advanced/is-root.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, cardsAll, TEXT, OPTS, ask, right, reason, lesson } from './is-root.js';
import { fx, lintW, pieces } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };

test('3000 cards: every number is judged by the SHOWN equation, "not" is never a root, 0 or −q', () => {
  const cs = cards(51, 3000), n = cs.length, cnt = { S: 0, N: 0, F: 0 }, last4 = { S: 0, N: 0, F: 0 }, mix = {}, seen = new Set(); let minus = 0, nots = 0;
  assert.equal(cardsAll().length, 736);
  for (const it of cs) {
    seen.add(it.sig);
    const [L, R] = it.eq.split(' = ').map(fx), dens = [...it.eq.matchAll(/\|([^}]*)\}/g)].map((m) => fx(m[1]));
    assert.equal(new Set(it.nums).size, 4); assert.equal(it.nums.length, TEXT.labels.length);
    const roots = []; for (let x = -60; x <= 60; x++) if (dens.every((d) => d(x) !== 0) && Math.abs(L(x) - R(x)) < 1e-9) roots.push(x);
    assert.deepEqual(roots, it.roots);
    const ks = it.nums.map((v) => {
      const k = dens.some((d) => d(v) === 0) ? 'F' : Math.abs(L(v) - R(v)) < 1e-9 ? 'S' : 'N';
      assert.equal(right(it, v), k, `${it.eq} ${v}`); cnt[k] += 1;
      const t = reason(it, v), p = pieces(t); assert.deepEqual(lintW(t), [], t);
      if (k === 'S') { const [a, b] = p[0].split(' = '); assert.ok(Math.abs(fx(a)(0) - fx(b)(0)) < 1e-9 && fx(b)(0) === R(0) && Math.abs(fx(a)(0) - L(v)) < 1e-9, t); }
      if (k === 'N') { assert.ok(Math.abs(fx(p[0])(0) - L(v)) < 1e-9, t); assert.notEqual(p[0], p[1]); nots += 1; if (it.roots.includes(-v)) minus += 1; }
      if (k === 'F') assert.equal(fx(p[0])(v), 0);
      assert.deepEqual(lintW(ask(v)), []);
      return k;
    });
    assert.ok(it.nums.filter((v, i) => ks[i] === 'N' && it.roots.includes(-v)).length <= 1, it.nums.join());
    last4[ks[3]] += 1; const m = [...ks].sort().join(''); mix[m] = (mix[m] || 0) + 1;
    for (const t of [`[[${it.eq}]]`, lesson(it)]) assert.deepEqual(lintW(t, 22), [], t);
  }
  for (const o of OPTS) assert.deepEqual(lintW(o.text), []);
  const pc = (v, d = 4 * n) => Math.round((1000 * v) / d) / 10;
  console.log(`  ea-5-3-c: solution ${pc(cnt.S)}%, not ${pc(cnt.N)}%, forbidden ${pc(cnt.F)}%; the 4th ${pc(last4.S, n)}/${pc(last4.N, n)}/${pc(last4.F, n)}%; mixes ${JSON.stringify(mix)}; "not" = −root ${pc(minus, nots)}%; cards ${seen.size}`);
  assert.ok(Math.abs(cnt.S / (4 * n) - 0.375) < 0.02 && Math.abs(cnt.F / (4 * n) - 0.3125) < 0.02);
});
test('his own card is dealt early', () => {
  for (let s = 1; s < 60; s++) assert.ok(cards(s, 8).some((it) => it.eq === '{6|x} + {6|x + 3} = 3' && it.nums.join() === '3,-2,-3,6'));
});
