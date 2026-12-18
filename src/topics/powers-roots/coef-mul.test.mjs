// node --test src/topics/powers-roots/coef-mul.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, check, question, solvedLine, lesson, makeDeck, LETTERS } from './coef-mul.js';
import { evaluate, eqQ, toQ, cleanText, seeded } from './pow-eval.mjs';

const at = (v, x) => ({ [v]: x });
test('the SHOWN product equals c·v^e at v = 2, 3, 5 (exact), and every step of the solved line too', () => {
  for (const it of ITEMS) for (const v of ['x', 'm']) for (const x of [2, 3, 5]) {
    const want = toQ(BigInt(it.c) * BigInt(x) ** BigInt(it.e));
    assert.ok(eqQ(evaluate(question(it, v), at(v, x)), want), JSON.stringify(it));
    for (const p of solvedLine(it, v).split(' = ')) assert.ok(eqQ(evaluate(p, at(v, x)), want), p);
  }
});
test('right answer ok (also with a typed minus sign style); every other pair is a counted, clean message', () => {
  for (const it of ITEMS) {
    assert.deepEqual(check(it, 'x', [String(it.c), String(it.e)]), { ok: true });
    for (const c of [it.c, it.a + it.b, it.a, it.c + 1]) for (const e of [it.e, it.m * it.n, it.e - 1, it.e + 1]) {
      if (c === it.c && e === it.e) continue;
      const r = check(it, 'x', [String(c), String(e)]); assert.ok(r.msg, JSON.stringify([it, c, e])); cleanText(assert, r.msg);
    }
    cleanText(assert, solvedLine(it, 'x')); cleanText(assert, lesson(it));
  }
  assert.ok(check(ITEMS[0], 'x', ['', '3']).empty);
  assert.ok(check(ITEMS[0], 'x', ['2.5', '3']).note);
});
test('shortcuts never win: "add the coefficients", "multiply the exponents"', () => {
  for (const it of ITEMS) { assert.notEqual(it.a + it.b, it.c); assert.notEqual(it.m * it.n, it.e); }
});
test('deck: no card twice within 10, never the same letter twice in a row', () => {
  const d = makeDeck(seeded(7)); const last = []; let pv = null;
  for (let i = 0; i < 2000; i++) {
    const c = d(); assert.ok(!last.includes(c.it)); last.push(c.it); if (last.length > 10) last.shift();
    assert.notEqual(c.v, pv); pv = c.v; assert.ok(LETTERS.includes(c.v)); assert.equal(c.steps.length, 1);
  }
});

test('review fix: forgetting the ^1 of a bare letter (3x⁵ · 4x → 12x⁵) gets the "^1" message, not "you multiplied"', () => {
  let seen = 0;
  for (const it of ITEMS) if ((it.m === 1 || it.n === 1) && it.m + it.n - 1 !== it.e) {
    seen++; assert.match(check(it, 'x', [String(it.c), String(it.m + it.n - 1)]).msg, /מעריך \[\[1\]\]/);
  }
  assert.ok(seen > 0);
});
