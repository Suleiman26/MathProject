// node --test src/topics/quadrilaterals/types/area-to-diagonal.test.mjs   (BLIND=1 prints the blind rates)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT, HALF } from './area-to-diagonal.js';
import { shows, long, figOk, textOk, wrongTexts, different } from './qd-testkit.mjs';
import { optionsOk, blindOk } from './eq-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(6)); for (let i = 0; i < 2000; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig, c])).values()], AC = 's:_ma_na', BD = 's:_md_nd';

test('the truth from the text and the drawing: S = AC · BD / 2, the side by Pythagoras', () => {
  for (const c of uniq) {
    const [S, d] = [...c.text.matchAll(/\[\[(\d+)\]\]/g)].map((m) => Number(m[1])), given = c.text.match(/והאלכסון \[\[(..)\]\]/)[1], x = 2 * S / d;
    const s = shows(c.fig, c.veil(0)), e = shows(c.fig, c.veil(2)), id = { AC, BD }, miss = given === 'AC' ? 'BD' : 'AC';
    assert.equal(s[id[given]], String(d)); assert.equal(s[id[miss]], 'x'); assert.equal(e[id[miss]], String(x));
    assert.ok(Math.abs(long(c.fig, given) / long(c.fig, miss) - d / x) < 1e-9);
    optionsOk(c, x); assert.ok(c.solved[0].includes(String(x)) && c.solved[0].includes(miss)); figOk(c.fig, c.h);
    assert.deepEqual(c.known, [`AC = ${e[AC]}`, `BD = ${e[BD]}`]);
    if (c.his) { assert.ok(!c.check && S === 40 && d === 10); continue; }
    const side = Math.hypot(d / 2, x / 2); assert.ok(Number.isInteger(side)); assert.equal(s['s:AB'], '?'); assert.equal(e['s:AB'], String(side));
    assert.ok(Math.abs(long(c.fig, 'AB') / long(c.fig, given) - side / d) < 1e-9); assert.deepEqual(c.check([String(side), String(4 * side)]).ok, [true, true]);
  }
});
test('the messages', () => {
  textOk(TEXT.lesson);
  for (const c of uniq) {
    textOk(c.text); if (c.his) continue; textOk(c.done);
    const { p, q, d, x, side, P, S } = c;
    for (const [i, v, t] of wrongTexts(c.check, [side, P], [p, q, d, x, p + q, d + x, 2 * (d + x), 2 * side, side, P, side * side, S, S / 2, 1, 0], [2])) {
      if (/זה השטח/.test(t)) assert.equal(v, S);
      if (/השלמים/.test(t)) assert.ok(Math.abs(v - Math.hypot(d, x)) < 1e-9);
      if (/חצי מאלכסון/.test(t)) assert.ok(v === d / 2 || v === x / 2);
      if (/^זה אלכסון/.test(t)) assert.ok(v === d || v === x);
      if (/שתי צלעות/.test(t)) assert.ok(i && v === 2 * side);
    }
  }
});
test('the cards, the option', () => { cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); }); assert.equal(different(cards), 2 * HALF.length + 1); blindOk(cards); });
