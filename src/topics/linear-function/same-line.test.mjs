/* qtypes lf-7-1-c: node --test src/topics/linear-function/same-line.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, deck, FIXED, TEXT, MSG1, toggle, check1, check2, solved2 } from './same-line.js';
import { seeded, N, good, eq, pct, deckOk, lineFromText } from './lf3-testkit.mjs';

const PAIRS = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
test('exactly one coinciding pair (read from the shown text), one distractor with the same slope, true messages', () => {
  const r = seeded(31); let slope = 0, scaled = 0, form = 0; const pos = {};
  for (let t = 0; t < N; t++) {
    const it = make(r);
    const L = it.opts.map((o) => { const l = lineFromText(o.text); eq(l.m, o.m); eq(l.b, o.b); return l; });
    assert.equal(new Set(it.opts.map((o) => o.text)).size, 4);
    good(it.opts.map((o) => `[[${o.text}]]`));
    const same = PAIRS.filter(([i, j]) => Math.abs(L[i].m - L[j].m) < 1e-9 && Math.abs(L[i].b - L[j].b) < 1e-9);
    assert.equal(same.length, 1);
    const right = same[0].map((i) => it.opts[i].key).sort(); assert.deepEqual(right, it.right);
    pos[same[0].join('')] = (pos[same[0].join('')] || 0) + 1;
    assert.equal(L.filter((l) => Math.abs(l.m - it.m) < 1e-9).length, 3, 'three equations share the slope');
    assert.ok(!it.opts.filter((o) => it.right.includes(o.key)).some((o) => o.way === 'plain'));
    let sl = 0;
    for (const [i, j] of PAIRS) {
      const v = [it.opts[i].key, it.opts[j].key].sort(), x = check1(it, v), eqM = Math.abs(L[i].m - L[j].m) < 1e-9;
      if (eqM) sl++;
      assert.equal(x.ok, v.join() === it.right.join());
      if (!x.ok) assert.equal(x.msg, eqM ? MSG1.free : MSG1.slope);
    }
    slope += 1 / sl;
    // shortcuts: "take the equations with a number before y" / "two different ways of writing"
    const sc = it.opts.filter((o) => ['mul', 'all'].includes(o.way)), rest = it.opts.filter((o) => !sc.includes(o));
    const cand = sc.length >= 2 ? PAIRS.filter(([i, j]) => sc.includes(it.opts[i]) && sc.includes(it.opts[j])) : sc.length ? PAIRS.filter(([i, j]) => sc.includes(it.opts[i]) !== sc.includes(it.opts[j])) : PAIRS;
    void rest;
    if (cand.some(([i, j]) => [it.opts[i].key, it.opts[j].key].sort().join() === it.right.join())) scaled += 1 / cand.length;
    const df = PAIRS.filter(([i, j]) => it.opts[i].way !== it.opts[j].way);
    form += 1 / df.length;
  }
  console.log(`blind 16.7%; slope only ${pct(slope, N).toFixed(1)}%; scaled first ${pct(scaled, N).toFixed(1)}%; two different ways ${pct(form, N).toFixed(1)}%; best place ${pct(Math.max(...Object.values(pos)), N).toFixed(1)}%`);
  assert.ok(pct(slope, N) < 40 && pct(scaled, N) < 45 && pct(form, N) < 35);
  deckOk(deck, FIXED, seeded); good(Object.values(TEXT), Object.values(MSG1));
});
test('marking: not two = a note, not a try; his own card', () => {
  assert.deepEqual(check1(FIXED, []), { empty: true, note: null });
  assert.ok(check1(FIXED, ['q0']).note && check1(FIXED, ['q0', 'q1', 'q2']).note);
  assert.deepEqual(toggle(toggle(['q2'], 'q0'), 'q2'), ['q0']);
  assert.deepEqual(FIXED.opts.map((o) => o.text), ['2y = 4x + 6', 'y - 2x = 3', 'y = 3x + 2', 'y + 2x = 3']);
  assert.ok(check1(FIXED, ['q0', 'q1']).ok);
});
test('step 2: every message true', () => {
  const r = seeded(37); const hit = {};
  for (let t = 0; t < N; t++) {
    const it = make(r), ok = (v) => `${v}`;
    assert.deepEqual(check2(it, [ok(it.m), ok(it.b)]).ok, [true, true]); good(solved2(it));
    const div = it.ways.some((x) => x === 'mul' || x === 'all');
    for (const [vm, vb] of [[it.b, it.m], [it.k * it.m, it.k * it.b], [-it.m, -it.b], [it.m, it.b + 11], [it.m + 11, it.b], [it.b, it.b], [it.m, it.m]]) {
      const x = check2(it, [ok(vm), ok(vb)]); assert.ok(!x.ok.every(Boolean)); good(x.msgs);
      for (const s of x.msgs) {
        const k = /החלפתם/.test(s) ? 'swap' : /: זה /.test(s) ? 'other' : /לחלק/.test(s) ? 'div' : /הסימן/.test(s) ? 'sign' : 'else';
        hit[k] = (hit[k] || 0) + 1;
        if (k === 'div') assert.ok(div && s.includes(`[[${it.k}]]`) && vm === it.k * it.m);
        if (k === 'other') assert.ok(/^השיפוע/.test(s) ? vm === it.b : vb === it.m);
        if (k === 'swap') assert.ok(vm === it.b && vb === it.m && x.msgs.length === 1);
      }
    }
  }
  assert.equal(Object.keys(hit).length, 5);
});
