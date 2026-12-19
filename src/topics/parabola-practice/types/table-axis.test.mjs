// node --test src/topics/parabola-practice/types/table-axis.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { make, makeDeck, check1, check2, msg1, msg2, ask2, solved1, solved2, farLine, nearPair, TEXT, KIND_A } from './table-axis.js';
import { rng, elCount, yAt } from './pp-kit.js';
import { readNum } from '../../statistics/num-check.js';

const N = 5000;
const cards = (() => { const r = rng(311); return Array.from({ length: N }, (_, i) => make(r, `t${i}`)); })();
const pc = (n) => n / N;

test('every y whole, |y| ≤ 30; the only equal pairs are mirror pairs about h; never symmetric about the table centre', () => {
  for (const it of cards) {
    const c = { a: it.a, h: it.h, k: it.k, w: it.w };
    it.xs.forEach((x, i) => { assert.ok(Number.isInteger(it.ys[i]) && Math.abs(it.ys[i]) <= 30); assert.equal(it.ys[i], yAt(c, x)); });
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) {
      if (it.ys[i] === it.ys[j]) assert.equal(it.xs[i] + it.xs[j], 2 * it.h);
    }
    assert.notEqual(it.h, it.s + 2.5);
    assert.ok(it.kind === 'A' ? Number.isInteger(it.h) && it.ci >= 1 && it.ci <= 4 : !Number.isInteger(it.h));
    // at least one equal pair is in the table
    const [p, q] = nearPair(it);
    assert.equal(it.ys[p], it.ys[q]);
    assert.deepEqual(check1(it, [String(it.h)]).ok, [true]);
    assert.deepEqual(check1(it, [String(it.h).replace('.', ',')]).ok, [true]);
    // step 2: X outside, its twin inside, answer = the twin's y = the curve's value at X
    assert.ok(it.X < it.s || it.X > it.s + 5);
    assert.equal(it.xs[it.tc], 2 * it.h - it.X);
    assert.equal(it.Y, yAt(c, it.X));
    assert.deepEqual(check2(it, [String(it.Y).replace('-', '−')]).ok, [true]);
  }
  assert.equal(readNum('1.5'), 1.5); assert.equal(readNum('1,5'), 1.5); assert.equal(readNum('3/2'), null);
  assert.ok(check1(cards[0], ['3/2']).note.includes('מספר בלבד'));
});

test('shortcuts (5000 cards): kind A 50 ± 2%, extreme column ≤ 52%, table middle 0%, first repeat ≤ 10%, edge copy ≤ 30%', () => {
  let A = 0, ext = 0, mid = 0, first = 0, near = 0, far = 0, edge = 0;
  for (const it of cards) {
    if (it.kind === 'A') A += 1;
    const best = it.a > 0 ? Math.min(...it.ys) : Math.max(...it.ys);
    const cols = it.ys.map((y, i) => (y === best ? i : -1)).filter((i) => i >= 0);
    if (it.xs[cols[0]] === it.h) ext += 1;                 // one extreme column: only kind A
    if (it.s + 2.5 === it.h) mid += 1;
    // the x of the first value that repeats (left to right)
    const fi = it.ys.findIndex((y, i) => it.ys.indexOf(y) !== i);
    if (fi >= 0 && it.xs[it.ys.indexOf(it.ys[fi])] === it.h) first += 1;
    // step 2: copy the y of the table edge nearest / farthest from X
    const nE = it.X < it.s ? 0 : 5, fE = 5 - nE;
    if (it.ys[nE] === it.Y) near += 1;
    if (it.ys[fE] === it.Y) far += 1;
    if (it.ys[nE] === it.Y || it.ys[fE] === it.Y) edge += 1;
  }
  console.log(`pp-3-1-c: kind A ${pc(A).toFixed(3)}, extreme column ${pc(ext).toFixed(3)}, middle ${pc(mid)}, first repeat ${pc(first)}, step 2 edge copy: near ${pc(near).toFixed(3)}, far ${pc(far).toFixed(3)}, either ${pc(edge).toFixed(3)}`);
  assert.ok(Math.abs(pc(A) - KIND_A) < 0.02);
  assert.ok(pc(ext) <= 0.52 && pc(mid) === 0 && pc(first) <= 0.1 && pc(edge) <= 0.3);
});

test('step 1 messages are true: the named pair is symmetric about t, both in the table, values differ', () => {
  for (const it of cards.slice(0, 1500)) {
    for (const t of [it.h - 1, it.h + 1, it.h - 0.5, it.h + 0.5, it.s, it.s + 5, it.s + 2.5, it.h + 7, 1.3, 2 * it.h]) {
      if (t === it.h) continue;
      const m = msg1(it, t);
      const g = /ב-\[\[x = (-?[\d.]+)\]\] וב-\[\[x = (-?[\d.]+)\]\] .*בטבלה \[\[(-?\d+)\]\] ו-\[\[(-?\d+)\]\]/.exec(m);
      if (g) {
        const [c, mm, yc, ym] = g.slice(1).map(Number);
        assert.ok(Math.abs(c + mm - 2 * t) < 1e-9);
        assert.equal(it.ys[it.xs.indexOf(c)], yc); assert.equal(it.ys[it.xs.indexOf(mm)], ym);
        assert.notEqual(yc, ym);
      } else {
        assert.match(m, /לא נמצא באמצע/);
        // no equal pair is symmetric about t
        for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (it.xs[i] + it.xs[j] === 2 * t) assert.notEqual(it.ys[i], it.ys[j]);
      }
      assert.ok(elCount(m) + 1 < 40, m);
      const r = check1(it, [String(t)]);
      assert.deepEqual(r.ok, [false]);
    }
  }
});

test('step 2 messages are true; never the answer; ≤ 40 elements', () => {
  for (const it of cards) {
    for (const v of [...it.ys, it.Y + 1, 0]) {
      if (v === it.Y) continue;
      const ms = msg2(it, v);
      assert.ok(ms.length <= 2);
      assert.equal(ms[ms.length - 1], farLine(it));
      if (ms.length === 2) {
        const g = /הערך ב-\[\[x = (-?[\d.]+)\]\]/.exec(ms[0]);
        assert.equal(it.ys[it.xs.indexOf(Number(g[1]))], v);
      }
      assert.ok(!ms[0].startsWith(`[[${it.Y}]]`));
      assert.ok(elCount(ms.join(' '), 2) < 40);
    }
    assert.ok(farLine(it).includes(`[[x = ${it.X}]]`));
  }
});

test('words: 0 × "קודקוד" (texts and JSX), no formula of the parabola, no full stop after math', () => {
  for (const it of cards.slice(0, 500)) {
    for (const t of [TEXT.head, TEXT.ask1, TEXT.lesson, TEXT.label1, TEXT.label2, TEXT.title, ask2(it), solved1(it), solved2(it), farLine(it), msg1(it, it.h + 1), ...msg2(it, it.ys[0] === it.Y ? it.ys[1] : it.ys[0])]) {
      assert.ok(!t.includes('קודקוד'), t);
      assert.ok(!/y = /.test(t), t);
      assert.ok(!/\]\]\.(\s|$)/.test(t), t);
    }
  }
  for (const f of ['./TableAxis.jsx', './pp-ui.jsx']) assert.ok(!fs.readFileSync(new URL(f, import.meta.url), 'utf8').includes('קודקוד'));
});

test('deck never deals the same card twice in a row', () => {
  const d = makeDeck(rng(9)); let last = null;
  for (let i = 0; i < 500; i++) { const it = d(); assert.notEqual(it.sig, last); last = it.sig; }
});
