// node --test src/topics/powers-roots/neg-coef.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, check, question, solvedLine, makeDeck, lesson, M2_SHARE } from './neg-coef.js';

const clean = (s) => { assert.ok(!/undefined|NaN|null/.test(s), s); assert.ok(!/ {2}/.test(s), s); assert.equal((s.match(/\[\[/g) || []).length, (s.match(/\]\]/g) || []).length, s); };
test('independent numeric check at x = 2 and x = 3: (k x^a)^-m · c x^b = r x^e', () => {
  for (const it of ITEMS) for (const x of [2, 3]) {
    const lhs = (1 / (it.k * x ** it.a) ** it.m) * it.c * x ** it.b;
    const rhs = it.r * x ** it.e;
    assert.ok(Math.abs(lhs - rhs) / rhs < 1e-12, JSON.stringify(it));
  }
});
test('right answer ok; every other pair gets a counted message', () => {
  for (const it of ITEMS) {
    assert.deepEqual(check(it, 'x', String(it.r), String(it.e)), { ok: true });
    for (const c of [it.c * it.km, it.c, -it.r, it.r + 1, it.r]) for (const e of [it.e, it.b + it.a * it.m, it.b - it.a - it.m, it.e + 1]) {
      if (c === it.r && e === it.e) continue;
      const m = check(it, 'x', String(c), String(e)); assert.ok(m.msg, JSON.stringify([it, c, e])); clean(m.msg);
    }
    clean(solvedLine(it, 'x')); clean(question(it, 'x')); clean(lesson(it, 'x'));
  }
});
test('the coefficient really is hit by the exponent: "ignore k" and "multiply by k^m" are never right', () => {
  for (const it of ITEMS) { assert.notEqual(it.c, it.r); assert.notEqual(it.c * it.km, it.r); }
  let r = 11; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  const d = makeDeck(rnd); let m2 = 0;
  for (let i = 0; i < 3000; i++) if (d().it.m === 2) m2++;
  assert.ok(Math.abs(m2 / 3000 - M2_SHARE) < 0.03);
  assert.ok(check(ITEMS[0], 'x', '', '1').empty); assert.ok(check(ITEMS[0], 'x', 'a', '1').note);
});
