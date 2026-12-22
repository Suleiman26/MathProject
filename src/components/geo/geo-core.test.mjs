// node --test src/components/geo/*.test.mjs
// The geometry kit (K0a): the ONE text placer (every family × 300 seeds × the 3 stage heights → 0 collisions, all
// inside the view; the longest expression of every equation idea), honesty, reflex angles, arcs, transforms,
// whole-number helpers, the step checks, and the fork rule (no import from the hidden proofs section).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  layout, textErrors, textBox, honestyIssues, interiorAngles, polyAngles, roundToSum, sqLen, shoelace2, gcd,
  reflectPt, turnPt, transformPt, partsNear, circlePath, arcPath, rng, STAGE_W, STAGE_H, SIZE, badgeSpot, badgeErrors, inPoly, bestH, snugH, lowestH, SNUG_H, WIDE_R,
  plateTexts, haloEnds, segBoxDist, ASK_FAR, BADGE_OFF, HALO_W,
} from './geo-core.js';
import { FAMILIES, EQ_LONGEST, exprFig, evalExpr } from './geo-samples.js';
import { checkMulti, checkSet, readValue, eqSolved } from './steps-core.js';

const SEEDS = 300;
const close = (p, q, e = 1e-9) => Math.abs(p[0] - q[0]) < e && Math.abs(p[1] - q[1]) < e;

for (const [name, gen] of Object.entries(FAMILIES)) {
  test(`placer: ${name} × ${SEEDS} seeds × heights ${STAGE_H.join('/')} → no text on a line, mark, arc or text`, () => {
    for (let s = 1; s <= SEEDS; s++) {
      const fig = gen(rng(s * 7919 + name.length));
      assert.deepEqual(honestyIssues(fig, { allow: fig.allow }), [], `${name} seed ${s}: the drawing suggests what is not marked`);
      for (const H of STAGE_H) {
        const L = layout(fig, { H });
        assert.equal(L.W, STAGE_W);
        assert.deepEqual(L.errors, [], `${name} seed ${s} H ${H}`);
        assert.deepEqual(textErrors(L), []);
        const kinds = L.texts.map((t) => ({ letter: 0, value: 1, ask: 2, expr: 3, note: 4 })[t.kind]);
        assert.deepEqual(kinds, [...kinds].sort((a, b) => a - b), 'letters → values → "?" → expressions');
      }
    }
  });
}

for (const id of Object.keys(EQ_LONGEST)) {
  test(`placer: the longest expression of ${id} × ${SEEDS} seeds`, () => {
    const want = Object.values(EQ_LONGEST[id]).flat().filter((t) => /x/.test(t));
    for (let s = 1; s <= SEEDS; s++) {
      const fig = exprFig(id, rng(s * 104729 + id.length));
      assert.deepEqual(honestyIssues(fig, { allow: fig.allow }), [], `${id} seed ${s}: every mark true, nothing suggested`);
      for (const H of STAGE_H) {
        const L = layout(fig, { H });
        assert.deepEqual(L.errors, [], `${id} seed ${s} H ${H}`);
        for (const w of want) assert.ok(L.texts.some((t) => t.text === w && t.size >= 13), `${id}: "${w}" is drawn at 13px or more`);
      }
    }
  });
}

test('equation fixtures: whole x, every expression a whole positive value, the drawing matches the values', () => {
  const len = (P, a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]);
  for (const id of Object.keys(EQ_LONGEST)) {
    for (let s = 1; s <= 40; s++) {
      const fig = exprFig(id, rng(s * 31 + id.length));
      assert.ok(Number.isInteger(fig.x), `${id}: x is whole`);
      const exprs = [...(fig.sides || []).filter((d) => d.expr || d.value).map((d) => ({ d, e: d.expr || d.value, side: true })),
        ...(fig.angles || []).filter((a) => a.expr).map((a) => ({ d: a, e: a.expr }))];
      for (const { e } of exprs) { const v = evalExpr(e, fig.x); assert.ok(Number.isInteger(v) && v > 0, `${id}: ${e} at x=${fig.x} is ${v}`); }
      // lengths in proportion (sides with a value)
      const sides = exprs.filter((q) => q.side);
      if (sides.length > 1 && id !== 'qd-3-4-g') {
        const k = len(fig.points, sides[0].d.a, sides[0].d.b) / evalExpr(sides[0].e, fig.x);
        for (const q of sides) assert.ok(Math.abs(len(fig.points, q.d.a, q.d.b) / evalExpr(q.e, fig.x) - k) < k * 0.01, `${id}: ${q.e} drawn to scale`);
      }
      // angles drawn to their values
      const P = fig.points;
      for (const q of exprs.filter((x) => !x.side)) {
        const a = q.d, u = [P[a.a][0] - P[a.v][0], P[a.a][1] - P[a.v][1]], w = [P[a.b][0] - P[a.v][0], P[a.b][1] - P[a.v][1]];
        const deg = Math.acos((u[0] * w[0] + u[1] * w[1]) / Math.hypot(...u) / Math.hypot(...w)) * 180 / Math.PI;
        assert.ok(Math.abs(deg - evalExpr(q.e, fig.x)) < 0.01, `${id}: ∢${a.v} drawn ${deg.toFixed(2)}° for ${q.e} = ${evalExpr(q.e, fig.x)}°`);
      }
    }
  }
  // the 360° / 180° ideas really sum
  const q0 = EQ_LONGEST['qd-0-1-a'], k6 = EQ_LONGEST['qd-6-1-g'], t5 = EQ_LONGEST['qd-5-1-g'];
  assert.equal(q0.angles.reduce((s, e) => s + evalExpr(e, q0.x[0]), 0), 360);
  assert.equal(evalExpr(k6.angles[0], 10) + 2 * evalExpr(k6.angles[1], 10) + evalExpr(k6.angles[2], 10), 360);
  assert.equal(evalExpr(t5.angles[0], 7) + evalExpr(t5.angles[1], 7), 180);
});

test('honesty both ways: marks that lie are caught (ticks, chevrons, right marks, equal arcs)', () => {
  const P = { A: [0, 0], B: [7, 0], C: [2.4, 4.6] };          // AC ≈ 5.19, BC ≈ 6.5 (the K0a review case)
  const tri = { points: P, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], sides: [{ a: 'A', b: 'C', ticks: 1 }, { a: 'B', b: 'C', ticks: 1 }] };
  assert.ok(honestyIssues(tri).some((m) => /ticks say/.test(m)));
  assert.ok(honestyIssues(tri, { allow: ['t', 'AC=BC'] }).some((m) => /ticks say/.test(m)), 'allow never excuses a lying mark');
  const q = { points: { A: [0, 0], B: [6, 0], C: [5, 3], D: [1.2, 3.4] }, polys: [{ id: 'q', pts: ['A', 'B', 'C', 'D'] }], sides: [{ a: 'A', b: 'B', par: 1 }, { a: 'D', b: 'C', par: 1 }] };
  assert.ok(honestyIssues(q).some((m) => /chevrons say/.test(m)));
  const r = { points: { A: [0, 0], B: [6, 0], C: [0.4, 4] }, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], angles: [{ v: 'A', a: 'B', b: 'C', right: true }] };
  assert.ok(honestyIssues(r).some((m) => /marked right but/.test(m)));
  const e = { points: { A: [0, 0], B: [6, 0], C: [2, 4] }, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], angles: [{ v: 'A', a: 'B', b: 'C', arcs: 2 }, { v: 'B', a: 'C', b: 'A', arcs: 2 }] };
  assert.ok(honestyIssues(e).some((m) => /arcs say/.test(m)));
});

test('a labelled angle split by a drawn line is an error (it would read as a half), the half itself is fine', () => {
  const pts = { A: [0, 0], B: [6, 0], C: [5.2, 3.9], D: [1.2, 3.4] };
  const whole = { points: pts, polys: [{ id: 'q', pts: ['A', 'B', 'C', 'D'] }], segs: [{ a: 'A', b: 'C', kind: 'helper' }], angles: [{ v: 'A', a: 'B', b: 'D', value: '70°' }] };
  assert.ok(honestyIssues(whole).some((m) => /splits it/.test(m)));
  const half = { ...whole, angles: [{ v: 'A', a: 'B', b: 'C', value: '37°' }] };
  assert.ok(!honestyIssues(half).some((m) => /splits it/.test(m)));
  for (const ask of [{ ask: true }, { expr: 'x' }]) assert.ok(honestyIssues({ ...whole, angles: [{ v: 'A', a: 'B', b: 'D', ...ask }] }).some((m) => /splits it/.test(m)));
});

test('angle texts sit nearest their own corner (never read as the neighbour\'s angle)', () => {
  const figs = [...Object.values(FAMILIES).flatMap((g) => Array.from({ length: 60 }, (_, s) => g(rng(s * 13 + 5)))),
    ...Object.keys(EQ_LONGEST).flatMap((id) => Array.from({ length: 30 }, (_, s) => exprFig(id, rng(s * 17 + 3))))];
  for (const fig of figs) for (const H of STAGE_H.filter((h) => h >= bestH(fig))) {   // at the heights the kit draws it
    const L = layout(fig, { H });
    const owners = L.angles.filter((a) => a.spec.value || a.spec.expr || a.spec.ask);
    for (const t of L.texts.filter((x) => x.kind !== 'letter' && owners.some((a) => a.id === x.for))) {
      const own = owners.find((a) => a.id === t.for), d = (p) => Math.hypot(t.x - p[0], t.y - p[1]);
      for (const o of owners) if (o.vn !== own.vn) assert.ok(d(own.v) < d(o.v), `"${t.text}" of ∢${own.vn} is nearer ∢${o.vn}`);
    }
  }
});

test('✓ / ✕ badges: beside their part, never on a line, mark, arc, point or text, off the figure when there is room', () => {
  let outside = 0, all = 0;
  for (const [name, gen] of Object.entries(FAMILIES)) for (let s = 1; s <= 60; s++) {
    const fig = gen(rng(s * 101 + name.length));
    for (const H of STAGE_H.filter((h) => h >= bestH(fig))) {
      const L = layout(fig, { H });
      const ids = [...L.angles.filter((a) => !a.spec.right).map((a) => a.id), ...L.lines.map((g) => g.id), ...L.polys.map((p) => p.id)];
      for (const id of ids) {
        const p = badgeSpot(L, id);
        assert.deepEqual(badgeErrors(L, p), [], `${name} seed ${s} H ${H}: badge of ${id}`);
        all++; if (L.polys.every((pg) => !inPoly(p, pg.pts))) outside++;
      }
    }
  }
  assert.ok(outside / all > 0.9, `badges off the figure: ${outside}/${all}`);
});

test('a side\'s ✓ / ✕ is pinned 14px from it when a spot is free there, and its "?" is never more than 22px away', () => {
  const tri = { points: { A: [0, 0], B: [9, 0], C: [3.4, 5.5] }, polys: [{ id: 't', pts: ['A', 'B', 'C'] }] };
  const L = layout(tri, { H: 200 });
  for (const g of L.lines) {
    const p = badgeSpot(L, g.id), m = [(g.a[0] + g.b[0]) / 2, (g.a[1] + g.b[1]) / 2];
    assert.ok(Math.abs(Math.hypot(p[0] - m[0], p[1] - m[1]) - BADGE_OFF) < 0.1, `${g.id}: a bare side has its badge 14px from its middle`);
  }
  const off = (L2, t) => { const g = L2.lines.find((x) => x.id === t.for), d = [g.b[0] - g.a[0], g.b[1] - g.a[1]], n = Math.hypot(...d); return Math.abs(d[0] * (t.y - g.a[1]) - d[1] * (t.x - g.a[0])) / n; };
  let seen = 0;
  for (const gen of Object.values(FAMILIES)) for (let s = 1; s <= SEEDS; s++) for (const H of STAGE_H) {
    const L2 = layout(gen(rng(s * 7919)), { H });
    for (const t of L2.texts) if (t.kind === 'ask' && String(t.for).startsWith('s:')) { seen++; assert.ok(off(L2, t) <= ASK_FAR + 0.01); }
  }
  assert.ok(seen > 1000);
});

test('the body fill: the outer polygon only; off for regions, for a layer underneath, or when the figure says so', () => {
  const P = { A: [0, 4], B: [-3, 0], C: [3, 0], M: [0, 0] };
  const outer = { id: 't', pts: ['A', 'B', 'C'] }, half = { id: 'h', pts: ['A', 'B', 'M'] };
  const body = (fig, opt) => layout(fig, { H: 200, ...opt }).polys.filter((p) => p.body).map((p) => p.id);
  assert.deepEqual(body({ points: P, polys: [outer] }), ['t']);
  assert.deepEqual(body({ points: P, polys: [half, outer] }), ['t']);
  assert.deepEqual(body({ points: P, polys: [outer], regions: [{ id: 'r', pts: ['A', 'B', 'M'] }] }), []);
  assert.deepEqual(body({ points: P, polys: [outer], body: false }), []);
  const under = () => [{ id: 'g', segs: [[[0, 190], [288, 190]]] }];
  assert.deepEqual(body({ points: P, polys: [outer] }, { under }), []);
  assert.deepEqual(body({ points: P, polys: [outer], body: true }, { under }), ['t']);
});

test(`a layer under the figure: its lines are obstacles for every text and badge (${SEEDS} seeds)`, () => {
  // a wall behind the upright side and a ground line under the base, as a story draws them (in screen pixels, from L)
  const under = (L) => {
    const C = L.pts.C, A = L.pts.A, B = L.pts.B, x = C[0] - 5, y = C[1] + 4;
    return [{ id: 'wall', segs: [[[x, A[1] - 8], [x, y]], [[x - 10, A[1] - 8], [x - 10, y]]] }, { id: 'ground', segs: [[[x - 14, y], [B[0] + 18, y]]] }];
  };
  for (let s = 1; s <= SEEDS; s++) {
    const r = rng(s * 613), a = r.int(4, 8), b = r.int(5, 9);
    if (a === b) continue;
    const fig = { points: { C: [0, 0], A: [0, a], B: [b, 0] }, hide: ['A', 'B', 'C'], polys: [{ id: 't', pts: ['A', 'B', 'C'] }],
      sides: [{ a: 'A', b: 'B', ask: true }, { a: 'C', b: 'A', value: String(a) }, { a: 'C', b: 'B', value: String(b) }], angles: [{ v: 'C', a: 'A', b: 'B', right: true }] };
    const L = layout(fig, { H: 240, under });
    assert.equal(L.under.length, 2);
    assert.ok(L.obs.some((o) => o.id === 'u:wall') && L.obs.some((o) => o.id === 'u:ground'));
    assert.deepEqual(L.errors, [], `seed ${s}`);
    for (const g of L.lines) assert.deepEqual(badgeErrors(L, badgeSpot(L, g.id)), [], `seed ${s} ${g.id}`);
  }
});

test('numbers win: exactly the texts on a halo, a hatch or a tint get a white plate; a halo stops before the corners', () => {
  const fig = { points: { A: [0, 0], B: [9, 0], C: [3.4, 5.5] }, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], sides: [{ a: 'A', b: 'B', value: '9' }],
    angles: [{ id: 'aA', v: 'A', a: 'B', b: 'C', value: '58°' }, { id: 'aB', v: 'B', a: 'C', b: 'A', value: '46°' }, { id: 'aC', v: 'C', a: 'A', b: 'B', ask: true }] };
  const L = layout(fig, { H: 200 }), names = (st) => plateTexts(L, st).map((i) => L.texts[i].text).sort();
  assert.deepEqual(names({}), [], 'nothing touched, no plate (the light body fill is not a tint)');
  assert.deepEqual(names({ aA: 'selected' }), ['58°']);
  assert.deepEqual(names({ t: 'ok' }), ['46°', '58°', '?']);
  const base = L.lines.find((g) => g.id === 's:AB'), [p, q] = haloEnds(base);
  assert.ok(p[0] - base.a[0] === 12 && base.b[0] - q[0] === 12);
  for (const i of L.texts.keys()) { const t = L.texts[i], b = [t.x - t.w / 2, t.y - t.h / 2, t.x + t.w / 2, t.y + t.h / 2]; assert.equal(plateTexts(L, { 's:AB': 'focus' }).includes(i), segBoxDist(p, q, b) < HALO_W / 2 + 0.5); }
});

test('honesty: one arc on each of two unequal angles is a lie too; a rectangle needs no ticks', () => {
  const P = { A: [0, 0], B: [6, 0], C: [2, 4] }, t = [{ id: 't', pts: ['A', 'B', 'C'] }];
  assert.ok(honestyIssues({ points: P, polys: t, angles: [{ v: 'A', a: 'B', b: 'C', arcs: 1 }, { v: 'B', a: 'C', b: 'A', arcs: 1 }] }).some((m) => /arcs say/.test(m)));
  assert.ok(!honestyIssues({ points: P, polys: t, angles: [{ v: 'A', a: 'B', b: 'C', value: '63°' }, { v: 'B', a: 'C', b: 'A', value: '45°' }] }).some((m) => /arcs say/.test(m)));
  const R = { points: { A: [0, 0], B: [7, 0], C: [7, 4], D: [0, 4] }, polys: [{ id: 'q', pts: ['A', 'B', 'C', 'D'] }] };
  assert.ok(honestyIssues(R).some((m) => /≈/.test(m)));
  assert.deepEqual(honestyIssues({ ...R, angles: ['A', 'B', 'C', 'D'].map((v, i, n) => ({ v, a: n[(i + 3) % 4], b: n[(i + 1) % 4], right: true })) }), []);
});

test('stage height: flat figures take a lower stage, tall ones the full 288', () => {
  assert.equal(bestH({ points: { A: [0, 0], B: [8, 0], C: [4, 1.5] } }), 200);
  assert.equal(bestH({ points: { A: [0, 0], B: [3, 0], C: [1.5, 6] } }), 288);
});

test('snugH: the lowest of 136 / 168 / 200 that draws it as big as 200 and places every text; from the figure alone', () => {
  assert.deepEqual(SNUG_H, [136, 168, 200]);
  const scale = (fig, H) => { const L = layout(fig, { H }), [a, b] = Object.keys(fig.points); return Math.hypot(L.pts[a][0] - L.pts[b][0], L.pts[a][1] - L.pts[b][1]); };
  const seen = new Set();
  for (const [name, gen] of Object.entries(FAMILIES)) for (let s = 1; s <= 60; s++) {
    const fig = gen(rng(s * 7919 + name.length)), H = snugH(fig);
    seen.add(H);
    assert.ok(SNUG_H.includes(H)); assert.equal(snugH(fig), H);
    assert.deepEqual(layout(fig, { H }).errors, [], `${name} ${s} H ${H}`);
    assert.ok(scale(fig, H) >= 0.95 * scale(fig, 200), `${name} ${s}: drawn smaller at ${H}`);
  }
  assert.deepEqual([...seen].sort(), SNUG_H, 'all three heights are used');
  assert.equal(snugH({ points: { A: [0, 0], B: [8, 0], C: [4, 1.5] } }), 136);
  assert.equal(snugH({ points: { A: [0, 0], B: [3, 0], C: [1.5, 6] } }), 200);
  // one door: max lets a tall figure go higher, a low one stays low; `also` is one more condition
  const tall = { points: { A: [0, 0], B: [3, 0], C: [1.5, 6] } }, low = { points: { A: [0, 0], B: [8, 0], C: [4, 1.5] } };
  assert.deepEqual([240, 288].map((max) => snugH(tall, STAGE_W, { max })), [240, 288]); assert.deepEqual([168, 200, 240, 288].map((max) => snugH(low, STAGE_W, { max })), [136, 136, 136, 136]);
  assert.equal(snugH(low, STAGE_W, { max: 240, also: (H) => H >= 168 }), 168); assert.equal(snugH(low, STAGE_W, { also: () => false }), 200);
  assert.equal(lowestH(250, () => false), 240); assert.equal(lowestH(288, (H) => H > 150), 168);
});

test('the layout centres the shape itself, and the stage opts out of mp-runtime\'s sliding (data-mp-keep)', () => {
  for (const [name, gen] of Object.entries(FAMILIES)) for (let s = 1; s <= 20; s++) {
    const fig = gen(rng(s * 7919 + name.length));
    for (const H of [snugH(fig), 240]) {
      const P = Object.values(layout(fig, { H }).pts), mid = (k) => (Math.min(...P.map((p) => p[k])) + Math.max(...P.map((p) => p[k]))) / 2;
      assert.ok(Math.abs(mid(0) - STAGE_W / 2) < 0.01 && Math.abs(mid(1) - H / 2) < 0.01, `${name} ${s} H ${H}`);
    }
  }
  for (const f of ['GeoFig.jsx', 'Pieces.jsx']) assert.match(readFileSync(new URL(`./${f}`, import.meta.url), 'utf8'), /className=\{`gk-stage[^\n]*data-mp-keep=""/, f);
});

test('text boxes: an expression is ≥ 3.5× as wide as a digit; sizes follow the locked tokens', () => {
  assert.ok(textBox('2x + 10°', SIZE.expr).w >= 3.5 * textBox('5', SIZE.value).w);
  assert.deepEqual(SIZE, { letter: 15, value: 14, ask: 16, expr: 13, note: 13 });
  assert.equal(STAGE_W, 288);
  assert.deepEqual(STAGE_H, [200, 240, 288]);
});

test('the placer really avoids lines: a value forced onto its side is reported', () => {
  const fig = FAMILIES.triSides(rng(3));
  const L = layout(fig, { H: 240 });
  const t = L.texts.find((x) => x.kind === 'value');
  const ln = L.lines.find((g) => g.id === t.for);
  const moved = { ...L, texts: L.texts.map((x) => (x === t ? { ...x, x: (ln.a[0] + ln.b[0]) / 2, y: (ln.a[1] + ln.b[1]) / 2 } : x)) };
  assert.ok(textErrors(moved).some((m) => m.includes(`on ${t.for}`)));
});

test('unnamed points: a dot, never a letter', () => {
  const fig = { points: { A: [0, 3], B: [-3, 0], C: [3, 0], _H: [0, 0] }, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], segs: [{ a: 'A', b: '_H', kind: 'helper' }] };
  const L = layout(fig, { H: 200 });
  assert.ok(L.dots.some((d) => d.id === '_H'));
  assert.ok(!L.texts.some((t) => t.text === '_H'));
  assert.deepEqual(L.errors, []);
});

test('reflex angles: interior by orientation, big arc, value inside the reflex side, taps inside it', () => {
  for (let s = 1; s <= 60; s++) {
    const fig = FAMILIES.reflexQuad(rng(s));
    const P = ['A', 'B', 'C', 'D'].map((n) => fig.points[n]);
    for (const pts of [P, [...P].reverse()]) {
      const a = interiorAngles(pts);
      assert.ok(Math.abs(a.reduce((x, y) => x + y, 0) - 360) < 1e-6);
      assert.equal(a.filter((x) => x > 180).length, 1);
    }
    const spec = polyAngles(fig, ['A', 'B', 'C', 'D']);
    assert.deepEqual(spec.map((x) => x.reflex), [false, false, true, false]);
    const L = layout(fig, { H: 240 });
    const an = L.angles.find((x) => x.vn === 'C');
    assert.ok(an.big && /A[\d.]+ [\d.]+ 0 1 [01] /.test(an.d), 'large-arc flag set');
    const q = L.texts.find((t) => t.kind === 'ask');
    const w = [q.x - an.v[0], q.y - an.v[1]];
    assert.ok(w[0] * an.bis[0] + w[1] * an.bis[1] > 0, 'the "?" sits on the reflex side');
    const tap = [an.v[0] + an.bis[0] * 20, an.v[1] + an.bis[1] * 20];
    assert.ok(partsNear(L, tap).includes(an.id));
  }
});

test('circles and free arcs: paths, and a 270° arc is drawn the long way', () => {
  assert.match(circlePath([10, 10], 5), /^M5 10a5 5 0 1 0 10 0a5 5 0 1 0 -10 0$/);
  const L = layout({ points: { O: [0, 0], A: [3, 0] }, segs: [{ a: 'O', b: 'A' }], arcs: [{ c: 'O', r: 3, from: 0, to: 270 }], circles: [{ c: 'O', r: 1 }] }, { H: 240 });
  assert.match(L.arcsC[0].d, / 0 1 [01] /);
  assert.equal(L.circles.length, 1);
  assert.match(arcPath([0, 0], [1, 0], [0, 1], 10), /A10 10 0 0 1 /);
});

test('region transforms: reflect twice = itself, a full turn = itself, a fold half-way lies on the line', () => {
  const r = rng(9);
  for (let i = 0; i < 200; i++) {
    const p = [r() * 10, r() * 10], a = [r() * 10, r() * 10], b = [a[0] + 1 + r(), a[1] + r()], c = [r(), r()];
    assert.ok(close(reflectPt(reflectPt(p, a, b), a, b), p, 1e-6));
    assert.ok(close(turnPt(p, c, 360), p, 1e-6));
    assert.ok(close(transformPt(p, { kind: 'reflect', a, b }, 1), reflectPt(p, a, b), 1e-6));
    const mid = transformPt(p, { kind: 'reflect', a, b }, 0.5);
    const d = [b[0] - a[0], b[1] - a[1]], w = [mid[0] - a[0], mid[1] - a[1]];
    assert.ok(Math.abs(d[0] * w[1] - d[1] * w[0]) < 1e-6);
    assert.ok(close(transformPt(p, { kind: 'shift', v: [2, 3] }, 0.5), [p[0] + 1, p[1] + 1.5]));
  }
});

test('whole numbers: squared lengths, shoelace, gcd, largest-remainder rounding keeps the total', () => {
  assert.equal(sqLen([0, 0], [4, 3]), 25);
  assert.equal(sqLen([3, -1], [4, 3]), 17);
  assert.equal(shoelace2([[0, 0], [4, 0], [4, 3]]), 12);
  assert.equal(shoelace2([[0, 0], [4, 3], [4, 0]]), -12);
  assert.equal(gcd(84, -36), 12);
  // py-1-1-d's tilted example: A(0,0), B(4,3), C(0,3) → AC² + BC² = AB² on integers
  assert.equal(sqLen([0, 0], [0, 3]) + sqLen([4, 3], [0, 3]), sqLen([0, 0], [4, 3]));
  const r = rng(4);
  for (let i = 0; i < 2000; i++) {
    const n = r.int(3, 4), tot = n === 3 ? 180 : 360, cut = Array.from({ length: n - 1 }, () => r() * tot).sort((x, y) => x - y);
    const v = [...cut, tot].map((x, k) => x - (k ? cut[k - 1] : 0));
    const w = roundToSum(v, tot);
    assert.equal(w.reduce((x, y) => x + y, 0), tot);
    w.forEach((x, k) => assert.ok(Math.abs(x - v[k]) < 1 && Number.isInteger(x)));
  }
});

test('honesty: an unmarked near-equal pair and an unmarked near-right angle are caught', () => {
  const tri = { points: { A: [0, 0], B: [10, 0], C: [5.2, 8.3] }, polys: [{ id: 't', pts: ['A', 'B', 'C'] }] };
  assert.ok(honestyIssues(tri).some((m) => /≈/.test(m)));
  const rt = { points: { A: [0, 0], B: [8, 0], C: [8.4, 5] }, polys: [{ id: 't', pts: ['A', 'B', 'C'] }] };
  assert.ok(honestyIssues(rt).some((m) => /looks right/.test(m)));
  const ok = { points: { A: [0, 0], B: [8, 0], C: [8, 5] }, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], angles: [{ v: 'B', a: 'A', b: 'C', right: true }] };
  assert.deepEqual(honestyIssues(ok), []);
});

test('steps: tick several, a set of values in any order, the EqBox result', () => {
  assert.deepEqual(checkMulti(['a', 'c'], ['c', 'a']), { ok: true, wrong: [], missed: 0 });
  assert.deepEqual(checkMulti(['a', 'b'], ['a', 'c']), { ok: false, wrong: ['b'], missed: 1 });
  assert.deepEqual(checkMulti([], ['a']), { ok: false, wrong: [], missed: 1 });
  assert.deepEqual(readValue('70°'), { n: 70, d: 1 });
  assert.deepEqual(readValue('24/5'), readValue('4.8'));
  assert.equal(readValue('abc'), null);
  assert.equal(checkSet(['100', '40°'], [40, 100]).ok, true);
  assert.deepEqual(checkSet(['40', '40', '70'], [40, 70, 100]), { ok: false, extra: [], dup: [1], missed: 1 });
  assert.deepEqual(checkSet(['55'], [40, 70]).extra, [0]);
  assert.equal(eqSolved({ kind: 'value', value: 11, exact: { n: 11, d: 1 } }, 11), true);
  assert.equal(eqSolved({ kind: 'value', value: 4.8, exact: { n: 24, d: 5 } }, { n: 24, d: 5 }), true);
  assert.equal(eqSolved({ kind: 'none' }, 3), false);
});

test('fork rule: the kit never imports the hidden proofs section', () => {
  for (const f of ['geo-core.js', 'geo-samples.js', 'steps-core.js', 'GeoFig.jsx', 'Readout.jsx', 'steps.jsx', 'GeoHost.jsx']) {
    const src = readFileSync(new URL(`./${f}`, import.meta.url), 'utf8');
    assert.ok(!/from ['"][^'"]*proofs/.test(src), `${f} imports proofs`);
  }
});

test('a whole angle over the line that splits it (wide): no text, its arc outside the parts, the halves keep one radius', () => {
  const h = Math.tan(50 * Math.PI / 180);
  const fig = { points: { A: [0, h], B: [-1, 0], C: [1, 0], M: [0, 0] }, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], segs: [{ a: 'A', b: 'M', kind: 'helper' }],
    sides: [{ a: 'A', b: 'B', ticks: 1 }, { a: 'A', b: 'C', ticks: 1 }],
    angles: [{ v: 'A', a: 'B', b: 'M', id: 'p', value: '40°' }, { v: 'A', a: 'M', b: 'C', id: 'q', value: '40°' }, { v: 'A', a: 'B', b: 'C', id: 'w', wide: true }, { v: 'M', a: 'A', b: 'B', id: 'm', right: true, value: '90°' }] };
  assert.deepEqual(honestyIssues(fig), []);
  const L = layout(fig, { H: 200 }), by = Object.fromEntries(L.angles.map((a) => [a.id, a]));
  assert.deepEqual(L.errors, []);
  assert.equal(by.p.r, by.q.r); assert.ok(by.w.r > by.p.outer);
  assert.ok(!L.texts.some((t) => t.for === 'w')); assert.ok(L.texts.some((t) => t.for === 'm' && t.text === '90°'));
  assert.equal(by.w.arcD.length, 0, 'it is drawn only while it is asked');
  assert.equal(by.w.r, WIDE_R);
  // a nested angle beside it takes a second tier, and double arcs grow outwards: the wide one stays outside them all
  const D = { ...fig.points, D: [-0.5, 0] };
  const L2 = layout({ ...fig, points: D, segs: [...fig.segs, { a: 'A', b: 'D', kind: 'helper' }], angles: [{ v: 'A', a: 'B', b: 'D', id: 'n', arcs: 1 }, { v: 'A', a: 'B', b: 'M', id: 'p', arcs: 2 }, { v: 'A', a: 'B', b: 'C', id: 'w', wide: true }] }, { H: 240 });
  const b2 = Object.fromEntries(L2.angles.map((a) => [a.id, a]));
  assert.ok(b2.w.r >= Math.max(b2.n.outer, b2.p.outer) + 8, `${b2.w.r} over ${b2.n.outer}, ${b2.p.outer}`);
});
