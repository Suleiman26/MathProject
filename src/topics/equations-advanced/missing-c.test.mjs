// qtypes ea-7-2-b "מצאו את המספר שבאגף ימין": node --test src/topics/equations-advanced/missing-c.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, CARDS, TEXT, check1, msg1, solved1, check2, msgs2, solved2, check3, msg3, solved3, lesson, Q } from './missing-c.js';
import { fx, lint, pieces } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const XS = [-3, -1, 2, 5, 7];
// a number as a token of a text (not an exponent, not part of a longer number)
const hasNum = (t, v) => new RegExp(`(?<![\\d.^])${String(v).replace('-', '\\-')}(?![\\d.])`).test(String(t).replace(/-(?=\d)/g, '-'));

test('2000 cards: x1 and x2 solve the SHOWN equation, the step-2 quadratic has exactly them, Fable MUST, 3:1, fixed card', () => {
  assert.equal(CARDS.length, 46);
  const cs = cards(51, 2000); let pos = 0;
  for (const it of cs) {
    const L = fx(it.eq.split(' = ')[0]);
    for (const v of [it.x1, it.x2]) assert.ok(Math.abs(L(v) - it.c) < 1e-9, it.eq);
    assert.ok(Number.isInteger(it.c) && it.c !== 0 && it.x1 !== it.x2 && it.x2 !== 0);
    // the quadratic = x·(left − c) at 5 points; its integer roots in −60..60 are exactly {x1, x2}
    for (const x of XS) assert.ok(Math.abs((L(x) - it.c) * x - fx(it.quad)(x)) < 1e-9);
    const roots = []; for (let x = -60; x <= 60; x++) if (Q(it, x) === 0) roots.push(x);
    assert.deepEqual(roots, [it.x1, it.x2].sort((p, q) => p - q));
    if (it.x1 > 0) pos += 1;
    if (!it.key.startsWith('fixed')) {
      assert.ok(Math.abs(it.x1) !== 1 && it.x2 !== it.c && it.x2 !== it.a * it.a, it.sig);
      // step 3's number is not printed in step 1 or step 2 (head, solved lines, the line above step 2)
      for (const t of [`[[${it.eq}]]`, TEXT.given(it.x1), solved1(it), solved2(it), TEXT.line2]) assert.ok(!hasNum(t, it.x2), `${t} | ${it.x2}`);
    }
    assert.ok(check1(it, [`+${it.c}`]).ok[0] && check2(it, [String(it.A), String(it.B)]).ok.every(Boolean) && check3(it, [String(it.x2)]).ok[0]);
    for (const t of [`[[${it.eq}]]`, TEXT.given(it.x1), TEXT.ask, TEXT.line2, solved1(it), solved2(it), solved3(it), lesson(it)]) assert.deepEqual(lint(t), [], t);
    const lp = pieces(lesson(it)); const [l, r] = lp[1].split(' = ');
    for (const x of XS) assert.ok(Math.abs(fx(l)(x) - fx(r)(x)) < 1e-9, lp[1]);
  }
  assert.ok(Math.abs(pos / 2000 - 0.75) < 0.03, String(pos));
  assert.ok(cs.filter((it) => Math.abs(it.x2) === 1).length / 2000 < 0.3);
  for (let seed = 1; seed < 80; seed++) assert.ok(cards(seed, 8).some((it) => it.a === 3 && it.x1 === 1 && it.c === 16 && it.x2 === 9));
});

test('messages: true for their card, every value ≠ right; shortcuts measured', () => {
  let n = 0, prod = 0, sumr = 0, one = 0;
  for (const it of cards(52, 1500)) {
    n += 1;
    for (let v = -70; v <= 70; v++) if (v !== it.c) { const t = msg1(it, v); assert.deepEqual(lint(t), [], t); if (/המונה בלבד/.test(t)) { assert.equal(v, (it.x1 + it.a) ** 2); assert.ok(t.includes(`[[${it.x1}]]`)); } if (/לסימן/.test(t)) assert.equal(v, -it.c); }
    for (let va = -40; va <= 40; va += 1) for (const vb of [it.B, it.B + 2, it.a * it.a - it.c, 2 * it.a]) {
      if (va === it.A && vb === it.B) continue;
      const ms = msgs2(it, va, vb); assert.ok(ms.length >= 1);
      for (const t of ms) assert.deepEqual(lint(t), [], t);
      if (ms.some((t) => /נכפל/.test(t))) assert.equal(va, 2 * it.a);
      if (ms.includes(TEXT.free)) assert.equal(vb, 2 * it.a);
    }
    for (let v = -40; v <= 40; v++) if (v !== it.x2) {
      const t = msg3(it, v); assert.deepEqual(lint(t), [], t);
      if (/בהצבה/.test(t)) assert.equal(Number(pieces(t)[2]), Q(it, v));
    }
    assert.match(check3(it, [String(it.x1)]).msgs[0], /כבר נתון/);
    // the math itself (not taught shortcuts): product and sum of the roots; how often x2 = ±1
    if (it.a * it.a / it.x1 === it.x2) prod += 1;
    if (it.c - 2 * it.a - it.x1 === it.x2) sumr += 1;
    if (Math.abs(it.x2) === 1) one += 1;
  }
  for (const [a, x1] of [[-6, 4], [6, -9]]) { const it = cards(1, 1)[0]; Object.assign(it, { a, x1, c: (x1 + a) ** 2 / x1 }); it.A = 2 * a - it.c; it.B = a * a; for (const t of msgs2(it, 2 * a, 0)) assert.deepEqual(lint(t), [], t); }
  console.log(`  ea-7-2-b: x2 = a²/x1 ${Math.round(100 * prod / n)}% and x2 = c − 2a − x1 ${Math.round(100 * sumr / n)}% (the math, Vieta: not taught); x2 = ±1 on ${Math.round(100 * one / n)}%; step-3 number printed earlier 0% (fixed card excluded)`);
});
