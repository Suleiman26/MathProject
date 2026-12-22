// node --test src/topics/parabola-practice/types/table-draw.test.mjs   (qtypes pp-6-1-b)
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, FIXED, TEXT, eq, check1, solved1, step2, step3 } from './table-draw.js';
import { rng } from './pp-kit.js';
import { checkGraph, deckOk, fnOf, lintAll, msgsOk, pts } from './graph-types.testkit.mjs';

test('step 2: the five points of the table; every message true', () => {
  const out = checkGraph({
    n: 700, makeDeck: () => makeDeck(rng(4)),
    spec: (it) => {
      const f = fnOf(eq(it)), t = it.xs.map((x) => [x, f(x)]);
      return {
        p: step2(it), right: (l) => l.length === 5 && t.every((q) => l.some((p) => p.join() === q.join())),
        truth: (m, q) => (/החליפו/.test(m) ? t.some((c) => c[0] === q[1] && c[1] === q[0]) : /אין בטבלה/.test(m) ? !it.xs.includes(q[0]) && m.includes(`x = ${q[0]}]`) : it.xs.includes(q[0]) && f(q[0]) !== q[1] && m.includes(`לא [[${q[1]}]]`)),
      };
    },
  });
  console.log('pp-6-1-b pad 2', JSON.stringify(out)); assert.ok(out.cards > 60);
});
test('step 3: every crossing of the curve past the table counts, nothing else; every message true and without the answer', () => {
  const out = checkGraph({
    n: 1200, makeDeck: () => makeDeck(rng(5)),
    spec: (it) => {
      const f = fnOf(eq(it)), left = it.way > 0, past = (x) => it.xs.every((v) => (left ? x < v : x > v)), h = it.h, [[x0, x1]] = it.win;
      assert.equal(f(h - 1), f(h + 1)); const twins = []; for (let x = x0; x <= x1; x++) if (past(x) && f(x) >= it.win[1][0] && f(x) <= it.win[1][1]) twins.push([x, f(x)]); assert.equal(twins.length, 2);
      return {
        p: step3(it), right: ([q]) => past(q[0]) && f(q[0]) === q[1], says: twins.map((q) => `(${q.join(', ')})`),
        truth: (m, q) => {
          if (/לא נמצאת (משמאל|מימין) לכל/.test(m)) return !past(q[0]);
          if (/הקודקוד/.test(m)) return q[1] === f(h);
          if (/כבר מסומנות/.test(m)) return q[1] === f(h + 1);
          if (/אף נקודה/.test(m)) return !it.xs.some((x) => f(x) === q[1]);
          const [mine, g] = pts(m), [d, e] = [...m.split('שונים:')[1].matchAll(/יחידה אחת|\[\[(\d+)\]\]/g)].map((u) => Number(u[1] || 1));
          return mine.join() === q.join() && f(g[0]) === g[1] && g[1] === q[1] && d === Math.abs(q[0] - h) && e === Math.abs(g[0] - h) && d !== e;
        },
      };
    },
  });
  console.log('pp-6-1-b pad 3', JSON.stringify(out));
});
test('step 1: right in, right out; every slip named truly', () => {
  const r = rng(6);
  for (let t = 0; t < 500; t++) {
    const it = make(r), f = fnOf(eq(it)), ys = it.xs.map(f); assert.ok(check1(it, ys.map(String)).ok.every(Boolean)); lintAll([solved1(it), step3(it).ask]);
    for (let i = 0; i < 5; i++) {
      const x = it.xs[i], a = it.a, b = it.b, c = f(0), q = x * x;
      for (const v of [a * q - b * x + c, -a * q + b * x + c, a * q + b * x, a * q + c, a * 2 * x + b * x + c, ys[i] + 1]) {
        if (v === ys[i]) continue;
        const z = check1(it, ys.map((y, j) => String(j === i ? v : y))), m = z.msgs.join('\n'); assert.equal(z.ok.indexOf(false), i); msgsOk(z); assert.ok(m.includes(`x = ${x}]`));
        if (/הסימן/.test(m)) assert.ok(v === a * q - b * x + c && m.includes(`= ${b * x}]]`)); if (/חיובי/.test(m)) assert.ok(x < 0 && v === -a * q + b * x + c);
        if (/שבסוף/.test(m)) assert.ok(v === ys[i] - c && m.includes(`[[${c}]]`)); if (/שבאמצע/.test(m)) assert.equal(v, ys[i] - b * x);
      }
    }
  }
  assert.ok(check1(FIXED[0]('x'), ['', '', '', '', '']).empty);
});
test('the deck: his function first, x = 0..4', () => {
  deckOk(makeDeck, rng, FIXED[0]('x').sig); lintAll(Object.values(TEXT));
  const it = FIXED[0]('x'); assert.equal(eq(it), 'y = x^2 - 2x - 3'); assert.deepEqual(it.pts, [[0, -3], [1, -4], [2, -3], [3, 0], [4, 5]]); assert.deepEqual(it.answer, [[-1, 0], [-2, 5]]);
});
