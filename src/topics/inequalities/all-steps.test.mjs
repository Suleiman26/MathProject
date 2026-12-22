// qtypes ineq-1-1-a "צעד אחר צעד": node --test src/topics/inequalities/all-steps.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TEXT, parts1, msgs1, check1, mid, solved1, msg2, check2, solved2, opts3, right3, wrong3, why3 } from './all-steps.js';
import { sat, setOf, clean, cardsOf, near, pct, noRepeat, fixedEarly, fx, seeded, pieces } from './iq-testkit.mjs';
import { elCount } from '../parabola-practice/types/pp-kit.js';
const cards = cardsOf(makeDeck), N = 3000;
/** the shown inequality → { C, B, op }: its sides are straight lines, read from two values */
function read(text) {
  const [l, op, r] = text.split(/\s(<=|>=|<|>)\s/), L = fx(l), R = fx(r), f = (x) => L(x) - R(x);
  return { op, C: f(1) - f(0), B: -f(0) || 0, L, R };
}
test('3000 cards: one right answer per step by the shown text, messages true, shares, his two cards', () => {
  const cs = cards(11, N); noRepeat(cs);
  let br = 0, neg = { true: 0, false: 0 }; const ops = {};
  for (const it of cs) {
    const { op, C, B } = read(it.text), n = B / C;
    assert.ok(Number.isInteger(n) && n !== 0 && Math.abs(n) <= 10 && Math.abs(C) >= 2, it.text);
    assert.deepEqual([it.C, it.B, it.n, it.op], [C, B, n, op]);
    br += it.bracket ? 1 : 0; neg[it.bracket] += C < 0 ? 1 : 0; ops[op] = (ops[op] || 0) + 1;
    assert.ok(check1(it, [String(C), String(B)]).ok.every(Boolean)); assert.ok(check2(it, [String(n)]).ok[0]);
    const want = setOf(sat(it.text)), O = opts3(it);
    assert.equal(setOf(sat(mid(it))), want);
    assert.deepEqual(O.filter((o) => setOf(sat(o.text)) === want).map((o) => o.key), [right3(it)]);
    for (const o of O) if (o.key !== right3(it)) {
      const t = wrong3(it, o.key), R = O.find((q) => q.key === right3(it)); clean(t.split('\n')); assert.ok(elCount(t) + 1 <= 40, t);
      const [so, sr] = [sat(o.text), sat(R.text)];
      assert.equal(/חילקנו/.test(t), so(n + 1) !== sr(n + 1)); assert.equal(/שוויון:/.test(t), so(n) !== sr(n));
      if (/חילקנו/.test(t)) assert.equal(/מתהפך/.test(t), C < 0);
      if (/שוויון:/.test(t)) assert.equal(/גם \[\[/.test(t), sat(it.text)(n));
    }
    clean([`[[${it.text}]]`], 20); clean([solved1(it), solved2(it), why3(it)]);
    assert.doesNotMatch(parts1(it).join(''), /1x/);
    const mv = msgs1(it, [it.a + it.r, it.s + it.kp]);
    for (const [a, b] of [[it.a + it.r, B], [C, it.s + it.kp], [C, it.s - it.p], [-C, -B], [C + 1, B - 1], [0, 0], [it.a, it.s], [-C, B]]) {
      if (a === C && b === B) continue;
      const m = check1(it, [String(a), String(b)]); assert.ok(m.msgs.length, `${it.text} ${a} ${b}`); clean(m.msgs); assert.ok(m.msgs.reduce((q, t) => q + elCount(t) + 1, 1) <= 40);
      assert.deepEqual(m.ok, [a === C, b === B]);
      // a message that says "compute …" shows a calculation whose value is the right number
      for (const t of m.msgs) if (/מחשבים/.test(t)) { const p = pieces(t)[0]; assert.equal(fx(p)(1), /תיבה א/.test(t) ? C : B, t); }
      for (const t of m.msgs) assert.ok(!/כופלים בשני/.test(t) || it.bracket);
    }
    assert.ok(mv.length === 1 || it.bracket);
    for (const v of [-n, n + 1, B - C, B + C, C, 0.5]) if (v !== n) { const m = check2(it, [String(v)]); assert.deepEqual(m.ok, [false]); clean(m.msgs); assert.equal(fx(pieces(msg2(it, v))[0].replace('÷', '/'))(0), n); }
  }
  near(br / N, 0.5, 0.03, 'brackets'); near(neg.true / br, 0.5, 0.03, 'brackets, negative'); near(neg.false / (N - br), 0.5, 0.03, 'no brackets, negative');
  for (const o of ['<', '<=', '>', '>=']) near(ops[o] / N, 0.25, 0.03, o);
  assert.ok(new Set(cs.map((c) => c.sig)).size > 1500);
  fixedEarly(cards, [(c) => c.text === '3(x - 2) < x + 4', (c) => c.text === '5 - 2x >= x + 11']);
  clean([TEXT.line1, TEXT.signed, TEXT.ask2, TEXT.sides, TEXT.lesson]);
  assert.equal(check1(cs[0], ['', '']).empty, true); assert.ok(check1(cs[0], ['3', '']).note); assert.ok(check2(cs[0], ['a']).note);
});
test('shortcuts', () => {
  const cs = cards(12, N), rate = (f) => cs.filter(f).length / N;
  const L = {
    'keep the sign': (it) => !it.neg, 'no brackets → turn it': (it) => it.neg === !it.bracket,
    'a minus before x on the left → turn it': (it) => it.neg === (it.a < 0), 'x on the right with a plus → turn it': (it) => it.neg === (it.r > 0),
    'any minus before an x → turn it': (it) => it.neg === (it.a < 0 || it.r < 0), 'x < number always': (it) => right3(it)[0] === 'l',
  };
  for (const [k, f] of Object.entries(L)) { const v = rate(f); console.log(`  ineq-1-1-a: ${k} ${pct(v)}`); assert.ok(v <= 0.6, k); }
  assert.ok(seeded(1)() < 1);
});
