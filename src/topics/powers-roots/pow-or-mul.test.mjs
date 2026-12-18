// node --test src/topics/powers-roots/pow-or-mul.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, BASES, powQ, mulQ, powE, mulE, powSolved, mulSolved, checkPow, checkMul, lesson, makeDeck } from './pow-or-mul.js';
import { evaluate, eqQ, toQ, cleanText, seeded } from './pow-eval.mjs';

const at = (v, x) => (/^\d+$/.test(v) ? {} : { [v]: x });
const val = (v, x, e) => toQ((/^\d+$/.test(v) ? BigInt(v) : BigInt(x)) ** BigInt(e));
test('the SHOWN exercises equal v^(answer) at v = 2, 3, 5 (exact), every solved piece too', () => {
  for (const it of ITEMS) for (const v of BASES) for (const x of [2, 3, 5]) {
    assert.ok(eqQ(evaluate(powQ(it, v), at(v, x)), val(v, x, powE(it))), powQ(it, v));
    assert.ok(eqQ(evaluate(mulQ(it, v), at(v, x)), val(v, x, mulE(it))), mulQ(it, v));
    for (const p of powSolved(it, v).split(' = ')) assert.ok(eqQ(evaluate(p, at(v, x)), val(v, x, powE(it))), p);
    for (const p of mulSolved(it, v).split(' = ')) assert.ok(eqQ(evaluate(p, at(v, x)), val(v, x, mulE(it))), p);
  }
});
test('right answers ok; the swapped law and near misses are counted, clean messages', () => {
  for (const it of ITEMS) for (const v of ['x', '2']) {
    assert.deepEqual(checkPow(it, v, [String(powE(it))]), { ok: true });
    assert.deepEqual(checkMul(it, v, [String(mulE(it))]), { ok: true });
    for (const e of [it.m + it.n, powE(it) + 1, powE(it) - 1]) if (e !== powE(it)) { const r = checkPow(it, v, [String(e)]); assert.ok(r.msg); cleanText(assert, r.msg); }
    for (const e of [it.m * (it.twin ? it.m : it.n), mulE(it) + 1]) if (e !== mulE(it)) { const r = checkMul(it, v, [String(e)]); assert.ok(r.msg); cleanText(assert, r.msg); }
    cleanText(assert, lesson(it, v)); cleanText(assert, powSolved(it, v)); cleanText(assert, mulSolved(it, v));
    if (!it.twin) assert.notEqual(powE(it), mulE(it)); else assert.equal(powE(it), mulE(it));
  }
});
test('one law for both ("always multiply" / "always add") never solves a card; twins ~20%; deck rules', () => {
  const d = makeDeck(seeded(9)); const N = 5000; let mulAll = 0, addAll = 0, pf = 0, tw = 0; let pv = null; const last = [];
  for (let i = 0; i < N; i++) {
    const c = d(); const { it } = c; const b = it.twin ? it.m : it.n;
    if (it.m * it.n === powE(it) && it.m * b === mulE(it)) mulAll++;
    if (it.m + it.n === powE(it) && it.m + b === mulE(it)) addAll++;
    if (c.powFirst) pf++; if (it.twin) tw++;
    assert.notEqual(c.v, pv); pv = c.v; assert.ok(!last.includes(it)); last.push(it); if (last.length > 10) last.shift();
  }
  assert.ok(mulAll === 0 && addAll === 0, `${mulAll / N} ${addAll / N}`);
  assert.ok(Math.abs(tw / N - 0.2) < 0.03, String(tw / N));
  assert.ok(Math.abs(pf / N - 0.5) < 0.03);
  console.log(`pow-or-mul: always-multiply ${(mulAll / N).toFixed(3)} always-add ${(addAll / N).toFixed(3)}`);
});

test('review fix: (x³)² is "a product of 2 factors x³", never "x³ times itself 2 times"', () => {
  for (const it of ITEMS) { const m = checkPow(it, 'x', [String(it.m + it.n)]).msg; if (m) assert.ok(!/כפול עצמו/.test(m), m); }
});
