import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck } from './side-perimeter.js';
import { at, blind, deckRules, figOk, len, lint, nums, passes, pickRules, places, printed, refused, root, sample, strip } from './a4-testkit.mjs';

const cards = sample(makeDeck, seeded(24), 4000);
const read = (c) => { const [, on, e, P] = strip(c.text).match(/הצלע ([A-Z]{2}) הוא (.+?) \(.*ההיקף הוא (\d+)/), x = root(`${e} = ${P / 3}`); return { on, e, P: +P, x, s: P / 3 }; };
test('3-11-h: the perimeter gives x and the side', () => {
  for (const c of cards) {
    const { on, e, P, x, s } = read(c); assert.ok(Number.isInteger(x) && Number.isInteger(s) && x > 1 && s > 3); assert.equal(at(e, x), s); pickRules(c, x); assert.ok(passes(c.check([s])));
    assert.equal(printed(c.fig, on).replace('−', '-'), e); const n = c.names; for (const z of [n[0] + n[2], n[1] + n[2]]) assert.ok(Math.abs(len(c.fig, z) / len(c.fig, n[0] + n[1]) - 1) < 1e-9);
    assert.equal(at(c.line.split(' = ')[0], 0), P); for (const t of [c.text, c.solved]) lint(t); lint(`[[${c.line}]]`);
    const v = c.veil(null); assert.equal(Object.values(v).filter((q) => q === 'hide').length, 2);
    for (const w of [P, 2 * s, x, s + 1, s + 0.5, '0'].filter((q) => q !== s)) refused(c.check([w]));
    assert.equal(nums(refused(c.check([s + 1.5]))[0]).includes(3 * s + 4.5) || c.x === s + 1.5 || at(e, x) !== s, true);
  }
});
test('3-11-h: each wrong equation has the text of its own mistake', () => {
  for (const c of cards) { const { e, P } = read(c); for (const o of c.pick.opts) { if (o === c.pick.right) continue; const t = c.pick.msg(o), l = o.split(' = ')[0]; if (l === e) assert.match(t, /שלוש צלעות יחד/); else if (l === `2(${e})`) assert.match(t, /רק שתי צלעות/); else { assert.equal(at(l, 1) - at(l, 0), 3 * (at(e, 1) - at(e, 0))); assert.equal(at(l, 0), at(e, 0)); assert.match(t, /נכפל/); } } assert.equal(+c.pick.right.split(' = ')[1], P); }
});
test('3-11-h: every drawing is clean', () => { for (const c of cards.slice(0, 1200)) figOk(c.fig, { shown: c.fig.sides.map((s) => [s.a, s.b].sort().join('')) }); });
test('3-11-h: different cards; the form 3( ) is the idea itself (reported), the rest is by turns', () => {
  console.log('3-11-h different:', deckRules(cards, 250)); places(cards, (c) => c.pick.opts.indexOf(c.pick.right), 4);
  const by = (f) => (c) => c.pick.opts.reduce((a, o) => (f(o) > f(a) ? o : a));
  blind('3-11-h equation', cards, (c) => c.pick.right, { 'first longest': by((o) => o.length), shortest: by((o) => -o.length), 'biggest number first': by((o) => +(o.match(/^\d+/) || [1])[0]) }, 0.75);
});
