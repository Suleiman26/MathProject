// node --test src/topics/triangles/types/from-angles.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT } from './from-angles.js';
import { sample, deckRules, lint, figOk, angle, maths, nums, refused, passes } from './tri-testkit.mjs';
import { written, opposite, equalPairs, blind, sides3 } from './a2-testkit.mjs';

const cards = sample(makeDeck, seeded(31), 6000);
const openOf = (c) => { const a = written(c.corners()), n = Object.keys(a).join(''), h = [...n].find((x) => a[x] === null); return { a, n, h, third: 180 - Object.values(a).reduce((x, y) => x + (y || 0), 0) }; };
test('the third angle and the equal sides, from the two written angles', () => {
  for (const c of cards) {
    const { a, n, h, third } = openOf(c); assert.ok(third >= 20); assert.ok(passes(c.check([String(third)])) && passes(c.check([`${third}°`])));
    const all = written(c.corners('done')); assert.equal(all[h], third); assert.equal(maths(c.solved)[0], `∢${h} = ${third}°`);
    const eq = sides3(n).flatMap((s, i, S) => S.slice(i + 1).filter((t) => all[opposite(n, s)] === all[opposite(n, t)]).map((t) => `${s} = ${t}`));
    assert.ok(eq.length <= 1); assert.equal(c.two.right, eq[0] || 'no'); assert.deepEqual(equalPairs(c.fig, n), eq);
    for (const v of n) { const [p, q] = [...n].filter((x) => x !== v); assert.ok(Math.abs(angle(c.fig, v, p, q) - all[v]) < 1e-6); }
    assert.equal(new Set(c.two.opts.map((o) => o.key)).size, 4);
    for (const o of c.two.opts) if (o.key !== c.two.right) {
      const t = c.two.wrong(o.key); lint(t);
      if (o.key !== 'no') { const [s, p, u, q] = maths(t); assert.equal(o.key, `${s} = ${u}`); assert.equal(p, `${all[opposite(n, s)]}°`); assert.equal(q, `${all[opposite(n, u)]}°`); assert.notEqual(p, q); }
      else { const [x, y] = maths(t).map((m) => m[1]); assert.equal(all[x], all[y]); }
    }
    if (c.two.right !== 'no') assert.equal(all[maths(c.two.why)[0][1]], all[maths(c.two.why)[0].at(-1)]);
    void a;
  }
});
test('every wrong whole angle: the message is true and never names the answer', () => {
  for (const c of cards.slice(0, 250)) { const { a, third } = openOf(c), sum = Object.values(a).reduce((x, y) => x + (y || 0), 0);
    for (const v of [-5, 0, 0.5, 41.25, 200, ...Array.from({ length: 179 }, (_, i) => i + 1)]) { if (v === third) continue;
      const t = refused(c.check([String(v)]))[0], m = t.match(/= ([\d.]+)°\]\] הסכום הוא \[\[([\d.]+)°/);
      if (m) { assert.ok(Math.abs(+m[1] + sum - m[2]) < 0.011); assert.notEqual(+m[2], 180); } else if (/הסכום של שתי/.test(t)) assert.equal(v, sum); else assert.ok(v <= 0 || v >= 180);
      if (sum + v !== third) assert.ok(!nums(t).includes(third) || third === 180, `${t} names ${third}`); } }
});
test('texts, drawings, deck, blind rules', () => {
  Object.values(TEXT).forEach((t) => lint(t));
  for (const c of cards) [c.text, c.solved, c.two.why, ...c.two.opts.map((o) => o.text), ...c.corners().map((x) => x.text), ...c.corners('done').map((x) => x.text)].forEach((t) => lint(t));
  for (const c of cards.slice(0, 1500)) figOk(c.fig, { at: c.sig });
  const n = deckRules(cards, 1500, (c) => c.kind); console.log('different cards', n);
  const R = (c) => c.two.right, ks = (c) => c.two.opts.map((o) => o.key), hid = (c) => openOf(c).h;
  blind('3-4-a step 2', cards, R, {
    first: (c) => ks(c)[0], second: (c) => ks(c)[1], third: (c) => ks(c)[2], none: () => 'no',
    'both sides at the asked corner': (c) => ks(c).find((k) => k.split(' = ').every((s) => s.includes(hid(c)))),
    'legs at the biggest given corner': (c) => { const { a } = openOf(c), v = Object.keys(a).sort((x, y) => a[y] - a[x])[0]; return ks(c).find((k) => k.split(' = ').every((s) => s.includes(v))); },
    'legs at the smallest given corner': (c) => { const { a } = openOf(c), v = Object.keys(a).filter((x) => a[x]).sort((x, y) => a[x] - a[y])[0]; return ks(c).find((k) => k.split(' = ').every((s) => s.includes(v))); },
  }, 0.4);
});
