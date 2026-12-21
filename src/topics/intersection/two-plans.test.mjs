// qtypes ix-1-1-b "שתי חבילות גלישה": node --test src/topics/intersection/two-plans.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, FIXED, TEXT, STORY, S, nameOf, planLine, check1, solved1, check2, solved2, ask3, opts3, optText, msg3, why3 } from './two-plans.js';
import { cards, deckRules, ok, pc, pieces } from './more-testkit.mjs';

const N = 4000, cs = cards(makeDeck, 21, N);
/** the price read back from the shown line */
const costs = (it) => [0, 1].map((i) => { const [c, m] = pieces(planLine(it, i)).map(Number); return (x) => c + m * x; });

test('4000 cards: prices equal only at X, one right option, ranges, shares, fixed card', () => {
  const by = {}; let xl = 0, askA = 0; const pos = [0, 0, 0, 0];
  for (const it of cs) {
    by[it.story] = (by[it.story] || 0) + 1;
    const [a, b] = costs(it);
    for (let x = 0; x <= 40; x++) assert.equal(a(x) === b(x), x === it.X);
    assert.equal(a(it.X), it.P); assert.notEqual(it.P, it.X); assert.ok(it.P <= 150 && it.X >= 3 && it.X <= 12);
    for (const p of it.plans) assert.ok(p.c >= 2 && p.c <= 60 && p.m >= 2);
    assert.deepEqual(check1(it, [String(it.X)]).ok, [true]); assert.deepEqual(check2(it, [String(it.P)]).ok, [true]);
    // the right option is the only one that says when the asked plan is cheaper, among all x ≥ 0
    const [me, other] = it.ask ? [b, a] : [a, b];
    const right = opts3(it).filter((o) => {
      const [l, r] = pieces(o.text)[0].split(' < ');
      for (let x = 0; x <= 400; x++) if ((l === 'x' ? x < Number(r) : Number(l) < x) !== (me(x) < other(x))) return false;
      return true;
    });
    assert.deepEqual(right.map((o) => o.key), [it.right3]);
    assert.equal(new Set(opts3(it).map((o) => o.text)).size, 4);
    pos[it.order.indexOf(it.right3)] += 1; if (it.right3 === 'xl') xl += 1; if (!it.ask) askA += 1;
    for (const t of [S(it).open, planLine(it, 0), planLine(it, 1), S(it).ask1, solved1(it), solved2(it), ask3(it), why3(it), TEXT.lesson, ...opts3(it).map((o) => o.text)]) ok(t);
    assert.ok(ask3(it).startsWith('[[x]] הוא ') && ask3(it).includes(nameOf(it, it.ask)));
  }
  assert.ok(Math.abs(pc(by.net, N) - 50) < 3 && Math.abs(pc(by.gym, N) - 25) < 3 && Math.abs(pc(by.bike, N) - 25) < 3);
  assert.ok(Math.abs(pc(xl, N) - 50) < 4 && Math.abs(pc(askA, N) - 50) < 4 && pos.every((p) => Math.abs(pc(p, N) - 25) < 4));
  console.log(`  ix-1-1-b: step 3 "before" ${pc(xl, N).toFixed(1)}%, each place ${pos.map((p) => pc(p, N).toFixed(0)).join('/')}%`);
  deckRules(makeDeck, [FIXED[0]('k').sig]);
});

test('messages: both prices true and different; singular; notes', () => {
  for (const it of cs.slice(0, 2000)) {
    const cc = costs(it), all = Object.values(STORY).filter((s) => s !== S(it)).map((s) => s.units);
    for (let v = 0; v <= 30; v++) if (v !== it.X) {
      const t = check1(it, [String(v)]).msgs[0]; ok(t); const p = pieces(t).map(Number);
      const [x, a, b] = v === 1 ? [1, ...p] : p; assert.equal(x, v); assert.equal(a, cc[0](v)); assert.equal(b, cc[1](v)); assert.notEqual(a, b);
      assert.ok(v !== 1 || t.startsWith(S(it).one)); assert.ok(!all.some((u) => t.includes(u)));
    }
    assert.equal(check1(it, ['-3']).note, TEXT.neg); assert.equal(check1(it, ['2.5']).msgs.length, 1); assert.ok(check1(it, ['']).empty);
    for (const v of [it.X, 2 * it.P, it.X * it.plans[0].m, it.X * it.plans[1].m, it.P + 1]) {
      const t = check2(it, [String(v)]).msgs[0]; ok(t);
      if (/^זו הכמות/.test(t)) assert.equal(v, it.X);
      if (/יחד$/.test(t)) assert.equal(v, 2 * it.P);
      if (/בלי הסכום/.test(t)) assert.ok(it.plans.some((p) => it.P - p.c === v));
      if (v !== it.P + 1) assert.ok(!/^הציבו/.test(t));
    }
    for (const k of it.order) if (k !== it.right3) {
      const t = msg3(it, k); ok(t);
      if (k[0] === 'p') { assert.equal(Number(pieces(t)[0]), it.P); continue; }
      const [x, mine, other] = pieces(t).map(Number), [l, r] = pieces(optText(it, k))[0].split(' < ');
      assert.ok(l === 'x' ? x < Number(r) : Number(l) < x, 'the test amount is on the side they chose');
      assert.equal(mine, cc[it.ask](x)); assert.equal(other, cc[1 - it.ask](x)); assert.ok(mine > other);
    }
  }
});
