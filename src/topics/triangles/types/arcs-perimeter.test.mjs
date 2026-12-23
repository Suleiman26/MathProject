// node --test src/topics/triangles/types/arcs-perimeter.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT, PAIRS } from './arcs-perimeter.js';
import { sample, deckRules, lint, maths, nums, refused, passes, printed, share, about, len } from './tri-testkit.mjs';
import { honestyIssues, layout, textErrors, snugH } from '../../../components/geo/geo-core.js';
import { sides3, opposite, equalPairs, blind } from './a2-testkit.mjs';

const cards = sample(makeDeck, seeded(34), 6400);
test('step 1 from the marked angles; step 2 from the two given lengths', () => {
  for (const c of cards) {
    const n = maths(c.text)[0], marked = c.fig.angles.filter((a) => a.arcs).map((a) => a.v); assert.equal(marked.length, 2);
    const asked = maths(c.one.ask)[0], eq = marked.map((v) => sides3(n).find((s) => !s.includes(v))), want = eq.includes(asked) ? eq.find((s) => s !== asked) : 'no';
    assert.equal(c.one.right, want); assert.deepEqual(equalPairs(c.fig, n), [[...eq].sort().join(' = ')]);
    for (const o of c.one.opts) if (o.key !== want) { const t = c.one.wrong(o.key), m = maths(t); lint(t); assert.equal(opposite(n, m[0]), m[1].slice(1)); assert.equal(/לא מסומנת/.test(t), !marked.includes(m[1].slice(1))); }
    const g = Object.fromEntries(maths(c.given).map((x) => x.split(' = ')).map(([s, v]) => [s, +v])), leg = eq.map((s) => g[s]).find(Boolean), base = g[sides3(n).find((s) => !eq.includes(s))], P = 2 * leg + base;
    assert.ok(passes(c.check([String(P)]))); assert.deepEqual(nums(c.solved[1]), [leg, leg, base, P]);
    for (const [s, v] of Object.entries(g)) { assert.equal(printed(c.fig, s), String(v)); assert.equal(c.hide[`s:${s}`], 'hide'); assert.ok(Math.abs(len(c.fig, s) / v - len(c.fig, eq[0]) / leg) < 1e-6); }
    assert.equal(c.fig.sides.length, 2);
    [c.text, c.given, c.one.ask, c.one.why, ...c.solved, ...c.one.opts.map((o) => o.text)].forEach((t) => lint(t));
  }
});
test('every wrong perimeter: a true message without the answer', () => {
  for (const c of cards.slice(0, 200)) { const { leg: l, base: b, P } = c;
    for (const v of [0, -3, 7.5, l * b, l * b / 2, 3 * l, 3 * b, ...Array.from({ length: 90 }, (_, i) => i + 1)]) { if (v === P) continue; const t = refused(c.check([String(v)]))[0]; assert.ok(!nums(t).includes(P), t);
      if (/רק שתי צלעות, /.test(t)) assert.equal(v, l + b); if (/פעם אחת/.test(t)) assert.equal(v, l + 2 * b); if (/שתי השוקיים/.test(t)) assert.equal(v, 2 * l); if (/צלע אחת/.test(t)) assert.ok(v === l || v === b); if (/ולא שלוש/.test(t)) assert.ok(v === 3 * l || v === 3 * b); if (/מכפלה/.test(t)) assert.ok(v === l * b || v === l * b / 2); } }
});
test('texts, drawings, deck, blind rules', () => {
  Object.values(TEXT).forEach((t) => lint(t));
  for (const c of cards.slice(0, 1500)) { const L = layout(c.fig, { H: snugH(c.fig) }); assert.deepEqual([...L.errors, ...textErrors(L)], []); const [p, q] = c.legs || equalPairs(c.fig, maths(c.text)[0])[0].split(' = '); assert.deepEqual(honestyIssues(c.fig, { allow: [`${p}=${q}`] }), []); }   // equal angles are marked, so the equal sides need no tick
  const ks = (c) => c.one.opts.map((o) => o.key), drawn = (c, f) => { const o = ks(c).slice(0, 2); return f(len(c.fig, o[0]), len(c.fig, o[1])) ? o[0] : o[1]; };
  blind('3-5-g step 1', cards, (c) => c.one.right, { first: (c) => ks(c)[0], second: (c) => ks(c)[1], none: () => 'no', 'the longer one': (c) => drawn(c, (x, y) => x > y), 'the shorter one': (c) => drawn(c, (x, y) => x < y), 'the side between the marks': (c) => ks(c).find((k) => k === c.B) || ks(c)[0] }, 0.55);
  about(share(cards, (c) => c.one.right === 'no'), 0.25); about(share(cards, (c) => maths(c.given)[0].startsWith(c.B)), 0.5);
  console.log('pairs of lengths', PAIRS.length, 'different cards', deckRules(cards, 1500));
});
