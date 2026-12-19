/* qtypes lf-6-2-b "הנקודה על הישר?": node --test src/topics/linear-function/point-on-line.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, slips, head, check1, msg1, solved1, ask2, right2, msg2, why2, TEXT } from './point-on-line.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const small = (s) => !/undefined|NaN|null/.test(s) && (s.match(/\[\[/g) || []).length <= 5 && s.length <= 170;
const nums = (s) => (s.match(/-?\d+/g) || []).map(Number);
const N = 3000;

test('cards: on/off 50, flip 25 of b ≠ 0, b = 0 ≈ 10%, guards, |values| ≤ 40', () => {
  const r = seeded(7);
  let on = 0, flip = 0, nz = 0, zb = 0, trapOff = 0, off = 0;
  for (let t = 0; t < N; t++) {
    const it = make(r);
    assert.ok(Math.abs(it.m) >= 2 && Math.abs(it.m) <= 5);
    assert.ok(![0, 1].includes(it.x0) && Math.abs(it.x0) <= 5);
    assert.equal(it.y, it.m * it.x0 + it.b);
    const vals = [it.y, ...slips(it.m, it.b, it.x0).map((s) => s.v)];
    assert.equal(new Set(vals).size, vals.length, 'right y and every slip differ');
    assert.ok([...vals, it.py].every((v) => Math.abs(v) <= 40));
    if (it.on) { on++; assert.equal(it.py, it.y); } else { off++; assert.notEqual(it.py, it.y); if (it.offKind !== 'near') trapOff++; }
    if (it.b === 0) { zb++; assert.ok(!it.slips.some((s) => s.key === 'noB' || s.key === 'bSign')); } else { nz++; if (it.flip) flip++; }
    // the line text is the line: y at x₀ read back from the text
    const m = /^y = (.+)$/.exec(it.line)[1].replace(/ /g, '').replace(/^x/, '1x').replace(/^-x/, '-1x').replace(/([+-])x/, '$11x');
    const y = Function('x', `return ${m.replace(/(\d)x/g, '$1*x')}`)(it.x0);
    assert.equal(y, it.y, it.line);
  }
  const pc = (a, b) => (100 * a) / b;
  console.log(`on ${pc(on, N).toFixed(1)}%, flip ${pc(flip, nz).toFixed(1)}% of b≠0, b=0 ${pc(zb, N).toFixed(1)}%, off by a slip ${pc(trapOff, off).toFixed(1)}%`);
  assert.ok(Math.abs(pc(on, N) - 50) < 4);
  assert.ok(Math.abs(pc(flip, nz) - 25) < 4);
  assert.ok(Math.abs(pc(zb, N) - 10) < 3, 'b = 0 cards survive the guard (Fable MUST)');
  assert.ok(Math.abs(pc(trapOff, off) - 60) < 5);
});

test('step 1: every slip rule fires, right value is right, no line holds P\'s y; step 2 lines true', () => {
  const r = seeded(11);
  const fired = new Set();
  for (let t = 0; t < N; t++) {
    const it = make(r);
    assert.deepEqual(check1(it, [String(it.y)]).ok, [true]);
    assert.ok(check1(it, ['']).empty);
    assert.ok(check1(it, ['abc']).note);
    const allowed = new Set([it.m, it.b, it.x0, -it.x0, Math.abs(it.b), Math.abs(it.m), 0, 1]);
    for (const s of [...it.slips, { key: 'other', v: it.y + 17 }]) {
      const res = check1(it, [String(s.v)]);
      assert.deepEqual(res.ok, [false]);
      const line = res.msgs[0];
      assert.ok(small(line), line);
      for (const n of nums(line)) assert.ok(allowed.has(n), `"${line}" holds ${n}`);
      if (s.key !== 'other') { assert.equal(line, msg1(it, s.v)); fired.add(s.key); }
    }
    assert.ok(solved1(it).endsWith(`= ${it.y}]]`));
    // head before step 1 shows no y of P
    assert.ok(!head(it, true).includes(`, ${it.py})`));
    assert.ok(head(it, false).includes(`P(${it.x0}, ${it.py})`));
    assert.ok(ask2(it).includes(`P(${it.x0}, ${it.py})`));
    assert.equal(right2(it), it.on ? 'yes' : 'no');
    const w = msg2(it), y = why2(it);
    assert.ok(small(w) && small(y));
    assert.ok(w.includes(`[[y = ${it.y}]]`));
    if (!it.on) assert.ok(w.includes(`[[y = ${it.py}]]`));
    assert.ok(it.on ? /ולכן הנקודה על הישר$/.test(y) : /ולכן הנקודה לא על הישר$/.test(y));
  }
  assert.deepEqual([...fired].sort(), ['add', 'bSign', 'neg', 'noB']);
  assert.doesNotMatch(TEXT.lesson, /\]\]\.$/);
});

test('shortcut: "always on" is right 50%', () => {
  const r = seeded(5);
  let yes = 0;
  for (let t = 0; t < N; t++) if (make(r).on) yes++;
  console.log(`always "on": ${((100 * yes) / N).toFixed(1)}%`);
  assert.ok(Math.abs((100 * yes) / N - 50) < 4);
});
