import test from 'node:test';
import assert from 'node:assert/strict';
import { KINDS, make, makeDeck, rules, stepText, lesson, after } from './add-two.js';
import { judge } from '../../components/tiles/tile-step-core.js';
import { rng, checkCard, lintText, blindPass } from '../../components/tiles/tile-step-testkit.mjs';

const CARDS = 4000;
test('the plan\'s card: 3, 5, 9 → 7', () => {
  const it = { ...make(rng(1), ['new', true]), list: [3, 5, 9], target: 7 };
  assert.equal(rules.right([{ n: 7 }, { n: 8 }], it), true);
  assert.equal(rules.right([{ n: 4 }, { n: 7 }], it), false);
  assert.equal(rules.miss([{ n: 6 }, { n: 4 }], it), 'אחרי שמסדרים את חמשת המספרים, המספר האמצעי הוא [[5]], ולא [[7]]');
});
test(`${CARDS} cards: ways, messages, rates`, () => {
  const r = rng(14), deal = makeDeck(r);
  const n = {}, ways = { new: 2, side: 3, keep: 5 };
  let blind = 0, knowsTile = 0, news = 0, ups = 0;
  const rule = { 'two biggest': 0, 'two smallest': 0, 'nearest two': 0, 'smallest and biggest': 0 };
  const lesFor = new Set();
  for (let i = 0; i < CARDS; i++) {
    const it = deal();
    n[it.kind] = (n[it.kind] || 0) + 1;
    assert.equal(new Set([...it.list, ...it.tiles.map((t) => t.n)]).size, 3 + it.tiles.length, 'a tile is in the list');
    assert.ok(it.list[0] < it.list[1] && it.list[1] < it.list[2]);
    // truth: the target is in the five numbers, with two below it and two above it
    const c = checkCard(it, rules, (ts) => {
      const f = [...it.list, ts[0].n, ts[1].n];
      return f.includes(it.target) && f.filter((x) => x < it.target).length === 2 && f.filter((x) => x > it.target).length === 2 ? 'yes' : 'no';
    });
    assert.equal(c.ways, ways[it.kind]); assert.equal(it.need, 2);
    assert.equal(stepText(it).ask.includes('יש יותר'), c.ways > 2);
    if (blindPass(it, rules, r)) blind += 1;
    if (it.kind === 'new') {
      news += 1; if (it.up) ups += 1;
      const k = it.tiles.findIndex((t) => t.n === it.target); assert.ok(k >= 0); assert.equal(it.tiles.length, 7);
      if (blindPass(it, rules, r, (ids) => ids.includes(k))) knowsTile += 1;
    } else assert.equal(it.tiles.length, 6);
    const m = it.tiles.length, near = it.tiles.map((t, k) => [Math.abs(t.n - it.target), k]).sort((a, b) => a[0] - b[0]);
    const tryIt = (name, ids) => { if (judge(it, rules, ids, []).kind === 'new') rule[name] += 1; };
    tryIt('two biggest', [m - 1, m - 2]); tryIt('two smallest', [0, 1]); tryIt('smallest and biggest', [0, m - 1]);
    tryIt('nearest two', [near[0][1], near[1][1]]);
    lintText(stepText(it).ask); lintText(lesson(it)); lesFor.add(`${it.kind}${it.up}`);
    assert.equal(after(it.tiles.slice(0, 2), it).length, 5);
  }
  assert.equal(KINDS.length, 20); assert.equal(lesFor.size, 6);
  assert.equal(n.new, CARDS * 0.5); assert.equal(n.side, CARDS * 0.3); assert.equal(ups, news / 2);
  assert.ok(knowsTile / news > 0.35 && knowsTile / news < 0.45, String(knowsTile / news));
  Object.values(rule).forEach((x) => assert.ok(x / CARDS < 0.55));
  console.log('st-2-4-f blind pass', blind / CARDS, '· knows only the target tile', (knowsTile / news).toFixed(3), '· first-try rules', JSON.stringify(Object.fromEntries(Object.entries(rule).map(([k, x]) => [k, +(x / CARDS).toFixed(2)]))));
});
