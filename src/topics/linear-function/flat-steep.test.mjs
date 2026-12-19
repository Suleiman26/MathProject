/* qtypes lf-5-1-a "אופקי ואנכי": node --test src/topics/linear-function/flat-steep.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, check1, solved1, msg2, why2, msg3, head, TEXT, SHAPES, MSG1 } from './flat-steep.js';
import { makeDeck } from './more-kit.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const small = (s) => !/undefined|NaN|null/.test(s) && (s.match(/\[\[/g) || []).length <= 4 && s.length <= 170;
const N = 4000;

test('cards: kinds 40/40/20; the four options distinct with exactly one right; shortcut ceilings', () => {
  const r = seeded(31);
  const n = { sameY: 0, sameX: 0, ord: 0 };
  let z = 0, u = 0, d1 = 0;
  for (let t = 0; t < N; t++) {
    const it = make(r);
    n[it.kind]++;
    for (const v of [it.A.x, it.A.y, it.B.x, it.B.y]) assert.ok(v >= -8 && v <= 8);
    assert.equal(it.dx, it.B.x - it.A.x); assert.equal(it.dy, it.B.y - it.A.y);
    if (it.kind === 'sameY') { assert.equal(it.dy, 0); assert.ok(Math.abs(it.dx) >= 2 && Math.abs(it.dx) <= 10); }
    if (it.kind === 'sameX') { assert.equal(it.dx, 0); assert.ok(Math.abs(it.dy) >= 2 && Math.abs(it.dy) <= 10); }
    if (it.kind === 'ord') {
      assert.ok(it.m !== 0 && Math.abs(it.m) <= 4 && Number.isInteger(it.m));
      assert.ok(Math.abs(it.dx) >= 2 && Math.abs(it.dx) <= 4 && it.dy === it.m * it.dx);
    }
    const texts = it.opts.map((o) => o.text);
    assert.equal(new Set(texts).size, 4);
    assert.equal(it.opts.filter((o) => o.key === it.right2).length, 1);
    // the right option's value is the true slope
    const rt = it.opts.find((o) => o.key === it.right2).text;
    if (it.kind === 'sameY') assert.equal(rt, '[[0]]');
    if (it.kind === 'sameX') assert.equal(rt, TEXT.undef);
    if (it.kind === 'ord') assert.equal(rt, `[[${it.dy / it.dx}]]`);
    if (it.right2 === 'zero') z++;
    if (it.right2 === 'undef') u++;
    if (it.kind === 'ord' && it.dy === it.m) d1++;
    // step 2 messages: none says אופקי / אנכי (step 3 would be given away)
    for (const o of it.opts) if (o.key !== it.right2) { const m = msg2(it, o.key); assert.ok(small(m), m); assert.doesNotMatch(m, /אופקי|אנכי/); }
    assert.doesNotMatch(why2(it), /אופקי|אנכי/);
    assert.ok(SHAPES.some((s) => s.key === it.right3));
    assert.ok(small(msg3(it)) && small(head(it)));
  }
  const near = (x, p) => Math.abs(x / N - p) <= 0.04;
  assert.ok(near(n.sameY, 0.4) && near(n.sameX, 0.4) && near(n.ord, 0.2), JSON.stringify(n));
  assert.ok(z / N <= 0.45 && u / N <= 0.45, `always 0 ${z / N}, always undefined ${u / N}`);
  assert.equal(d1, 0, 'slope = the y difference never looks right');
});

test('step 1: B − A or A − B in both boxes; mixed orders get the order message on the x box', () => {
  const r = seeded(32);
  let mixedSeen = 0;
  for (let t = 0; t < 1500; t++) {
    const it = make(r);
    const s = (a, b) => check1(it, [String(a), String(b)]);
    assert.deepEqual(s(it.dy, it.dx).ok, [true, true]);
    assert.deepEqual(s(-it.dy, -it.dx).ok, [true, true]);
    if (it.kind === 'ord') {
      const a = s(it.dy, -it.dx), b = s(-it.dy, it.dx);
      for (const x of [a, b]) { assert.deepEqual(x.ok, [true, false]); assert.deepEqual(x.msgs, [MSG1.order]); }
      mixedSeen++;
    }
    const w = s(it.dy + 1, it.dx);
    assert.equal(w.ok[0], false); assert.deepEqual(w.msgs, [MSG1.y]);
    const w2 = s(it.dy, it.dx + 1);
    assert.deepEqual(w2.ok, [true, false]); assert.deepEqual(w2.msgs, [MSG1.x]);
    assert.equal(s('', '').empty, true);
    assert.ok(check1(it, [String(it.dy), '']).note);
    solved1(it).forEach((l) => assert.ok(small(l)));
  }
  assert.ok(mixedSeen > 100);
});

test('step 2 and 3 messages are true for their card', () => {
  const sameY = { kind: 'sameY', dx: 5, dy: 0, d: 5, right2: 'zero', right3: 'h', opts: [] };
  assert.match(msg2(sameY, 'undef'), /\{0\|5\} = 0/);
  assert.match(msg2(sameY, 'd'), /\{0\|5\} = 0/);
  const sameX = { kind: 'sameX', dx: 0, dy: -4, d: -4, right2: 'undef', right3: 'v', opts: [] };
  assert.match(msg2(sameX, 'zero'), /הפרש ה-\[\[x\]\] הוא \[\[0\]\]/);
  const ord = { kind: 'ord', dx: -2, dy: 6, m: -3, right2: 'm', right3: 'down', opts: [] };
  assert.match(msg2(ord, 'dy'), /\{6\|-2\} = -3/);
  assert.match(msg2(ord, 'zero'), /הפרש ה-\[\[y\]\] אינו/);
  assert.match(msg2(ord, 'undef'), /הפרש ה-\[\[x\]\] אינו/);
  assert.equal(msg3(ord), 'השיפוע שלילי: הישר יורד');
  assert.equal(msg3({ ...ord, right3: 'up' }), 'השיפוע חיובי: הישר עולה');
  assert.match(msg3(sameY), /אותו \[\[y\]\]: הישר אופקי/);
  assert.match(msg3(sameX), /אותו \[\[x\]\]: הישר אנכי/);
  assert.ok(small(TEXT.lesson) || TEXT.lesson.length < 200);
});

test('deck: no card twice in a row', () => {
  const deck = makeDeck(make, seeded(33));
  let last = null;
  for (let t = 0; t < 300; t++) { const it = deck(); assert.notEqual(it.sig, last); last = it.sig; }
});
