// node --test src/topics/pythagoras/types/grid-distance.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { layout, honestyIssues, textErrors } from '../../../components/geo/geo-core.js';
import { makeDeck, check1, check2, wrongCount, wrongDist, light, TEXT, H, PAD, COLS, ROWS, DIST, LEG_X } from './grid-distance.js';
import { about, lint, nums, passes, refused, sample, share, solvedTrue } from './y1-testkit.mjs';

const cards = sample(makeDeck, seeded(8), 6000), sigOf = (c) => `${c.sig}${c.sx}${c.sy}`, uniq = [...new Map(cards.map((c) => [sigOf(c), c])).values()];
test('the truth from the drawing: count, direction, distance', () => {
  for (const c of cards) {
    const { A, B, _C } = c.fig.points, x = B[0] - A[0], y = B[1] - A[1], d = Math.hypot(x, y);
    for (const p of [A, B]) assert.ok(Number.isInteger(p[0]) && Number.isInteger(p[1]) && p[0] >= 0 && p[0] <= COLS && p[1] >= 0 && p[1] <= ROWS);
    assert.ok(passes(check1({ ...c }, [String(Math.abs(x)), String(Math.abs(y))]))); assert.equal(c.rows1[0], `משבצות ${x > 0 ? 'ימינה' : 'שמאלה'}`); assert.equal(c.rows1[1], `משבצות ${y > 0 ? 'למעלה' : 'למטה'}`);
    for (const t of [d.toFixed(2), String(Math.floor(d * 100) / 100), String(c.d)]) assert.ok(passes(check2({ ...c }, [t])), `${d} ${t}`);
    assert.ok(!passes(check2({ ...c }, [String(d + 0.03)]))); assert.deepEqual(_C, [B[0], A[1]]); assert.equal(c.whole, Number.isInteger(d)); solvedTrue(c.solved2);
  }
});
test('a third whole; the four directions a quarter each; never the same twice in a row', () => {
  about(share(cards, (c) => c.whole), 1 / 3, 0.01); for (const sx of [1, -1]) for (const sy of [1, -1]) about(share(cards, (c) => c.sx === sx && c.sy === sy), 0.25);
  for (let i = 1; i < cards.length; i++) assert.notEqual(cards[i].sig, cards[i - 1].sig);
  assert.ok(uniq.length >= 190, String(uniq.length)); console.log('vectors', new Set(cards.map((c) => c.sig)).size, 'with directions', uniq.length, 'with places', new Set(cards.map((c) => JSON.stringify(c.fig.points))).size);
});
test('every drawing: clear texts, a true mark, no paper line through a text that shows, nothing given away before it is found', () => {
  for (const c of cards.slice(0, 2500)) {
    const L = layout(c.fig, { H, pad: PAD, under: c.under }); assert.deepEqual(textErrors(L), [], sigOf(c)); assert.equal(L.s, 22);
    assert.deepEqual(honestyIssues({ ...c.fig, polys: [] }), []);
    for (const [u, texts] of [[c.before, []], [c.under, L.texts]]) for (const m of u()[0].d.matchAll(/M([\d.]+) ([\d.]+)([HV])([\d.]+)/g)) {
      const [x, y, e] = [+m[1], +m[2], +m[4]], [x1, y1] = m[3] === 'H' ? [e, y] : [x, e];
      for (const t of texts) assert.ok(x1 < t.x - t.w / 2 || x > t.x + t.w / 2 || y1 < t.y - t.h / 2 || y > t.y + t.h / 2, `${sigOf(c)} ${t.text}`);
    }
    for (const [n, P] of [['_a', 'A'], ['_b', 'B']]) { const [p, q] = c.fig.points[n], [x, y] = c.fig.points[P]; assert.ok(p > 0 && p < COLS && q > 0 && q < ROWS && Math.abs(p - x) === 0.5 && Math.abs(q - y) === 0.5); for (const t of L.texts) assert.ok(Math.abs(t.x - L.pts[n][0]) > t.w / 2 + 5 || Math.abs(t.y - L.pts[n][1]) > t.h / 2 + 5, `${sigOf(c)} ${t.text} on ${P}`); }
    assert.ok(!/\d/.test(c.figLabels[0])); assert.ok(!c.figLabels[1].includes(String(c.d)) || [c.dx, c.dy].includes(c.d));
  }
  assert.equal(light(0).veil[LEG_X], 'hide'); assert.equal(light(1, ['shown']).veil[LEG_X], 'shown'); assert.equal(light(1, ['done']).veil[DIST], 'ask'); assert.equal(light(2, ['done', 'done']).veil[DIST], 'found');
});
test('messages: true for the number, never the answer', () => {
  for (const t of [TEXT.lesson('למעלה'), TEXT.lesson('למטה'), TEXT.text]) lint(t);
  for (const c of uniq) {
    lint(c.solved1); const long = Math.max(c.dx, c.dy);
    for (let v = -1; v <= 14; v++) for (const i of [0, 1]) if (v !== c.answers[i]) { const t = wrongCount(c, i, v); lint(t); assert.ok(!nums(t).includes(c.answers[i])); if (/לא את הקווים/.test(t)) assert.equal(Math.abs(v - c.answers[i]), 1); }
    for (let k = 0; k <= 400; k++) { const v = Math.round(k * 5) / 100; if (Math.abs(v - c.d) <= 0.0101) continue;
      const t = wrongDist(c, v); lint(t); assert.ok(!nums(t).includes(c.d), t);
      if (/ארוך מ-/.test(t)) assert.ok(v <= long && c.d > long); if (/קצר מהדרך/.test(t)) assert.ok(v > c.dx + c.dy); if (/כמעט/.test(t)) assert.ok(!c.whole && Math.abs(v - c.d) <= 0.5); }
    assert.match(wrongDist(c, c.sq), /הוא הריבוע של המרחק/); assert.match(wrongDist(c, c.dx + c.dy), /לאורך הקווים/);
    if (c.dx !== c.dy) { const n = check1({ ...c }, [String(c.dy), String(c.dx)]); assert.ok(n.note && !n.ok); lint(n.note); }
    refused(check1({ ...c }, ['1', '1']));
  }
});
