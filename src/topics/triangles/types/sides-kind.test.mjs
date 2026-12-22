import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { NAMES, makeDeck } from './sides-kind.js';
import { about, at, blind, blindPick, distinct, figOk, len, lint, longest, nums, passes, pickRules, places, refused, sample, share, shortest, strip } from './a4-testkit.mjs';

const cards = sample(makeDeck, seeded(21), 4000);
const read = (c) => { const E = c.tiles(undefined).map((t) => t.text), P = nums(c.text)[0], f = (x) => E.reduce((s, e) => s + at(e, x), 0) - P, x = -f(0) / (f(1) - f(0)); return { E, P, x, s: E.map((e) => at(e, x)) }; };
const kindOf = (s) => ({ 1: 'all', 2: 'two', 3: 'none' })[new Set(s).size];

test('2-1-h: x, the sides and the kind come out of the tiles and the perimeter; the triangle exists', () => {
  for (const c of cards) {
    const { P, x, s } = read(c); assert.ok(Number.isInteger(x) && x > 0); pickRules(c, x);
    assert.ok(passes(c.check(s))); assert.equal(c.three.right, kindOf(s)); assert.equal(s.reduce((a, b) => a + b), P);
    const m = Math.max(...s); assert.ok(P - m > m && Math.min(...s) >= 3);
    for (const t of [c.text, c.ask, c.solved, c.three.why, c.three.wrong(), `[[${c.line}]]`, ...c.rows.map((r) => r.s)]) lint(t, 24);
    assert.equal(at(c.line.split(' = ')[0], 0), P); assert.ok(c.tiles('done').every((t, i) => +t.text === s[i] && t.how === 'found'));
    if (kindOf(s) === 'two') { const [, p, q, v] = c.three.why.match(/\[\[([A-Z]+) = ([A-Z]+) = (\d+)\]\]/); assert.equal(s[c.S.indexOf(p)], +v); assert.equal(s[c.S.indexOf(q)], +v); }
  }
});
test('2-1-h: the wrong equations are the mistake their text names', () => {
  for (const c of cards) {
    const { E, x } = read(c), k = E.map((e) => at(e, 1) - at(e, 0)), n = E.map((e) => at(e, 0)), K = k.reduce((a, b) => a + b), N = n.reduce((a, b) => a + b);
    for (const o of c.pick.opts) {
      if (o === c.pick.right) continue;
      const l = o.split(' = ')[0], k2 = at(l, 1) - at(l, 0), n2 = at(l, 0), t = c.pick.msg(o);
      if (/חסרה צלע/.test(t)) assert.ok(k.some((q, i) => K - q === k2 && N - n[i] === n2));
      else if (/פעמיים/.test(t)) assert.ok(k.some((q, i) => K + q === k2 && N + n[i] === n2));
      else if (/כמה פעמים/.test(t)) assert.ok(k2 !== K && n2 === N); else assert.ok(k2 === K && n2 !== N);
    }
    refused(c.check([x, x, x]), new Set(E).size).forEach((m) => assert.match(m, /הערך של/));
    const s = read(c).s; refused(c.check([s[0] + 1, s[1], s[2]]));
  }
});
test('2-1-h: the drawing at the end is exact and clean', () => {
  for (const c of cards.slice(0, 1200)) { const { s } = read(c); figOk(c.fig, { shown: c.S }); c.S.forEach((n, i) => assert.ok(Math.abs(len(c.fig, n) / len(c.fig, c.S[0]) - s[i] / s[0]) < 1e-6)); }
});
test('2-1-h: different cards, kinds 3:3:2, nothing to win without reading', () => {
  cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); }); const n = distinct(cards); console.log('2-1-h different:', n); assert.ok(n > 2000);
  about(share(cards, (c) => c.three.right === 'none'), 3 / 8); about(share(cards, (c) => c.three.right === 'two'), 3 / 8);
  blindPick('2-1-h', cards);
  const twin = (c) => { const e = c.tiles().map((t) => t.text); return new Set(e).size < 3 ? 'two' : 'none'; };
  blind('2-1-h kind', cards, (c) => c.three.right, { longest: (c) => longest(c.three.opts), shortest: (c) => shortest(c.three.opts), 'equal expressions': twin, 'always none': () => 'none' }, 0.5);
  // his example: x + 2, x + 2, 2x - 1 with the perimeter 23
  assert.deepEqual([5 + 2, 5 + 2, 2 * 5 - 1], [7, 7, 9]); assert.ok(strip(NAMES.two).includes('לא שווה צלעות'));
});
