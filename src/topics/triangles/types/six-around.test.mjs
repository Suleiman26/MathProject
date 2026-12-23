// node --test src/topics/triangles/types/six-around.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { deckRules, figOk, lint, angle, passes, refused, sample } from './tri-testkit.mjs';
import { layout } from '../../../components/geo/geo-core.js';
import { APEX, BESIDE, FULL, PILE, PILE_AT, POINT, SIDE, STAGE, TEXT, THIN, apexFig, checkCount, makeDeck, placed } from './six-around.js';

const cards = sample(makeDeck, seeded(9), 900);
test('deck', () => { console.log('cards', deckRules(cards, 73, (c) => c.kind)); assert.ok(cards.every((c, i) => c.first === !i)); assert.equal(new Set(cards.slice(1, 72).map((c) => c.sig)).size, 71);
  cards.forEach((c, i) => { assert.ok(c.back !== c.apex && c.back !== 60 && c.m * c.back === 360 && Number.isInteger(c.m)); if (i) assert.notEqual(c.apex, cards[i - 1].apex); });
  const top = (f) => Math.max(...[...new Set(cards.map(f))].map((x) => cards.filter((c) => f(c) === x).length)) / cards.length; console.log('blind: always the same number, count', top((c) => c.n).toFixed(2), 'angle', top((c) => c.back).toFixed(2)); assert.ok(top((c) => c.n) < 0.13 && top((c) => c.back) < 0.14);
  Object.values(TEXT).forEach((t) => lint(t)); for (const c of cards) [c.ask3, c.ask4, c.solved2, c.solved3, c.solved4].forEach((t) => lint(t)); });
test('six equal triangles close the circle: no gap and no overlap, the seventh lies on the first', () => {
  for (const from of [0, 10, 20, 30, 40, 50]) {
    for (let i = 0; i < PILE; i++) {
      const [o, p, q] = placed(i, from), d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]); [d(o, p), d(o, q), d(p, q)].forEach((x) => assert.ok(Math.abs(x - SIDE) < 1e-9));
      for (const z of [p, q]) assert.ok(z[0] >= 4 && z[1] >= 4 && z[1] <= STAGE.H - 4 && z[0] <= PILE_AT[0] - SIDE / 2 - 4);
      const n = placed(i + 1, from); assert.ok(d(q, n[1]) < 1e-9);
      if (i >= FULL) placed(i - FULL, from).forEach((z, k) => assert.ok(d(z, placed(i, from)[k]) < 1e-9));
    }
  }
  assert.ok(PILE_AT[0] + SIDE / 2 + 7 < STAGE.W && POINT[0] - SIDE > 4);
  for (let n = 0; n <= PILE; n++) { const r = checkCount(n); assert.equal(!!r.ok, n === 6); assert.equal(!!r.empty, n === 0); if (!r.ok) lint(r.msg || r.note); }
});
test('steps 2 and 3', () => {
  assert.deepEqual([...APEX].sort((a, b) => a - b), [20, 24, 30, 36, 40, 45, 72, 90, 120]);
  for (const c of cards.slice(0, 60)) {
    assert.ok(passes(c.check2(['60']))); for (const v of [0, 30, 360, 6, 120, 90]) refused(c.check2([String(v)]));
    assert.ok(passes(c.check4([String(c.back)]))); for (const v of [0, c.m, 180 / c.m, 60, 360, c.apex, c.back + 1]) if (Math.abs(v - c.back) > 1e-9) { const [m] = refused(c.check4([String(v)])); lint(m); assert.ok(!(m.match(/\d+/g) || []).map(Number).includes(c.back), m); }
    assert.ok(Number.isInteger(c.n) && c.n * c.apex === 360); assert.ok(passes(c.check3([String(c.n)])));
    for (const v of [0, 180 / c.apex, c.apex, 6, c.n - 1, c.n + 1, 1]) if (Math.abs(v - c.n) > 1e-9) { const [m] = refused(c.check3([String(v)])); if (/נשאר רווח/.test(m)) assert.ok(v * c.apex < 360); if (/אין מקום/.test(m)) assert.ok(v * c.apex > 360); }
  }
});
test('the drawing of step 3', () => {
  for (const a of APEX) { const f = apexFig(a); assert.ok(Math.abs(angle(f, '_o', '_p', '_q') - a) < 1e-9); const L = layout(f, { H: 200, pad: 14 }); assert.deepEqual(L.errors, [], `${a}`); figOk(f, { H: 200, at: `${a}` }); if (a === 90) assert.equal(L.marks.squares.length, 1); else if (a >= THIN) assert.equal(L.texts[0].text, `${a}°`); else assert.ok(BESIDE[0] - 13 > Math.tan(a / 2 * Math.PI / 180) * (9 - BESIDE[1]) + 2, `${a}`); }
});
