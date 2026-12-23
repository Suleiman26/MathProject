// node --test src/topics/quadrilaterals/types/whose-height.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layout } from '../../../components/geo/geo-core.js';
import { tapCheck } from '../../../components/geo/geotap-core.js';
import { tapOk, tapsClear } from '../../../components/geo/geotap-testkit.mjs';
import { different, figOk, shows, textOk, wrongTexts } from './qd-testkit.mjs';
import { TEXT, makeDeck } from './whose-height.js';
import { cards, rate, short } from './t1-testkit.mjs';

const all = cards(makeDeck, 1600), uniq = [...new Map(all.map((c) => [c.sig + c.lean, c])).values()];
const vec = (f, s) => { const [a, b] = s.match(/_[A-Z]|[A-Z]/g).map((n) => f.points[n]); return [b[0] - a[0], b[1] - a[1]]; };

test('the drawing: both heights read at a glance, no length before step 2, the same place in both steps', () => {
  for (const c of uniq) {
    figOk(c.fig, c.h, { heights: [[c.fig.lay[0], '_H', c.fig.lay[1]], [c.fig.sl[0], '_K', c.fig.sl[1]]] }); assert.deepEqual(Object.values(shows(c.open)), []);
    const [a, b] = [c.open, c.fig].map((f) => layout(f, { H: c.h })); assert.deepEqual(a.errors, []); for (const k of Object.keys(b.pts)) assert.ok(Math.hypot(a.pts[k][0] - b.pts[k][0], a.pts[k][1] - b.pts[k][1]) < 0.01, 'moves');
    const letters = (L) => L.texts.filter((t) => /^[A-D]$/.test(t.text)).map((t) => [t.text, Math.round(t.x), Math.round(t.y)]).join('|'); c.same = letters(a) === letters(b);
    assert.deepEqual(tapOk(c.tap), []); assert.deepEqual(tapsClear(c.open, c.tap.targets, { h: c.h, from: 0.2, to: 0.8 }), []);
    textOk(c.text, c.intro, c.done2, c.tap.ask, c.tap.solved, TEXT.lesson);
  }
  const moved = uniq.filter((c) => !c.same).length; assert.equal(moved, 0, `letters move in ${moved} of ${uniq.length}`);
});
test('the truth from the drawing: the side at a right angle to the marked height, and its parallel twin', () => {
  for (const c of uniq) {
    const h = vec(c.fig, c.from + c.foot), [id] = Object.keys(c.states); assert.equal(id, `s:${[c.from, c.foot].sort().join('')}`);
    for (const t of c.tap.targets) { const s = vec(c.fig, t.name), dot = Math.abs(h[0] * s[0] + h[1] * s[1]) / Math.hypot(...h) / Math.hypot(...s), v = tapCheck([t.id], c.tap); assert.equal(v.ok, dot < 1e-9); if (!v.ok) { assert.ok(dot > 0.15); short(v.msg); } }
    const w = shows(c.fig), v = Object.values(w).map(Number); assert.equal(v.length, 4); assert.ok(c.check2([String(c.S)]).ok[0]); assert.ok(Math.abs(c.side * c.hgt - c.S) < 1e-9 && Math.abs(c.side2 * c.hgt2 - c.S) < 1e-9);
    for (const [, x, t] of wrongTexts(c.check2, [c.S], [c.a * c.b, c.side2 * c.hgt, c.side * c.hgt2, c.ha * c.hb, c.S / 2, 2 * (c.a + c.b), 7], [c.a, c.b, c.ha, c.hb])) { if (/צלע בצלע/.test(t)) assert.equal(x, c.a * c.b); if (/חצי/.test(t)) assert.equal(x, c.S / 2); if (/גובה בגובה/.test(t)) assert.equal(x, c.ha * c.hb); if (/ההיקף/.test(t)) assert.equal(x, 2 * (c.a + c.b)); }
  }
});
test('blind: the lying or the slanted pair, each half', () => {
  assert.ok(rate(all.map((c) => c.right[0])) < 0.56); assert.ok(rate(all.map((c) => c.lean)) < 0.56); assert.ok(different(all) >= 40, `${different(all)}`);
  // the height comes down from D or C ..., never always to the same side
  console.log('from', JSON.stringify(all.reduce((o, c) => { const k = c.from + c.on; o[k] = (o[k] || 0) + 1; return o; }, {})), 'different', different(all));
});
