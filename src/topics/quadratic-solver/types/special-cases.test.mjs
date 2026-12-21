// qtypes qs-3-1-a "המקרים המיוחדים": node --test src/topics/quadratic-solver/types/special-cases.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TEXT, solved1, why2, check3, solved3, opts3, wrong3, why3, lesson } from './special-cases.js';
import { deal, okText, fx, pieces, nums, share, near, noRepeat, keysUnique, fixedDealt, sidesOf, pct } from './qs-testkit.mjs';
import { parseEquation, checkGoal, applyOp, readOperand, resultOf } from '../../../components/eqbox/eq-core.js';
import { eqSolved } from '../../../components/geo/steps-core.js';

const cs = deal(makeDeck, 131, 4000);
test('answers from the SHOWN equation; kinds; fixed cards; texts', () => {
  for (const it of cs) {
    const [L, R] = sidesOf(it.eq), k = L(0) - R(0), a = L(1) - R(1) - k, n = -k / a;
    assert.equal(it.a, a); assert.equal(it.n, n === 0 ? 0 : n); assert.equal(it.count, n < 0 ? 0 : n === 0 ? 1 : 2); assert.ok(!/^x\^2 = /.test(it.eq), it.eq);
    assert.equal(Number(pieces(solved1(it))[0].slice(6)), it.n);
    if (it.kind === 'TWO') { assert.ok(Number.isInteger(Math.sqrt(n))); assert.ok(check3(it, [String(-Math.sqrt(n)), String(Math.sqrt(n))]).ok.every(Boolean)); okText(solved3(it)); }
    if (it.kind === 'ROOT') {
      assert.ok(!Number.isInteger(Math.sqrt(n))); const o = opts3(it); assert.deepEqual(o.map((x) => x.key).sort(), ['HALF', 'ROOT', 'SQ']); o.forEach((x) => okText(x.text));
      assert.equal(o.filter((x) => { const m = /x = (√?)([\d.]+)/.exec(x.text); return Math.abs((m[1] ? Number(m[2]) : Number(m[2]) ** 2) - n) < 1e-9; }).length, 1);
      for (const s of ['HALF', 'SQ']) { const t = wrong3(it, s), [v, sq, w] = nums(t); okText(t, true); assert.equal(v * v, sq); assert.equal(w, n); assert.notEqual(sq, n); assert.ok(o.find((x) => x.key === s).text.includes(`x = ${v}]`)); }
      okText(why3(it), true);
    }
    for (const t of [`[[${it.eq}]]`, solved1(it), why2(it), lesson(it), TEXT.ask1]) okText(t); okText(why2(it), true); okText(lesson(it), true);
    assert.ok(it.t === 0 || !why2(it).includes(String(it.t)), 'step 2 does not print the solutions');
  }
  for (const k of ['TWO', 'ROOT', 'NONE', 'ZERO']) near(share(cs, (c) => c.kind === k), 0.25); noRepeat(cs); keysUnique(cs);
  for (const e of ['2x^2 - 18 = 0', 'x^2 + 16 = 0', 'x^2 - 7 = 0']) fixedDealt(makeDeck, (c) => c.eq === e);
  const ro = cs.filter((c) => c.kind === 'ROOT'), first = [0, 1, 2].map((i) => share(ro, (c) => opts3(c)[i].key === 'ROOT'));
  console.log(`  qs-3-1-a: ${new Set(cs.map((c) => c.sig)).size} cards; step 2 blind 50%; step 3 root at place 1/2/3: ${first.map(pct).join(' ')}`); first.forEach((x) => assert.ok(x < 0.45));
});
test('step 3 messages are true for the typed numbers', () => {
  for (const it of cs.filter((c) => c.kind === 'TWO').slice(0, 600)) {
    const [L, R] = sidesOf(it.eq);
    for (const v of [it.n, it.n / 2, it.t + 1, 0, 1, 2.5, 5000]) {
      if (Math.abs(v) === it.t) continue; const [t] = check3(it, [String(it.t), String(v)]).msgs; okText(t, true);
      if (/זה הערך של/.test(t)) assert.equal(v, it.n); if (/חצי/.test(t)) assert.equal(v * 2, it.n); if (/^בהצבה/.test(t)) assert.deepEqual(nums(t), [v, L(v), R(v)]);
    }
  }
});
test('the shared tool: not solved when it opens; whole moves only; it ends at x² = n and EqStep accepts it', () => {
  const seen = new Set();
  for (const it of cs) {
    if (seen.has(it.sig)) continue; seen.add(it.sig);
    let { eq } = parseEquation(it.box); assert.ok(eq, it.box); assert.equal(checkGoal(eq, 'square'), null, it.eq);
    const run = (op, n) => { const k = readOperand(op, String(n), null, false, { whole: true }); assert.ok(!k.err, k.msg); const r = applyOp(eq, op, k, { whole: true }); assert.ok(!r.err, `${it.eq} ${op}${n}: ${r.msg}`); eq = r.eq; };
    if (it.left) run(it.n > 0 ? '+' : '−', Math.abs(it.a * it.n));
    if (it.a !== 1) run('÷', it.a);
    const g = checkGoal(eq, 'square'); assert.ok(g, it.eq); assert.ok(eqSolved(resultOf(g), it.n), it.eq);
  }
});
