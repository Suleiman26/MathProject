// qtypes pp-10-1-d "פלוס ומינוס": node --test src/topics/parabola-practice/types/sign-strip.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, build, spec1, spec2, check1, check2, graph, TEXT, MIN, MAX } from './sign-strip.js';
import { points, startOf, flipSign, partAt, missing, cfgOf, blank } from '../../../components/line/line-core.js';
import { fn, cards, uniq, share, near, pct, fresh, said, lint, nums } from '../../../components/line/nl2-testkit.mjs';

const all = cards(makeDeck, 7, 4000), list = uniq(all), signs = (n) => (n ? signs(n - 1).flatMap((s) => [[...s, 1], [...s, -1]]) : [[]]);
const rd = (msg) => { const [x, y] = nums(msg).map((s) => Number(s.replace(/^[xy] = /, ''))); return { x, y }; };
test('the zeros and the signs are those of the formula the student reads', () => {
  for (const it of list) {
    lint(`[[${it.text}]]`.replace(/^\[\[y = /, '[[')); assert.ok(it.text.length <= 22, it.text);
    const f = fn(it.text), zero = []; for (let x = MIN; x <= MAX; x++) if (f(x) === 0) zero.push(x);
    assert.deepEqual(zero, it.roots, it.text);
    const e = [MIN, ...it.roots, MAX]; it.signs.forEach((s, k) => { for (let i = 1; i < 8; i++) assert.equal(Math.sign(f(e[k] + ((e[k + 1] - e[k]) * i) / 8)), s, it.text); });
    const g = graph(it), top = f((it.roots[0] + it.roots[it.roots.length - 1]) / 2); assert.ok(g.y[0] < Math.min(0, top) && g.y[1] > Math.max(0, top) && g.y[1] - g.y[0] <= 18, `${it.text} ${g.y}`);
    if (it.roots.length === 2) assert.ok(it.roots[1] - it.roots[0] >= 2);
  }
});
test('step 1: every drawing of one or two points: only the zeros pass, every message is true', () => {
  for (const it of list) {
    const f = fn(it.text), p = spec1(it); assert.ok(missing(blank(), cfgOf(p), p)); lint(p.solved); lint(p.ask);
    for (let a = MIN; a <= MAX; a++) for (let b = a; b <= MAX; b++) {
      if (b !== a && b - a < 2) continue;
      const v = a === b ? points(a) : points(a, b), g = check1(it, v), ok = JSON.stringify(v.ends.map((e) => e.v)) === JSON.stringify(it.roots);
      assert.equal(!!g.ok, ok); if (ok) continue;
      said(g.msg);
      if (g.msg === TEXT.more1) { assert.ok(v.ends.every((e) => f(e.v) === 0) && v.ends.length < it.roots.length); continue; }
      const { x, y } = rd(g.msg); assert.equal(f(x), y); assert.notEqual(y, 0); assert.ok(v.ends.some((e) => e.v === x)); assert.equal(g.mark.x, x);
    }
  }
});
test('step 2: every choice of signs: only the right one passes, one number proves the first wrong part', () => {
  for (const it of list) {
    const f = fn(it.text), p = spec2(it), s0 = startOf(p); assert.equal(missing(s0, cfgOf(p), p), 'בחרו פלוס או מינוס לכל חלק'); assert.equal(flipSign(flipSign(s0, 0), 0).sg[0], -1); lint(p.solved);
    for (const sg of signs(it.signs.length)) {
      const g = check2(it, { ...s0, sg }), off = sg.filter((s, k) => s !== it.signs[k]).length; assert.equal(!!g.ok, !off); if (!off) continue;
      said(g.msg); const { x, y } = rd(g.msg); assert.equal(f(x), y); assert.ok(x >= MIN && x <= MAX && y !== 0);
      assert.equal(Math.sign(y), -sg[partAt(s0, x)], g.msg); assert.equal(g.msg.includes(TEXT.more2), off > 1);
    }
  }
});
test('shares and shortcuts', () => {
  const n = 'mul open one'.split(' ').map((f) => share(all, (it) => it.form === f)); [1 / 2, 1 / 3, 1 / 6].forEach((w, i) => near(n[i], w, 0.02, 'form'));
  near(share(all, (it) => it.a > 0), 0.5, 0.02, 'a > 0'); fresh(all); assert.equal(all[0].text, 'y = -(x - 1)(x - 5)');
  const plus = share(all, (it) => it.signs.join() === '1,-1,1'), alt = share(all, (it) => it.signs.length === 3);
  console.log(`  pp-10-1-d: ${list.length} cards; always "+ − +" ${pct(plus)}; right zeros, signs change, first one a guess ${pct(alt / 2)}`);
  assert.ok(plus < 0.45 && alt / 2 < 0.45); void build;
});
