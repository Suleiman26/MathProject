/* qtypes lf-1-1-c "כמה צעדים ביניהן?": node --test src/topics/linear-function/steps-apart.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, msgFor, check, question, solvedLine, lesson, signKind } from './steps-apart.js';
import { makeDeck } from './more-kit.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const pieces = (s) => (s.match(/\[\[/g) || []).length;
export const small = (s) => pieces(s) <= 4 && s.length <= 170 && !/undefined|NaN/.test(s);

test('cards: one right answer in 2..14, shares of kinds and sign buckets, shortcut ceilings', () => {
  const r = seeded(1), N = 3000;
  const n = { sameY: 0, opp: 0, neg: 0, pos: 0, zero: 0 }, sc = { sum: 0, diff: 0, max: 0 };
  for (let t = 0; t < N; t++) {
    const it = make(r);
    n[it.kind === 'sameY' ? 'sameY' : 'x'] = (n[it.kind === 'sameY' ? 'sameY' : 'x'] || 0) + 1;
    assert.equal(signKind(it.p, it.q), it.bucket);
    n[it.bucket]++;
    assert.ok(it.p !== it.q && Math.abs(it.p) <= 8 && Math.abs(it.q) <= 8 && Math.abs(it.c) <= 6);
    assert.ok(it.ans >= 2 && it.ans <= 14 && it.ans === Math.abs(it.p - it.q));
    if (it.kind === 'sameY') assert.ok(it.A.y === it.B.y && it.A.x !== it.B.x);
    else assert.ok(it.A.x === it.B.x && it.A.y !== it.B.y);
    const ok = check(it, [String(it.ans)]);
    assert.deepEqual(ok.ok, [true]);
    // one right answer: every other whole number 0..20 (and its negative) is wrong
    for (let v = -20; v <= 20; v++) if (v !== it.ans) assert.deepEqual(check(it, [String(v)]).ok, [false]);
    if (Math.abs(it.p) + Math.abs(it.q) === it.ans) sc.sum++;
    if (Math.abs(Math.abs(it.p) - Math.abs(it.q)) === it.ans) sc.diff++;
    if (Math.max(Math.abs(it.p), Math.abs(it.q)) === it.ans) sc.max++;
  }
  const near = (x, p) => Math.abs(x / N - p) <= 0.05;
  assert.ok(near(n.sameY, 0.5), `sameY ${n.sameY}`);
  assert.ok(near(n.opp, 0.45) && near(n.neg, 0.3) && near(n.pos, 0.15) && near(n.zero, 0.1), JSON.stringify(n));
  assert.ok(sc.sum / N <= 0.58, `|p|+|q| ${sc.sum / N}`);
  assert.ok(sc.diff / N <= 0.6, `||p|-|q|| ${sc.diff / N}`);
  assert.ok(sc.max / N <= 0.15, `max ${sc.max / N}`);
});

test('every message rule fires, in order, and stays small and true', () => {
  const opp = { kind: 'sameY', p: -3, q: 4, c: 2, ans: 7 };
  const neg = { kind: 'sameX', p: -2, q: -6, c: 1, ans: 4 };
  assert.match(msgFor(opp, -7), /תמיד מספר חיובי/);
  assert.match(msgFor(opp, 0), /אותו \[\[y\]\].*ציר ה-\[\[x\]\]/);
  assert.match(msgFor(neg, 0), /אותו \[\[x\]\].*ציר ה-\[\[y\]\]/);
  assert.match(msgFor(opp, 1), /משני הצדדים/);
  assert.match(msgFor(neg, 8), /באותו צד/);
  assert.match(msgFor(opp, 8), /ספרתם נקודות/);
  assert.match(msgFor(opp, 5), /בדקו שוב.*\[\[x\]\]/);
  assert.match(msgFor(neg, 5), /ספרתם נקודות/);
  // a zero coordinate is neither "same sign" nor "opposite": |p|+|q| = ||p|-|q|| = the answer, so those rules never fire
  const zero = { kind: 'sameY', p: 0, q: -5, c: 0, ans: 5 };
  assert.doesNotMatch(msgFor(zero, 4), /צדדים|באותו צד/);
  // −3 and 3: ||p|−|q|| = 0 → the "0" rule fires first (true: the shared y has difference 0)
  assert.match(msgFor({ kind: 'sameY', p: -3, q: 3, c: 0, ans: 6 }, 0), /אותו \[\[y\]\], לכן סופרים לאורך ציר ה-\[\[x\]\]/);
  assert.equal(question({ A: { x: 6, y: 6 }, B: { x: 6, y: -2 } }), 'הנקודות [[A(6, 6)]] ו-[[B(6, -2)]]: מה המרחק ביניהן?');
  const r = seeded(2);
  for (let t = 0; t < 600; t++) {
    const it = make(r);
    for (let v = -16; v <= 20; v++) if (v !== it.ans) assert.ok(small(msgFor(it, v)));
    assert.ok(small(question(it)) && small(solvedLine(it)) && small(lesson(it)));
    // the opposite-sides message only when the points are on both sides; same-side only when they are
    for (let v = 0; v <= 16; v++) {
      const m = msgFor(it, v);
      if (/משני הצדדים/.test(m)) assert.equal(signKind(it.p, it.q), 'opp');
      if (/באותו צד/.test(m)) assert.ok(['neg', 'pos'].includes(signKind(it.p, it.q)));
    }
  }
});

test('typed forms: decimals and notes', () => {
  const it = { kind: 'sameY', p: -3, q: 4, c: 2, ans: 7 };
  assert.deepEqual(check(it, ['7.0']).ok, [true]);
  assert.deepEqual(check(it, [' 7 ']).ok, [true]);
  assert.equal(check(it, ['']).empty, true);
  assert.ok(check(it, ['abc']).note);
  assert.match(check(it, ['6.5']).msgs[0], /בדקו שוב/);
  assert.equal(solvedLine(it), '[[4 - (-3) = 7]] יחידות');
});

test('deck: no card twice in a row, fresh keys', () => {
  const deck = makeDeck(make, seeded(5));
  let last = null;
  for (let t = 0; t < 500; t++) { const it = deck(); assert.notEqual(it.sig, last); last = it.sig; }
});
