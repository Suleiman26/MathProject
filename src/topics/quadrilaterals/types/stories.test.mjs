// node --test src/topics/quadrilaterals/types/stories.test.mjs   (the four stories: room-tiles, l-room, rhomb-window, paper-kite)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { layout, honestyIssues, textErrors } from '../../../components/geo/geo-core.js';
import { ctxIssues, diagIssues } from '../../../components/geo/ctx.js';
import * as rt from './room-tiles.js';
import * as lr from './l-room.js';
import * as rw from './rhomb-window.js';
import * as pk from './paper-kite.js';
import { textOk, wrongTexts, different, long } from './qd-testkit.mjs';

const deal = (m, seed, n = 3000) => { const d = m.makeDeck(seeded(seed)), out = []; for (let i = 0; i < n; i++) out.push(d()); return out; };
const uniq = (cards, more = (c) => '') => [...new Map(cards.map((c) => [c.sig + more(c), c])).values()];
const nums = (t) => [...t.matchAll(/\[\[(\d+(?:\.\d+)?)\]\]/g)].map((m) => Number(m[1]));
const near = (a, b) => Math.abs(a - b) < 1e-6;
/* the drawing is clear at its own height, honest, and in true proportion to the written lengths */
function drawingOk(c, shown = []) {
  assert.match(c.text, /\?$/); // the story asks its question at the top
  assert.ok(c.ok, c.sig); assert.ok(c.h <= 200);
  const L = layout(c.fig, { H: c.h, under: c.under });
  assert.deepEqual(textErrors(L), [], c.sig); assert.deepEqual(ctxIssues(L, c.under), [], c.sig); assert.deepEqual(diagIssues(L), [], c.sig);
  assert.deepEqual(honestyIssues(c.fig, { allow: c.fig.allow, shown }), [], c.sig);
  return L;
}
const right = (c, k, v) => assert.deepEqual(c[`check${k}`]([String(v)]).ok, [true], `${c.sig} ${k} ${v}`);
const noRepeat = (cards) => cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); });
const solvedOk = (c, width = 26) => { for (const s of c.solved.flat()) { assert.ok(s.length <= width, s); const [l, r] = s.replace(/\*/g, '*').replace(/:/g, '/').split('='); assert.ok(near(new Function(`return ${l}`)(), Number(r)), s); } };

test('qd-1-1-b: the truth from the text, one tile at true scale, the row only after it is found', () => {
  const all = deal(rt, 1), cards = uniq(all, (c) => c.flip);
  assert.equal(cards[0].sig, '4,50'); assert.equal(different(all), rt.PAIRS.length); assert.ok(rt.PAIRS.length >= 33, String(rt.PAIRS.length)); noRepeat(all);
  for (const c of cards) {
    const [s, s2, t, t2] = nums(c.text); assert.equal(s, s2); assert.equal(t, t2);
    const n = Math.round(s * 100) / t; assert.ok(Number.isInteger(n) && n >= 4 && n <= 16);
    right(c, 1, n); right(c, 2, n * n); textOk(c.text, rt.TEXT.lesson); solvedOk(c);
    const L = drawingOk(c, ['A', 'B', 'C', 'D', 'AB', 'BC', 'CD', 'AD']), u = c.under(L).find((x) => x.id === 'tile');
    assert.ok(Math.abs(Math.hypot(u.segs[0][0][0] - u.segs[0][1][0], u.segs[0][0][1] - u.segs[0][1][1]) - (t / 100) * L.s) < 0.01);
    assert.ok(Math.abs(c.w / L.s - 0.8) < 0.05, `door ${c.w / L.s}`);
    assert.equal(rt.laid(L, n, c.flip, 0), null); assert.equal(rt.laid(L, n, c.flip, 1).d.split('M').length - 1, n); assert.equal(rt.laid(L, n, c.flip, 2).d.split('M').length - 1, 2 * (n - 1));
    for (const [, v, m] of wrongTexts(c.check1, [n], [s / t, t / s, n / 10, n * 10, n * 100, s * 100, n * n, n + 1, n - 1, 1, 7.5, 0, -3], [t, 100])) {
      if (/אורך הקיר בסנט/.test(m)) assert.ok(near(v, s * 100)); if (/במטר אחד/.test(m)) assert.ok([n / 10, n * 10, n * 100].some((x) => near(x, v)));
      if (/עברו קודם/.test(m)) assert.ok(Math.abs(v - s / t) < 0.006 || Math.abs(v - t / s) < 0.006);
    }
    for (const [, v, m] of wrongTexts(c.check2, [n * n], [4 * n, 4 * n - 4, 2 * n, n, s * s, n * n + 1, 3 * n, 0, 5000], [n])) {
      if (/ליד הקירות/.test(m)) assert.ok(v === 4 * n || v === 4 * n - 4); if (/שתי שורות/.test(m)) assert.equal(v, 2 * n); if (/במטרים רבועים/.test(m)) assert.ok(near(v, s * s));
    }
  }
});
test('qd-2-1-a: area and perimeter from the drawn corners; the two missing lengths wait for the end', () => {
  const all = deal(lr, 2), cards = uniq(all, (c) => c.at);
  assert.equal(cards[0].sig, '8,6,3,2'); assert.ok(different(all) >= 60, String(different(all))); noRepeat(all);
  const at = [0, 1, 2, 3].map((k) => all.filter((c) => c.at === k).length / all.length); assert.ok(at.every((x) => Math.abs(x - 0.25) < 0.01));
  for (const c of cards) {
    const [W, H, x, y] = nums(c.text), p = lr.NAMES.map((n) => c.fig.points[n]);
    const area = Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % 6]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2, per = p.reduce((s, a, i) => { const b = p[(i + 1) % 6]; return s + Math.hypot(a[0] - b[0], a[1] - b[1]); }, 0);
    assert.ok(near(area, W * H - x * y) && near(per, 2 * (W + H)) && area !== per);
    right(c, 1, area); right(c, 2, per); textOk(c.text, lr.TEXT.lesson); solvedOk(c);
    for (const s of c.fig.sides) assert.ok(near(long(c.fig, s.a + s.b), Number(s.value)));
    assert.deepEqual(lr.outside(drawingOk(c, ['AB', 'AF', 'CD', 'DE', ...lr.NAMES])), [], c.sig);
    assert.deepEqual(c.veil(1), { 's:BC': 'hide', 's:EF': 'hide' }); assert.deepEqual(c.veil(2, 'done'), { 's:BC': 'found', 's:EF': 'found' }); assert.deepEqual(c.veil(2, 'shown'), { 's:BC': 'shown', 's:EF': 'shown' });
    for (const [, v, m] of wrongTexts(c.check1, [area], [W * H, W * H + x * y, x * y, (W - x) * (H - y), W * (H - y), H * (W - x), per, W + H, W + H + x + y, 1, 500, 0], [])) {
      if (/גם את הפינה/.test(m)) assert.equal(v, W * H); if (/לא מוסיפה/.test(m)) assert.equal(v, W * H + x * y); if (/של הפינה החסרה, לא/.test(m)) assert.equal(v, x * y); if (/חלק אחד/.test(m)) assert.ok(v < area);
    }
    for (const [, v, m] of wrongTexts(c.check2, [per], [per - x - y, per - 2 * (x + y), per + x + y, per + 2 * (x + y), W + H + x + y, W + H, area, 1, 500, 0], [area])) {
      if (/במקום אלה/.test(m)) assert.ok(v < per); if (/שכתובים/.test(m)) assert.equal(v, W + H + x + y); if (/זה השטח/.test(m)) assert.equal(v, area); if (/רק שני קירות/.test(m)) assert.equal(v, W + H);
    }
  }
});
test('qd-3-2-b: area, square metres and price from the text; 10,000 is never written before a wrong answer', () => {
  const all = deal(rw, 3), cards = uniq(all, (c) => `${c.c}`);
  assert.equal(cards[0].kind, '80,60,200'); assert.ok(rw.WINDOWS.length > 150); assert.ok(different(all) > 35, String(different(all))); noRepeat(all);
  for (const c of cards) {
    const [a, b, price] = nums(c.text), S = (a * b) / 2, m = S / 10000, cost = m * price;
    assert.ok(Number.isInteger(Math.round(cost * 1e6) / 1e6) && near(m * 100, Math.round(m * 100)), c.kind); assert.ok(cost >= 5 && cost <= 480, String(cost));
    right(c, 1, S); right(c, 2, m); right(c, 3, Math.round(cost)); textOk(c.text, rw.TEXT.lesson); solvedOk(c); assert.ok(!/100/.test(c.text.replace(/\[\[100\]\]/g, '')));
    assert.ok(near(long(c.fig, 'BD') / long(c.fig, 'AC'), Math.max(a, b) / Math.min(a, b)));
    const L = drawingOk(c), at = (n) => L.texts.find((x) => x.text === String(n)), y = L.pts.B[1]; // the long number over the long bar, the short one under it
    assert.ok(at(Math.max(a, b)).y < y && at(Math.min(a, b)).y > y, c.kind);
    for (const [, v, t] of wrongTexts(c.check1, [S], [a * b, S / 2, a + b, (a + b) / 2, m, 1, 99999, 0], [])) { if (/חצי ממנה/.test(t)) assert.equal(v, a * b); if (/חצי חלון/.test(t)) assert.equal(v, S / 2); if (/חיברתם/.test(t)) assert.ok(v === a + b || v === (a + b) / 2); }
    for (const [, v, t] of wrongTexts(c.check2, [m], [S / 100, S / 1000, S, S * 100, S * 10000, m / 10, 0.5001, 0], [100])) { if (/המספר קטן יותר/.test(t)) assert.ok(v >= S && m < S); if (/100 שורות/.test(t)) assert.ok(near(v, S / 100)); }
    for (const [, v, t] of wrongTexts(c.check3, [cost], [price / m, S * price, price, 1, 99999, 0], [m, price])) { if (/כופלים בשטח/.test(t)) assert.ok(near(v, price / m)); if (/בשטח בסנט/.test(t)) assert.equal(v, S * price); }
  }
});
test('qd-6-2-a: paper for one, for several, how many; what is left is less than one kite', () => {
  const all = deal(pk, 4), cards = uniq(all, (c) => c.paper);
  assert.equal(cards[0].sig, 'm60,40,5'); assert.ok(different(all) > 250, String(different(all))); noRepeat(all);
  const share = (k) => all.filter((c) => c.kind === k).length / all.length; assert.ok(Math.abs(share('many') - 0.5) < 0.01 && Math.abs(share('rest') - 0.25) < 0.01);
  for (const c of cards) {
    const [a, b, last] = nums(c.text), one = (a * b) / 2, ans = c.kind === 'many' ? last * one : Math.floor(last / one);
    assert.ok(b / a > 0.4 && b < a); if (c.kind === 'rest') assert.ok(last % one > 0); if (c.kind === 'exact') assert.equal(last % one, 0);
    right(c, 1, one); right(c, 2, ans); textOk(c.text, pk.TEXT.lesson, c.tail); solvedOk(c); if (c.tail) assert.deepEqual(nums(c.tail), [last - ans * one]);
    assert.ok(near(long(c.fig, 'TB') / long(c.fig, 'RL'), a / b)); drawingOk(c);
    for (const [, v, t] of wrongTexts(c.check1, [one], [2 * one, one / 2, a + b, (a + b) / 2, c.paper, 1, 0], [])) { if (/המלבן/.test(t)) assert.equal(v, a * b); if (/לחצי/.test(t)) assert.equal(v, one / 2); if (/רק על עפיפון|כל הנייר שיש/.test(t)) assert.equal(v, c.paper); }
    const tries = c.kind === 'many' ? [one, 2 * ans, one / 2, ans + one, 1, 0] : [ans + 1, ans + 2, ans - 1, 1, last / one, last / (2 * one), last, 0];
    for (const [, v, t] of wrongTexts(c.check2, [ans], tries, [one, last, c.n, ...tries.map((x) => x * one)])) {
      if (/לא נשאר מספיק/.test(t)) assert.equal(v, ans + 1); if (/ויש רק/.test(t)) assert.ok(v * one > last); if (/נשאר נייר/.test(t)) assert.ok(v < ans && (v + 1) * one <= last); if (/שלמים/.test(t)) assert.ok(v % 1);
      if (/הוא חצי ממנו/.test(t)) assert.equal(v, 2 * ans); if (/מאשר לעפיפון אחד/.test(t)) assert.ok(v < one);
    }
  }
});
