// node --test src/topics/quadrilaterals/types/squares-row.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT } from './squares-row.js';
import { shows, figOk, textOk, wrongTexts, different } from './qd-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(35)); for (let i = 0; i < 4500; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [`${c.sig}|${c.opts.map((o) => o.key)}`, c])).values()];

test('the truth from the text: edges counted one by one on the grid', () => {
  for (const c of uniq) {
    const [k, a] = [...c.text.matchAll(/\[\[(\d+)\]\]/g)].map((m) => Number(m[1]));
    const edges = {}; for (let i = 0; i < k; i++) for (const e of [`h${i},0`, `h${i},1`, `v${i}`, `v${i + 1}`]) edges[e] = (edges[e] || 0) + 1;
    const out = Object.values(edges).filter((x) => x === 1).length, ins = Object.values(edges).filter((x) => x === 2).length * 2;
    assert.deepEqual(c.check1([String(out * a)]).ok, [true]); assert.equal(c.right, `n${ins}`); assert.notEqual(out * a, k * a * a);
    assert.equal(c.opts.length, 4); assert.equal(new Set(c.opts.map((o) => o.text)).size, 4); assert.equal(c.opts.filter((o) => o.key === c.right).length, 1);
    assert.equal(Number(c.ask.match(/הוא \[\[(\d+)\]\]/)[1]), 4 * k * a);
    assert.deepEqual(shows(c.fig, c.veil(0)), { 's:_p_s': String(a) }); figOk(c.fig, c.h);
    textOk(c.text, c.ask, c.why, c.done1, TEXT.lesson, c.opts.map((o) => o.text), c.opts.filter((o) => o.key !== c.right).map((o) => c.wrong(o.key)));
    for (const o of c.opts) if (o.key !== c.right && o.key[0] === 'n') { const m = Number(o.key.slice(1)), t = c.wrong(o.key); if (/הקווים הפנימיים/.test(t)) assert.equal(m, ins / 2); if (/מספר הריבועים/.test(t)) assert.equal(m, k); if (/כל הצלעות/.test(t)) assert.equal(m, 4 * k); }
  }
});
test('step 2: no blind rule wins: by the size of the count, by the place, by the words', () => {
  const by = { small: 0, mid: 0, big: 0 }, at = [0, 0, 0, 0]; let longest = 0;
  for (const c of cards) {
    const ns = c.opts.filter((o) => o.key[0] === 'n').map((o) => Number(o.key.slice(1))).sort((x, y) => x - y), i = ns.indexOf(c.n);
    by[['small', 'mid', 'big'][i]] += 1 / cards.length; at[c.opts.findIndex((o) => o.key === c.right)] += 1 / cards.length;
    const len = Math.max(...c.opts.map((o) => o.text.length)); if (c.opts.find((o) => o.key === c.right).text.length === len) longest += 1 / cards.length;
  }
  for (const x of Object.values(by)) assert.ok(x > 0.28 && x < 0.39, JSON.stringify(by)); for (const x of at) assert.ok(Math.abs(x - 0.25) < 0.03, String(at)); assert.ok(longest < 0.5, String(longest));
});
test('step 1 messages: clean, true, no answer in them', () => {
  for (const c of uniq) {
    const { k, a, P, all, area } = c;
    for (const [, v, t] of wrongTexts(c.check1, [P], [all, all - (k - 1) * a, area, (k + 1) * a, 2 * k * a, 4 * a, k * a, 1, 999], [])) {
      if (/סכום ההיקפים/.test(t)) assert.equal(v, all);
      if (/זה השטח/.test(t)) assert.equal(v, area);
      if (/ריבוע אחד/.test(t)) assert.equal(v, 4 * a);
      if (/קו פנימי/.test(t)) assert.equal(v, (3 * k + 1) * a);
    }
  }
});
test('many cards', () => { cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); }); assert.equal(different(cards), 54); });
