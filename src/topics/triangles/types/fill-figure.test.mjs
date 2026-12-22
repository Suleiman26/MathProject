// node --test src/topics/triangles/types/fill-figure.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { lintW } from '../../equations-advanced/more-testkit.mjs';
import { layout, honestyIssues, angleDeg, snugH } from '../../../components/geo/geo-core.js';
import { makeDeck, TEXT, IDS } from './fill-figure.js';

const cards = []; { const d = makeDeck(seeded(11)); for (let i = 0; i < 4000; i++) cards.push(d()); }
const ARMS = { BAM: 'BAM', MAC: 'MAC', BAC: 'BAC', B: 'ABC', C: 'BCA', AMB: 'AMB' };
const nums = (t) => [...t.matchAll(/(\d+(?:\.\d+)?)°?/g)].map((m) => Number(m[1]));

test('every answer is the angle that is really drawn; the given one too', () => {
  for (const c of cards) {
    const P = c.fig.points, m = (k) => { const [a, v, b] = ARMS[k]; return angleDeg(P[a], P[v], P[b]); };
    const [, k, g] = c.text.match(/∢([A-Z]+) = (\d+)°/);
    assert.ok(Math.abs(m(k) - g) < 1e-6);
    assert.equal(c.parts.length, 5);
    for (const p of c.parts) { assert.ok(Math.abs(m(p.name.slice(1)) - p.answer) < 1e-6, p.name); assert.equal(p.id, IDS[p.k]); assert.ok(p.k !== k); }
    for (const a of c.fig.angles) if (a.value) assert.ok(Math.abs(angleDeg(P[a.a], P[a.v], P[a.b]) - parseInt(a.value, 10)) < 1e-6);
  }
});
test('the drawing: honest, every text clear', () => {
  for (const c of new Map(cards.map((x) => [x.base, x])).values()) {
    assert.deepEqual(honestyIssues(c.fig), [], `base ${c.base}`);
    const L = layout(c.fig, { H: snugH(c.fig) }), T = L.texts;
    assert.deepEqual(L.errors, [], `base ${c.base}`);
    for (let i = 0; i < T.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(T[i].x - T[j].x, T[i].y - T[j].y) >= 20, `base ${c.base}: ${T[i].text} and ${T[j].text} are ${Math.hypot(T[i].x - T[j].x, T[i].y - T[j].y).toFixed(1)} apart`);
  }
});
test('messages: clean, name no value that is not on the screen, for every order of filling', () => {
  const r = seeded(5);
  for (const c of cards.slice(0, 1200)) {
    assert.deepEqual(lintW(c.text), []);
    for (const p of c.parts) {
      const found = c.parts.filter((x) => x !== p && r() < 0.5), known = new Set([c.given, 180, 0, ...found.map((x) => x.answer)]);
      for (const v of [c.given, 90 - c.base, c.base, 2 * c.base, 180 - c.base, 180 - 2 * c.base, 90, 180, 0, 200, 17.5, 33]) {
        if (v === p.answer) continue;
        const t = p.msg(v, found.map((x) => x.id));
        assert.ok(t && t.length > 8); assert.deepEqual(lintW(t), [], t);
        for (const n of nums(t)) assert.ok(known.has(n) || n === v, `${t} names ${n}`);
        assert.ok(!nums(t).includes(p.answer) || known.has(p.answer), t);
      }
    }
  }
});
test('the deck: four kinds equally often, never twice the same, the lesson is clean', () => {
  const n = {}; cards.forEach((c, i) => { n[c.kind] = (n[c.kind] || 0) + 1; if (i) assert.notEqual(c.sig, cards[i - 1].sig); });
  assert.deepEqual(Object.values(n), [1000, 1000, 1000, 1000]);
  assert.deepEqual(lintW(TEXT.lesson), []);
});
