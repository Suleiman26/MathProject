// node --test src/topics/parabola-practice/types/arch-bridge.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, ARCHES, TEXT, msg1, msgX, msg3, title, head, formula, height, ask1, check1, solved1, check2, solved2, ask3, check3, solved3 } from './arch-bridge.js';
import { rng } from './pp-kit.js';
import { lint, lintRes, mode } from './pp-5.testkit.mjs';

const N = 4000, r = rng(1113);
const cards = Array.from({ length: N }, (_, i) => make(r, `g${i}`));

test('cards: height 0 at 0 and w, top at w/2, L at s and w − s; L is copied nowhere (Fable MUST)', () => {
  assert.equal(new Set(ARCHES.map(String)).size, 15);
  for (const it of cards) {
    const y = (x) => -it.m * x * x + it.m * it.w * x;
    const eq = (u, v) => assert.ok(Math.abs(u - v) < 1e-9, `${u} ${v}`);
    eq(y(it.w), 0); eq(y(it.w / 2), it.H); eq(y(it.s), it.L); eq(y(it.w - it.s), it.L); eq(height(it, 3), y(3));
    for (const v of [it.s, it.w - it.s, it.H, it.w / 2, it.w]) assert.ok(Math.abs(it.L - v) > 1e-9, `${it.sig} L = ${it.L}`);
    if (it.H === it.w / 2) assert.ok(it.m === 0.25 && it.w === 8);          // only his own arch
    assert.ok(it.b !== 1 && it.s < it.w / 2);
    assert.deepEqual(check1(it, [String(it.w)]).ok, [true]);
    assert.deepEqual(check2(it, [String(it.w / 2), String(it.H)]).ok, [true, true]);
    assert.deepEqual(check3(it, [String(it.s), String(it.w - it.s)]).ok, [true, true]);
    assert.ok(check3(it, [String(it.w - it.s), String(it.s)]).note);
  }
});
test('rates: no constant wins often', () => {
  const w = mode(cards.map((c) => c.w)), s = mode(cards.map((c) => `${c.s}|${c.w}`));
  assert.ok(w <= 0.35 && s <= 0.2);
  console.log('  11-1-c: constant width', w.toFixed(3), '| constant (from, to)', s.toFixed(3));
});
test('messages: heights recomputed; never "L and not L"', () => {
  for (const it of cards) {
    const { w, s } = it;
    const chk = (res) => {
      lintRes(res);
      for (const m of res.msgs || []) {
        const g = /x = (-?[\d.]+)\]\] הגובה הוא \[\[(-?[\d.]+)\]\](?: ולא \[\[(-?[\d.]+)\]\])?/.exec(m);
        if (g) { assert.ok(Math.abs(height(it, Number(g[1])) - Number(g[2])) < 1e-3, m); assert.notEqual(g[2], g[3]); if (/גבוהה יותר/.test(m)) assert.ok(Number(g[2]) < it.H); }
      }
    };
    for (const t of [w / 2, 0, w - 1, w + 2, -w, it.H, 0.5]) if (t !== w) chk(check1(it, [String(t)]));
    for (const v of [[w, 0], [0, it.H], [w / 2, w / 2 + 1], [it.H + 0.5, w / 2], [w / 4, it.L]]) chk(check2(it, v.map(String)));
    for (const v of [[s, s], [w - s, w - s], [it.L, w - s], [s, w], [0, w], [-1, w + 5], [w / 2, w / 2], [s + 0.5, w - s]]) chk(check3(it, v.map(String)));
    const one = check3(it, [String(s), String(w)]); assert.deepEqual(one.ok, [true, false]); assert.equal(one.msgs.length, 1);
  }
});
test('a height that needs more than two decimals is never printed (0.5 → 1.9375): a generic line instead', () => {
  let generic = 0;
  for (const it of cards) for (const t of [0.5, 0.1, 1.25, 2.75, 3.3, 1.9999999, 2.0004, it.w - 0.3, it.w + 0.7, it.w + 1e-7, it.w / 2 + 0.01, it.w / 2 + 0.5]) {
    const v = -it.m * t * t + it.m * it.w * t;
    for (const [m, target] of [[msg1(it, t), 0], [msgX(it, t), it.H], [msg3(it, 0, t), it.L], [msg3(it, 1, t), it.L]]) {
      lint(m, { msg: true });
      const g = /x = ([\d.]+)\]\] הגובה הוא \[\[(-?[\d.]+)\]\]/.exec(m);
      if (g) { assert.ok(Number(g[1]) === t && Math.abs(Number(g[2]) - v) < 1e-9 && !/\.\d{3}/.test(g[2]), `${m} (${v})`); assert.ok(Math.abs(v - target) >= 0.005); }
      else if (/שכתבתם/.test(m)) { generic += 1; assert.ok(Math.abs(v - target) >= 0.005); }
      else if (/כמעט/.test(m)) assert.ok(Math.abs(v - target) < 0.005);
    }
  }
  assert.ok(generic > 0);
  const f = cards.find((c) => c.m === 0.25 && c.w === 16); assert.equal(msg1(f, 0.5), 'במספר שכתבתם הגובה הוא לא [[0]], והקשת לא על הקרקע');
});
test('texts and the fixed card', () => {
  for (const it of cards.slice(0, 1500)) for (const t of [title(it), head(it), formula(it), ask1(it), solved1(it), solved2(it), ask3(it), solved3(it), ...Object.values(TEXT)]) lint(t);
  const d = makeDeck(rng(5)); const f = Array.from({ length: 8 }, () => d()).find((c) => c.key.startsWith('fixed'));
  assert.equal(formula(f), '[[y = -0.25x^2 + 2x]]'); assert.equal(solved3(f), 'הגובה הוא לפחות [[3]] מטרים כאשר [[2 ≤ x ≤ 6]]');
});
