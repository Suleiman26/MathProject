/* node --test src/topics/powers-roots/zero-break.test.mjs
   "ה-x שמקלקל" (qtypes pr-3-5-d): every shown base read back exactly (./pow-eval.mjs), undefined only where the
   base is 0, messages clean, the reasons' order and lengths give nothing away. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, eqQ, cleanText, seeded, toQ } from './pow-eval.mjs';
import { XMIN, XMAX, FORMS, base, baseAt, expr, live, makeDeck, check1, check2, ask1, lesson, REASONS, TEXT } from './zero-break.js';

const noStop = (t) => assert.ok(!/\]\]\./.test(t), `full stop after math: ${t}`);
const ZS = [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6];

test('every form, zero and x: the shown base equals its value; undefined exactly at z', () => {
  for (const f of FORMS) for (const z of ZS) {
    cleanText(assert, ask1({ form: f, z })); noStop(ask1({ form: f, z }));
    cleanText(assert, lesson({ form: f, z })); noStop(lesson({ form: f, z }));
    let zeros = 0;
    for (let x = XMIN; x <= XMAX; x++) {
      const shown = evaluate(base(f, z, x), {});
      assert.ok(eqQ(shown, toQ(baseAt(f, z, x))), `${f} ${z} ${x}`);
      assert.ok(eqQ(evaluate(base(f, z), { x }), shown), 'x form = substituted form');
      const L = live(f, z, x);
      assert.equal(L.undef, baseAt(f, z, x) === 0);
      if (L.undef) zeros++;
      else { const parts = L.s.split('='); assert.ok(eqQ(evaluate(parts[0], {}), toQ(1)) && eqQ(evaluate(parts[2], {}), toQ(1))); }
      const r = check1({ form: f, z }, x);
      assert.equal(!!r.ok, x === z);
      cleanText(assert, r.msg); noStop(r.msg);
    }
    assert.equal(zeros, 1, `${f} ${z}`);
    for (const k of ['base', 'exp', 'zero']) { const r = check2({ form: f, z }, k); assert.equal(!!r.ok, k === 'base'); if (r.msg) { cleanText(assert, r.msg); noStop(r.msg); } }
  }
});

test('deck: idea first, start ≥ 3 away, right reason in every position, length is no cue', () => {
  const d = makeDeck(seeded(5), { idea: true });
  const c0 = d();
  assert.equal(expr(c0.form, c0.z), '(x - 3)^0');
  const N = 6000; const pos = [0, 0, 0]; let longest = 0, mentions = 0; let prev = c0.z;
  for (let i = 0; i < N; i++) {
    const c = d();
    assert.ok(Math.abs(c.start - c.z) >= 3 && c.start >= XMIN && c.start <= XMAX);
    assert.notEqual(c.z, prev); prev = c.z;
    const at = c.opts.findIndex((o) => o.key === 'base'); pos[at]++;
    const lens = c.opts.map((o) => o.text.length); const L = lens.indexOf(Math.max(...lens));
    if (L === at) longest++;
    const z0 = c.opts.filter((o) => /בסיס/.test(o.text)); if (z0.length === 1 && z0[0].key === 'base') mentions++;
  }
  for (const p of pos) assert.ok(Math.abs(p / N - 1 / 3) < 0.03, `position ${p / N}`);
  assert.ok(longest / N < 0.45, `longest ${longest / N}`);
  console.log(`  pr-3-5-d shortcuts: first pill ${(pos[0] / N * 100).toFixed(1)}%, longest pill ${(longest / N * 100).toFixed(1)}% (chance 33%)`);
  for (const k of Object.keys(REASONS)) for (const t of REASONS[k]) cleanText(assert, t);
});

test('texts clean', () => { for (const v of Object.values(TEXT)) if (typeof v === 'string') { cleanText(assert, v); noStop(v); } });
