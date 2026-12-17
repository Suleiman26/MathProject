// node --test src/topics/powers-roots/root-power.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, NAMES, options, whyLine, nameErr, solvedLine, pickHint, lesson, makeDeck } from './root-power.js';

const clean = (s) => { assert.ok(!/undefined|NaN|null/.test(s), s); assert.ok(!/ {2}/.test(s), s); assert.equal((s.match(/\[\[/g) || []).length, (s.match(/\]\]/g) || []).length, s); };
test('four different answers; only the right one squares back (independent, BigInt at x = 2 and 3)', () => {
  for (const it of ITEMS) {
    const o = options(it, 'x');
    assert.equal(new Set(o.map((x) => x.s)).size, 4, JSON.stringify(it));
    for (const x of [2n, 3n]) {
      const target = BigInt(it.k * it.k) * x ** BigInt(it.e);
      for (const p of o) {
        assert.ok(Number.isInteger(p.c) && Number.isInteger(p.x) && p.c >= 1 && p.x >= 1);
        const sq = (BigInt(p.c) * x ** BigInt(p.x)) ** 2n;
        assert.equal(sq === target, p.kind === 'right', JSON.stringify([it, p]));
      }
    }
    for (const p of o.slice(1)) {
      clean(whyLine(it, 'x', p.kind));
      for (const n of it.wrong) if (n !== p.kind) clean(nameErr(it, 'x', p.kind, n));
    }
    clean(solvedLine(it, 'x')); clean(pickHint(it, 'x')); clean(lesson(it, 'x'));
    for (const n of it.wrong) assert.ok(NAMES[n]);
  }
});
test('anti-guessing: no simple look rule wins far above chance', () => {
  let r = 5; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  const d = makeDeck(rnd); const N = 6000;
  const rules = {
    smallestExp: (o) => o.reduce((a, b) => (b.x < a.x ? b : a)),
    secondExp: (o) => o.slice().sort((a, b) => a.x - b.x)[1],
    smallestCoefThenExp: (o) => o.slice().sort((a, b) => a.c - b.c || a.x - b.x)[0],
    smallestCoefThenSecond: (o) => { const m = Math.min(...o.map((p) => p.c)); const s = o.filter((p) => p.c === m).sort((a, b) => a.x - b.x); return s[1] || s[0]; },
  };
  const win = Object.fromEntries(Object.keys(rules).map((k) => [k, 0]));
  let root = 0;
  for (let i = 0; i < N; i++) {
    const c = d(); if (c.it.wrong.includes('ROOT')) root++;
    for (const [k, f] of Object.entries(rules)) if (f(c.opts).kind === 'right') win[k]++;
  }
  assert.ok(Math.abs(root / N - 0.5) < 0.03, String(root / N));
  for (const [k, w] of Object.entries(win)) assert.ok(w / N < 0.62, `${k} ${w / N}`);
  console.log('look rules:', Object.fromEntries(Object.entries(win).map(([k, w]) => [k, (w / N).toFixed(2)])));
});
