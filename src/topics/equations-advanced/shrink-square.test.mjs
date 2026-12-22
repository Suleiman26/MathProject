// qtypes ea-6-2-f "ריבוע שמתכווץ": node --test src/topics/equations-advanced/shrink-square.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, PAIRS, TEXT, head, check1, msg1, solved1, ask2, check2, msg2, solved2, total, lead3, parts3, check3, msg3, solved3 } from './shrink-square.js';
import { seeded } from './more-kit.js';
import { ev, lintW, pieces } from './more-testkit.mjs';

const deal = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const ok = (r) => !!r.ok && r.ok.every(Boolean);
const S = String;
const fine = (t, max) => assert.deepEqual(lintW(t, max), [], t);

test('3000 cards: strip, missing corner and expansion from the shown text; true messages', () => {
  assert.equal(PAIRS.length, 17);
  const cs = deal(6, 3000);
  for (let i = 1; i < cs.length; i++) assert.notEqual(cs[i].sig, cs[i - 1].sig);
  assert.equal(new Set(cs.map((c) => c.key)).size, cs.length);
  for (const it of cs) {
    const [a, b] = pieces(head(it)).map(Number), c = a - b;
    assert.ok(c > b && a >= 6 && a <= 12);
    assert.ok(ok(check1(it, [S(a * b)])));
    for (const v of [c * b, a * a, 2 * a * b, a + b, b * b]) assert.ok(!ok(check1(it, [S(v)])), `${it.sig} ${v}`);
    assert.match(msg1(it, c * b), /כולל הפינה/); assert.match(msg1(it, 2 * a * b), /שתי הרצועות/); assert.match(msg1(it, a * a), /כל הריבוע/);
    // step 2 from its own text: side of the square left, the sum and its value
    const [side, sum, low] = pieces(ask2(it)); assert.equal(ev(sum), Number(low)); assert.ok(Number(low) > 0); assert.equal(Number(side), c);
    const miss = Number(side) ** 2 - Number(low); assert.equal(miss, b * b);
    assert.ok(ok(check2(it, [S(miss)]))); assert.ok(!ok(check2(it, [S(c * c)])) && !ok(check2(it, [low])) && !ok(check2(it, [S(b)])));
    const [l, r] = pieces(total(it))[0].split(' = '); assert.equal(ev(l), c * c); assert.equal(Number(r), c * c);
    // nothing before the answer says "twice" or b²
    for (const t of [head(it), ask2(it), solved1(it), msg1(it, 1), msg1(it, b * b), msg2(it, c * c), msg2(it, 1)]) { assert.doesNotMatch(t, /פעמיים/); if (![side, low, S(a), S(b)].includes(S(b * b))) assert.ok(!pieces(t).includes(S(b * b)), t); }
    // step 3: (x − p)² against the filled template, at many x
    const { p } = it; assert.ok(p !== b && p >= 2 && p <= 9);
    const fill = (m, k) => parts3.join('').replace('= ', '').replace('א', m).replace('ב', k);
    for (const x of [0, 1, 5, 12]) assert.equal(ev(lead3(it), x), ev(fill(2 * p, p * p), x));
    assert.ok(ok(check3(it, [S(2 * p), S(p * p)]))); assert.ok(!ok(check3(it, [S(p), S(p * p)])));
    assert.match(msg3(it, 0, p), /שתי רצועות/); if (p !== 2) assert.match(msg3(it, 1, 2 * p), /ריבוע שצלעו/); else assert.ok(check3(it, ['4', '4']).ok[1]);
    assert.match(msg3(it, 0, -2 * p), /הסימן כבר כתוב/); assert.equal(check3(it, [S(p), '999']).msgs.length, 2); assert.equal(check3(it, ['-1', '-1']).msgs.length, 1);
    [head(it), msg1(it, c * b), msg1(it, 1), solved1(it), ask2(it), msg2(it, c * c), msg2(it, 1), solved2(it), msg3(it, 0, p), msg3(it, 1, 2 * p), msg3(it, 0, 99), msg3(it, 1, 99), solved3(it)].forEach((t) => fine(t));
    fine(total(it), 25);   // a line of its own under the picture
    const q = pieces(solved3(it)); assert.equal(ev(q[0], 7), ev(q[1], 7));
  }
  for (let seed = 1; seed < 40; seed++) assert.ok(deal(seed, 8).some((c) => c.a === 10 && c.b === 3 && c.p === 4));
  Object.values(TEXT).forEach((t) => fine(t));
});
