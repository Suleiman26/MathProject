// node --test src/topics/quadrilaterals/types/plot-by-road.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layout, textErrors } from '../../../components/geo/geo-core.js';
import { badgeSpot } from '../../../components/geo/geo-core.js';
import { tapMeaning } from '../../../components/geo/interact-core.js';
import { tapCheck } from '../../../components/geo/geotap-core.js';
import { tapOk } from '../../../components/geo/geotap-testkit.mjs';
import { different, figOk, textOk, wrongTexts } from './qd-testkit.mjs';
import { TEXT, makeDeck } from './plot-by-road.js';
import { cards, rate, short } from './t1-testkit.mjs';

const all = cards(makeDeck, 1600), uniq = [...new Map(all.map((c) => [c.kind + c.sig, c])).values()];
const area = (pts) => Math.abs(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;

test('the drawing: in scale, clean, the road off every text and inside the stage, the same place in every step', () => {
  for (const c of uniq) {
    figOk(c.fig, c.h); const [L, M] = [c.fig, c.cut].map((f) => layout(f, { H: c.h })); assert.deepEqual(textErrors(M), []);
    assert.deepEqual(L.texts.map((t) => [t.text, t.x, t.y]), M.texts.map((t) => [t.text, t.x, t.y])); assert.deepEqual(L.pts, M.pts);
    const road = c.road(L), ys = road.flatMap((u) => u.d.match(/-?[\d.]+/g).map(Number).filter((_, i) => i % 2)), xs = road.flatMap((u) => u.d.match(/-?[\d.]+/g).map(Number).filter((_, i) => i % 2 === 0));
    assert.ok(Math.min(...ys) > 2 && Math.max(...ys) < c.h - 2 && Math.min(...xs) > 2 && Math.max(...xs) < 286, `${xs} ${ys}`);
    const y0 = L.pts[c.fig.long[0]][1]; assert.ok(ys.every((y) => (c.up ? y <= y0 + 0.5 : y >= y0 - 0.5)), 'the road is outside');
    for (const n of 'ABCD') { const q = badgeSpot(L, `p:${n}`); if (q) for (const t of L.texts) assert.ok(Math.hypot(q[0] - t.x, q[1] - t.y) > 12, `badge of ${n} on ${t.text} ${c.sig} ${c.kind}`); }
    assert.deepEqual(tapOk(c.tap), []); for (const n of 'ABCD') assert.equal(tapMeaning(L, L.pts[n], c.tap.targets.map((t) => t.id), undefined, 4).pick, `p:${n}`);
    textOk(c.text, c.done2, c.done3, c.tap.ask, c.tap.solved, TEXT.lesson);
  }
});
test('the truth from the text and from the drawing', () => {
  for (const c of uniq) {
    const [a, b, h] = [...c.text.matchAll(/\[\[(\d+)\]\]/g)].map((m) => Number(m[1])); assert.ok(a < b && a >= 20 && a <= 60 && b - a >= 10 && b - a <= 40 && h >= 20 && h <= 50);
    const P = c.fig.points, S = ((a + b) * h) / 2; assert.ok(Math.abs(area([...'ABCD'].map((n) => P[n])) - S) < 1e-6);
    const [r, t] = c.cut.regions.map((x) => area(x.pts.map((n) => P[n]))); assert.ok(Math.abs(r - a * h) < 1e-6 && Math.abs(t - S + a * h) < 1e-6);
    assert.deepEqual(c.check2([String(a * h), String(S - a * h)]).ok, [true, true]); assert.deepEqual(c.check3([String(S)]).ok, [true]);
    for (const x of c.tap.targets) {
      const n = x.name, onShort = P[n][1] !== P[c.fig.long[0]][1], [l, m] = [...c.fig.long].map((k) => P[k][0]), cuts = onShort && P[n][0] > Math.min(l, m) + 1e-9 && P[n][0] < Math.max(l, m) - 1e-9, v = tapCheck([x.id], c.tap);
      assert.equal(v.ok, cuts); if (!v.ok) { short(v.msg); assert.ok(!v.msg.includes(`[[${c.fig.from}]]`)); assert.equal(/נמצא על הבסיס הארוך/.test(v.msg), !onShort); }
    }
    wrongTexts(c.check2, [c.R1, c.T1], [b * h, c.R1 / 2, 2 * (a + h), c.d * h, (b * h) / 2, (a * h) / 2, 7], []); 
    for (const [, v, m] of wrongTexts(c.check3, [S], [c.R1 - c.T1, c.R1, c.T1, b * h, S / 2, 7], [])) { if (/לא מחסרים/.test(m)) assert.equal(v, c.R1 - c.T1); if (/חלק אחד/.test(m)) assert.ok([c.R1, c.T1].includes(v)); }
  }
});
test('blind: the corner turns with the plot', () => {
  assert.ok(rate(all.map((c) => c.fig.from)) < 0.3); assert.ok(rate(all.map((c) => `${c.right}${c.up}`)) < 0.3); assert.ok(different(all) > 80, `${different(all)}`);
});
