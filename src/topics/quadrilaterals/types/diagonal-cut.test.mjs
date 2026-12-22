// node --test src/topics/quadrilaterals/types/diagonal-cut.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { ev, lineLen } from '../../equations-advanced/more-testkit.mjs';
import { makeDeck, TEXT } from './diagonal-cut.js';
import { shows, figOk, textOk, wrongTexts, different, long } from './qd-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(74)); for (let i = 0; i < 1600; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig, c])).values()];
const areaOf = (P) => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;

test('the truth from the text and from the drawn points; the height reads at a glance', () => {
  for (const c of uniq) {
    const [bc, ad, h] = [...c.text.matchAll(/\[\[([\d.]+)\]\]/g)].map((m) => Number(m[1])), diag = c.text.match(/האלכסון \[\[(\w\w)\]\]/)[1];
    const names = c.T.map(([n]) => n), P = c.fig.points, u = long(c.fig, 'BC') / bc;
    const S = names.map((n) => areaOf([...n].map((x) => P[x])) / u ** 2);
    names.forEach((n) => assert.ok(n.includes(diag[0]) && n.includes(diag[1])));
    S.forEach((s, i) => { const base = names[i].includes('B') && names[i].includes('C') ? bc : ad; assert.ok(Math.abs(s - (base * h) / 2) < 1e-9 && Number.isInteger((base * h) / 2)); });
    const want = S.map((s) => Math.round(s)), all = ((bc + ad) * h) / 2;
    assert.deepEqual(c.check1(want.map(String)).ok, [true, true]); assert.deepEqual(c.check2([String(all)]).ok, [true]); assert.equal(want[0] + want[1], all);
    const [left, right] = c.line.split(' = '); assert.equal(ev(left), Number(right)); assert.equal(Number(right), all); assert.ok(lineLen(c.line) <= 25);
    assert.deepEqual(Object.values(shows(c.fig)).sort(), [bc, ad, h].map(String).sort());
    figOk(c.fig, c.h0, { heights: [[c.fig.from, '_H', c.fig.on]] }); textOk(c.text, c.done1, c.done2, TEXT.lesson, TEXT.title);
  }
});
test('messages: clean, true, no answer in them', () => {
  for (const c of uniq) {
    const { S, T, len, h, all } = c;
    for (const [i, v, t] of wrongTexts(c.check1, S, [2 * S[0], 2 * S[1], S[0], S[1], all, len.BC + h, len.AD + h, 1])) {
      if (/מקבילית/.test(t)) assert.equal(v, 2 * S[i]);
      if (/הבסיס השני/.test(t)) { assert.ok(v === S[1 - i] || v === 2 * S[1 - i]); assert.ok(t.includes(`[[${T[i][0]}]]`) && t.includes(`[[${T[i][1]}]]`)); }
      if (/לא מחברים/.test(t)) assert.equal(v, len[T[i][1]] + h);
    }
    for (const [, v, t] of wrongTexts(c.check2, [all], [2 * all, Math.abs(S[0] - S[1]), S[0], S[1], 1])) {
      if (/פעמיים/.test(t)) assert.equal(v, 2 * all);
      if (/לא מחסרים/.test(t)) assert.ok(v === Math.abs(S[0] - S[1]) && !S.includes(v));
      if (/משולש אחד/.test(t)) assert.ok(S.includes(v));
    }
  }
});
test('many cards; which triangle is the larger one', () => {
  cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); }); assert.ok(different(cards) >= 400, `${different(cards)}`);
  const k = cards.filter((c) => c.S[0] > c.S[1]).length / cards.length; assert.ok(k > 0.42 && k < 0.58, `the first is larger in ${k}`);
});
