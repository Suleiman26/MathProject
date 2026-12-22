/* qtypes cir-4-1-e: node --test src/topics/circle/types/sector-match.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, spec, why, ALL, FIRST, TEXT, TRIPLES, boxesOf } from './sector-match.js';
import { seeded } from './circ-kit.js';
import { maths } from './circ-testkit.mjs';
import { checkDeck, lint } from '../../../components/sort/sort-testkit.mjs';
import { splitsOf } from '../../equations-advanced/match-testkit.mjs';

const read = (t) => { const [, r, a] = /r = (\d+)\]\], \[\[θ = (\d+)°/.exec(t); return [Number(r), Number(a)]; };
const area = (t) => { const [r, a] = read(t); return (a / 360) * r * r; };
const deal = (seed) => makeDeck(seeded(seed));
/* a shortcut that ranks the cards: the thirds of its own order */
const rank = (f) => (t, it) => { const v = it.cards.map((c) => f(c.text)).sort((x, y) => x - y), i = v.indexOf(f(t)); return `a${it.ns[Math.min(2, Math.floor((3 * i) / v.length))]}`; };

test('4000 rounds: the area from the shown radius and angle, reasons, shortcuts', () => {
  const out = checkDeck({
    makeDeck: () => deal(11), spec, n: 4000, boxOf: (t) => `a${Math.round(area(t) * 1e6) / 1e6}`,
    rules: { 'bigger angle = bigger area': rank((t) => read(t)[1]), 'bigger radius = bigger area': rank((t) => read(t)[0]), 'length of the arc': (t, it) => { const [r, a] = read(t), n = (r * a) / 180; return it.ns.includes(n) ? `a${n}` : null; } },
  });
  assert.ok(out.empty > 0.02);
  const d = deal(3), seen = new Set();
  for (let i = 0; i < 4000; i++) { const it = d(); seen.add(it.sig); assert.ok(it.ns[2] <= 4 * it.ns[0] && it.ns[0] < it.ns[1] && it.ns[1] < it.ns[2]); assert.ok(it.cards.every((c) => c.a !== 150)); }
  console.log(JSON.stringify(splitsOf(deal(5), spec, 4000)), `areas ${TRIPLES.length}, rounds ${seen.size}`);
  assert.ok(seen.size > 100);
});
test('every sector × every other area: the reason is true and never gives the area', () => {
  for (const c of ALL) for (let n = 1; n <= 108; n++) {
    if (n === c.n) continue;
    const w = why(c, `a${n}`), m = maths(w).slice(2); lint(w);
    assert.ok(w.includes(`[[${c.r}]]`) && w.includes(`[[${c.a}°]]`));
    if (/מההיקף/.test(w)) { assert.ok(Math.abs(n - (c.a / 360) * 2 * c.r) < 1e-9 && maths(w)[0].replace(/^π$/, '1π') === `${n}π`); continue; }
    const [, p, q] = /\{(\d+)\|(\d+)\}/.exec(m[0]), whole = Number(m[1].replace('π', ''));
    assert.equal(p / q, c.a / 360); assert.equal(whole, c.r * c.r); assert.notEqual(whole, c.n);
  }
});
test('his three sectors first, texts', () => {
  const t = FIRST[0].cards.map((c) => c.text);
  for (const a of [60, 120, 180]) assert.ok(t.includes(`[[r = 6]], [[θ = ${a}°]]`));
  assert.deepEqual(boxesOf(FIRST[0]).map((b) => b.title), ['[[6π]]', '[[12π]]', '[[18π]]']);
  Object.values(TEXT).forEach((s) => lint(s));
});
