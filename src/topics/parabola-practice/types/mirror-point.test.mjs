// node --test src/topics/parabola-practice/types/mirror-point.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { make, makeDeck, check, msgX, MSG_Y, head, solved, TEXT, ON_AXIS } from './mirror-point.js';
import { rng, elCount } from './pp-kit.js';

const N = 5000;
const cards = (() => { const r = rng(501); return Array.from({ length: N }, (_, i) => make(r, `r${i}`)); })();

test('cards: twin = (2h − x0, y0), same distance, other side; h ≠ 0; on-axis share = ON_AXIS (0 for now)', () => {
  for (const it of cards) {
    assert.ok(it.h !== 0 && Math.abs(it.h) <= 4 && it.x0 !== 0 && it.y0 >= -9 && it.y0 <= 9);
    assert.equal(it.ax - it.h, it.h - it.x0);
    assert.ok(it.on || (Math.abs(it.x0 - it.h) >= 1 && Math.abs(it.x0 - it.h) <= 6));
    assert.deepEqual(check(it, [String(it.ax), String(it.y0)]).ok, [true, true]);
  }
  assert.equal(ON_AXIS, 0);
  assert.equal(cards.filter((it) => it.on).length, 0);
  // the kept on-axis path (if Sulaiman says yes): 10% → about 10%, its own message
  const r = rng(3); const on = Array.from({ length: N }, () => make(r, 'x', 0.1)).filter((it) => it.on);
  assert.ok(Math.abs(on.length / N - 0.1) < 0.02);
  for (const it of on.slice(0, 50)) { assert.equal(it.ax, it.h); assert.match(msgX(it, it.h + 1), /על הציר עצמו: כמה היא רחוקה ממנו\?/); }
});

test('never right by luck: −x0, x0, x0 + 2h, h − x0, h + x0, |x0 − h|', () => {
  for (const it of cards) {
    const { h, x0 } = it;
    for (const v of [-x0, x0, x0 + 2 * h, x0 - 2 * h, h - x0, h + x0, Math.abs(x0 - h)]) assert.notEqual(v, it.ax);
    for (const t of [4.1, 0.3, -2.7]) assert.ok(!/\d\.\d{4,}/.test(msgX(it, t)), msgX(it, t));
  }
});

test('messages true on their card; ≤ 2 lines, deduped; ≤ 40 elements', () => {
  for (const it of cards) {
    const e = Math.abs(it.x0 - it.h);
    const u = (d) => (d === 1 ? 'יחידה אחת' : `[[${d}]] יחידות`);
    assert.match(msgX(it, -it.x0), /השתקפות מעבר לציר/);
    if (it.x0 !== -it.h) assert.match(msgX(it, it.h), /הציר עצמו/);
    if (it.x0 !== -it.h) assert.ok(msgX(it, it.h).includes(u(e)));
    assert.match(msgX(it, it.x0), /הנקודה הנתונה עצמה/);
    for (const v of [it.ax + 1, it.ax - 2, it.h + 9]) {
      if ([-it.x0, it.x0, it.h, it.ax].includes(v)) continue;
      const m = msgX(it, v);
      assert.ok(m.includes(`[[x = ${v}]] רחוק ${u(Math.abs(v - it.h))}`) && m.endsWith(u(e)), m);
      assert.notEqual(Math.abs(v - it.h), e);
    }
    const r = check(it, [String(-it.x0), String(it.y0 + 1)]);
    assert.deepEqual(r.ok, [false, false]);
    assert.equal(r.msgs.length, 2);
    assert.equal(r.msgs[1], MSG_Y);
    assert.ok(elCount(r.msgs.join(' '), 2) < 40);
    for (const t of [head(it), solved(it), TEXT.lesson, TEXT.label1, TEXT.title, ...r.msgs, msgX(it, it.x0), msgX(it, 99)]) {
      assert.ok(!t.includes('קודקוד'), t);
      assert.ok(!/\]\]\.(\s|$)/.test(t), t);
    }
  }
  assert.ok(!fs.readFileSync(new URL('./MirrorPoint.jsx', import.meta.url), 'utf8').includes('קודקוד'));
});

test('deck never deals the same card twice in a row', () => {
  const d = makeDeck(rng(9)); let last = null;
  for (let i = 0; i < 500; i++) { const it = d(); assert.notEqual(it.sig, last); last = it.sig; }
});
