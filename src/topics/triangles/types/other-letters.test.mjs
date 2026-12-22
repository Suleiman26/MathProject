// node --test src/topics/triangles/types/other-letters.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT } from './other-letters.js';
import { sample, deckRules, lint, figOk, len, places, rightAt, printed, maths, distinct, share, about } from './tri-testkit.mjs';

const cards = sample(makeDeck, seeded(13), 4800);
/** an equation in side names and numbers, with the lengths put in: does it hold? */
const holds = (t, val) => { const [l, r] = t.split('=').map((s) => Function(`return ${s.replace(/[A-Z]{2}/g, (n) => `(${val[n]})`).replace(/\^/g, '**')}`)()); return Math.abs(l - r) < 1e-6; };
test('exactly one line is true for the drawing, in both steps', () => {
  for (const c of cards) {
    const names = [c.name[0] + c.name[1], c.name[1] + c.name[2], c.name[0] + c.name[2]], val = Object.fromEntries(names.map((n) => [n, len(c.fig, n)]));
    for (const [s, n] of [[c.one, 4], [c.two, 3]]) {
      assert.equal(s.opts.length, n); assert.equal(new Set(s.opts.map((o) => o.key)).size, n);
      assert.deepEqual(s.opts.map((o) => o.key).filter((k) => holds(k, val)), [s.right]);
      for (const o of s.opts) { lint(o.text); if (o.key !== s.right) lint(s.wrong(o.key)); } lint(s.ask); lint(s.why);
    }
    // the two given lengths: a leg and the hypotenuse, as in the text and in the drawing
    const R = rightAt(c.fig), hyp = names.find((n) => !n.includes(R)), given = maths(c.two.ask).map((m) => m.split(' = '));
    assert.equal(given.length, 2); for (const [n, v] of given) { assert.equal(printed(c.fig, n), v); assert.ok(Math.abs(val[n] - +v) < 1e-6); } assert.ok(given.some(([n]) => n === hyp));
  }
});
test('the messages are true', () => {
  for (const c of cards) {
    const R = rightAt(c.fig), hyp = c.one.right.split(' = ')[1].slice(0, 2);
    for (const { key } of c.one.opts) if (key !== c.one.right) {
      const t = c.one.wrong(key), claimed = key.split(' = ')[1].slice(0, 2);
      if (!key.includes('^')) assert.match(t, /לא את האורכים/); else { assert.equal(maths(t)[1], claimed); assert.ok(claimed.includes(R)); }
    }
    const val = Object.fromEntries(maths(c.two.ask).map((m) => [m.slice(0, 2), +m.split(' = ')[1]]));
    const given = Object.keys(val).find((n) => n !== hyp); let longs = 0, swaps = 0;
    for (const { key } of c.two.opts) if (key !== c.two.right) {
      if (!/= [A-Z]/.test(key)) {                                             // the given leg stands alone, as if it were the hypotenuse
        swaps += 1; assert.equal(key.split(' = ')[1], `${val[given]}^2`); assert.deepEqual(maths(c.two.wrong(key)), [given, hyp]); assert.ok(given.includes(R) && !hyp.includes(R)); continue;
      }
      longs += 1;                                                             // the asked side comes out longer than the hypotenuse
      const x = maths(c.two.wrong(key))[0]; let hit = 0; assert.ok(!(x in val));
      for (let v = 0.5; v < 60; v += 0.001) if (Math.abs(v * v - (val[hyp] ** 2 + Object.entries(val).find(([n]) => n !== hyp)[1] ** 2)) < 0.06) hit = v;
      assert.ok(hit > val[hyp]); assert.ok(Math.abs(Function(`return ${key.replace(x, `(${hit})`).replace(/\^/g, '**').replace('=', '-(')})`)()) < 0.2, key);
    }
    assert.deepEqual([longs, swaps], [1, 1]);                                 // two different mistakes
  }
}, { timeout: 60000 });
test('drawings, deck, places', () => {
  lint(TEXT.lesson); for (const c of cards.slice(0, 1500)) figOk(c.fig, { at: c.sig });
  places(cards, (c) => c.one.opts.findIndex((o) => o.key === c.one.right), 4); places(cards, (c) => c.two.opts.findIndex((o) => o.key === c.two.right), 3);
  // the line without squares ends in the hypotenuse only by chance, so it does not point at the true line
  about(share(cards, (c) => { const z = (k) => k.split(' = ')[1].slice(0, 2); return z(c.one.opts.find((o) => !o.key.includes('^')).key) === z(c.one.right); }), 1 / 3);
  console.log('different cards', deckRules(cards, 1500, (c) => c.kind), 'drawings without numbers', distinct(cards, (c) => c.sig.replace(/\d+,\d+/, '')));
});
