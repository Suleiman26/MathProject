// qtypes ea-6-2-b "תמיד, לפעמים, אף פעם": node --test src/topics/equations-advanced/always-some.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, head, wrong1, why1, leftover, check2, solved2, lesson, OPTS } from './always-some.js';
import { fx, ev, clean } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const hits = (it) => { const L = fx(it.lt), R = fx(it.rt); const out = []; for (let x = -50; x <= 50; x++) if (L(x) === R(x)) out.push(x); return out; };

test('brute force on the SHOWN text: always / exactly one x / never', () => {
  for (const it of cards(31, 2400)) {
    const h = hits(it);
    if (it.ans === 'always') assert.equal(h.length, 101, `${it.lt} = ${it.rt}`);
    if (it.ans === 'never') assert.equal(h.length, 0, `${it.lt} = ${it.rt}`);
    if (it.ans === 'some') { assert.deepEqual(h, [it.x], `${it.lt} = ${it.rt}`); assert.ok(Number.isInteger(it.x)); }
  }
});
test('balance: answers 1/3 each, zero answers ≤ 1/3 of "some", no surface feature above 55%', () => {
  const cs = cards(32, 30000);
  for (const a of ['always', 'some', 'never']) assert.equal(cs.filter((c) => c.ans === a).length, 10000);
  const some = cs.filter((c) => c.ans === 'some');
  assert.ok(some.filter((c) => c.x === 0).length / some.length <= 1 / 3 + 0.01);
  const bracket = (s) => s.startsWith('(');
  const feats = {
    'three-term right side': (c) => !bracket(c.rt) && c.rp.every((v) => v !== 0),
    'two-term right side': (c) => !bracket(c.rt) && c.rp.filter((v) => v !== 0).length === 2,
    'both sides squares': (c) => /\^2$/.test(c.lt) && /\^2$/.test(c.rt),
    'x² + a² on the right': (c) => !bracket(c.rt) && c.rp[1] === 0 && c.rp[2] > 0,
    'x² − a² on the right': (c) => !bracket(c.rt) && c.rp[1] === 0 && c.rp[2] < 0,
    'product on the left': (c) => /\)\(/.test(c.lt),
    '+ ending trinomial on the right': (c) => !bracket(c.rt) && c.rp.every((v) => v !== 0) && c.rp[2] > 0,
    '− ending trinomial on the right': (c) => !bracket(c.rt) && c.rp.every((v) => v !== 0) && c.rp[2] < 0,
  };
  for (const [k, f] of Object.entries(feats)) {
    const sub = cs.filter(f); assert.ok(sub.length > 1000, k);
    for (const a of ['always', 'some', 'never']) { const pr = sub.filter((c) => c.ans === a).length / sub.length; assert.ok(pr <= 0.56, `${k} → ${a} ${pr.toFixed(3)}`); }
  }
});
test('messages true for their card', () => {
  for (const it of cards(33, 1500)) {
    const L0 = fx(it.lt), R0 = fx(it.rt), L = (x) => L0(x) + 0, R = (x) => R0(x) + 0;
    for (const o of OPTS.filter((x) => x.key !== it.ans)) {
      const m = wrong1(it, o.key); assert.ok(clean(m), m);
      const ce = /בהצבה של \[\[x = (-?\d+)\]\] יוצא \[\[(-?\d+) != (-?\d+)\]\]/.exec(m);
      if (ce) { const x = Number(ce[1]); assert.equal(L(x), Number(ce[2])); assert.equal(R(x), Number(ce[3])); assert.notEqual(L(x), R(x)); }
      if (it.ans === 'always') { const s = /\[\[(.*?)\]\], לכל/.exec(m)[1]; for (const x of [-4, 1, 6]) assert.equal(fx(s)(x) + 0, L(x)); }
    }
    const lo = leftover(it);
    if (it.ans === 'some') { const m = /^(\d*)x = (-?\d+)$/.exec(lo); assert.ok(m, lo); const u = Number(m[1] || 1); assert.ok(u > 0); assert.equal(Number(m[2]) / u, it.x); }
    if (it.ans === 'never') { const [a, b] = lo.split(' = ').map(Number); assert.notEqual(a, b); assert.equal(a, it.lp[2]); assert.equal(b, it.rp[2]); }
    for (const s of [head(it), why1(it), lesson(it)]) assert.ok(clean(s), s);
    if (it.ans === 'some') {
      assert.deepEqual(check2(it, [String(it.x).replace('-', '−')]).ok, [true]);
      assert.ok(check2(it, ['']).empty); assert.ok(check2(it, ['abc']).note);
      assert.match(check2(it, ['0.5']).msgs[0], /הציבו ובדקו/);
      for (const v of [it.x + 1, it.x - 3, 7]) if (v !== it.x) {
        const m = /\[\[x = (-?\d+)\]\] יוצא \[\[(-?\d+) != (-?\d+)\]\]/.exec(check2(it, [String(v)]).msgs[0]);
        assert.equal(L(v), Number(m[2])); assert.equal(R(v), Number(m[3])); assert.notEqual(L(v), R(v));
      }
      const s2 = /\[\[x = (-?\d+)\]\]: בשני האגפים יוצא \[\[(-?\d+)\]\]/.exec(solved2(it)); assert.equal(L(it.x), Number(s2[2])); assert.equal(R(it.x), Number(s2[2]));
    }
    assert.ok(ev('1') === 1);
  }
});
