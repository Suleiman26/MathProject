// qtypes ea-6-2-d "הפער בין הריבועים": node --test src/topics/equations-advanced/square-gap.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, FIRST, card, gap, ask1, check1, solved1, pic, spec, ask2, lesson } from './square-gap.js';
import { seeded } from './more-kit.js';
import { checkSlide, bare } from '../../components/slide/slide-testkit.mjs';
import { deal, fresh, said, lint, pieces, shortcuts, sums } from './sl2-testkit.mjs';

const cards = deal(makeDeck, seeded(12), 3000), all = [...new Map(cards.map((c) => [c.sig, c])).values()];
/** big square minus the two small ones */
const real = (S, a) => S * S - a * a - (S - a) * (S - a);
test('step 2: one right cut, ten places or more, true messages, the open picture knows nothing', () => {
  const out = checkSlide({ makeDeck: () => makeDeck(seeded(3)), n: 1500, spec: (it) => ({
    ...spec(it), pic: pic(it), says: [`${it.a} ו-${it.S - it.a}`, `a = ${it.a}`], other: card(it.S, it.a0, it.a === 5 ? 6 : 5),
    truth: (v, m) => { const n = pieces(m).map(Number); return n[0] === v && n[1] === it.S - v && n[2] === real(it.S, v) && n[3] === it.G && n[2] !== n[3]; },
  }) });
  console.log('ea-6-2-d', JSON.stringify(out)); assert.ok(out.places >= 10 && out.blind < 0.12);
});
test('cards and step 1', () => {
  fresh(cards); assert.deepEqual([FIRST.S, gap(20, 4), FIRST.G], [20, 128, 192]);
  for (const it of all) {
    const { S, a0, a } = it, g = real(S, a0), b = S - a0; assert.ok(S >= 20 && S <= 26 && a0 < b && a <= S - a && a !== a0); assert.equal(it.G, real(S, a)); assert.equal(gap(S, a0), g); assert.notEqual(g, it.G);
    [ask1(it), ask2(it), solved1(it), spec(it).solved].forEach((t) => lint(t)); assert.equal(sums(solved1(it)), 1); assert.equal(sums(spec(it).solved), 1); assert.ok(bare(solved1(it)).endsWith(`= ${g}`)); assert.deepEqual(check1(it, [`${g}`]).ok, [true]);
    for (const v of [0, a0 * b, a0 * a0 + b * b, S * S, a0 * a0, b * b, -g, 2 * g, g + 1, a0 + b, 4 * (a0 + b)]) {
      if (v === g) continue; const m = said(check1(it, [`${v}`]).msgs[0]); assert.ok(!m.includes(`[[${g}]]`), m);
      if (/מלבן אחד/.test(m)) assert.equal(v, a0 * b); if (/סכום השטחים/.test(m)) { assert.equal(v, a0 * a0 + b * b); assert.ok(m.includes(`[[${S * S}]]`)); } if (/כולו/.test(m)) assert.equal(v, S * S); if (/חיובי/.test(m)) assert.ok(v < 0); if (/לא ממלאים/.test(m)) assert.equal(v, 0);
    }
  }
  lint(lesson);
});
test('shortcuts', () => {
  const out = shortcuts(cards, { 'step 1: one rectangle': (c) => c.a0 * (c.S - c.a0) === gap(c.S, c.a0), 'step 2: the middle': (c) => c.a === Math.floor(c.S / 2), 'step 2: always 8': (c) => c.a === 8, 'step 2: twice a0': (c) => c.a === 2 * c.a0 });
  console.log('ea-6-2-d', all.length, 'cards', JSON.stringify(out)); Object.values(out).forEach((v) => assert.ok(v < 0.2));
});
