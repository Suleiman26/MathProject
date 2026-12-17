/* node --test src/topics/powers-roots/grow-shrink.test.mjs
   "ככל ש-x גדל" (qtypes pr-3-6-e): every target decimal = 1/x^k exactly (./pow-eval.mjs), one x per target,
   step-1 answers by direction, messages true and clean, shortcuts measured. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, eqQ, cleanText, seeded } from './pow-eval.mjs';
import { XMIN, XMAX, TARGETS, dec, pw, makeDeck, check1, check2, ask1, ask2, lesson, right1, OPT_KEYS, OPTS, TEXT } from './grow-shrink.js';

const maths = (t) => [...t.matchAll(/\[\[(.*?)\]\]/g)].map((x) => x[1]);
const chainOk = (m) => { const p = m.split('=').map((s) => evaluate(s, {})); return p.every((v) => eqQ(v, p[0])); };
const noStop = (t) => assert.ok(!/\]\]\./.test(t), `full stop after math: ${t}`);

test('targets: exact decimals, exactly one x hits each', () => {
  for (const k of [1, 2, 3]) for (const x of TARGETS[k]) {
    const T = evaluate(dec(x, k), {});
    assert.ok(eqQ(T, evaluate(pw(x, k), {})), `${x} ${k}`);
    assert.ok(dec(x, k).length <= 6, dec(x, k));
    let hits = 0;
    for (let y = XMIN; y <= XMAX; y++) if (eqQ(evaluate(pw(y, k), {}), T)) hits++;
    assert.equal(hits, 1);
    for (const dir of ['grow', 'shrink']) {
      const c = { k, x, dir };
      for (const t of [ask1(c), ask2(c), lesson(c)]) { cleanText(assert, t); noStop(t); }
      for (const m of maths(lesson(c))) if (m.includes('=') && !m.includes('x')) assert.ok(chainOk(m), m);
      for (let y = XMIN; y <= XMAX; y++) {
        const r = check2(c, y);
        assert.equal(!!r.ok, y === x);
        if (r.msg) {
          cleanText(assert, r.msg); noStop(r.msg);
          const m = maths(r.msg)[0]; assert.ok(chainOk(m), m);
          const v = evaluate(pw(y, k), {});
          const bigger = v.n * T.d > T.n * v.d;
          assert.equal(/גדול מ-/.test(r.msg.split(']]')[1]), bigger);
        }
      }
      for (const key of OPT_KEYS) { const r = check1(c, key); assert.equal(!!r.ok, key === right1(c)); if (r.msg) { cleanText(assert, r.msg); noStop(r.msg); } }
    }
  }
  assert.equal(dec(3, 1), null);
});

test('step 1 truth: values really fall (grow) / rise (shrink), stay above 0', () => {
  for (const k of [1, 2, 3]) {
    let prev = null;
    for (let y = XMIN; y <= XMAX; y++) { const v = evaluate(pw(y, k), {}); assert.ok(v.n > 0n); if (prev) assert.ok(v.n * prev.d < prev.n * v.d); prev = v; }
  }
});

test('deck: idea first; direction 50/50; position and wording shortcuts measured', () => {
  const d = makeDeck(seeded(3), { idea: true });
  const c0 = d(); assert.deepEqual([c0.k, c0.x, c0.dir, c0.start], [2, 5, 'grow', 1]);
  const N = 6000; let grow = 0; const pos = [0, 0, 0, 0]; let near0 = 0, longest = 0;
  for (let i = 0; i < N; i++) {
    const c = d(); if (c.dir === 'grow') grow++;
    pos[c.opts.indexOf(right1(c))]++;
    if (right1(c) === 'near0') near0++;
    const lens = c.opts.map((k) => OPTS[k].length); if (c.opts[lens.indexOf(Math.max(...lens))] === right1(c)) longest++;
    assert.ok(TARGETS[c.k].includes(c.x));
  }
  assert.ok(Math.abs(grow / N - 0.5) < 0.03);
  for (const p of pos) assert.ok(Math.abs(p / N - 0.25) < 0.03);
  console.log(`  pr-3-6-e shortcuts: first pill ${(pos[0] / N * 100).toFixed(1)}%, always "קטן ומתקרב" ${(near0 / N * 100).toFixed(1)}%, longest ${(longest / N * 100).toFixed(1)}% (chance 25%; the direction decides)`);
});

test('texts clean', () => { for (const v of [...Object.values(TEXT), ...Object.values(OPTS)]) if (typeof v === 'string') { cleanText(assert, v); noStop(v); } });
