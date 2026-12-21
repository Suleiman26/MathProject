// node --test src/topics/parabola-practice/types/lift-to-point.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, make, card, CARDS, FIRST, WIN, KMAX, TEXT, spec, pic, ask1, ask2, line, check1, check2, msg2, solved1, solved2, lesson } from './lift-to-point.js';
import { rng } from './pp-kit.js';
import { checkSlide, lint } from '../../../components/slide/slide-testkit.mjs';
import { standing, numbers, names, frame, away, DOT, LINE } from '../../../components/slide/slide-graph.js';

const N = 3000, r0 = rng(3), cards = Array.from({ length: N }, (_, i) => make(r0, `c${i}`));
const f = (it, x, k) => it.a * x * x + k;
const nums = (m) => [...m.matchAll(/\[\[(?:[a-z] = )?(-?[\d.]+)\]\]/g)].map((g) => Number(g[1]));

test('step 1: one right place, true messages, the open picture does not know k', () => {
  const out = checkSlide({
    makeDeck: () => makeDeck(rng(8)), n: N,
    spec: (it) => ({
      ...spec(it), says: `k = ${it.k}`,
      other: { ...it, k: it.k > 0 ? it.k - 1 : it.k + 1 },
      truth: (v, m) => { const [k, x, h, y] = nums(m); return k === v && x === it.x && h === f(it, x, v) && y === it.y && h !== y; },
    }),
  });
  console.log('pp-2-1-d', JSON.stringify(out)); assert.equal(out.places, 13); assert.equal(CARDS, 152); assert.ok(out.cards > 145);
});
test('the window covers every parabola the slider can give (Fable MUST 5)', () => {
  for (const a of [1, -1, 2, -2]) for (let k = -KMAX; k <= KMAX; k++) {
    const ys = Array.from({ length: 161 }, (_, i) => a * ((i - 80) / 10) ** 2 + k).filter((y) => y >= WIN.y[0] && y <= WIN.y[1]);
    assert.ok(Math.max(...ys) - Math.min(...ys) >= 1.9, `a ${a} k ${k}`);
  }
  for (const it of cards) assert.ok(it.x && Math.abs(it.y) <= 6 && Math.abs(it.x) <= 3);
});
test('the picture: the tick follows, the checked parabola stays with its own number, the right one only at the end', () => {
  const it = FIRST[0], tones = (p) => p.curves.map((c) => c.tone).join();
  assert.equal(tones(pic(it, { v: 3, tested: null, over: false })), 'base'); assert.equal(pic(it, { v: 3, tested: null, over: false }).mark, 3);
  const t = pic(it, { v: 5, tested: 3, over: false }); assert.equal(tones(t), 'base,tested'); assert.equal(t.curves[1].c, 3); assert.equal(t.keys[1].math, 'k = 3'); assert.equal(t.point.ok, false);
  const o = pic(it, { v: 2, tested: null, over: true }); assert.equal(tones(o), 'base,ok'); assert.ok(o.point.ok);
  assert.equal(tones(pic(it, { v: 5, tested: null, over: true })), 'base,live');
});
test('step 2: the right value from the shown text, every message true', () => {
  const hit = {};
  for (const it of cards) {
    const [, X, Y] = /\((-?\d+), (-?\d+)\)/.exec(ask2(it)).map(Number); const K = Y - it.a * X * X;
    assert.deepEqual(check2(it, [String(K)]).ok, [true]); assert.ok(Math.abs(X) >= 5 && Math.abs(Y) > 8 && K !== it.k);
    const tries = { y: Y, dbl: Y - it.a * 2 * X, neg: -K, sq: Y + it.a * X * X, one: it.k, half: 0.5, zero: 0 };
    for (const [n, v] of Object.entries(tries)) {
      if (v === K) { hit[n] = (hit[n] || 0) + 1; continue; }
      const { ok, msgs } = check2(it, [String(v)]); assert.deepEqual(ok, [false]); lint(msgs[0], { fb: true }); assert.ok(!msgs[0].includes(`k = ${K}]`), msgs[0]);
      const g = nums(msgs[0]);
      if (/עם/.test(msgs[0])) { assert.equal(g[0], v); assert.equal(g[2], f(it, X, v)); assert.notEqual(g[2], Y); }
      else if (/לא \[\[/.test(msgs[0])) assert.equal(g[0], X * X); else assert.equal(g[0], Y);
    }
    assert.equal(check2(it, ['']).empty, true); assert.ok(check2(it, ['a']).note);
  }
  console.log('pp-2-1-d step 2 shortcuts', JSON.stringify(hit)); for (const v of Object.values(hit)) assert.ok(v / N < 0.05);
  assert.match(msg2(FIRST[0], 40), /הגובה של הנקודה/); assert.match(msg2(FIRST[0], 26), /49\]\], לא \[\[14/);
});
test('shortcuts of step 1 and texts', () => {
  const share = (g) => cards.filter(g).length / N;
  const out = { 'k = y': share((c) => c.k === c.y), 'y - 2x': share((c) => c.k === c.y - 2 * c.x), 'forget a': share((c) => c.k === c.y - c.x * c.x && Math.abs(c.a) === 2), '-y': share((c) => c.k === -c.y) };
  console.log('pp-2-1-d step 1 shortcuts', JSON.stringify(out)); assert.equal(out['k = y'], 0); for (const v of Object.values(out)) assert.ok(v < 0.3);
  for (const it of [...FIRST, ...cards]) { [ask1(it), ask2(it), solved1(it), solved2(it), lesson(it)].forEach((s) => lint(s)); }
  assert.deepEqual([FIRST[0].y, FIRST[0].Y, FIRST[1].y], [6, 40, -3]); assert.deepEqual(line(FIRST[0])(-3), { a: 'y = x^2', hot: '- 3' });
  assert.equal(check1(FIRST[0], 3).msg, 'עם [[k = 3]] הגובה ב-[[x = -2]] הוא [[7]], והנקודה בגובה [[6]]'); assert.equal(solved1(card('a', -1, 2, -2, 5, 3)), '[[-4 - 2 = -6]], ולכן [[k = -2]]');
  Object.values(TEXT).forEach((s) => lint(s));
});
test('no axis number and no letter on a line: every a, every point, every k, in all four states', () => {
  const { X, Y } = frame(WIN.x, WIN.y), all = numbers(WIN.x, WIN.y), nm = names(WIN.x, WIN.y), ks = Array.from({ length: 2 * KMAX + 1 }, (_, i) => i - KMAX);
  const left = (p) => standing({ ...WIN, curves: p.curves.map((c) => ({ f: (t) => p.a * t * t + c.c })), points: [p.point] }), id = (l) => l.map((n) => n.axis + n.v).join();
  // letters: x = [middle line up], y with its tail
  const letters = [[nm.x[0] - 8, nm.x[1] - 7, nm.x[0], nm.x[1]], [nm.y[0], nm.y[1] - 7, nm.y[0] + 8, nm.y[1] + 3]];
  let n = 0, least = all.length; const gone = new Set();
  const clear = (p) => {                     // measured again, without the code that decides: a fine walk along each curve
    const on = left(p), boxes = [...on.map((q) => q.box), ...letters];
    for (const c of p.curves) for (let t = -3.8; t <= 3.8; t += 0.004) { const v = p.a * t * t + c.c; if (Math.abs(v) <= 8) for (const b of boxes) assert.ok(away(b, X(t), Y(v)) > LINE / 2 + 0.5, `a ${p.a} c ${c.c} at ${t}`); }
    for (const b of boxes) assert.ok(away(b, X(p.point.x), Y(p.point.y)) > DOT + 1);
    n++; least = Math.min(least, on.length); return on;
  };
  for (const a of [1, -1, 2, -2]) for (const k of ks) {
    for (const x of [-3, -1, 2]) {
      const it = card('t', a, x, k || 1, 7, 3); if (Math.abs(it.y) > 6) continue;
      const open = ks.map((v) => id(left(pic(it, { v, tested: null, over: false })))); assert.equal(new Set(open).size, 1, 'a number that goes away while the slider moves is a hint');
      const after = ks.map((v) => id(left(pic(it, { v, tested: k, over: false })))); assert.equal(new Set(after).size, 1);
      clear(pic(it, { v: 0, tested: null, over: false })); clear(pic(it, { v: 0, tested: k, over: false })); const on = clear(pic(it, { v: k, tested: null, over: true }));
      if (a === 1 && k === 2) { assert.ok(!on.some((q) => q.axis === 'y' && q.v === 2)); gone.add('y2'); }
    }
  }
  for (const k of ks) for (const q of all) assert.ok(away(q.box, X(0), Y(k)) > DOT + 1, `the dot at ${k} on ${q.axis}${q.v}`);
  console.log('pp-2-1-d pictures', n, 'numbers left at least', least, 'of', all.length); assert.ok(gone.has('y2') && least >= 10);
});
