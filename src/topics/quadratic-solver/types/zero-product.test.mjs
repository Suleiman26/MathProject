// qtypes qs-2-1-c "מכפלה ואפס": node --test src/topics/quadratic-solver/types/zero-product.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, OPTS, checkRead, solvedRead, extraRead, maya, why, lesson } from './zero-product.js';
import { deal, okText, fx, pieces, nums, scan, share, near, noRepeat, keysUnique, fixedDealt, srt, sidesOf, pct } from './qs-testkit.mjs';

const cs = deal(makeDeck, 31, 4500), read = cs.filter((c) => c.kind === 'READ'), chk = cs.filter((c) => c.kind !== 'READ');
test('READ: roots by scan of the shown equation, messages only for a number that is not a root', () => {
  for (const it of read) {
    assert.deepEqual(scan(it.eq), srt(it.roots), it.eq); okText(`[[${it.eq}]]`); okText(solvedRead(it)); okText(lesson(it), true);
    assert.ok(checkRead(it, it.roots.map(String)).ok.every(Boolean));
    const [L] = sidesOf(it.eq);
    for (let v = -25; v <= 25; v++) {
      if (it.roots.includes(v)) { assert.equal(extraRead(it, v), null); continue; }
      const t = checkRead(it, [String(v), String(it.roots[1])]).msgs[0]; okText(t, true);
      if (/בדקו את הסימן/.test(t)) assert.ok(it.fs.some(([m, q]) => v === q / m) && it.roots.includes(-v), t);
      else if (/ונשאר לחלק/.test(t)) { const [e, m] = pieces(t); const [l, r] = sidesOf(e); assert.equal(r(0), v); assert.equal(l(1), Number(m)); assert.ok(it.roots.includes(v / Number(m))); }
      else assert.deepEqual(nums(t), [v, L(v), 0]);
    }
  }
});
test('CHECK: how many of Maya\'s numbers fit, by the shown equation; one right option; why recomputed', () => {
  for (const it of chk) {
    const [L, R] = sidesOf(it.eq), ms = pieces(maya(it)).map((p) => Number(p.slice(4)));
    assert.notEqual(ms[0], ms[1]); const n = ms.filter((x) => L(x) === R(x)).length;
    assert.equal(n, it.count); assert.equal(OPTS.filter((o) => o.key === n).length, 1);
    okText(why(it), true); okText(maya(it), true); okText(lesson(it), true); okText(`[[${it.eq}]]`);
    assert.deepEqual(nums(why(it)), [ms[0], L(ms[0]) + 0, ms[1], L(ms[1]) + 0, R(0)]);
    if (it.kind === 'SIGN') { const [e, , r] = pieces(lesson(it)); assert.equal(fx(e)(Number(r.slice(4))) + 0, 0); assert.equal(L(Number(r.slice(4))) + 0, 0); }
    if (['NONE', 'LUCK', 'BOTHN'].includes(it.kind)) assert.ok(it.N >= 6 && it.N <= 30);
  }
  near(share(cs, (c) => c.kind === 'READ'), 1 / 3);
  for (const k of [0, 1, 2]) near(share(chk, (c) => c.count === k), 1 / 3, 0.03, k);
  const rule = share(chk, (c) => c.count === (c.N === 0 ? 2 : 0));
  console.log(`  qs-2-1-c CHECK: blind 33%, "0 → both, else none" ${pct(rule)}`); assert.ok(rule < 0.54);
  noRepeat(cs); keysUnique(cs);
  fixedDealt(makeDeck, (c) => c.eq === '(x + 2)(x - 5) = 0'); fixedDealt(makeDeck, (c) => c.eq === 'x(x - 3) = 10' && c.maya.join() === '10,13');
});
