/* qtypes lf-6-2-c "חיתוך עם ציר x": node --test src/topics/linear-function/x-cross.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, head, check1, msgX, slipOf, solved1, optText, msg2, why2, counter, TEXT, MSG1 } from './x-cross.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const small = (s) => !/undefined|NaN|null/.test(s) && (s.match(/\[\[/g) || []).length <= 6 && s.length <= 190;
const N = 3000;
const yAt = (it, x) => it.m * x + it.b;

test('cards: shares, |m| ≥ 2, b = −m·r ≠ 0, |b| ≤ 30, flip 25%, the line text is the line', () => {
  const r = seeded(3);
  let mp = 0, rp = 0, fl = 0;
  for (let t = 0; t < N; t++) {
    const it = make(r);
    assert.ok(Math.abs(it.m) >= 2 && Math.abs(it.m) <= 5);
    assert.ok(Math.abs(it.root) >= 2 && Math.abs(it.root) <= 6);
    assert.equal(yAt(it, it.root), 0);
    assert.ok(it.b !== 0 && Math.abs(it.b) <= 30);
    if (it.m > 0) mp++; if (it.root > 0) rp++; if (it.flip) fl++;
    assert.ok(head(it).includes(it.line));
    assert.equal(new Set(it.opts).size, 4);
  }
  const pc = (a) => (100 * a) / N;
  console.log(`m>0 ${pc(mp).toFixed(1)}%, r>0 ${pc(rp).toFixed(1)}%, flip ${pc(fl).toFixed(1)}%`);
  for (const [v, w] of [[mp, 50], [rp, 50], [fl, 25]]) assert.ok(Math.abs(pc(v) - w) < 4);
});

test('step 1: slips differ from r and each other, every rule fires, no line evaluates y at an x', () => {
  const r = seeded(9);
  const fired = new Set();
  for (let t = 0; t < N; t++) {
    const it = make(r);
    const slipVals = [-it.b, -it.root, it.b, 0];
    assert.equal(new Set([it.root, ...slipVals]).size, 5);
    assert.deepEqual(check1(it, [String(it.root), '0']).ok, [true, true]);
    for (const v of [...slipVals, it.root + 13]) {
      const k = slipOf(it, v);
      if (k) fired.add(k);
      const res = check1(it, [String(v), '0']);
      assert.deepEqual(res.ok, [false, true]);
      const line = res.msgs[0];
      assert.ok(small(line), line);
      // never "y = <a number other than 0>" in step 1 (that would tell the sign near r)
      assert.doesNotMatch(line, /y = -?[1-9]/);
    }
    // a y slip
    const y = check1(it, [String(it.root), String(it.b)]);
    assert.deepEqual(y.ok, [true, false]);
    assert.deepEqual(y.msgs, [MSG1.y]);
    // the y-axis point (0, b): one line, not two
    assert.equal(check1(it, ['0', String(it.b)]).msgs.length, 1);
    assert.ok(check1(it, ['', '0']).note);
    assert.doesNotMatch(solved1(it), /[<>]|עולה|יורד/);
    assert.ok(solved1(it).includes(`(${it.root}, 0)`));
  }
  assert.deepEqual([...fired].sort(), ['b', 'nodiv', 'sign', 'zero']);
});

test('step 2: exactly one option is the whole positive domain; every wrong line is true (counter-points checked)', () => {
  const r = seeded(21);
  let alwaysGt = 0, sub = 0;
  for (let t = 0; t < N; t++) {
    const it = make(r);
    const pos = (x) => yAt(it, x) > 0;
    const xs = []; for (let x = -40; x <= 40; x += 0.5) xs.push(x);
    const set = { gtR: (x) => x > it.root, ltR: (x) => x < it.root, gt0: (x) => x > 0, lt0: (x) => x < 0 };
    const exact = Object.keys(set).filter((k) => xs.every((x) => set[k](x) === pos(x)));
    assert.deepEqual(exact, [it.right2], 'one right answer');
    assert.ok(why2(it).includes(optText(it, it.right2)));
    for (const k of it.opts) {
      if (k === it.right2) continue;
      const line = msg2(it, k);
      assert.ok(small(line), line);
      if (k === 'gt0' || k === 'lt0') {
        const c = counter(it, k);
        assert.ok(c && Number.isInteger(c.x));
        assert.equal(c.y, yAt(it, c.x));
        if (c.inside) { assert.ok(set[k](c.x) && c.y < 0); } else { assert.ok(!set[k](c.x) && c.y > 0); sub++; }
        assert.ok(line.includes(`[[x = ${c.x}]]`) && line.includes(`[[y = ${c.y}]]`));
      } else {
        assert.ok(line.includes(optText(it, it.right2)));
      }
    }
    if (it.right2 === 'gtR') alwaysGt++;
  }
  console.log(`"always x > r": ${((100 * alwaysGt) / N).toFixed(1)}%; subset counter-points shown ${sub}`);
  assert.ok(Math.abs((100 * alwaysGt) / N - 50) < 4);
  assert.ok(sub > 0);
  assert.doesNotMatch(TEXT.lesson + TEXT.ask2, /\]\]\.$/);
});
