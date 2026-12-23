// node --test src/topics/triangles/types/complete-rect.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { about, deckRules, lint, passes, refused, sample, share } from './tri-testkit.mjs';
import { LEGS, STAGE, TEXT, boxOf, checkPose, copyAt, cornersOf, keyOf, madeOf, makeDeck, settle, shared } from './complete-rect.js';

const cards = sample(makeDeck, seeded(77), 3100);
const all = (c) => { const [[x0, y0], [x1, y1]] = c.paper, out = []; for (let t = 0; t < 4; t++) { const [w, h] = boxOf(c, t); for (let x = x0; x + w <= x1; x++) for (let y = y0; y + h <= y1; y++) out.push({ at: [x + w / 2, y + h / 2], turn: t }); } return out; };
const inTri = (p, T) => { const s = T.map((a, i) => { const b = T[(i + 1) % 3]; return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); }); return s.every((x) => x > 1e-9) || s.every((x) => x < -1e-9); };

test('deck', () => { console.log('cards', deckRules(cards, 700, (c) => c.kind), 'legs', LEGS.length); assert.equal(LEGS.length, 31); Object.values(TEXT).forEach((t) => lint(t)); for (const t of [0, 1, 3]) about(share(cards, (c) => c.start.turn === t), 1 / 3); });
test('the paper: squares ≥ 16px, inside the drawing, the start is free and is not the answer', () => {
  for (const c of cards) {
    const [[x0, y0], [x1, y1]] = c.paper; assert.ok(c.cell >= 16 && (x1 - x0) * c.cell <= STAGE.W && (y1 - y0) * c.cell <= STAGE.H, c.kind);
    assert.ok(x0 <= 0 && y0 <= 0 && x1 >= c.a && y1 >= c.b);
    const U = copyAt(c, c.start), T = cornersOf(c.a, c.b, c.corner);
    for (const p of [...U, ...copyAt(c, c.answer)]) assert.ok(Number.isInteger(p[0]) && Number.isInteger(p[1]) && p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1, c.kind);
    assert.equal(madeOf(c, c.start), 'gap', c.kind); assert.equal(shared(T, U), 0); assert.ok(checkPose(c, c.start).empty);
    assert.deepEqual(settle(c, c.start), c.start); assert.deepEqual(settle(c, c.answer), c.answer);
  }
});
test('every place of the copy: exactly one makes the rectangle, and every message is true', () => {
  const seen = {}; let tiny = 0;
  for (const c of cards.filter((x, i, l) => l.findIndex((y) => y.sig === x.sig) === i).slice(0, 120)) {
    const T = cornersOf(c.a, c.b, c.corner); let right = 0; const L = all(c);
    for (const pose of L) {
      const U = copyAt(c, pose), m = madeOf(c, pose); seen[m] = (seen[m] || 0) + 1;
      // the truth, by sampling points of the paper
      let over = false; for (let x = 0.13; x < c.a && !over; x += 0.31) for (let y = 0.17; y < c.b; y += 0.31) if (inTri([x, y], T) && inTri([x, y], U)) { over = true; break; }
      const sh = shared(T, U); if (over) assert.ok(m === 'over' ? sh > 0.25 : m === 'touch' && sh <= 0.25, `${m} ${sh}`); if (m === 'gap') assert.ok(!over && sh < 1e-9); if (sh > 1e-9 && sh <= 0.25) { tiny++; assert.equal(checkPose(c, pose).msg, TEXT.touch); }
      const corners = new Set([...T, ...U].map((p) => p.join())), box = [[0, 0], [c.a, 0], [c.a, c.b], [0, c.b]].map((p) => p.join());
      const rect = !over && corners.size === 4 && box.every((p) => corners.has(p)); assert.equal(m === 'rect', rect); if (rect) { right++; assert.equal(keyOf(pose), keyOf(c.answer)); }
      if (m === 'slant') assert.equal(corners.size, 4);
      const r = checkPose(c, pose); if (!r.empty && !r.ok) lint(r.msg);
    }
    assert.equal(right, 1, c.kind);
  }
  assert.ok(tiny > 100); console.log('places', seen, 'overlap too thin to see:', tiny);
});
test('wherever a finger lets go, the copy lands on corners; near the right place it lands there', () => {
  const r = seeded(5);
  for (const c of cards.slice(0, 400)) {
    const p = settle(c, { at: [c.answer.at[0] + (r() - 0.5) * 0.9, c.answer.at[1] + (r() - 0.5) * 0.9], turn: 2 }); assert.equal(madeOf(c, p), 'rect');
    for (let k = 0; k < 6; k++) { const q = settle(c, { at: [r() * 30 - 12, r() * 20 - 8], turn: Math.floor(r() * 7) }); for (const z of copyAt(c, q)) assert.ok(z.every(Number.isInteger)); }
  }
});
test('step 2', () => {
  for (const c of cards) {
    const R = c.a * c.b; assert.equal(c.R, R); assert.equal(c.T, R / 2); lint(c.solved); assert.ok(passes(c.check([String(R), String(R / 2)])));
    assert.equal(c.check([String(R / 2), String(R)]).msgs.length, 1); lint(c.check([String(R / 2), String(R)]).msgs[0]);
    for (const v of [0, R / 2, 2 * (c.a + c.b), c.a + c.b, R + 1]) if (v !== R) refused(c.check([String(v), String(R / 2)]));
    for (const v of [0, R, 1, R / 4]) if (v !== R / 2) refused(c.check([String(R), String(v)]));
  }
});
