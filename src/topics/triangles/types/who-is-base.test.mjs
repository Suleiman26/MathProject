// node --test src/topics/triangles/types/who-is-base.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT } from './who-is-base.js';
import { sample, deckRules, lint, figOk, maths, places, share } from './tri-testkit.mjs';
import { sides3, opposite, equalPairs, blind } from './a2-testkit.mjs';

const cards = sample(makeDeck, seeded(32), 5400);
test('base and apex from the names; the way back; the drawings say the same', () => {
  for (const c of cards) {
    const legs = c.given.eq.split(' = '), n = c.given.name, base = sides3(n).find((s) => !legs.includes(s));
    assert.equal(c.one.right, base); assert.equal(c.two.right, opposite(n, base)); assert.deepEqual(equalPairs(c.A.fig, n), [[...legs].sort().join(' = ')]);
    for (const o of c.one.opts) if (o.key !== base) { assert.ok(legs.includes(o.key)); lint(c.one.wrong(o.key)); }
    for (const o of c.two.opts) if (o.key !== c.two.right) { assert.ok(base.includes(o.key)); lint(c.two.wrong(o.key)); }
    const [n2, b2] = maths(c.text3); assert.ok(![...n2].some((x) => n.includes(x)));
    const ok = c.three.opts.map((o) => o.key).filter((k) => !k.includes(b2)); assert.deepEqual(ok, [c.three.right]); assert.deepEqual(equalPairs(c.B.fig, n2), ok);
    assert.equal(maths(c.three.wrong())[0], b2);
    [c.text3, c.one.why, c.two.why, c.three.why, c.three.wrong(), ...[...c.one.opts, ...c.two.opts, ...c.three.opts].map((o) => o.text)].forEach((t) => lint(t));
  }
});
test('texts, drawings, deck, places; the base of step 3 is rarely the side below', () => {
  Object.values(TEXT).forEach((t) => lint(t));
  for (const c of cards.slice(0, 1200)) { figOk(c.A.fig, { at: c.sig }); figOk(c.B.fig, { at: c.sig }); }
  for (const [k, f] of [['one', (c) => c.one], ['two', (c) => c.two], ['three', (c) => c.three]]) { places(cards, (c) => f(c).opts.findIndex((o) => o.key === f(c).right), 3); void k; }
  const below = (c) => { const n = c.n2, y = (v) => c.B.fig.points[v][1], m = Math.min(...n.map(y)), at = n.filter((v) => Math.abs(y(v) - m) < 1e-6); return at.length === 2 ? at.sort().join('') : null; };
  const s = share(cards, (c) => below(c) === c.B.base); console.log('base below', s.toFixed(2)); assert.ok(s < 0.2);
  blind('3-4-g step 1', cards, (c) => c.one.right, { 'the first side named': (c) => maths(`[[${c.given.eq}]]`)[0].slice(0, 2), first: (c) => c.one.opts[0].key }, 0.4);
  blind('3-4-g step 2', cards, (c) => c.two.right, { first: (c) => c.two.opts[0].key, 'middle letter': (c) => c.two.opts[1].key }, 0.4);
  const n = deckRules(cards, 100, (c) => c.kind); console.log('different cards', n, 'with the drawing', new Set(cards.map((c) => c.sig + c.A.b + c.B.b)).size);
});
