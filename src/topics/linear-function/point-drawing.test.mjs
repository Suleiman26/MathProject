/* qtypes lf-2-1-e: node --test src/topics/linear-function/point-drawing.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { deck, make, FIXED, TEXT, SHAPE, own, step1, intro2, msg2, check2, solved2 } from './point-drawing.js';
import { checkGraph, lint } from '../../components/graph/graph-testkit.mjs';
import { seeded, good, deckOk } from './lf3-testkit.mjs';

const pts = (s) => [...s.matchAll(/\((-?\d+), (-?\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]);
const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const meets = (a, b, c, d) => cross(a, b, c) * cross(a, b, d) <= 0 && cross(c, d, a) * cross(c, d, b) <= 0;
const len = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
const isShape = {
  rhombus: (l) => l.every((p, i) => len(p, l[(i + 1) % 4]) === len(l[0], l[1])),
  kite: (l) => [0, 1].some((k) => len(l[k], l[k + 1]) === len(l[k], l[(k + 3) % 4]) && len(l[k + 2], l[k + 1]) === len(l[k + 2], l[(k + 3) % 4])) && !isShape.rhombus(l),
  trapeze: (l) => { const par = (a, b, c, d) => (b[0] - a[0]) * (d[1] - c[1]) === (b[1] - a[1]) * (d[0] - c[0]); return par(l[0], l[1], l[2], l[3]) !== par(l[1], l[2], l[3], l[0]); },
  house: (l) => l.length === 5, arrow: (l) => { const s = l.map((p, i) => Math.sign(cross(p, l[(i + 1) % 4], l[(i + 2) % 4]))); return s.filter((v) => v === s[0]).length !== 4 && !s.includes(0); },
};
test('step 1: point by point in the order of the list; messages true; the drawing is what we call it', () => {
  const kinds = {};
  const out = checkGraph({
    makeDeck: () => deck(seeded(29)),
    spec: (it) => {
      const l = it.list, n = l.length; kinds[it.shape] = (kinds[it.shape] || 0) + 1;
      assert.ok(l.filter((p) => !p[0] || !p[1]).length >= 2 && l.every((p) => p.every((v) => Math.abs(v) <= 4)), it.sig); assert.ok(isShape[it.shape](l), `${it.shape} ${it.sig}`);
      for (let i = 0; i < n; i++) for (let k = i + 2; k < n; k++) if ((k + 1) % n !== i) assert.ok(!meets(l[i], l[i + 1], l[k], l[(k + 1) % n]), `crosses itself: ${it.sig}`);
      for (let i = 0; i < n; i++) assert.notEqual(cross(l[i], l[(i + 1) % n], l[(i + 2) % n]), 0, it.sig);
      return {
        p: step1(it), right: (q) => q.join('|') === l.join('|'),
        truth: (m, p, i) => { const [a, b] = pts(m), sw = /במקום/.test(m); return sw ? a.join() === p.join() && b.join() === l[i].join() && p.join() === `${l[i][1]},${l[i][0]}` : m.startsWith(`נקודה ${i + 1} `) && a.join() === l[i].join() && b.join() === p.join() && (!/שונה/.test(m) || (/\[\[x\]\] שונה/.test(m) ? p[1] === l[i][1] : p[0] === l[i][0])); },
      };
    },
  });
  console.log('lf-2-1-e', JSON.stringify(out), JSON.stringify(kinds));
  assert.equal(own([[0, 0], null, [1, 1], [2, 2]], 4).length, 1); assert.equal(own([[0, 0], [1, 0], [1, 1], [0, 1]], 4)[0].close, true);
});
test('step 2: size or move, from the text', () => {
  const r = seeded(31); let moves = 0;
  for (let t = 0; t < 3000; t++) {
    const it = make(r), q = intro2(it), xs = it.list.map((p) => p[0]), ys = it.list.map((p) => p[1]);
    const by = [...q.matchAll(/\[\[(\d+)\]\]/g)].map((m) => Number(m[1])), a = it.move ? pts(q)[0].map((v, i) => v + by[i]) : [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
    if (it.move) moves++;
    assert.ok(check2(it, a.map(String)).ok.every(Boolean), it.sig); lint(q); solved2(it).forEach((l) => lint(l));
    for (const i of [0, 1]) for (let v = -12; v <= 14; v++) {
      if (v === a[i]) continue; const m = msg2(it, i, v); lint(m); assert.ok(!m.includes(`[[${a[i]}]]`) || (it.move && [pts(q)[0][i], by[i]].includes(a[i])), m);
      if (/נמדד/.test(m)) assert.equal(v, a[1 - i]);
    }
  }
  assert.ok(Math.abs(moves / 3000 - 0.5) < 0.04); assert.ok(Object.keys(SHAPE).length === 5);
  assert.deepEqual([FIXED.w, FIXED.h], [6, 8]); good(Object.values(TEXT)); deckOk(deck, FIXED, seeded);
});
