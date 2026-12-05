// Checks all 50 classification questions of board #125 (triangles → "2. סוגי משולשים").
// node --test src/topics/triangles/types-bank.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { TYPE_BANK, trueAngles, typeVerts, nextTypeQuestion } from './types-bank.js';

const byAngles = (a) => a.some((x) => x === 90) ? 'right' : a.some((x) => x > 90) ? 'obtuse' : 'acute';
const bySides = (q) => {
  // an isosceles right triangle's missing hypotenuse is longer than its legs
  const s = q.s.map((x) => x == null ? Infinity : x);
  const eq = (i, j) => s[i] === s[j];
  if (eq(0, 1) && eq(1, 2)) return 'equilateral';
  if (eq(0, 1) || eq(1, 2) || eq(0, 2)) return 'isosceles';
  return 'scalene';
};
const deg = (r) => r * 180 / Math.PI;
const angAt = (v, p, q) => deg(Math.acos(((p.x - v.x) * (q.x - v.x) + (p.y - v.y) * (q.y - v.y)) / (Math.hypot(p.x - v.x, p.y - v.y) * Math.hypot(q.x - v.x, q.y - v.y))));

test('there are 50 different questions', () => {
  assert.equal(TYPE_BANK.length, 50);
  const keys = new Set(TYPE_BANK.map((q) => q.a.join() + '|' + q.s.join()));
  assert.equal(keys.size, 50);
});

test('every question is one real triangle: angles, sides and kind all agree', () => {
  TYPE_BANK.forEach((q, i) => {
    const tag = `#${i} ${JSON.stringify(q)}`;
    assert.equal(q.a[0] + q.a[1] + q.a[2], 180, tag);
    assert.ok(q.a.every((x) => Number.isInteger(x) && x >= 15), tag);
    const t = trueAngles(q);
    t.forEach((x, k) => assert.ok(Math.abs(x - q.a[k]) < 0.5, `${tag}: angle ${k} true ${x.toFixed(2)}`));
    const [c, a, b] = q.s; // opposite v2, v0, v1
    if (q.s.every((x) => x != null)) {
      assert.ok(q.s.every(Number.isInteger), tag);
      assert.ok(a + b > c && a + c > b && b + c > a, `${tag}: triangle inequality`);
    } else {
      // only the hypotenuse of a 45-45-90 may be missing
      assert.deepEqual([...q.a].sort((x, y) => x - y), [45, 45, 90], tag);
      const missing = q.s.findIndex((x) => x == null);
      const opposite = [2, 0, 1][missing];
      assert.equal(q.a[opposite], 90, `${tag}: the missing side is the hypotenuse`);
      assert.equal(q.s.filter((x) => x != null).length, 2, tag);
      assert.equal(new Set(q.s.filter((x) => x != null)).size, 1, `${tag}: legs equal`);
    }
    // a bigger angle sits opposite a bigger side, equal angles opposite equal sides
    const opp = [a, b, c];
    for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) {
      if (opp[x] == null || opp[y] == null) continue;
      if (q.a[x] === q.a[y]) assert.equal(opp[x], opp[y], `${tag}: equal angles ${x},${y}`);
      if (q.a[x] > q.a[y]) assert.ok(opp[x] > opp[y], `${tag}: bigger angle ${x} vs ${y}`);
    }
    // right angles are exact (Pythagoras on the shown numbers); acute/obtuse are clearly so
    if (q.a.includes(90)) {
      const k = q.a.indexOf(90);
      const hyp = opp[k], legs = opp.filter((_, j) => j !== k);
      if (hyp != null) assert.equal(legs[0] ** 2 + legs[1] ** 2, hyp ** 2, `${tag}: Pythagoras`);
    } else {
      assert.ok(q.a.every((x) => Math.abs(x - 90) >= 6), `${tag}: no angle that looks like 90°`);
    }
    assert.ok(q.hide >= -1 && q.hide <= 2, tag);
    assert.equal(q.L.length, 3);
    assert.equal(new Set(q.L).size, 3);
  });
});

test('the mix of kinds', () => {
  const count = {};
  for (const q of TYPE_BANK) { const k = byAngles(q.a) + '/' + bySides(q); count[k] = (count[k] || 0) + 1; }
  assert.deepEqual(count, {
    'acute/equilateral': 5, 'acute/isosceles': 9, 'right/isosceles': 5, 'obtuse/isosceles': 8,
    'acute/scalene': 8, 'right/scalene': 8, 'obtuse/scalene': 7,
  });
  // the kinds that need it can also be told from the angles alone (equal angles <-> equal sides)
  for (const q of TYPE_BANK) {
    const angKind = new Set(q.a).size === 1 ? 'equilateral' : new Set(q.a).size === 2 ? 'isosceles' : 'scalene';
    assert.equal(angKind, bySides(q), JSON.stringify(q));
  }
});

test('the drawing has exactly the triangle\'s angles and side ratios, turned and inside the box', () => {
  let flat = 0;
  const vertexFirst = new Set();
  TYPE_BANK.forEach((q, i) => {
    const v = typeVerts(q, 340, 280);
    const t = trueAngles(q);
    const drawn = [angAt(v[0], v[1], v[2]), angAt(v[1], v[0], v[2]), angAt(v[2], v[0], v[1])];
    drawn.forEach((x, k) => assert.ok(Math.abs(x - t[k]) < 1e-6, `#${i}: drawn angle ${k}`));
    const len = [Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y), Math.hypot(v[1].x - v[2].x, v[1].y - v[2].y), Math.hypot(v[0].x - v[2].x, v[0].y - v[2].y)];
    const known = q.s.map((s, k) => s == null ? null : len[k] / s).filter((x) => x != null);
    known.forEach((r) => assert.ok(Math.abs(r - known[0]) < 1e-6, `#${i}: side ratio`));
    v.forEach((p) => assert.ok(p.x >= 40 && p.x <= 300 && p.y >= 40 && p.y <= 240, `#${i}: inside the box`));
    const dirs = [[0, 1], [1, 2], [0, 2]].map(([a, b]) => ((deg(Math.atan2(v[b].y - v[a].y, v[b].x - v[a].x)) % 180) + 180) % 180);
    if (dirs.some((d) => d < 5 || d > 175)) flat++;
    vertexFirst.add(q.a.indexOf(Math.max(...q.a)));
  });
  assert.ok(flat <= 8, `only a few triangles have a level side (${flat})`);
  assert.equal(vertexFirst.size, 3, 'the biggest angle is not always at the same letter');
});

test('the deal gives all 50 before repeating', () => {
  const seen = new Set();
  for (let k = 0; k < 50; k++) seen.add(nextTypeQuestion().id);
  assert.equal(seen.size, 50);
});
