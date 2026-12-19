// node --test src/topics/parabola-practice/types/meet-axis.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, BASES, WIN, roots, check, msgFor, countLine, lesson, head, label1, solved, graph } from './meet-axis.js';
import { rng, elCount } from './pp-kit.js';

const N = 3000;
const cards = (() => { const r = rng(41); return Array.from({ length: N }, (_, i) => make(r, `m${i}`)); })();

test('bases have whole roots; the answer is the real number of meeting points of the moved function', () => {
  for (const b of BASES) for (const x of roots(b.a, b.a > 0 ? -b.m : b.m)) assert.ok(Number.isInteger(x));
  for (const it of cards) {
    const f = (x) => it.a * x * x + it.c1;
    let sgnCh = 0, touch = 0;
    for (let x = -10; x < 10; x += 0.001) { if (Math.sign(f(x)) * Math.sign(f(x + 0.001)) < 0) sgnCh += 1; }
    if (Math.abs(f(0)) < 1e-9) touch = 1;
    assert.equal(sgnCh + touch, it.ans, JSON.stringify(it));
    assert.equal(it.c1, it.up ? it.c0 + it.d : it.c0 - it.d);
    assert.ok(it.d >= 1 && it.d <= it.m + 3);
  }
});

test('answers ⅓ each; both pictures fit the window (turning point and dots ≥ 1 inside)', () => {
  for (const a of [0, 1, 2]) assert.ok(Math.abs(cards.filter((it) => it.ans === a).length / N - 1 / 3) < 0.03);
  for (const it of cards) for (const mv of [false, true]) {
    const g = graph(it, mv);
    assert.ok(g.c >= WIN.y[0] + 1 && g.c <= WIN.y[1] - 1);
    for (const p of g.points) assert.ok(p.x > WIN.x[0] + 1 && p.x < WIN.x[1] - 1);
    if (!mv) assert.equal(g.points.length, 2);
  }
});

test('step 1 check: the moved y right; messages fit the typed number; ∩ cards never say עולה / הנמוכה', () => {
  for (const it of cards) {
    assert.deepEqual(check(it, [String(it.c1).replace('-', '−')]).ok, [true]);
    assert.ok(check(it, ['']).empty);
    assert.ok(check(it, ['abc']).note);
    const orig = msgFor(it, it.c0), wrongWay = msgFor(it, it.up ? it.c0 - it.d : it.c0 + it.d), other = msgFor(it, 99);
    assert.match(orig, /לפני ההזזה/);
    assert.match(wrongWay, it.up ? /גדל ב-/ : /קטן ב-/);
    assert.ok(other.includes(`(0, ${it.c0})`));
    const all = [head(it), label1(it), solved(it), orig, wrongWay, other, countLine(it), lesson(it)].join(' ');
    assert.ok(!all.includes('קודקוד'));
    if (it.up) assert.ok(!/יורדת|הגבוהה|למטה/.test(all), all);
    else assert.ok(!/עולה|הנמוכה|למעלה/.test(all), all);
    if (it.d === 1) assert.match(head(it), /יחידה אחת/);
    for (const m of [orig, wrongWay, other, countLine(it), lesson(it)]) assert.ok(elCount(m, 1) + 1 < 40, m);
  }
});

test('step 2 sentence: right count, right side of the axis', () => {
  for (const it of cards) {
    const s = countLine(it);
    assert.ok(s.includes(`(0, ${it.c1})`));
    if (it.ans === 1) assert.match(s, /נוגעת בציר בנקודה אחת/);
    if (it.ans === 0) assert.ok(s.includes(it.up ? 'מעל ציר' : 'מתחת לציר') && /לא מגיעה/.test(s));
    if (it.ans === 2) assert.ok(s.includes(it.up ? 'מתחת לציר' : 'מעל ציר') && /פעמיים/.test(s));
  }
});

test('deck never deals the same card twice in a row', () => {
  const d = makeDeck(rng(7));
  let last = null;
  for (let i = 0; i < 500; i++) { const it = d(); assert.notEqual(it.sig, last); last = it.sig; }
});
