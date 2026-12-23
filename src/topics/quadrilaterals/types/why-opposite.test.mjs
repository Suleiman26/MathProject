// node --test src/topics/quadrilaterals/types/why-opposite.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { angleDeg, honestyIssues, layout } from '../../../components/geo/geo-core.js';
import { tapCheck } from '../../../components/geo/geotap-core.js';
import { tapOk } from '../../../components/geo/geotap-testkit.mjs';
import { anglesTrue, different, textOk } from './qd-testkit.mjs';
import { FINGER, TEXT, makeDeck } from './why-opposite.js';
import { cards, clean, rate, sectorTaps, short } from './t1-testkit.mjs';

const all = cards(makeDeck, 2000), P = (c) => c.rounds[0].fig.points;
const measure = (c, name) => angleDeg(P(c)[name[1]], P(c)[name[2]], P(c)[name[3]]);
const U = (a, b) => { const d = [b[0] - a[0], b[1] - a[1]], n = Math.hypot(...d); return [d[0] / n, d[1] / n]; };
const same = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6;
/** the arms of an angle as directions from its corner */
const arms = (c, [a, v, b]) => [U(P(c)[v], P(c)[a]), U(P(c)[v], P(c)[b])];
const flip = (d) => [-d[0], -d[1]];
/** corresponding = both arms the same way; alternate = both arms the opposite way (one shared line, two parallels) */
const kindOf = (x, y) => { const [p, q] = x, t = (f) => (same(p, f(y[0])) && same(q, f(y[1]))) || (same(p, f(y[1])) && same(q, f(y[0]))); return t((d) => d) ? 'c' : t(flip) ? 'a' : null; };

test('the drawing: a rhombus, clean, the same in both questions, a finger fits in every sector', () => {
  for (const c of all) {
    const [f, g] = c.rounds.map((r) => r.fig), L = clean(f, c.h, c.pad), M = clean(g, c.h, c.pad);
    for (const x of [f, g]) { assert.deepEqual(honestyIssues(x), []); anglesTrue(x); }
    assert.ok(Math.abs(L.s - M.s) < 1e-9 && Object.keys(L.pts).every((k) => same(L.pts[k], M.pts[k])));
    const place = (l) => l.texts.map((t) => [t.text, Math.round(t.x), Math.round(t.y)]).join(); assert.equal(place(L), place(M));
    assert.ok(c.room >= FINGER - 1.5, `${c.room}`);
    for (const r of c.rounds) { sectorTaps(r.fig, r.targets.map((t) => t.id), c); assert.deepEqual(tapOk({ ...r, h: c.h, pad: c.pad }), []); }
    textOk(c.text, TEXT.lesson, ...c.rounds.flatMap((r) => [r.ask, r.solved]));
  }
});
test('the truth from the names: every tap is judged by the directions of its arms', () => {
  for (const c of all) {
    const [r1, r2] = c.rounds, S = c.q.S, given = arms(c, [c.q.N, S, c.q.M]);
    const want = /מתאימה/.test(r1.ask) ? 'c' : 'a', seen = new Set();
    for (const t of r1.targets) {
      const k = kindOf(arms(c, t.name.slice(1)), given), v = tapCheck([t.id], r1), eq = Math.abs(measure(c, t.name) - c.deg) < 1e-6;
      assert.equal(eq, !!k); assert.equal(v.ok, k === want);
      if (!v.ok) { short(v.msg); assert.equal(/לא שווה/.test(v.msg), !eq); assert.ok(v.msg.includes(t.name)); assert.ok(!v.msg.includes(c.names[c.route])); if (eq) assert.equal(/הן זוויות (מתאימות|מתחלפות)/.exec(v.msg)[1], k === 'c' ? 'מתאימות' : 'מתחלפות'); }
      seen.add(k);
    }
    assert.equal(seen.size, 3);
    const X = c.names[c.route], from = arms(c, X.slice(1)), want2 = /מתאימה/.test(r2.ask) ? 'c' : 'a'; assert.notEqual(want, want2); assert.ok(r2.ask.includes(X));
    for (const t of r2.targets) {
      const n = t.name[1], i = 'ABCD'.indexOf(n), a = arms(c, ['ABCD'[(i + 1) % 4], n, 'ABCD'[(i + 3) % 4]]), k = n === c.q.N ? null : kindOf(a, from), v = tapCheck([t.id], r2);
      assert.equal(v.ok, k === want2, `${c.sig} ${t.name}`); if (!v.ok) { short(v.msg); assert.ok(!v.msg.includes(`[[∢${c.q.O}]]`)); }
    }
    // the arrows stand on the two parallels of this question: both angles of the pair lie on them
    for (const [r, v1, v2] of [[r1, S, c.q.N], [r2, c.q.N, c.q.O]]) {
      const par = r.fig.sides.filter((s) => s.par).map((s) => s.a + s.b); assert.equal(par.length, 2);
      assert.ok(par.some((s) => s.includes(v1)) && par.some((s) => s.includes(v2)) && !par.some((s) => s.includes(v1) && s.includes(v2)));
    }
  }
});
test('blind: neither the place, nor the bigger looking one, nor an equal looking one finds step 1', () => {
  const up = (c, id) => { const r = c.rounds[0].fig.regions.find((x) => x.id === id), L = layout(c.rounds[0].fig, { H: c.h, pad: c.pad }), m = L.pts[r.pts[7]], v = L.pts[r.pts[0]]; return `${m[0] > v[0]}${m[1] > v[1]}`; };
  assert.ok(rate(all.map((c) => up(c, c.route))) < 0.35); assert.ok(rate(all.map((c) => c.rounds[0].targets.findIndex((t) => t.id === c.route))) < 0.32);
  assert.ok(rate(all.map((c) => c.q.O)) < 0.3); assert.ok(Math.abs(all.filter((c) => c.route === 'c').length / all.length - 0.5) < 0.05);
  assert.ok(different(all) > 100, `${different(all)}`);
});
