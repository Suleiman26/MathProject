// qtypes qs-3-1-b "סוגריים בריבוע": node --test src/topics/quadratic-solver/types/square-bracket.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, check1, msg1, solved1, rows1, intro1, check2, solved2, lesson } from './square-bracket.js';
import { deal, okText, fx, pieces, nums, scan, share, near, noRepeat, keysUnique, fixedDealt, srt, sidesOf } from './qs-testkit.mjs';

const cs = deal(makeDeck, 21, 4000);
test('roots by scan of the SHOWN equation; step 1 values; bag; fixed card; texts', () => {
  for (const it of cs) {
    const rs = scan(it.eq); assert.deepEqual(rs, srt(it.roots), it.eq);
    const inner = fx(it.inner); assert.deepEqual(srt(rs.map(inner)), [-it.t, it.t]); assert.ok(it.eq.includes(`(${it.inner})^2`));
    assert.ok(check1(it, [String(-it.t), String(it.t)]).ok.every(Boolean)); assert.ok(check2(it, it.roots.map(String)).ok.every(Boolean));
    assert.ok(!it.roots.includes(it.t) && !it.roots.includes(-it.t), `copying step 1 ${it.eq}`);
    if (it.kind === 'COEF') assert.ok(Number(it.eq.split(' = ')[1]) <= 100);
    for (const t of [`[[${it.eq}]]`, intro1(it), solved1(it), solved2(it), lesson(it)]) okText(t);
    okText(lesson(it), true); assert.match(rows1(it)[0].name, / =$/);
    assert.match(check1(it, [String(it.t), '']).note, /השלימו גם את הערך השני/);
  }
  near(share(cs, (c) => c.kind === 'PLAIN'), 0.5); near(share(cs, (c) => c.kind === 'COEF'), 0.25); noRepeat(cs); keysUnique(cs);
  fixedDealt(makeDeck, (c) => c.eq === '(x - 1)^2 = 16');
});
test('messages are true for the card (COEF: never "the square of the bracket" for the right side)', () => {
  for (const it of cs.slice(0, 900)) {
    const [L, R] = sidesOf(it.eq), p = it.p;
    for (const v of [...Array(41).keys()].map((k) => k - 20).concat([it.t ** 2, it.k * it.t ** 2, 81, 2.5, 5000])) {
      if (Math.abs(v) !== it.t) {
        const t = msg1(it, v, [v, it.t]); okText(t, true);
        if (/זה הריבוע/.test(t)) assert.equal(v, it.t ** 2);
        if (/קודם מחלקים/.test(t)) { assert.equal(it.kind, 'COEF'); assert.ok(v === R(0) || v * v === R(0)); }
        if (/^כשהסוגריים/.test(t)) assert.deepEqual(nums(t), [v, L(v + p), R(0)]);
      }
      if (!it.roots.includes(v)) {
        const t = check2(it, [String(v), String(it.roots[1])]).msgs[0]; okText(t, true);
        if (/זה הערך של/.test(t)) assert.equal(Math.abs(v), it.t);
        if (/בהצבה/.test(t)) assert.deepEqual(nums(t), [v, L(v), R(0)]);
      }
    }
    if (it.kind === 'COEF' && it.k !== it.t ** 2) assert.match(msg1(it, it.k * it.t ** 2, []), /קודם מחלקים/);
  }
  assert.match(check1(cs[0], [String(cs[0].t), String(cs[0].t)]).msgs[0], /פעמיים/);
});
