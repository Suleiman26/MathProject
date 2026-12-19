// node --test src/topics/parabola-practice/types/find-b.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, check, msg1, wrong2, why2, head, ask2, solved, vx, TEXT } from './find-b.js';
import { rng, elCount } from './pp-kit.js';

const N = 5000;
const cards = (() => { const r = rng(701); return Array.from({ length: N }, (_, i) => make(r, `b${i}`)); })();
const pc = (n) => n / N;
const vertexX = (a, b) => -b / (2 * a);

test('step 1: b = −2ah whole, |b| ≤ 30; its vertex x is h; "−6", "-6" accepted', () => {
  for (const it of cards) {
    assert.ok(Number.isInteger(it.b) && Math.abs(it.b) <= 30 && it.h !== 0 && it.c !== 0);
    assert.ok(Math.abs(vertexX(it.a, it.b) - it.h) < 1e-9);
    assert.deepEqual(check(it, [String(it.b).replace('-', '−')]).ok, [true]);
    assert.deepEqual(check(it, [String(it.b)]).ok, [true]);
    if (it.a === 0.5) assert.ok(head(it).startsWith('בפרבולה [[y = {1|2}x^2'));
  }
});

test('step 1 messages: line 1 is the typed b failing (its true vertex x, reduced); line 2 by kind, fixed order', () => {
  for (const it of cards) {
    const { a, h } = it;
    for (const t of [2 * a * h, -2 * h, -a * h, it.b + 1, 0, it.b * 2]) {
      if (t === it.b) continue;
      const ms = msg1(it, t);
      if (!Number.isInteger(t)) { assert.deepEqual(ms, ['כאן [[b]] הוא מספר שלם']); continue; }
      assert.ok(ms.length <= 2);
      const g = /\[\[x = (-?)(?:\{(\d+)\|(\d+)\}|([\d.]+))\]\]/.exec(ms[0]);
      const v = (g[1] ? -1 : 1) * (g[4] !== undefined ? Number(g[4]) : Number(g[2]) / Number(g[3]));
      assert.ok(Math.abs(v - vertexX(a, t)) < 1e-9, ms[0]);
      if (g[2]) { const gcd = (x, y) => (y ? gcd(y, x % y) : x); assert.equal(gcd(+g[2], +g[3]), 1); assert.notEqual(+g[3], 1); }
      if (t === 2 * a * h) assert.match(ms[1], /מינוס/);
      else if (a !== 1 && t === -2 * h) assert.match(ms[1], /גם \[\[a\]\]/);
      else if (t === -a * h) assert.match(ms[1], /\[\[2a\]\]/);
      else assert.equal(ms.length, 1);
      assert.ok(elCount(ms.join(' '), 2) < 40);
    }
  }
  for (const it of cards.slice(0, 200)) assert.deepEqual(msg1(it, it.b + 0.001), ['כאן [[b]] הוא מספר שלם']);
  assert.equal(vx(2, 6), '-{3|2}');
  assert.equal(vx(-2, 6), '{3|2}');
  assert.equal(vx(0.5, -4), '4');
  assert.equal(vx(3, 0), '0');
});

test('step 2 (Fable MUST): a2 = ½ only with even h; 4 b distinct and whole; exactly one option has vertex x = h; messages true', () => {
  for (const it of cards) {
    const { a, a2, h } = it;
    assert.ok(![a, -a, 2 * a, a / 2].includes(a2));
    if (a2 === 0.5) assert.ok(h % 2 === 0);
    const bs = it.opts.map((o) => o.b);
    assert.equal(new Set(bs).size, 4);
    assert.ok(bs.every((b) => Number.isInteger(b) && Math.abs(b) <= 30));
    assert.ok(it.opts.every((o) => o.c !== it.c && o.c !== 0));
    assert.equal(new Set(it.opts.map((o) => o.text)).size, 4);
    const at = it.opts.filter((o) => Math.abs(vertexX(a2, o.b) - h) < 1e-9);
    assert.equal(at.length, 1);
    assert.equal(at[0].key, 'right');
    for (const o of it.opts) {
      if (o.key === 'right') continue;
      const m = wrong2(it, o.key);
      assert.ok(m.includes(o.text.slice(2, -2)) && m.includes(`[[x = ${vx(a2, o.b)}]]`) && m.endsWith(`ולא [[${h}]]`));
      assert.ok(elCount(m) + 1 < 40);
      if (a2 === 0.5) assert.ok(o.text.includes('{1|2}x^2'));
    }
    assert.ok(why2(it).includes(`= ${-2 * a2 * h}]]`));
    if (h < 0) assert.ok(why2(it).includes(`(${h})`));
    for (const t of [head(it), ask2(it), solved(it), why2(it), TEXT.lesson, TEXT.label1, TEXT.label2]) {
      assert.ok(!/\]\]\.(\s|$)/.test(t) && !t.includes('^') || t.includes('[['), t);
      assert.ok(!/[>≥]/.test(t));
    }
  }
});

test('shortcuts (step 2): blind 25%, copy b 0%, same sign as the right b ≤ 50%, largest |b| ≤ 50%', () => {
  let blind = 0, copy = 0, sign = 0, big = 0;
  const r = rng(11);
  for (const it of cards) {
    const right = it.opts.find((o) => o.key === 'right');
    if (it.opts[Math.floor(r() * 4)].key === 'right') blind += 1;
    if (it.opts.find((o) => o.b === it.b).key === 'right') copy += 1;
    const ss = it.opts.filter((o) => Math.sign(o.b) === Math.sign(right.b));
    if (ss[Math.floor(r() * ss.length)].key === 'right') sign += 1;
    const m = Math.max(...it.opts.map((o) => Math.abs(o.b)));
    const bb = it.opts.filter((o) => Math.abs(o.b) === m);
    if (bb[Math.floor(r() * bb.length)].key === 'right') big += 1;
  }
  console.log(`pp-5-1-c step 2: blind ${pc(blind).toFixed(3)}, copy ${pc(copy)}, same sign ${pc(sign).toFixed(3)}, largest |b| ${pc(big).toFixed(3)}`);
  assert.ok(Math.abs(pc(blind) - 0.25) < 0.03 && pc(copy) === 0 && pc(sign) <= 0.5 && pc(big) <= 0.5);
});

test('deck never deals the same card twice in a row', () => {
  const d = makeDeck(rng(9)); let last = null;
  for (let i = 0; i < 500; i++) { const it = d(); assert.notEqual(it.sig, last); last = it.sig; }
});
