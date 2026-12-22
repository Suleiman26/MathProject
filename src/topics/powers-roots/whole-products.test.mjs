import test from 'node:test';
import assert from 'node:assert/strict';
import { allTrays, divides, kernel, isSquare, makeDeck, rules, stepText, families, lesson } from './whole-products.js';
import { rng, checkCard, lintText, blindPass } from '../../components/tiles/tile-step-testkit.mjs';

const CARDS = 3000;
const sq = new Set(Array.from({ length: 60 }, (_, i) => i * i));
test('every tray: 6 pairs, the odd one alone, results ≤ 30', () => {
  const t = allTrays();
  assert.ok(t.length >= 65); assert.ok(t.some((x) => x.ns.join() === '2,3,6,8,12,18,27'));
  for (const { ns, fams, odd } of t) {
    const pairs = [];
    for (let i = 0; i < 7; i++) for (let j = i + 1; j < 7; j++) if (sq.has(ns[i] * ns[j])) pairs.push([ns[i], ns[j]]);
    assert.equal(pairs.length, 6); assert.ok(!pairs.flat().includes(odd));
    pairs.forEach(([a, b]) => assert.ok(a * b <= 900));
    ns.forEach((n) => assert.ok(n >= 2 && n <= 50 && !sq.has(n)));
    const d = divides(ns); assert.ok(d.ok / d.all <= 0.5);
    fams.forEach((f) => f.forEach((n) => { assert.equal(kernel(n), kernel(f[0])); assert.ok(isSquare(n / kernel(n))); }));
  }
  console.log('pr-4-3-f trays', t.length);
});
test(`${CARDS} cards: ways, messages, rates`, () => {
  const r = rng(12), deal = makeDeck(r);
  let blind = 0, div = 0;
  for (let i = 0; i < CARDS; i++) {
    const it = deal();
    const c = checkCard(it, rules, (ts) => (sq.has(ts[0].n * ts[1].n) ? 'yes' : 'no'));
    assert.equal(c.ways, 6); assert.equal(c.sets, 21); assert.equal(it.need, 4);
    if (blindPass(it, rules, r)) blind += 1;
    if (blindPass(it, rules, r, ([a, b]) => { const x = it.tiles[a].n, y = it.tiles[b].n; return x % y === 0 || y % x === 0; })) div += 1;
    lintText(stepText(it).ask); lintText(lesson(it)); families(it).forEach(lintText);
  }
  assert.ok(blind / CARDS < 0.1); assert.ok(div / CARDS < 0.35, String(div / CARDS));
  console.log('pr-4-3-f blind first try 29%; blind pass', blind / CARDS, '· "one divides the other" pass', div / CARDS);
});
