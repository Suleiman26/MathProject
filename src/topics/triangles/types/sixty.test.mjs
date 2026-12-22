import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck } from './sixty.js';
import { about, angle, blind, deckRules, distinct, figOk, lint, longest, passes, places, refused, sample, share, shortest, strip } from './a4-testkit.mjs';

const cards = sample(makeDeck, seeded(25), 4000);
const read = (c) => {
  const t = strip(c.text), g = +t.match(/(\d+)°/)[1], [, N, u, v] = t.match(/([A-Z]{3}) נתון: ([A-Z]{2}) = ([A-Z]{2})/), top = [...u].find((x) => v.includes(x)), from = (t.match(/∢([A-Z]) = /) || [])[1];
  const angs = (b) => Object.fromEntries([...N].map((n) => [n, n === top ? 180 - 2 * b : b]));
  return { g, N: [...N], top, from, cases: from ? [angs(from === top ? (180 - g) / 2 : g)] : [angs((180 - g) / 2), angs(g)] };
};
test('3-11-g: the angles and the conclusion come out of the text; both cases are real triangles', () => {
  for (const c of cards) {
    const { N, top, from, cases, g } = read(c), all = cases.map((a) => N.every((n) => a[n] === 60));
    assert.ok(all.every((v) => v === all[0])); assert.equal(c.two.right, all[0] ? 'all' : 'two'); assert.equal(all[0], g === 60);
    for (const a of cases) assert.ok(N.every((n) => a[n] > 0 && Number.isInteger(a[n])));
    const want = from ? N.filter((n) => n !== from).map((n) => cases[0][n]) : [cases[0][N.find((n) => n !== top)], cases[1][top]];
    assert.ok(passes(c.check(want))); for (const r of c.rows) lint(r.s, 24);
    // the loose corners never print an open angle before the answer, and print the true ones after it
    for (const p of c.parts(undefined)) assert.equal(p.filter((k) => k.d != null).length, 1);
    c.parts('done').forEach((p, i) => p.forEach((k, j) => { assert.equal(k.d, cases[i][N[j]]); lint(k.text); }));
    for (const t of [c.text, ...c.solved, ...c.caps, c.two.why, c.two.wrong('x')]) lint(t);
    for (const v of [180 - g, 2 * g, g, 1, 200, 0]) { const w = want.map((x) => (x === v ? x + 1 : v)); { const k = c.check(w); refused(k, k.msgs.length); assert.ok(k.msgs.length === 1 || k.msgs[0] !== k.msgs[1]); assert.ok(k.ok.every((z) => !z)); } }
  }
});
test('3-11-g: the drawings at the end are exact and clean', () => {
  for (const c of cards.slice(0, 1200)) { const { cases, N } = read(c); (c.figs.length === 1 ? [cases[0]] : cases).forEach((a, i) => { figOk(c.figs[i], { shown: [] }); N.forEach((n) => { const [p, q] = N.filter((m) => m !== n); assert.ok(Math.abs(angle(c.figs[i], n, p, q) - a[n]) < 1e-6); }); }); }
});
test('3-11-g: cards, kinds, places, blind; nothing says "isosceles" about the given triangle', () => {
  const n = distinct(cards); console.log('3-11-g different:', n); assert.ok(n > 500); assert.ok(cards.every((c) => !/שווה שוקיים/.test(c.text)));
  about(share(cards, (c) => c.sixty), 0.5); about(share(cards, (c) => c.either), 0.2);
  blind('3-11-g kind', cards, (c) => c.two.right, { longest: (c) => longest(c.two.opts), shortest: (c) => shortest(c.two.opts), first: (c) => c.two.opts[0].key, 'always unsure': (c) => (c.either ? 'unsure' : 'two') }, 0.55);
});
