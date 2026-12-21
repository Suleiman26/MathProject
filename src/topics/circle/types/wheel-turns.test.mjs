// node --test src/topics/circle/types/wheel-turns.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TEXT, WHEEL, pairs, head, check1, check2, msg1, msg2, solved1, solved2 } from './wheel-turns.js';
import { seeded } from './circ-kit.js';
import { lint, noStop, sample, deckRules, share, about, maths, PIS, passes } from './circ-testkit.mjs';

const cards = sample(makeDeck, seeded(61), 4000);
const given = (it) => { const h = head(it), [d, x] = maths(h).map(Number); return { d, x, turns: h.includes('כמה סיבובים') }; };
test('right answers, from the shown text, with every usual π', () => {
  deckRules(makeDeck, seeded, 1);
  console.log(`cir-6-1-c: ${Object.keys(WHEEL).reduce((n, v) => n + pairs(v).length, 0)} pairs`);
  for (const it of cards) {
    const { d, x, turns } = given(it);
    assert.equal(turns, it.kind === 'TURNS');
    if (turns) assert.ok(x <= 1600 && Number.isInteger(Math.round(x * 1e6) / 1e5), head(it));
    for (const p of PIS) for (const f of [1, 2]) {
      const C = Number((p * d).toFixed(f));
      assert.ok(passes(check1(it, [String(C)])));
      for (const g of [0, 1, 2]) {
        if (turns) assert.ok(passes(check2(it, [((x * 100) / C).toFixed(g)])), `${it.sig} ${p}`);
        else if (g) assert.ok(passes(check2(it, [((x * C) / 100).toFixed(g)])), `${it.sig} ${p} ${(x * C) / 100}`);
      }
    }
    if (turns) assert.ok(passes(check2(it, [String(it.n)])));
  }
  const f = cards.find((it) => it.sig === 'BIKETURNS50|1000'); assert.match(head(f), /\[\[1570\]\]/); assert.ok(passes(check2(f, ['1,000'])));
});
test('wrong ideas: never accepted, each gets a true message', () => {
  for (const it of cards) {
    const { d, x, turns } = given(it);
    const say = (chk) => (v) => { const r = chk(it, [String(Math.round(v * 100) / 100)]); assert.deepEqual(r.ok, [false], `${it.sig} ${v} ${JSON.stringify(r)}`); return r.msgs[0]; };
    const s1 = say(check1), s2 = say(check2);
    assert.match(s1(6.28 * d), /לא כופלים שוב/); assert.match(s1(1.57 * d), /חצי/); assert.match(s1((3.14 * d * d) / 4), /השטח/); assert.match(s1(3 * d), /לא \[\[3\]\]/); assert.match(s1(d), /שכחתם/);
    if (turns) {
      assert.match(s2(x / (3.14 * d)), /ליחידה אחת/); assert.match(s2(x / d), /ליחידה אחת/); assert.match(s2((x * 100) / d), /לא קוטר/);
      assert.match(s2((x * 10) / (3.14 * d)), /במטר אחד/); assert.match(s2(1), /כמה היקפים|ליחידה/);
    } else {
      for (const p of PIS) assert.match(s2(p * d * x), /בסנטימטרים/);
      assert.match(s2(d * x), /לא קוטר/); assert.match(s2((d * x) / 100), /לא קוטר/); assert.match(s2((3.14 * d * x) / 10), /במטר אחד/);
    }
  }
});
test('texts', () => {
  lint(TEXT.lesson);
  for (const it of cards) {
    [head(it), solved1(it), solved2(it)].forEach((s) => { lint(s); noStop(s); });
    const { d, n, c } = it;
    [1, 6.28 * d, 1.57 * d, 0.785 * d * d, 3 * d, d].forEach((v) => { const s = msg1(it, v); lint(s, { fb: true }); noStop(s); });
    [1, n / 100, n / 10, 3.14 * n, 314 * c, c, 31.4 * c].forEach((v) => { const s = msg2(it, v); lint(s, { fb: true }); noStop(s); });
  }
});
test('rates', () => {
  about(share(cards, (it) => it.kind === 'TURNS'), 0.6); about(share(cards, (it) => it.veh === 'BIKE'), 0.4);
  const by = {}; cards.filter((it) => it.kind === 'TURNS').forEach((it) => { by[it.n] = (by[it.n] || 0) + 1; });
  const best = Math.max(...Object.values(by)) / cards.filter((it) => it.kind === 'TURNS').length;
  console.log(`cir-6-1-c: best single guess for the turns ${best.toFixed(3)}`); assert.ok(best < 0.3);
});
