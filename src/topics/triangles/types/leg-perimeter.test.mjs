// node --test src/topics/triangles/types/leg-perimeter.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { lintW, ev } from '../../equations-advanced/more-testkit.mjs';
import { layout, honestyIssues, snugH } from '../../../components/geo/geo-core.js';
import { makeDeck, TEXT } from './leg-perimeter.js';

const cards = []; { const d = makeDeck(seeded(8)); for (let i = 0; i < 4000; i++) cards.push(d()); }
const holds = (eq, x) => { const [l, r] = eq.split('='); return Math.abs(ev(l, x) - ev(r, x)) < 1e-9; };

test('the truth from the text and the drawing: only the right equation is solved by the missing side', () => {
  for (const c of cards) {
    const [P, g] = [...c.text.matchAll(/\[\[(\d+)\]\]/g)].map((m) => Number(m[1]));
    const missLeg = /מה אורך השוק/.test(c.text), x = missLeg ? (P - g) / 2 : P - 2 * g;
    assert.equal(c.answer, x); assert.ok(Number.isInteger(x) && x > 0);
    assert.equal(c.pick.opts.length, 4); assert.equal(new Set(c.pick.opts).size, 4);
    assert.deepEqual(c.pick.opts.filter((e) => holds(e, x)), [c.pick.right]); assert.equal(c.equation, c.pick.right);
    const Q = c.fig.points, d = (a, b) => Math.hypot(Q[a][0] - Q[b][0], Q[a][1] - Q[b][1]);
    const leg = missLeg ? x : g, base = missLeg ? g : x;
    assert.ok(2 * leg > base); assert.ok(Math.abs(d('A', 'B') / d('B', 'C') - leg / base) < 1e-9); assert.ok(Math.abs(d('A', 'B') - d('A', 'C')) < 1e-9);
    assert.equal(c.fig.sides.find((s) => s.value).value, String(g));
  }
});
test('texts and drawings', () => {
  for (const c of cards) {
    for (const t of [c.text, c.ask, ...c.solvedText, TEXT.lesson, ...c.pick.opts.filter((e) => e !== c.pick.right).map(c.pick.msg)]) assert.deepEqual(lintW(t), [], t);
    for (const e of c.pick.opts) if (e !== c.pick.right) assert.ok(!/\d/.test(c.pick.msg(e)), 'a message names no number');
  }
  for (const c of new Map(cards.map((x) => [x.sig, x])).values()) { assert.deepEqual(honestyIssues(c.fig), [], c.sig); assert.deepEqual(layout(c.fig, { H: snugH(c.fig) }).errors, [], c.sig); }
});
test('the deck: both directions equally, the right equation in every place, many cards', () => {
  assert.equal(cards.filter((c) => c.kind === 'leg').length, 2000);
  const at = [0, 0, 0, 0]; for (const c of cards) at[c.pick.opts.indexOf(c.pick.right)] += 1 / 4000;
  for (const a of at) assert.ok(Math.abs(a - 0.25) < 0.04, String(at));
  assert.ok(new Set(cards.map((c) => c.sig)).size > 150);
});
