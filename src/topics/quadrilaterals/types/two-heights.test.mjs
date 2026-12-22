// node --test src/topics/quadrilaterals/types/two-heights.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT } from './two-heights.js';
import { heightClear } from './measures.js';
import { shows, figOk, textOk, wrongTexts, different } from './qd-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(33)); for (let i = 0; i < 1600; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig + c.kind, c])).values()];
const distTo = (f, p, s) => { const P = f.points[p], a = f.points[s[0]], b = f.points[s[1]], d = [b[0] - a[0], b[1] - a[1]]; return Math.abs(d[0] * (P[1] - a[1]) - d[1] * (P[0] - a[0])) / Math.hypot(...d); };

test('the truth from the text; both heights are really the distance to their side; the second one comes with step 2', () => {
  for (const c of uniq) {
    const m = c.text.match(/הצלע \[\[(\w\w)\]\] היא \[\[(\d+)\]\].*אליה הוא \[\[([\d.]+)\]\].*הצלע \[\[(\w\w)\]\] היא \[\[(\d+)\]\]/), [n1, n2] = [m[1], m[4]], [s1, h1, s2] = [m[2], m[3], m[5]].map(Number);
    const S = s1 * h1, h2 = S / s2; assert.ok(Number.isInteger(2 * h2) && h2 !== h1 && h1 < s2 && h2 < s1);
    assert.deepEqual(c.check1([String(S)]).ok, [true]); assert.deepEqual(c.check2([String(h2)]).ok, [true]);
    const P = c.fig.points, unit = Math.hypot(P.A[0] - P.D[0], P.A[1] - P.D[1]) / Math.max(s1, s2);
    for (const [n, h] of [[n1, h1], [n2, h2]]) { const far = [...'ABCD'].find((x) => !n.includes(x)); assert.ok(Math.abs(distTo(c.fig, far, n) / unit - h) < 1e-9); }
    const at0 = Object.values(shows(c.fig, c.veil(0))); assert.deepEqual(at0.sort(), [s1, h1, s2].map(String).sort());
    assert.equal(Object.values(shows(c.fig, c.veil(1))).filter((x) => x === '?').length, 1);
    const off = Object.keys(c.states(0)); assert.equal(c.fig.segs.filter((s) => s.kind === 'helper' && off.includes(`s:${[s.a, s.b].sort().join('')}`)).length, 1);
    // a dashed part that belongs to the first height stays
    for (const s of c.fig.segs) { const id = `s:${[s.a, s.b].sort().join('')}`; const second = [s.a, s.b].includes(c.n1 === c.fig.lay[1] ? '_K' : '_H'); assert.equal(off.includes(id), second, id); }
    figOk(c.fig, c.h); assert.ok(heightClear(c.fig, c.h, c.fig.lay[0], '_H', c.fig.lay[1]) && heightClear(c.fig, c.h, c.fig.sl[0], '_K', c.fig.sl[1]), c.sig); assert.ok(!c.fig.segs.some((s) => s.kind === 'ext'), 'both feet inside'); textOk(c.text, c.intro, c.done1, c.done2, TEXT.lesson);
  }
});
test('messages: clean, true, no answer in them', () => {
  for (const c of uniq) {
    for (const [, v, t] of wrongTexts(c.check1, [c.S], [c.a * c.b, c.s2 * c.h1, c.S / 2, 2 * (c.a + c.b), 1, 999], [c.h1])) {
      if (/צלע בצלע/.test(t)) assert.equal(v, c.a * c.b);
      if (/לא לצלע/.test(t)) assert.equal(v, c.s2 * c.h1);
      if (/ההיקף/.test(t)) assert.equal(v, 2 * (c.a + c.b));
    }
    for (const [, v, t] of wrongTexts(c.check2, [c.h2], [c.h1, c.s1, c.s2, c.h2 / 2, c.S, 1.25, 99], [c.s2])) {
      if (/גובה אחר/.test(t)) assert.equal(v, c.h1);
      if (/לחלק לשניים/.test(t)) assert.equal(v, c.h2 / 2);
      if (/אורך של צלע/.test(t)) assert.ok([c.s1, c.s2].includes(v));
    }
  }
});
test('many cards', () => { cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); }); assert.ok(different(cards) >= 60, `${different(cards)}`); });
