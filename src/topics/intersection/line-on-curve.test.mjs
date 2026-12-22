// qtypes ix-2-1-d "ישר דרך שתי נקודות": node --test src/topics/intersection/line-on-curve.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, FIXED, TEXT, head, ask1, step1, INTRO2, check2, msgM, msgB, solved2 } from './line-on-curve.js';
import { checkGraph } from '../../components/graph/graph-testkit.mjs';
import { cards, deckRules, ok, pc, pieces, yOf, seeded, fx } from './more-testkit.mjs';

const xsOf = (it) => [...ask1(it).matchAll(/x = (-?\d+)/g)].map((m) => Number(m[1]));
test('step 1: the two points of the shown parabola over the two shown x; messages true', () => {
  const out = checkGraph({
    makeDeck: () => makeDeck(seeded(61)),
    spec: (it) => {
      const f = yOf(pieces(head(it))[0]), xs = xsOf(it), p = step1(it);
      for (const x of [-2, 0, 3]) assert.equal(p.given[0].f(x) + 0, f(x) + 0);
      return {
        p, right: (l) => l.length === 2 && xs.every((x) => l.some((q) => q[0] === x && q[1] === f(x))),
        truth: (m, q) => pieces(m).includes(`(${q[0]}, ${q[1]})`) && (/השניים/.test(m) ? !xs.includes(q[0]) : xs.includes(q[0]) && f(q[0]) !== q[1]), says: xs.map((x) => `(${x}, ${f(x)})`),
      };
    },
  });
  console.log('  ix-2-1-d', JSON.stringify(out)); assert.ok(out.cards > 100);
});
test('step 2: m and b from the points; the check at the end; traps; no shortcut', () => {
  const N = 5000, cs = cards(makeDeck, 62, N), ms = {}, bs = {}; let outB = 0, bc = 0;
  for (const it of cs) {
    const f = yOf(pieces(head(it))[0]), [x1, x2] = xsOf(it), m = (f(x2) - f(x1)) / (x2 - x1), b = f(x1) - m * x1;
    assert.ok(x1 < x2 && x1 && x2 && m && b); assert.deepEqual(check2(it, [String(m), String(b)]).ok, [true, true]);
    ms[m] = (ms[m] || 0) + 1; bs[b] = (bs[b] || 0) + 1; if (b < it.win[1][0] || b > it.win[1][1]) outB++; if (b === it.c) bc++;
    const s = solved2(it); s.forEach((t) => ok(t.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, a, b) => (a.length > b.length ? a : b)))); assert.equal(yOf(pieces(s[1])[0])(5), 5 * m + b);
    const [l, r] = pieces(s[2])[0].split(' = '); assert.equal(fx(l)(4), f(4)); assert.equal(fx(r)(4), 4 * m + b);
    const q = fx(pieces(s[3])[0].split(' = ')[0]); for (let x = -9; x <= 9; x++) assert.equal(q(x) === 0, x === x1 || x === x2);
    assert.deepEqual(pieces(s[4]), [`x = ${x1}`, `x = ${x2}`]);
    for (const v of [1 / m, -m, it.dy, 9, 0]) if (Math.abs(v - m) > 1e-9) ok(msgM(it, v));
    for (const v of [it.c, -b, 9.5, 0]) if (v !== b) { ok(msgB(it, v, true)); ok(msgB(it, v, false)); }
    for (const t of [head(it), ask1(it), step1(it).solved]) ok(t);
  }
  console.log('  ix-2-1-d m', JSON.stringify(ms), 'best b %', pc(Math.max(...Object.values(bs)), N).toFixed(1), 'b outside the picture %', pc(outB, N).toFixed(1), 'cards', new Set(cs.map((c) => c.sig)).size);
  assert.equal(bc, 0); assert.ok(pc(Math.max(...Object.values(ms)), N) < 30 && pc(Math.max(...Object.values(bs)), N) < 20);
  for (const t of [TEXT.lesson, INTRO2, TEXT.title]) ok(t); deckRules(makeDeck, [FIXED[0]('k').sig]);
});
