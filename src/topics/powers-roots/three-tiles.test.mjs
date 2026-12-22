import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, plainPool, rules, stepText, lesson, target } from './three-tiles.js';
import { rng, checkCard, lintText, lintMath, blindPass } from '../../components/tiles/tile-step-testkit.mjs';

const CARDS = 3000;
test('the plan\'s cards', () => {
  assert.equal(plainPool().length, 106);
  assert.ok(plainPool().some((p) => p.es.join() === '2,3,4,5,6,7' && p.E === 12));
});
test(`${CARDS} cards: ways, messages, rates`, () => {
  const r = rng(11), deal = makeDeck(r);
  const n = { plain: 0, coef: 0 }, blind = { plain: 0, coef: 0 }, first = { plain: 0, coef: 0 };
  let hintMul = 0, hintSum = 0;
  for (let i = 0; i < CARDS; i++) {
    const it = deal();
    n[it.kind] += 1;
    // truth: count every letter and every number by itself, by putting 2 for the letter (2^e and the odd / even parts apart)
    const E = (ts) => ts.map((t) => (/\^\{?(\d+)/.exec(t.math) || [0, 1])[1]).reduce((a, x) => a + Number(x), 0);
    const C = (ts) => ts.map((t) => Number((/^\d+/.exec(t.math) || [1])[0])).reduce((a, x) => a * x, 1);
    const g = /^(\d*)[a-z](?:\^\{?(\d+))?/.exec(target(it));
    const gC = Number(g[1] || 1), gE = Number(g[2] || 1);
    const c = checkCard(it, rules, (ts) => (C(ts) === gC && E(ts) === gE ? 'yes' : 'no'), (m, ts, want) => {
      if (want !== 'no') return;
      if (m.msg.includes('מחברים מעריכים')) { hintMul += 1; assert.equal(ts.reduce((a, t) => a * t.e, 1), gE); assert.notEqual(E(ts), gE); }
      if (m.msg.includes('כופלים ולא')) { hintSum += 1; assert.equal(ts.reduce((a, t) => a + t.c, 0), gC); assert.notEqual(C(ts), gC); }
      const told = [...m.msg.matchAll(/\[\[(.*?)\]\]/g)].map((x) => x[1]);
      assert.equal(told[1], target(it)); assert.notEqual(told[0], told[1]);
    });
    assert.equal(c.ways, it.need, 'all the ways are asked'); assert.equal(it.need, it.kind === 'plain' ? 3 : 2);
    first[it.kind] += c.ways / c.sets;
    if (blindPass(it, rules, r)) blind[it.kind] += 1;
    lintMath(target(it)); lintText(stepText(it).ask); lintText(lesson(it));
  }
  assert.equal(n.plain, CARDS * 0.6);
  assert.ok(Math.abs(first.plain / n.plain - 0.15) < 1e-9 && Math.abs(first.coef / n.coef - 0.1) < 1e-9);
  assert.ok(blind.plain / n.plain < 0.06 && blind.coef / n.coef < 0.1, JSON.stringify(blind));
  assert.ok(hintMul > 0);
  console.log('pr-3-1-d blind first try 15% / 10%; blind pass', (blind.plain / n.plain).toFixed(3), (blind.coef / n.coef).toFixed(3), 'hints', hintMul, hintSum);
});
