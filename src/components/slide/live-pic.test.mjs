// node --test src/components/slide/live-pic.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { text, ring, wedgeText, arc, W } from './live-pic.js';
import { sceneErrors, checkMove } from './live-pic-testkit.mjs';
import { apart, share, startFar, span } from './slide-range.js';

test('a scene with a text on a line, outside the view, or on another text is caught', () => {
  const sq = ring([[40, 160], [240, 160], [240, 40], [40, 40]]), ok = { h: 200, lines: sq, texts: [text(140, 180, 12)] };
  assert.deepEqual(sceneErrors(ok), []);
  assert.match(sceneErrors({ ...ok, texts: [text(140, 164, 12)] })[0], /from a main line/);
  assert.match(sceneErrors({ ...ok, texts: [text(W - 4, 180, 12)] })[0], /leaves the view/);
  assert.match(sceneErrors({ ...ok, texts: [text(140, 180, 12), text(146, 182, 9)] })[0], /meets/);
  assert.match(sceneErrors({ ...ok, lines: ring([[40, 160], [300, 160], [240, 40]]) })[0], /line leaves/);
});
test('a text that jumps while the shape glides is caught', () => {
  const draw = (v) => ({ h: 200, lines: ring([[40, 160], [100 + v * 4, 160], [100, 60]]), texts: [text(v < 5 ? 30 : 60, 180, 7)] });
  assert.throws(() => checkMove(draw, span(1, 10)), /jumps/);
});
test('the text of an angle keeps clear of its sides and arc, from 30° to 150°', () => {
  for (let d = 30; d <= 150; d += 5) {
    const v = [144, 100], a = [234, 100], b = [144 + 90 * Math.cos((d * Math.PI) / 180), 100 - 90 * Math.sin((d * Math.PI) / 180)], t = wedgeText(v, a, b, `${d}°`);
    assert.deepEqual(sceneErrors({ h: 200, lines: [{ a: v, b: a, k: 'main' }, { a: v, b, k: 'main' }], marks: [arc(v, a, b)], texts: [t] }), [], String(d));
  }
});
test('a start on a very short slider: it ends, and it is not the answer when there is another place', () => {
  assert.equal(startFar(Math.random, [1, 2, 3], [2]), 1); assert.equal(startFar(Math.random, [1, 2, 3], [1, 2]), 3); assert.equal(startFar(Math.random, [1], [1]), 1);
  for (let i = 0; i < 50; i++) assert.notEqual(startFar(Math.random, [1, 2, 3, 4], [2]), 2);
});
test('the place of an answer and of the start', () => {
  const v = span(1, 11); assert.equal(share(v, 6), 0.5); assert.ok(!apart(v, 6) && !apart(v, 1) && !apart(v, 11) && apart(v, 4) && apart(v, 9));
  let low = 0; for (let i = 0; i < 400; i++) { const s = startFar(Math.random, v, [4]); assert.ok(Math.abs(s - 4) >= 2 && s > 1 && s < 11); if (s < 4) low++; }
  assert.ok(low > 120 && low < 280, String(low));
});
