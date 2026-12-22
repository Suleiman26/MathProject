// node --test src/topics/triangles/types/not-possible.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT } from './not-possible.js';
import { sample, deckRules, lint, figOk, nums, printed, share, about } from './tri-testkit.mjs';

const cards = sample(makeDeck, seeded(12), 4500);
const subsets = (a) => a.reduce((s, x) => [...s, ...s.map((y) => [...y, x])], [[]]);
test('the truth from the given length on the screen, 1 to 3 impossible ones, all four different', () => {
  for (const c of cards) for (const p of [c.one, c.two]) {
    const g = nums(p.text)[0], v = p.opts.map((o) => nums(o.text)[0]), bad = v.filter((x) => (p.step === 1 ? x >= g : x <= g));
    assert.deepEqual(p.right.map(Number).sort(), bad.sort()); assert.ok(bad.length >= 1 && bad.length <= 3); assert.equal(new Set(v).size, 4);
    assert.ok(v.every((x) => x > 0 && Number.isInteger(x * 2))); assert.equal(+c.kind[p.step - 1], bad.length);
    assert.ok(p.fig.sides.some((s) => s.value === String(g)));
  }
});
test('every wrong set of ticks gets a true message', () => {
  for (const c of cards.slice(0, 1500)) for (const p of [c.one, c.two]) {
    const g = nums(p.text)[0], bad = p.right;
    for (const set of subsets(p.opts.map((o) => o.key))) {
      const wrong = set.filter((x) => !bad.includes(x)), missed = bad.filter((x) => !set.includes(x));
      if (!wrong.length && !missed.length) continue;
      const t = p.msg(set); lint(t); assert.ok(!nums(t).length);
      if (wrong.length) assert.match(t, p.step === 1 ? /שקצר מהיתר/ : /שארוך מהניצב/);
      else { assert.equal(/^חסרים/.test(t), missed.length > 1); assert.equal(/לא שווה לו/.test(t), missed.length === 1 && +missed[0] === g); }
    }
  }
});
test('drawings, texts, deck, blind rates', () => {
  Object.values(TEXT).forEach((t) => lint(t));
  for (const c of cards.slice(0, 1500)) for (const p of [c.one, c.two]) { [p.text, p.why].forEach((t) => lint(t)); figOk(p.fig, { at: c.sig }); }
  for (const f of [(c) => c.one, (c) => c.two]) {
    const eq = share(cards, (c) => f(c).right.includes(String(f(c).g))), sorted = (c) => f(c).opts.map((o) => +o.key).sort((a, b) => a - b);
    about(eq, 0.6);
    // "always tick the one at the far end": right only when exactly one is impossible
    about(share(cards, (c) => f(c).right.length === 1), 1 / 3); assert.ok(sorted(cards[0]).length === 4);
  }
  console.log('different cards', deckRules(cards, 3000, (c) => c.kind));
});
