// qtypes ea-2-2-a "טבלת מכפלה וסכום": node --test src/topics/equations-advanced/product-sum.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, table, head, wrong1, why1, check2, msg2, solved2, lesson, fac } from './product-sum.js';
import { fx, ev, clean } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const eqTrue = (t) => { for (const [, e] of t.matchAll(/\[\[([^\]]*=[^\]]*)\]\]/g)) { const p = e.split(' = '); for (let k = 1; k < p.length; k++) for (const x of [-2, 1, 3]) assert.equal(fx(p[0])(x) + 0, fx(p[k])(x) + 0, t); } };

test('3000 cards: the table is every pair, exactly one row sums to s, no dead row; the right row is even', () => {
  const cs = cards(7, 3000);
  const pos = {}; let one = 0, oneShare = 0, big = 0, bigShare = 0, blind = 0, skip = 0, flip = 0;
  for (const it of cs) {
    const brute = [];
    for (let d = -60; d <= 60; d++) if (d && it.c % d === 0 && d <= it.c / d) brute.push([d, it.c / d].sort((a, b) => a - b).join(','));
    assert.deepEqual(it.rows.map((p) => [...p].sort((a, b) => a - b).join(',')).sort(), [...new Set(brute)].sort(), `table ${it.c}`);
    assert.ok(it.rows.length === 4 || it.rows.length === 6, `${it.c}`);
    for (const p of it.rows) { assert.equal(p[0] * p[1], it.c); assert.notEqual(p[0], p[1]); assert.notEqual(p[0] + p[1], 0); }
    assert.equal(it.rows.filter((p) => p[0] + p[1] === it.s).length, 1);
    for (const x of [-3, 2, 5]) assert.equal(fx(it.expr)(x) + 0, fx(fac(it.m, it.n))(x) + 0);
    pos[it.ri] = (pos[it.ri] || 0) + 1;
    const has1 = (p) => Math.abs(p[0]) === 1 || Math.abs(p[1]) === 1, hasBig = (p) => Math.abs(p[0]) > 9 || Math.abs(p[1]) > 9;
    if (has1(it.rows[it.ri])) one += 1; oneShare += it.rows.filter(has1).length / it.rows.length;
    if (hasBig(it.rows[it.ri])) big += 1; bigShare += it.rows.filter(hasBig).length / it.rows.length;
    blind += 1 / it.rows.length;
    const small = it.rows.filter((p) => !hasBig(p));                       // "skip the rows with a number above 9"
    skip += small.length ? (small.some((p) => p === it.rows[it.ri]) ? 1 / small.length : 0) : 1 / it.rows.length;
    // step 2: another row of the same table
    assert.notEqual(it.s2, it.s); assert.notEqual(it.s2, 0); assert.notEqual(it.m2, it.n2); assert.equal(it.m2 * it.n2, it.c);
    if (it.flipped) flip += 1;
    for (const x of [-3, 2, 5]) assert.equal(fx(solved2(it).replace(/\[\[|\]\]/g, '').split(' = ')[0])(x) + 0, fx(fac(it.m2, it.n2))(x) + 0);
  }
  const N = cs.length;
  for (const k of Object.keys(pos)) assert.ok(pos[k] / N <= 0.4, `position ${k}: ${pos[k] / N}`);
  assert.ok(Math.abs(one / N - oneShare / N) < 0.05, `right row holds ±1 ${one / N} vs share ${oneShare / N}`);
  assert.ok(Math.abs(big / N - bigShare / N) < 0.05, `right row holds a number > 9 ${big / N} vs share ${bigShare / N}`);
  assert.ok(skip / N < blind / N + 0.03, `skip-big shortcut ${(skip / N).toFixed(3)} vs blind ${(blind / N).toFixed(3)}`);
  assert.ok(flip / N <= 0.3, `"flip step 1" wins ${flip / N}`);
  console.log(`ea-2-2-a: blind ${(blind / N * 100).toFixed(1)}%, skip-big ${(skip / N * 100).toFixed(1)}%, flip-copy ${(flip / N * 100).toFixed(1)}%, ±1 right ${(one / N * 100).toFixed(1)}% (share ${(oneShare / N * 100).toFixed(1)}%)`);
});
test('Sulaiman\'s card is dealt among the first 8', () => {
  for (let seed = 1; seed < 100; seed++) assert.ok(cards(seed, 8).some((it) => it.expr === 'x^2 - 2x - 15' && it.m === 3 && it.n === -5));
});
test('messages are true on their card; step 2 accepts both orders and refuses the step-1 pair', () => {
  for (const it of cards(8, 800)) {
    for (const o of it.opts) {
      if (o.key === it.right) continue;
      const t = wrong1(it, o.key); eqTrue(t);
      assert.equal(ev(/\[\[([^\]]*) = /.exec(t)[1]), o.pair[0] + o.pair[1]); assert.notEqual(o.pair[0] + o.pair[1], it.s);
    }
    eqTrue(why1(it)); eqTrue(solved2(it)); eqTrue(lesson(it).split(': ')[0]);
    assert.deepEqual(check2(it, [String(it.n2), String(it.m2)]).ok, [true, true]);
    assert.deepEqual(check2(it, [`+${it.m2}`, String(it.n2).replace('-', '−')]).ok, [true, true]);
    const cp = check2(it, [String(it.m), String(it.n)]);
    assert.ok(cp.ok.includes(false)); assert.match(cp.msgs[0], /זה הזוג של/);
    for (let a = -12; a <= 12; a += 5) for (let b = -12; b <= 12; b += 7) {
      const r = check2(it, [String(a), String(b)]);
      if (r.ok.every(Boolean)) continue;
      for (const m of r.msgs) { assert.ok(clean(m)); if (!/זה הזוג/.test(m)) eqTrue(m); }
    }
    assert.ok(clean(head(it)) && clean(msg2(it, 0, 1, [1, 2])));
    assert.doesNotMatch(lesson(it) + why1(it), /\]\]\./, 'no full stop right after math');
  }
});
