// qtypes ineq-2-2-a "זה פתרון?": node --test src/topics/inequalities/is-solution.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, check, solved, lesson, TEXT } from './is-solution.js';
import { sat, setOf, clean, cardsOf, near, pct, noRepeat, fixedEarly, pieces, fx, HALVES } from './iq-testkit.mjs';
const cards = cardsOf(makeDeck);

test('3000 cards: solutions = the scan of the shown text, 1–4 of 5, shares, his card, every marking gets a true message', () => {
  const cs = cards(41, 3000); noRepeat(cs); let neg = 0, two = 0; const op = {}, seen = new Set();
  for (const it of cs) {
    const f = sat(it.text), sols = it.xs.filter(f);
    assert.deepEqual(it.sols, sols); assert.ok(sols.length >= 1 && sols.length <= 4);
    assert.equal(new Set(it.xs).size, 5); assert.deepEqual([...it.xs].sort((a, b) => a - b), it.xs); assert.ok(it.xs.some((x) => x % 1));
    assert.equal(setOf(sat(it.final)), setOf(f)); assert.ok(HALVES.includes(it.v));
    neg += it.b < 0 ? 1 : 0; op[it.op] = (op[it.op] || 0) + 1; if (it.xs.filter((x) => x <= it.v - 1).length === 2) two += 1;
    clean([`[[${it.text}]]`, solved(it), lesson(it)]);
    for (let m = 1; m < 32; m++) {
      const mk = it.xs.filter((_, i) => m & (1 << i)), r = check(it, mk);
      assert.equal(!!r.ok, mk.join() === sols.join());
      if (r.ok) continue;
      clean([r.msg]);
      const extra = mk.filter((x) => !f(x)), miss = sols.filter((x) => !mk.includes(x));
      if (/לא נכון/.test(r.msg)) {
        const [xs, y, cmp] = pieces(r.msg), x = Number(xs.slice(4)); seen.add('extra');
        assert.ok(extra.includes(x) && r.bad === x); assert.equal(Number(y), fx(it.text.split(/ [<>]/)[0])(x)); assert.equal(sat(cmp)(0), false);
      } else if (/שוויון/.test(r.msg)) { seen.add('eq'); assert.ok(!extra.length && miss.length === 1 && miss[0] === it.v && it.op.length === 2); }
      else { seen.add('more'); assert.ok(!extra.length && miss.length); }
    }
  }
  assert.equal(seen.size, 3);
  near(neg / 3000, 2 / 3, 0.03, 'NEG'); for (const o of ['<', '<=', '>', '>=']) near(op[o] / 3000, 0.25, 0.03, o);
  near(two / 3000, 0.5, 0.05, 'two below');
  fixedEarly(cards, [(c) => c.text === '5 - 2x >= 1' && c.xs.join() === '-3,0,2,2.5,4' && c.sols.join() === '-3,0,2']);
  clean([TEXT.ask]);
});

test('shortcuts', () => {
  const cs = cards(42, 3000); let sign = 0, low3 = 0, v = 0;
  for (const it of cs) {
    const small = it.op.startsWith('<'), incl = it.op.length === 2;
    if (it.xs.filter((x) => (small ? x < it.v : x > it.v) || (incl && x === it.v)).join() === it.sols.join()) sign += 1;  // solves it, forgets to turn the sign
    if (it.xs.slice(0, 3).join() === it.sols.join() || it.xs.slice(2).join() === it.sols.join()) low3 += 1;
    if (it.sols.includes(it.v)) v += 1;
  }
  console.log(`  ineq-2-2-a: solved without turning the sign ${pct(sign / 3000)}; "three smallest" or "three largest" ${pct(low3 / 3000)} together; the middle number is in ${pct(v / 3000)}; blind 1/31`);
  assert.ok(sign / 3000 < 0.4 && low3 / 3000 < 0.5);
});
