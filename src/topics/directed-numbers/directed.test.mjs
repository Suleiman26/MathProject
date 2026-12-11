// Tests for יסודות החשבון, chapter "4. תרגול מקיף" (fixes board #89, #170: long combined exercises).
// Run: node --test src/topics/directed-numbers/directed.test.mjs
// Loads Sulaiman's Topic.jsx code (between BEGIN/END ORIGINAL) with Next's own SWC, no extra packages,
// and checks every generated exercise against an independent evaluator on many random seeds.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = fileURLToPath(new URL('.', import.meta.url));
const src = readFileSync(here + 'Topic.jsx', 'utf8');
const mid = src.split('// ===== BEGIN ORIGINAL =====')[1].split('// ===== END ORIGINAL =====')[0];
const names = ['genLongInt', 'genLongFrac', 'lxAllowed', 'lxApply', 'lxWhy', 'lxSolve', 'lxCheck', 'lxOp',
  'genCombo', 'reduceStep', 'collapseTokens', 'applyArith', 'MIX_SHORT'];
const swc = require('next/dist/build/swc/index.js');
await swc.loadBindings();
const { code } = await swc.transform(mid + `\n;module.exports={${names.join(',')}};`,
  { jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'classic' } } }, module: { type: 'commonjs' } });
const React = require('react');
const mod = { exports: {} };
new Function('React', 'ReactDOM', 'module', 'exports', 'require', code)(React, {}, mod, mod.exports, require);
const T = mod.exports;

const SEEDS = 4000;
// a seeded Math.random, so every run checks the same many exercises
function mulberry32(a) {
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const realRandom = Math.random;
function withSeed(seed, fn) { Math.random = mulberry32(seed); try { return fn(); } finally { Math.random = realRandom; } }

/* ---------- an independent evaluator: exact fractions, standard order of operations ---------- */
const g = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const red = (n, d) => { if (d < 0) { n = -n; d = -d; } const k = g(n, d); return [n / k, d / k]; };
const ar = { '+': (a, b) => red(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), '−': (a, b) => red(a[0] * b[1] - b[0] * a[1], a[1] * b[1]),
  '×': (a, b) => red(a[0] * b[0], a[1] * b[1]), '·': (a, b) => red(a[0] * b[0], a[1] * b[1]),
  '÷': (a, b) => { assert.notEqual(b[0], 0, 'divides by 0'); return red(a[0] * b[1], a[1] * b[0]); } };
function evaluate(tokens) {
  let i = 0;
  const factor = () => {
    const t = tokens[i++];
    if (t === '(') { const v = sum(); assert.equal(tokens[i++], ')'); return v; }
    assert.ok(Array.isArray(t), 'a number was expected');
    return t;
  };
  const product = () => { let v = factor(); while (['×', '·', '÷'].includes(tokens[i])) { const op = tokens[i++]; v = ar[op](v, factor()); } return v; };
  const sum = () => { let v = product(); while (['+', '−'].includes(tokens[i])) { const op = tokens[i++]; v = ar[op](v, product()); } return v; };
  const v = sum();
  assert.equal(i, tokens.length, 'the whole exercise was read');
  return v;
}
const show = t => t.map(x => (Array.isArray(x) ? (x[1] === 1 ? String(x[0]) : x[0] + '/' + x[1]) : x)).join(' ');
const opsOf = t => t.filter(x => typeof x === 'string' && x !== '(' && x !== ')');
// solve like a student who takes ANY allowed operation (random among them)
function solveAnyOrder(tokens, rnd) {
  let t = tokens;
  while (t.length > 1) {
    const allowed = T.lxAllowed(t);
    assert.ok(allowed.length >= 1);
    const pos = allowed[Math.floor(rnd() * allowed.length)];
    t = T.lxApply(t, pos).tokens;
  }
  return t[0];
}
// every operation the page lets the student pick is truly a correct next step: doing it and then
// evaluating the rest gives the same answer, and it is inside brackets when there are brackets
function checkAllowed(tokens, ans) {
  let t = tokens;
  while (t.length > 1) {
    const allowed = T.lxAllowed(t);
    for (const pos of allowed) {
      assert.deepEqual(evaluate(T.lxApply(t, pos).tokens), ans, `allowed step at ${pos} in ${show(t)}`);
      if (t.includes('(')) {
        const l = t.lastIndexOf('(', pos), r = t.indexOf(')', pos);
        assert.ok(l !== -1 && r !== -1 && t.indexOf(')', l) === r, `inside brackets: ${show(t)}`);
      }
    }
    // every other operation is refused with a reason
    for (let p = 0; p < t.length; p++) {
      if (typeof t[p] !== 'string' || t[p] === '(' || t[p] === ')' || allowed.includes(p)) continue;
      assert.ok(['paren', 'mul', 'left'].includes(T.lxWhy(t, p)), `reason for ${p} in ${show(t)}`);
    }
    t = T.lxApply(t, allowed[0]).tokens;
  }
}

test('#170 long whole-number exercises: 4-6 operations, brackets, signs, exact and correct', () => {
  const seen = new Set();
  for (let s = 1; s <= SEEDS; s++) {
    const ex = withSeed(s, () => T.genLongInt());
    seen.add(show(ex));
    const ops = opsOf(ex);
    assert.ok(ops.length >= 4 && ops.length <= 6, `4-6 operations: ${show(ex)}`);
    const groups = ex.filter(x => x === '(').length;
    assert.ok(groups >= 1 && groups <= 2, `1-2 brackets: ${show(ex)}`);
    assert.ok(ops.some(o => o === '×' || o === '÷') && ops.some(o => o === '+' || o === '−'), `mixed operations: ${show(ex)}`);
    assert.ok(ex.some(x => Array.isArray(x) && x[0] < 0), `a negative number: ${show(ex)}`);
    assert.ok(ex.every(x => !Array.isArray(x) || (x[1] === 1 && x[0] !== 0 && Math.abs(x[0]) <= 60)), `whole numbers, not 0: ${show(ex)}`);
    const ans = evaluate(ex);
    const sol = T.lxSolve(ex);
    assert.deepEqual(sol.ans, ans, `step by step = evaluator: ${show(ex)}`);
    assert.equal(sol.steps.length, ops.length);
    assert.notEqual(ans[0], 0);
    for (const st of sol.steps) {
      assert.equal(st.r[1], 1, `every step is a whole number (exact division): ${show(ex)}`);
      assert.ok(Math.abs(st.r[0]) <= 60, `small numbers on the way: ${show(ex)}`);
      assert.equal(T.lxCheck(st.r, String(st.r[0]), '', false), 'ok');
      assert.equal(T.lxCheck(st.r, String(st.r[0]).replace('-', '−'), '', false), 'ok', 'the − sign is accepted');
      assert.equal(T.lxCheck(st.r, ' ' + st.r[0] + ' ', '', false), 'ok');
      assert.equal(T.lxCheck(st.r, String(st.r[0] + 1), '', false), st.r[0] + 1 === -st.r[0] ? 'sign' : 'err');
      if (st.r[0] !== 0) assert.equal(T.lxCheck(st.r, String(-st.r[0]), '', false), 'sign');
      assert.equal(T.lxCheck(st.r, 'abc', '', false), 'nan');
    }
    assert.deepEqual(solveAnyOrder(ex, mulberry32(s * 7 + 1)), ans, `any allowed order gives the answer: ${show(ex)}`);
    if (s <= 800) checkAllowed(ex, ans);
  }
  assert.ok(seen.size > SEEDS * 0.95, `varied exercises (${seen.size} different of ${SEEDS})`);
});

test('#170 long fraction exercises: 2-3 operations, signs, every step a reduced fraction', () => {
  const seen = new Set();
  for (let s = 1; s <= SEEDS; s++) {
    const ex = withSeed(s, () => T.genLongFrac());
    seen.add(show(ex));
    const ops = opsOf(ex);
    assert.ok(ops.length >= 2 && ops.length <= 3, `2-3 operations: ${show(ex)}`);
    assert.ok(ex.some(x => Array.isArray(x) && x[0] < 0), `a negative number: ${show(ex)}`);
    assert.ok(ex.some(x => Array.isArray(x) && x[1] !== 1), `a fraction: ${show(ex)}`);
    for (const x of ex) if (Array.isArray(x) && x[1] !== 1) {
      assert.ok(Math.abs(x[0]) < x[1] && x[1] <= 6 && g(x[0], x[1]) === 1, `proper reduced fractions: ${show(ex)}`);
    }
    const ans = evaluate(ex);
    const sol = T.lxSolve(ex);
    assert.deepEqual(sol.ans, ans, `step by step = evaluator: ${show(ex)}`);
    assert.ok(ans[1] !== 1 && ans[0] !== 0, `the answer is a fraction, not whole or 0: ${show(ex)}`);
    for (const st of sol.steps) {
      const [n, d] = st.r;
      assert.ok(d > 1 && g(n, d) === 1 && Math.abs(n) <= 40 && d <= 40, `a small reduced fraction: ${show(ex)}`);
      if (st.op === '+' || st.op === '−') assert.ok(st.a[1] * st.b[1] / g(st.a[1], st.b[1]) <= 30, 'common denominator up to 30');
      // the answer boxes: numerator and denominator
      assert.equal(T.lxCheck(st.r, String(n), String(d), true), 'ok');
      assert.equal(T.lxCheck(st.r, String(n).replace('-', '−'), String(d), true), 'ok', 'the − sign is accepted');
      assert.equal(T.lxCheck(st.r, String(2 * n), String(2 * d), true), 'more', 'not reduced');
      assert.equal(T.lxCheck(st.r, String(-n), String(d), true), 'sign');
      assert.equal(T.lxCheck(st.r, String(n + 1), String(d), true), n + 1 === -n ? 'sign' : 'err');
      assert.equal(T.lxCheck(st.r, String(n), '0', true), 'zero');
      assert.equal(T.lxCheck(st.r, String(n), '', true), 'nan');
    }
    assert.deepEqual(solveAnyOrder(ex, mulberry32(s * 7 + 1)), ans);
    if (s <= 800) checkAllowed(ex, ans);
  }
  assert.ok(seen.size > SEEDS * 0.9, `varied exercises (${seen.size} different of ${SEEDS})`);
});

test('#170 order of operations: the reasons for a wrong pick', () => {
  const N = (n, d = 1) => [n, d];
  // 3 + 4 × (2 − 5) − 6 ÷ 2
  const t = [N(3), '+', N(4), '×', '(', N(2), '−', N(-5), ')', '−', N(6), '÷', N(2)];
  assert.deepEqual(T.lxAllowed(t), [6]);
  assert.equal(T.lxWhy(t, 1), 'paren');
  assert.equal(T.lxWhy(t, 3), 'paren');
  assert.equal(T.lxWhy(t, 11), 'paren');
  const t2 = T.lxApply(t, 6);
  assert.deepEqual(t2.tokens, [N(3), '+', N(4), '×', N(7), '−', N(6), '÷', N(2)]);
  assert.equal(t2.fresh, 4);
  assert.deepEqual(T.lxAllowed(t2.tokens), [3]);
  assert.equal(T.lxWhy(t2.tokens, 1), 'mul');
  assert.equal(T.lxWhy(t2.tokens, 7), 'left');
  // two pairs of brackets: either one may go first
  const t3 = ['(', N(1), '+', N(2), ')', '×', '(', N(-3), '−', N(4), ')'];
  assert.deepEqual(T.lxAllowed(t3), [2, 8]);
  assert.equal(T.lxWhy(t3, 5), 'paren');
  // the fraction example: (−1/2 + 2/3) · 6 = 1/6 · 6 = 1
  assert.deepEqual(T.lxSolve(['(', N(-1, 2), '+', N(2, 3), ')', '·', N(6)]).ans, [1, 1]);
});

test('#170 the chapter opens with the short exercises (unchanged) before the long ones', () => {
  assert.equal(T.MIX_SHORT, 4);
  // the short step-by-step exercises still give their stated answer
  for (let s = 1; s <= 2000; s++) {
    const ex = withSeed(s, () => T.genCombo());
    let tokens = ex.tokens;
    while (tokens.length > 1) {
      const st = T.reduceStep(tokens);
      tokens = T.collapseTokens(tokens, st.leftPos, st.rightPos, T.applyArith(st.leftVal, st.opSymbol, st.rightVal));
    }
    assert.equal(tokens[0], ex.result);
  }
});
