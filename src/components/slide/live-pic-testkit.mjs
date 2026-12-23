/* Test helpers for scenes (./live-pic.js); not shipped to the page.
     checkMove(draw, values)       the same at every place of the slider and half way between two; one height for the whole range;
                                   no text jumps: between two neighbours a text moves at most as far as the fastest point of the drawing */
import assert from 'node:assert/strict';
import { sceneErrors } from './live-pic.js';
export { sceneErrors };

export function checkMove(draw, values, say = '') {
  const hs = new Set(); let before = null, top = 0;
  const all = values.flatMap((v, i) => (i ? [(values[i - 1] + v) / 2, v] : [v]));
  for (const v of all) {
    const s = draw(v); hs.add(s.h);
    assert.deepEqual(sceneErrors(s), [], `${say} at ${v}`);
    if (before) {
      const fast = Math.max(...s.lines.map((l, i) => Math.max(...[['a', 0], ['b', 0]].map(([e]) => (before.lines[i] ? Math.hypot(l[e][0] - before.lines[i][e][0], l[e][1] - before.lines[i][e][1]) : 0)))));
      assert.equal(s.texts.length, before.texts.length, `${say} a text comes or goes at ${v}`);
      s.texts.forEach((t, i) => { const d = Math.hypot(t.x - before.texts[i].x, t.y - before.texts[i].y); top = Math.max(top, d); assert.ok(d <= fast + 4, `${say} "${t.t}" jumps ${d.toFixed(1)} at ${v} (the drawing moves ${fast.toFixed(1)})`); });
    }
    before = s;
  }
  assert.equal(hs.size, 1, `${say} the stage changes its height`);
  return top;
}
