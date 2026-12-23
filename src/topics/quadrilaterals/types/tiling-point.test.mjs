// node --test src/topics/quadrilaterals/types/tiling-point.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { angleDeg, honestyIssues } from '../../../components/geo/geo-core.js';
import { tapCheck } from '../../../components/geo/geotap-core.js';
import { tapOk } from '../../../components/geo/geotap-testkit.mjs';
import { anglesTrue, different, textOk, wrongTexts } from './qd-testkit.mjs';
import { TEXT, makeDeck } from './tiling-point.js';
import { roomIn } from './t1-kit.js';
import { cards, clean, rate, sectorTaps, short, subsets } from './t1-testkit.mjs';

const all = cards(makeDeck, 2000), IDS = ['q0', 'q1', 'q2', 'q3'];
const drawn = (f, id) => { const r = f.regions.find((x) => x.id === id).pts; return Math.round(angleDeg(f.points[r[1]], f.points[r[0]], f.points[r[r.length - 1]])); };

test('the drawing: equal tiles, a true angle, a clean number, a finger in every sector', () => {
  let low = 99;
  for (const c of all) {
    const L = clean(c.fig, c.h, c.pad); assert.deepEqual(honestyIssues(c.fig), []); anglesTrue(c.fig); sectorTaps(c.fig, IDS, { ...c, need: 0 });
    const r = c.fig.regions.find((x) => x.id === 'q0').pts, R = Math.hypot(L.pts[r[0]][0] - L.pts[r[1]][0], L.pts[r[0]][1] - L.pts[r[1]][1]); low = Math.min(low, roomIn(R, c.sharp));
    assert.equal(IDS.reduce((s, id) => s + drawn(c.fig, id), 0), 360); textOk(c.text, c.intro, c.done1, c.tap.ask, c.tap.solved, TEXT.lesson);
    assert.deepEqual(tapOk(c.tap).filter((x) => !/^need 0/.test(x)), []);
    // the written angle is not one of the four
    assert.notEqual(c.fig.angles[0].v, c.fig.at);
  }
  console.log('smallest finger room', low.toFixed(1)); assert.ok(low >= 41);
});
test('the truth is read off the drawing; every set of taps gets a true message', () => {
  for (const c of all) {
    const asked = Number(/\[\[(\d+)°\]\]/.exec(c.tap.ask)[1]), given = parseFloat(c.fig.angles[0].value), good = IDS.filter((id) => drawn(c.fig, id) === asked); assert.equal(good.length, 2);
    assert.ok(c.check1([String(180 - given)]).ok[0]);
    for (const s of subsets(IDS)) {
      const v = tapCheck(s, c.tap), g = s.filter((x) => good.includes(x)).length; assert.equal(!!v.ok, g === 2 && s.length === 2); if (v.ok) continue;
      short(v.msg);
      if (/רק זווית אחת/.test(v.msg)) assert.ok(g === 1 && s.length === 1);
      if (/חדות וגם קהות/.test(v.msg)) assert.ok(g && g < s.length);
      const m = /(קטנה|קטנות|גדולה|גדולות) מ-\[\[90°\]\], ו-/.exec(v.msg); if (m) { assert.equal(g, 0); assert.ok(s.every((x) => (drawn(c.fig, x) > 90) === /גדול/.test(m[1]))); }
    }
    assert.equal(/הנקודה: \[\[([^\]]+)\]\]/.exec(c.tap.solved)[1].split(' + ').reduce((a, b) => a + 2 * Number(b.replace('2 · ', '')), 0), 360);
    for (const [, v, t] of wrongTexts(c.check1, [c.second], [given, 360 - given, 360 - 2 * given, 90 - given, 7, 200], [given]).filter((x) => x[1] > 0)) { if (/שכתובה/.test(t)) assert.equal(v, given); if (/מהגודל האחר/.test(t)) assert.equal(v, 360 - 2 * given); if (/ארבע הזוויות/.test(t)) assert.equal(v, 360 - given); }
  }
});
test('blind: which pair, sharp or wide, written or the other: each half and half', () => {
  assert.ok(rate(all.map((c) => c.right.join())) < 0.56); assert.ok(rate(all.map((c) => c.asked > 90)) < 0.56); assert.ok(rate(all.map((c) => c.asked === c.given)) < 0.56); assert.ok(rate(all.map((c) => c.point.join())) < 0.32);
  assert.ok(different(all) > 800, `${different(all)}`);
});
