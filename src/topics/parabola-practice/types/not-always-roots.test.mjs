// node --test src/topics/parabola-practice/types/not-always-roots.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, PAIRS, TEXT, formula, wrongCount, whyCount, check2, msg2, solved2, check3, solved3, ask4, wrong4, why4 } from './not-always-roots.js';
import { rangeMsg, solved as solvedRange } from './mono-no-graph.js';
import { rng } from './pp-kit.js';
import { lint, lintRes, near } from './pp-5.testkit.mjs';

const N = 4000, r = rng(1111);
const cards = Array.from({ length: N }, (_, i) => make(r, `i${i}`));
const share = (f, of = cards) => of.filter(f).length / of.length;
const y = (it, x) => it.a * x * x + it.b * x + it.c;

test('cards: whole coefficients, the roots, the vertex, Δ; the right option by brute force', () => {
  assert.equal(PAIRS.length, 12);
  for (const it of cards) {
    for (const v of [it.a, it.b, it.c, it.h, it.k]) assert.ok(Number.isInteger(v), it.sig);
    assert.equal(y(it, it.h), it.k); assert.ok(y(it, it.h + 1) === y(it, it.h - 1)); assert.ok(Math.abs(it.c) <= 40);
    assert.equal(Math.sign(it.D), { N: -1, O: 0, H: 1 }[it.kind]);
    const pos = (x) => y(it, x) > 0;
    const right = it.opts4.filter((o) => {
      if (it.kind !== 'H') {
        const one = o.key.endsWith('1'), want = o.key.startsWith('pos');
        for (let x = -9; x <= 9; x += 0.25) { const v = y(it, x); if (v === 0 ? !one : (v > 0) !== want) return false; }
        return one === (it.D === 0);
      }
      const g = o.text.match(/-?[\d.]+/g).map(Number), inside = o.text.startsWith('[[' + String(g[0]));
      for (let x = -9; x <= 9; x += 0.25) if (pos(x) !== (inside ? g[0] < x && x < g[1] : x < g[0] || g[1] < x)) return false;
      return true;
    });
    assert.equal(right.length, 1, it.sig); assert.equal(right[0].key, it.right4);
    assert.equal(new Set(it.opts4.map((o) => o.text)).size, 4);
    if (it.kind === 'H') {
      for (const x of it.roots) { assert.equal(y(it, x), 0); assert.ok(!Number.isInteger(x)); }
      assert.deepEqual(check2(it, [`${2 * it.roots[1]}/2`, String(it.roots[0])]).ok, [true, true]);
    }
    assert.deepEqual(check3(it, [String(it.h), String(it.k)]).ok, [true, true]);
  }
});
test('kinds 45/20/35; shortcuts', () => {
  near(share((it) => it.kind === 'N'), 0.45); near(share((it) => it.kind === 'O'), 0.2); near(share((it) => it.kind === 'H'), 0.35);
  near(share((it) => it.up), 0.5);
  for (let i = 0; i < 4; i++) near(share((it) => it.opts4[i].key === it.right4), 0.25);
  const four = (it) => Math.abs(it.a) === 4;
  const bySize = share((it) => (four(it) ? it.kind === 'H' : it.kind === 'N')); assert.ok(bySize <= 0.5);
  const best = (f) => { const m = {}; for (const c of cards) { const k = f(c); m[k] = m[k] || {}; m[k][c.kind] = (m[k][c.kind] || 0) + 1; } return Object.values(m).reduce((s, x) => s + Math.max(...Object.values(x)), 0) / N; };
  const surface = { 'c odd': (c) => c.c % 2 === 0, 'sign of a': (c) => c.up, '|b| > 8': (c) => Math.abs(c.b) > 8, '|c| > 20': (c) => Math.abs(c.c) > 20, '|c| < 10': (c) => Math.abs(c.c) < 10 };
  for (const [name, f] of Object.entries(surface)) assert.ok(best(f) <= 0.56, `${name}: ${best(f)}`);
  const H = cards.filter((c) => c.kind === 'H');
  console.log('  11-1-a: "never" on step 1', share((it) => it.kind === 'N').toFixed(3), '| step 1 by the size of a', bySize.toFixed(3), '| step 4 "outside"', share((it) => it.up, H).toFixed(3));
});
test('messages: true and short', () => {
  lint(wrongCount, { msg: true });
  for (const it of cards) {
    lint(whyCount(it));
    if (it.kind === 'H') {
      const [u, v] = it.roots;
      for (const [s, t] of [[2 * u, 2 * v], [-u, -v], [u, u], [0, 1], [v, 2 * v], [0.3, 7]]) lintRes(check2(it, [String(s), String(t)]));
      for (const t of [-u, 0, 1, 3.3, 9]) { if (it.roots.includes(t)) continue; const m = msg2(it, t), g = /מקבלים \[\[(-?[\d.]+)\]\]/.exec(m); if (g) assert.ok(Math.abs(Number(g[1]) - y(it, t)) < 1e-3 && g[1] !== '0', m); else assert.ok(it.roots.some((x) => 2 * x === t), m); }
      lint(solved2(it));
    }
    for (const v of [[-it.h, it.k], [2 * it.h, 0.5], [it.h, it.c], [it.h + 1, it.k + 1], [it.h, -it.k || 9]]) lintRes(check3(it, v.map(String)));
    for (const o of it.opts4) { lint(o.text); if (o.key !== it.right4) wrong4(it, o.key).split('\n').forEach((m) => lint(m, { msg: true })); }
    for (const t of [formula(it), solved3(it), ask4(it), why4(it), solvedRange(it), ...Object.values(TEXT)]) lint(t, { max: 20 });
    const L = { dir: 'lt', n: it.h }, R = { dir: 'gt', n: it.h };
    rangeMsg(it, { code: 'dir', rise: false, fall: false }, it.up ? L : R, it.up ? R : L).lines.forEach((m) => lint(m, { msg: true }));
  }
});
test('fixed card: y = x² − 4x + 5', () => {
  const d = makeDeck(rng(5)); const f = Array.from({ length: 8 }, () => d()).find((c) => c.key.startsWith('fixed'));
  assert.equal(formula(f), '[[y = x^2 - 4x + 5]]'); assert.equal(f.count, 0); assert.equal(solved3(f), 'הקודקוד: [[(2, 1)]]'); assert.equal(f.right4, 'pos');
});
