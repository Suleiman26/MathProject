/* qtypes lf-9-1-g "המשיכו את הישר": node --test src/topics/linear-function/extend-line.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, head, check1, msgM, msgB, solved1, intro2, check2, msg2, solved2 } from './extend-line.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const small = (s) => !/undefined|NaN|null/.test(s) && (s.match(/\[\[/g) || []).length <= 5 && s.length <= 170;
const N = 3000;

test('cards: guards (b ≠ 0, b ≠ y_A, y_B, x ≠ 0, |Δx| 2..4), far X 70 / 30, |Y| ≤ 250', () => {
  const r = seeded(51);
  let pos = 0;
  for (let t = 0; t < N; t++) {
    const it = make(r);
    assert.ok(Math.abs(it.m) >= 2 && Math.abs(it.m) <= 5);
    assert.ok(it.b !== 0 && Math.abs(it.b) <= 9, 'b ≠ 0 (Fable MUST)');
    assert.ok(it.A.x !== 0 && it.B.x !== 0);
    assert.ok(Math.abs(it.dx) >= 2 && Math.abs(it.dx) <= 4);
    assert.ok(it.b !== it.A.y && it.b !== it.B.y);
    assert.equal(it.A.y, it.m * it.A.x + it.b); assert.equal(it.B.y, it.m * it.B.x + it.b);
    assert.equal(it.Y, it.m * it.X + it.b);
    assert.ok(Math.abs(it.Y) <= 250);
    if (it.X >= 10) { pos++; assert.ok(it.X <= 40); } else assert.ok(it.X >= -30 && it.X <= -10);
    // "the pattern from A" (y_A · X / x_A) is never right: it needs b = 0
    assert.notEqual(it.A.y * it.X / it.A.x, it.Y);
    assert.ok(small(head(it)) && small(intro2(it)));
  }
  console.log(`far X positive ${((100 * pos) / N).toFixed(1)}%`);
  assert.ok(Math.abs((100 * pos) / N - 70) < 4);
});

test('step 1: every rule fires, no slip equals a right value, lines true', () => {
  const r = seeded(53);
  const fired = new Set();
  for (let t = 0; t < N; t++) {
    const it = make(r);
    assert.deepEqual(check1(it, [String(it.m), String(it.b)]).ok, [true, true]);
    const mSlips = [it.dx / it.dy, -it.m, it.dy];
    for (const v of mSlips) {
      assert.notEqual(v, it.m);
      const res = check1(it, [String(v), String(it.b)]);
      assert.deepEqual(res.ok, [false, true]);
      assert.ok(small(res.msgs[0]), res.msgs[0]);
    }
    fired.add(msgM(it, it.dx / it.dy)).add(msgM(it, -it.m)).add(msgM(it, it.dy));
    const bSlips = [it.A.y, it.B.y, it.A.y + it.m * it.A.x, it.B.y + it.m * it.B.x];
    for (const v of bSlips) {
      assert.notEqual(v, it.b);
      const res = check1(it, [String(it.m), String(v)]);
      assert.deepEqual(res.ok, [true, false]);
      fired.add(res.msgs[0]);
    }
    const other = check1(it, [String(it.m), String(it.b + 1000)]).msgs[0];
    assert.ok(other.includes('[[A]]'));
    assert.ok(check1(it, [String(it.m + 9), String(it.b + 1000)]).msgs[1].startsWith('קודם'));
    for (const l of solved1(it)) assert.ok(small(l), l);
    assert.ok(solved1(it)[1].endsWith(`[[b = ${it.b}]]`));
    assert.equal(solved1(it)[2], `המשוואה: [[${it.line}]]`);
  }
  assert.ok(fired.size >= 5);
});

test('step 2: forgot b / sign of b / else; the slips never equal Y', () => {
  const r = seeded(57);
  for (let t = 0; t < N; t++) {
    const it = make(r);
    assert.deepEqual(check2(it, [String(it.Y)]).ok, [true]);
    const a = it.m * it.X, b = it.m * it.X - it.b;
    assert.notEqual(a, it.Y); assert.notEqual(b, it.Y);
    assert.ok(msg2(it, a).startsWith('שכחתם'));
    assert.ok(msg2(it, b).startsWith('שימו לב'));
    assert.ok(msg2(it, it.Y + 1000).startsWith('הציבו'));
    assert.ok(solved2(it).endsWith(`= ${it.Y}]]`));
  }
});
