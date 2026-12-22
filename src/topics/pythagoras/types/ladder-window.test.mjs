// node --test src/topics/pythagoras/types/ladder-window.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { lintW } from '../../equations-advanced/more-testkit.mjs';
import { layout, honestyIssues, textErrors, badgeSpot, badgeErrors } from '../../../components/geo/geo-core.js';
import { ctxIssues } from '../../../components/geo/ctx.js';
import { makeDeck, makeCard, check, wrongMsg, canStand, standing, KINDS, TRIPLES, TEXT, PAD } from './ladder-window.js';

const cards = []; { const d = makeDeck(seeded(4)); for (let i = 0; i < 4000; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [`${c.sig}${c.flip}`, c])).values()];
const lay = (g) => layout(g.fig, { H: g.stage || 240, pad: 'pad' in g ? g.pad : PAD, under: g.under });

test('the truth from the text alone, and from the drawing', () => {
  for (const c of cards) {
    const [L, g] = [...c.text.matchAll(/\[\[([\d.]+)\]\]/g)].map((m) => Number(m[1]));
    assert.ok(Math.abs(c.answer ** 2 + g ** 2 - L ** 2) < 1e-9 && c.answer > 0); assert.equal(/מרחק מהקיר מעמידים/.test(c.text), c.kind === 'foot');
    const p = c.fig.points, d = (a, b) => Math.hypot(p[a][0] - p[b][0], p[a][1] - p[b][1]);
    assert.ok(Math.abs(d('W', 'B') - L) < 1e-9 && Math.abs(d(...(c.kind === 'foot' ? 'CB' : 'CW')) - c.answer) < 1e-9);
    assert.ok(check({ ...c }, [String(c.answer)]).ok[0]); assert.ok(check({ ...c }, [String(c.answer).replace('.', ',')]).ok[0]);
    assert.ok(c.w < c.h && Math.atan2(c.h, c.w) * 180 / Math.PI > 50);
  }
});
test('20 different exercises, both kinds equally, all dealt', () => {
  assert.equal(new Set(cards.map((c) => c.sig)).size, 20); assert.equal(cards.filter((c) => c.kind === 'foot').length, 2000); assert.equal(TRIPLES.length * KINDS.length, 20);
  for (let i = 1; i < cards.length; i++) assert.notEqual(cards[i].sig, cards[i - 1].sig);
});
test('every drawing: honest, in the view, no text on a line; the badge has a place', () => {
  for (const c of uniq) {
    const L = lay(c); assert.ok(c.ok, c.sig); assert.deepEqual(textErrors(L), [], c.sig); assert.deepEqual(ctxIssues(L, c.under), [], c.sig);
    assert.deepEqual(honestyIssues(c.fig, { shown: ['BC', 'CW', 'BW'] }), [], c.sig); assert.deepEqual(badgeErrors(L, badgeSpot(L, c.asked)), [], c.sig);
  }
});
test('the ladder goes where the student puts it: same scale, same wall, nothing on a line', () => {
  for (const c of uniq.filter((x) => x.kind === 'foot')) {
    const L0 = lay(c);
    for (let x = 0.1; x < c.L; x = Math.round((x + 0.1) * 100) / 100) {
      if (!canStand(c, x)) continue;
      const g = standing(c, x), L = lay(g), y = Math.sqrt(c.L ** 2 - x * x);
      assert.equal(L.s, L0.s); assert.deepEqual(L.pts.C, L0.pts.C); assert.ok(Math.abs(L.pts.H ? L.pts.H[1] - L0.pts.W[1] : 0) < 1e-9);
      assert.ok(Math.abs((L.pts.C[1] - L.pts.W[1]) / L.s - y) < 1e-6);
      assert.deepEqual(textErrors(L), [], `${c.sig} x=${x}`); assert.deepEqual(ctxIssues(L, g.under), [], `${c.sig} x=${x}`);
    }
  }
});
test('messages: true for the number typed, never the answer, no lint', () => {
  for (const t of [TEXT.lesson, ...uniq.flatMap((c) => [c.text, c.end, ...c.solved.map((s) => `[[${s}]]`)])]) assert.deepEqual(lintW(t, 20), [], t);
  for (const c of uniq) for (let v = -1; v < 260; v = Math.round((v + 0.25) * 100) / 100) {
    if (Math.abs(v - c.answer) < 1e-6) continue;
    const m = wrongMsg(c, v), nums = [...m.matchAll(/\[\[([\d.,]+)\]\]/g)].map((x) => Number(x[1].replace(/,/g, '')));
    assert.deepEqual(lintW(m), [], m); assert.ok(!nums.includes(c.answer), `${c.sig} ${v}: ${m}`);
    if (/הסולם הגיע/.test(m)) { assert.ok(Math.abs(nums[0] - Math.sqrt(c.L ** 2 - v * v)) < 0.0051 && nums[1] === c.h && nums[0] !== nums[1]); assert.ok(canStand(c, v)); }
    if (/צריך סולם/.test(m)) assert.ok(Math.abs(nums[1] - Math.hypot(v, c.w)) < 0.0051 && nums[2] === c.L && nums[1] !== nums[2]);
    if (/לא מגיע לקיר/.test(m)) assert.ok(v >= c.L);
  }
  const c = makeCard(() => 0.85, 'foot', 'k'); assert.equal(c.L, 13);
  assert.match(wrongMsg(c, 25), /ריבוע המרחק/); assert.match(wrongMsg(c, 1), /ההפרש/); assert.match(wrongMsg(c, 14), /קצר מדי/); assert.equal(wrongMsg(c, 3), 'הסולם הגיע לגובה [[12.65]] מטר בערך. החלון בגובה [[12]] מטר');
});
test('the same wrong number again is a note, not a try', () => {
  const c = makeCard(() => 0.85, 'foot', 'z'); assert.deepEqual(check(c, ['3']).ok, [false]); assert.ok(check(c, ['3.0']).note); assert.deepEqual(check(c, ['4']).ok, [false]);
});
