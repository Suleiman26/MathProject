// node --test src/topics/triangles/types/angle-to-side.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT } from './angle-to-side.js';
import { sample, deckRules, lint, figOk, maths, nums, refused, passes, share, about, angle, printed } from './tri-testkit.mjs';
import { written, sides3, opposite, equalPairs, blind } from './a2-testkit.mjs';

const cards = sample(makeDeck, seeded(35), 6400);
const read = (c) => { const a = written(c.corners()), n = Object.keys(a).join(''), h = [...n].find((x) => a[x] === null), g = Object.values(a).filter(Boolean), [s, v] = maths(c.stick.text)[0].split(' = '); return { a, n, h, g, s, v: +v, third: 180 - g[0] - g[1] }; };
test('all steps from the two written angles and the one side', () => {
  for (const c of cards) {
    const { n, h, g, s, v, third } = read(c); assert.notEqual(g[0], g[1]); assert.ok(g.includes(third)); assert.ok(passes(c.check1([`${third}°`])));
    const all = written(c.corners('done')), opp = all[opposite(n, s)], mate = sides3(n).find((x) => x !== s && all[opposite(n, x)] === opp); assert.equal(all[h], third);
    assert.equal(c.two.right, mate || 'no'); assert.equal(maths(c.two.ask)[0], s);
    for (const o of c.two.opts) if (o.key !== c.two.right) { const t = c.two.wrong(o.key), m = maths(t); lint(t); assert.equal(m[0], s); assert.equal(m[1], `${opp}°`); if (o.key !== 'no') { assert.equal(m[2], o.key); assert.equal(m[3], `${all[opposite(n, o.key)]}°`); assert.notEqual(m[1], m[3]); } }
    if (mate) { assert.ok(passes(c.len.check([String(v)]))); assert.equal(c.eq, null); assert.equal(printed(c.fig, mate), String(v)); [c.len.ask, c.len.solved].forEach((t) => lint(t)); } else { assert.equal(c.len, null); assert.deepEqual(equalPairs(c.fig, n), [c.eq.right]); [c.eq.ask, c.eq.why, c.eq.wrong(), ...c.eq.opts.map((o) => o.text)].forEach((t) => lint(t)); for (const o of c.eq.opts) if (o.key !== c.eq.right) assert.ok(o.key.includes(s)); const [p, q] = c.eq.why.match(/∢[A-Z]/g).map((x) => all[x[1]]); assert.equal(p, q); }
    assert.equal(equalPairs(c.fig, n).length, 1); for (const x of n) { const [p, q] = [...n].filter((y) => y !== x); assert.ok(Math.abs(angle(c.fig, x, p, q) - all[x]) < 1e-6); }
    [c.text, c.stick.text, c.solved1, c.two.ask, c.two.why, ...c.two.opts.map((o) => o.text)].forEach((t) => lint(t));
  }
});
test('wrong numbers: true messages, never the answer', () => {
  for (const c of cards.slice(0, 200)) { const { a, g, v, third } = read(c); void a;
    for (let x = 1; x < 200; x++) { if (x !== third) { const t = refused(c.check1([String(x)]))[0], m = t.match(/= ([\d.]+)°\]\] הסכום הוא \[\[([\d.]+)°/); if (m) assert.equal(+m[1] + g[0] + g[1], +m[2]); }
      if (c.len && x !== v) { const t = refused(c.len.check([String(x)]))[0]; assert.ok(!nums(t).includes(v), t); if (/גודל של זווית/.test(t)) assert.ok([...g, third].includes(x)); } } }
});
test('texts, drawings, deck, blind rules', () => {
  Object.values(TEXT).forEach((t) => lint(t)); for (const c of cards.slice(0, 1500)) figOk(c.fig, { at: c.sig });
  const ks = (c) => c.two.opts.map((o) => o.key), big = (c, d) => { const { a, s, n } = read(c), v = [...n].filter((x) => a[x]).sort((x, y) => d * (a[y] - a[x]))[0]; return ks(c).find((k) => k !== s && k.includes(v)); };
  blind('3-5-h step 2', cards, (c) => c.two.right, { first: (c) => ks(c)[0], second: (c) => ks(c)[1], none: () => 'no', 'a side at the biggest given corner': (c) => big(c, 1), 'a side at the smallest': (c) => big(c, -1), 'opposite the asked corner': (c) => ks(c).find((k) => !k.includes(read(c).h)) || 'no', 'the side of the asked corner': (c) => ks(c).find((k) => k.includes(read(c).h)) }, 0.55);
  about(share(cards, (c) => c.two.right === 'no'), 0.25); console.log('different cards', deckRules(cards, 3000));
});
