/* qtypes lf-3-1-b "פונקציה או לא?": node --test src/topics/linear-function/fn-or-not.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, right2, says, msg1, msg2, why2, ask2, TEXT } from './fn-or-not.js';
import { makeDeck } from './more-kit.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const small = (s) => (s.match(/\[\[/g) || []).length <= 4 && s.length <= 170 && !/undefined|NaN|null/.test(s);
const N = 4000;

test('cards: the kind and every feature near 50%, independent of the kind; the table rules hold', () => {
  const r = seeded(7);
  const c = { fn: 0, five: [0, 0], rep: [0, 0], sorted: [0, 0], kinds: [0, 0] };
  let repHit = 0, unsortedHit = 0;
  for (let t = 0; t < N; t++) {
    const it = make(r);
    const k = it.fn ? 0 : 1;
    c.kinds[k]++; if (it.fn) c.fn++;
    if (it.n === 5) c.five[k]++;
    if (it.repY) c.rep[k]++;
    if (it.sorted) c.sorted[k]++;
    assert.equal(it.xs.length, it.n); assert.equal(it.ys.length, it.n);
    assert.ok(it.xs.every((x) => x >= -3 && x <= 9) && it.ys.every((y) => y >= -5 && y <= 12));
    const xc = {}; it.xs.forEach((x) => { xc[x] = (xc[x] || 0) + 1; });
    const twice = Object.values(xc).filter((v) => v === 2).length, more = Object.values(xc).filter((v) => v > 2).length;
    assert.equal(more, 0);
    assert.equal(twice, it.fn ? 0 : 1, 'exactly one x twice on a not-function card, none on a function card');
    if (!it.fn) assert.notEqual(it.Ys[0], it.Ys[1]);
    assert.equal(new Set(it.xs.map((x, i) => `${x},${it.ys[i]}`)).size, it.n, 'no (x, y) twice');
    const yc = {}; it.ys.forEach((y) => { yc[y] = (yc[y] || 0) + 1; });
    const ytwice = Object.entries(yc).filter(([, v]) => v === 2);
    assert.ok(Object.values(yc).every((v) => v <= 2));
    assert.equal(ytwice.length, it.repY ? 1 : 0);
    if (it.repY) assert.equal(Number(ytwice[0][0]), it.Y);
    const nd = it.xs.every((x, i) => i === 0 || it.xs[i - 1] <= x);
    assert.equal(nd, it.sorted);
    if (!it.fn) assert.equal(it.clash[1] - it.clash[0] === 1, it.sorted, 'side by side exactly when sorted');
    // step-1 shortcuts
    if (it.repY === !it.fn) repHit++;
    if (!it.sorted === !it.fn) unsortedHit++;
  }
  const near = (x, n) => Math.abs(x / n - 0.5) <= 0.04;
  assert.ok(near(c.fn, N), `fn ${c.fn}`);
  for (const f of ['five', 'rep', 'sorted']) for (const k of [0, 1]) assert.ok(near(c[f][k], c.kinds[k]), `${f}[${k}] ${c[f][k]}/${c.kinds[k]}`);
  assert.ok(near(repHit, N), `"y repeats → not a function" ${repHit / N}`);
  assert.ok(near(unsortedHit, N), `"x unsorted → not a function" ${unsortedHit / N}`);
});

test('step 2: 4 different options, exactly one right, (b) true only on not-function cards, (b′) never; form shortcut', () => {
  const r = seeded(8);
  let form = 0, centre = 0;
  for (let t = 0; t < N; t++) {
    const it = make(r);
    const texts = it.opts.map((o) => o.text);
    assert.equal(new Set(texts).size, 4);
    assert.equal(it.opts.filter((o) => o.key === right2(it)).length, 1);
    for (const o of it.opts) {
      if (o.key === 'b') assert.equal(says(it, o), !it.fn);
      if (o.key === 'b1') assert.equal(says(it, o), false);
      if (o.key === 'a') assert.equal(says(it, o), it.fn);
      if (o.key === 'b2y') assert.equal(says(it, o), false);
      if (o.key !== right2(it)) assert.ok(small(msg2(it, o.key)), msg2(it, o.key));
    }
    if (it.fn) assert.ok(it.opts.some((o) => o.key.startsWith('b2')));
    else assert.ok(it.opts.some((o) => o.key === 'b1'));
    // knowing the verdict, pick at random among the options in the verdict's form
    const want = it.fn ? 'pos' : 'neg';
    const same = it.opts.filter((o) => o.form === want);
    form += (same.some((o) => o.key === right2(it)) ? 1 / same.length : 0);
    void centre;
  }
  assert.ok(form / N <= 0.5, `form shortcut ${form / N}`);
});

test('messages: step 1 says only the verdict; step 2 messages true and small', () => {
  const r = seeded(9);
  for (let t = 0; t < 1500; t++) {
    const it = make(r);
    assert.ok(['זו פונקציה', 'זו לא פונקציה'].includes(msg1(it)));
    assert.equal(msg1(it) === 'זו פונקציה', it.fn);
    assert.ok(small(why2(it)) && small(ask2(it)));
    if (!it.fn) {
      assert.match(msg2(it, 'a'), new RegExp(`x = ${it.X}\\]\\]`));
      // the "appears once" message names an x that really appears once
      const b1 = it.opts.find((o) => o.key === 'b1');
      const x = Number(/x = (-?\d+)/.exec(msg2(it, 'b1'))[1]);
      assert.equal(it.xs.filter((v) => v === x).length, 1, b1.text);
    } else {
      const b = it.opts.find((o) => o.key === 'b');
      const x = Number(/x = (-?\d+)/.exec(msg2(it, 'b'))[1]);
      assert.equal(it.xs.filter((v) => v === x).length, 1, b.text);
      if (it.repY) assert.ok(it.opts.some((o) => o.key === 'b2y'));
      if (!it.repY && it.sorted) assert.ok(it.opts.some((o) => o.key === 'b2s'));
      if (!it.repY && !it.sorted) {
        assert.ok(it.opts.some((o) => o.key === 'b2d'));
        assert.equal(new Set(it.ys).size, it.n, '"all y different" is true');
      }
    }
  }
  assert.ok(small(TEXT.lesson));
});

test('deck: no table twice in a row', () => {
  const deck = makeDeck(make, seeded(10));
  let last = null;
  for (let t = 0; t < 300; t++) { const it = deck(); assert.notEqual(it.sig, last); last = it.sig; }
});
