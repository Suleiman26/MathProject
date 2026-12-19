/* qtypes lf-5-1-c "מצאו את השיעור החסר": node --test src/topics/linear-function/missing-coord.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, eqText, solve, msg1, msg2, check2, head, lesson, TEXT } from './missing-coord.js';
import { makeDeck } from './more-kit.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const small = (s) => !/undefined|NaN|null/.test(s) && (s.match(/\[\[/g) || []).length <= 4 && s.length <= 170;
const N = 4000;

test('cards: 60/40 split; one right option; every wrong option has another solution; the answer is no shown number', () => {
  const r = seeded(41);
  let ys = 0, plus = 0, centre = 0, parts = 0;
  const F = { R: ['y', 's', '-'], F: ['x', 's', '-'], Mx: ['y', 'd', '-'], FM: ['x', 'd', '-'], P: ['y', 'd', '+'] };
  for (let t = 0; t < N; t++) {
    const it = make(r);
    if (it.hid.c === 'y') ys++;
    assert.ok([2, 3, 4, -2, -3, -4].includes(it.m));
    assert.equal((it.P[1].y - it.P[0].y), it.m * (it.P[1].x - it.P[0].x));
    assert.ok(it.ans >= -12 && it.ans <= 12 && it.ans !== 0 && it.ans !== it.m && !it.shown.includes(it.ans));
    assert.equal(it.shown.length, 3);
    assert.equal(new Set(it.opts).size, 4);
    assert.equal(it.opts.filter((k) => k === 'R').length, 1);
    if (it.opts.includes('P')) plus++;
    const texts = it.opts.map((k) => eqText(it, k));
    assert.equal(new Set(texts).size, 4);
    assert.ok(Math.abs(solve(it, 'R') - it.ans) < 1e-9, 'the right equation gives the answer');
    for (const k of it.opts) if (k !== 'R') {
      const s = solve(it, k);
      assert.ok(s === null || Math.abs(s - it.ans) > 1e-9, `${eqText(it, k)} also gives k = ${it.ans}`);
      assert.ok(small(msg1(it, k)));
    }
    // the "most like the others" option (3 features) is right near chance
    const sc = (k) => it.opts.filter((o) => o !== k).reduce((sum, o) => sum + F[k].filter((f, i) => F[o][i] === f).length, 0);
    const best = Math.max(...it.opts.map(sc));
    const tops = it.opts.filter((k) => sc(k) === best);
    centre += tops.includes('R') ? 1 / tops.length : 0;
    // Fable's part counting: an option scores how many other options share its numerator or its denominator
    const sp = it.opts.map((k) => { const m = /^\{(.*)\|(.*)\} = /.exec(eqText(it, k)); return [k, m[1], m[2]]; });
    const ps = (o) => sp.filter((q) => q !== o).reduce((sum, q) => sum + (q[1] === o[1] || q[2] === o[1] ? 1 : 0) + (q[1] === o[2] || q[2] === o[2] ? 1 : 0), 0);
    const pb = Math.max(...sp.map(ps));
    const pt2 = sp.filter((o) => ps(o) === pb);
    parts += pt2.some((o) => o[0] === 'R') ? 1 / pt2.length : 0;
    assert.ok(small(head(it)) && small(lesson(it)) && texts.every((x) => x.length < 60));
  }
  assert.ok(Math.abs(ys / N - 0.6) <= 0.04, `y hidden ${ys / N}`);
  assert.ok(Math.abs(plus / N - 1 / 3) <= 0.04, `plus ${plus / N}`);
  assert.ok(centre / N <= 0.3, `centre ${centre / N}`);
  assert.ok(parts / N <= 0.3, `part counting ${parts / N}`);
  if (process.env.SHOW) console.log('parts', parts / N);
  if (process.env.SHOW) console.log('centre', centre / N);
});

test('step 2: right by value; Δx = 0, −m and other messages; decimals scaled to whole numbers', () => {
  const r = seeded(42);
  const seen = new Set();
  for (let t = 0; t < 2000; t++) {
    const it = make(r);
    assert.deepEqual(check2(it, [String(it.ans)]).ok, [true]);
    for (let v = -15; v <= 15; v++) {
      if (v === it.ans) continue;
      const res = check2(it, [String(v)]);
      assert.deepEqual(res.ok, [false]);
      const m = res.msgs[0];
      assert.ok(small(m), m);
      assert.ok(m.startsWith(`עם [[k = ${v}]]`));
      if (/אי אפשר לחלק/.test(m)) { seen.add('dx0'); assert.equal(it.hid.c, 'x'); }
      else if (/בדקו את הסימן/.test(m)) seen.add('neg');
      else seen.add('other');
    }
    const half = it.ans + 0.5;
    const m = check2(it, [String(half)]).msgs[0];
    assert.doesNotMatch(m, /\d\.\d\|/, 'no decimal inside a fraction');
    assert.ok(/השיפוע יוצא|אי אפשר לחלק/.test(m));
  }
  assert.deepEqual([...seen].sort(), ['dx0', 'neg', 'other']);
  // the message's slope is the real slope with that k
  const it = { m: 2, P: [{ x: 2, y: 3 }, { x: 5, y: 9 }], hid: { p: 0, c: 'y' }, ans: 3, shown: [2, 5, 9] };
  assert.equal(msg2(it, 6), 'עם [[k = 6]] השיפוע יוצא [[1]] ולא [[2]]');
  assert.equal(msg2(it, 15), 'עם [[k = 15]] השיפוע יוצא [[-2]] ולא [[2]]: בדקו את הסימן');
  assert.equal(msg2(it, 4.5), 'עם [[k = 4.5]] השיפוע יוצא [[{3|2}]] ולא [[2]]');
  assert.equal(eqText(it, 'R'), '{9 - k|5 - 2} = 2');
  assert.equal(eqText(it, 'F'), '{2 - 5|k - 9} = 2');
  assert.equal(eqText(it, 'Mx'), '{9 - k|2 - 5} = 2');
  assert.equal(eqText(it, 'P'), '{9 + k|2 - 5} = 2');
  assert.equal(lesson(it), 'מציבים בנוסחת השיפוע ופותרים: [[{9 - k|3} = 2]], ולכן [[k = 3]]');
  assert.ok(small(TEXT.why1));
});

test('deck: no card twice in a row', () => {
  const deck = makeDeck(make, seeded(43));
  let last = null;
  for (let t = 0; t < 300; t++) { const it = deck(); assert.notEqual(it.sig, last); last = it.sig; }
});
