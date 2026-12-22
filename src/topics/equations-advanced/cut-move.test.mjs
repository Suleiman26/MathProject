// qtypes ea-6-1-d "גזרו והזיזו": node --test src/topics/equations-advanced/cut-move.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, PAIRS, BIG, TEXT, head, check1, msg1, solved1, check2, msg2, solved2, expr3, check3, msg3, solved3 } from './cut-move.js';
import { seeded } from './more-kit.js';
import { ev, lintW, pieces } from './more-testkit.mjs';

const deal = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const ok = (r) => !!r.ok && r.ok.every(Boolean);
const S = String;
const fine = (t, max) => assert.deepEqual(lintW(t, max), [], t);

test('3000 cards: sides from the shown text, either order, the area kept, big numbers', () => {
  assert.equal(PAIRS.length, 19); assert.ok(BIG.SUM.length >= 15 && BIG.DIFF.length >= 40, `${BIG.SUM.length} ${BIG.DIFF.length}`);
  const cs = deal(5, 3000); let round = 0;
  for (let i = 1; i < cs.length; i++) assert.notEqual(cs[i].sig, cs[i - 1].sig);
  assert.equal(new Set(cs.map((c) => c.key)).size, cs.length);
  for (const it of cs) {
    const [a, b] = pieces(head(it)).map(Number), c = a - b;
    assert.ok(a + b <= 14 && b >= 2 && c >= 2 && b !== c);
    // the picture cut by hand: a·c + c·b = a² − b² = (a + b)·c
    assert.equal(a * c + c * b, a * a - b * b);
    assert.ok(ok(check1(it, [S(b), S(c)])) && ok(check1(it, [S(c), S(b)])));
    assert.ok(ok(check2(it, [S(a + b), S(c)])) && ok(check2(it, [S(c), S(a + b)])));
    assert.ok(!ok(check1(it, [S(a), S(b)])) && !ok(check1(it, [S(b), S(b)])) && !ok(check2(it, [S(a), S(c)])) && !ok(check2(it, [S(a + b), S(b)])));
    const [p, q] = pieces(solved2(it)[1]); assert.equal(ev(p), ev(q)); assert.equal(ev(p), (a + b) * c);
    const [A, B] = expr3(it).match(/\d+(?=\^)/g).map(Number), R = A * A - B * B; assert.equal(ev(expr3(it)), R);
    assert.ok(A > B && B >= 11); const s = A + B, d = A - B; assert.ok(s % 10 === 0 || d % 10 === 0); round += s % 10 === 0 ? 1 : 0;
    assert.ok(ok(check3(it, [S(R)]))); const [l, r] = pieces(solved3(it))[0].split(' = '); assert.equal(ev(l), R); assert.equal(ev(r), R);
    for (const v of [d * d, s, d, A * A + B * B, R + 1, 0]) assert.ok(v === R || !ok(check3(it, [S(v)])));
    assert.match(msg3(it, d * d), /הריבוע של ההפרש/); if (s !== d * d) assert.match(msg3(it, s), /רק הסכום/); assert.match(msg3(it, d), d === d * d ? /./ : /רק ההפרש/);
    assert.match(msg1(it, a), /נגזר/); assert.match(msg2(it, a), /ארוכה יותר/); assert.ok(a + b > a);
    const all = [head(it), solved1(it), ...solved2(it), `[[${expr3(it)}]]`, solved3(it)];
    const wrong = [msg1(it, a), msg1(it, 99), msg2(it, a), msg2(it, b), msg2(it, 99), msg3(it, d * d), msg3(it, s), msg3(it, A * A + B * B), msg3(it, 1)];
    [...all, ...wrong].forEach((t) => fine(t));
    // no answer in a message: step 1 never prints a − b, step 2 never prints a side, step 3 never the result
    for (const t of [msg1(it, a), msg1(it, 99)]) assert.ok(!pieces(t).includes(S(c)) && !pieces(t).includes(S(b)));
    for (const t of [msg2(it, a), msg2(it, 99)]) assert.ok(!pieces(t).includes(S(c)) && !pieces(t).includes(S(a + b)));
    for (const v of [d * d, s, 1]) if (v !== R) assert.ok(!pieces(msg3(it, v)).includes(S(R)));
  }
  assert.ok(Math.abs(round / 3000 - 0.5) < 0.12, `round sums ${round / 3000}`);
  for (let seed = 1; seed < 40; seed++) assert.ok(deal(seed, 8).some((c) => c.a === 7 && c.b === 3 && c.A === 53));
  assert.match(check1(cs[0], ['', '3']).note, /הצלע הראשונה/); assert.ok(check1(cs[0], ['', '']).empty);
  Object.values(TEXT).forEach((t) => fine(t));
});
