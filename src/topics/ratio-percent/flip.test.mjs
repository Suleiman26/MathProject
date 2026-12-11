// Tests for ratio-percent fixes board #92. Run: node --test src/topics/ratio-percent/flip.test.mjs
// 1) After "הפוך את השברים" the student goes on with the inverse operation in EqBox; cross-multiplying
//    is not offered any more (EqBox gets cross={false}). 2) The half-coloured pictures by the question are gone (chapter 2, both parts).
// Loads Sulaiman's Topic.jsx code (between BEGIN/END ORIGINAL) with Next's own SWC, like ratio.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import * as C from '../../components/eqbox/eq-core.js';

const require = createRequire(import.meta.url);
const here = fileURLToPath(new URL('.', import.meta.url));
const src = readFileSync(here + 'Topic.jsx', 'utf8');
const mid = src.split('// ===== BEGIN ORIGINAL =====')[1].split('// ===== END ORIGINAL =====')[0];
const names = ['genProportion', 'genPctCalc', 'pqCheckProportion', 'pqFlip', 'pqXDown'];
const swc = require('next/dist/build/swc/index.js');
await swc.loadBindings();
const { code } = await swc.transform(mid + `\n;module.exports={${names.join(',')}};`,
  { jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'classic' } } }, module: { type: 'commonjs' } });
const React = require('react');
const mod = { exports: {} };
new Function('React', 'ReactDOM', 'module', 'exports', 'require', code)(React, {}, mod, mod.exports, require);
const T = mod.exports;
const N = 3000;

// all orders of three numbers and one x in the boxes [tl, bl, tr, br] that the site accepts
function acceptedForms(known, ans) {
  const items = [...known.map(String), 'x'], out = [], seen = new Set();
  const rec = (left, acc) => {
    if (!left.length) { const k = acc.join('|'); if (!seen.has(k)) { seen.add(k); out.push(acc); } return; }
    left.forEach((v, i) => rec([...left.slice(0, i), ...left.slice(i + 1)], [...acc, v]));
  };
  rec(items, []);
  return out.map(p => T.pqCheckProportion(p, known, ans)).filter(r => r.ok).map(r => r.slots);
}
// the same parse as the page's EqBox: cross={false} after a flip, cross on before it
const eqText = s => `${s[0]}/${s[1]}=${s[2]}/${s[3]}`;
const parseFlipped = s => { const r = C.parseEquation(eqText(s), { noRatio: true }); assert.ok(r.ok, eqText(s)); return r.eq; };
const xTerm = eq => [...eq.left, ...eq.right].find(t => C.isTerm(t) && t.p === 1);
const solved = eq => { const g = C.checkGoal(eq); return g && g.kind === 'value' ? C.resultOf(g).value : null; };
const op = (eq, o, k) => C.applyOp(eq, o, C.readOperand(o, String(k)));
// the student's inverse operation on the flipped proportion: × x's denominator, then ÷ what is left
function solveInverse(f) {
  let eq = parseFlipped(f);
  eq = op(eq, '×', f[0] === 'x' ? f[1] : f[3]).eq;
  const x = xTerm(eq);
  if (!(x.c.n === 1 && x.c.d === 1)) eq = op(eq, '÷', x.c.n / x.c.d).eq;
  return solved(eq);
}
// without flipping: "הכפלה בהצלבה" then ÷ the x coefficient
function solveCross(slots) {
  let eq = C.crossMultiply(C.parseEquation(eqText(slots), { keep: true }).eq).eq;
  const x = xTerm(eq);
  if (!(x.c.n === 1 && x.c.d === 1)) eq = op(eq, '÷', x.c.n / x.c.d).eq;
  return solved(eq);
}
// random legal moves: whatever the student does, a "solved" screen can only ever show the true x
function randomMoves(eq, ans, rnd) {
  for (let m = 0; m < 6; m++) {
    const o = ['+', '−', '×', '÷'][Math.floor(rnd() * 4)];
    const r = op(eq, o, 1 + Math.floor(rnd() * 12));
    if (r.err) continue;
    eq = r.eq;
    const s = solved(eq);
    if (s !== null) assert.equal(s, ans, 'a wrong answer can never show as solved');
  }
}
let seed = 92; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);

function checkFlipPath(known, ans) {
  let flips = 0;
  for (const slots of acceptedForms(known, ans)) {
    // cross-multiplying (always offered before flipping) solves every accepted order
    assert.equal(solveCross(slots), ans, 'cross path ' + slots);
    if (!T.pqXDown(slots)) continue;
    flips++;
    const f = T.pqFlip(slots);
    assert.ok(!T.pqXDown(f), 'after flipping x is in a numerator');
    const v = f.map(t => (t === 'x' ? ans : Number(t)));
    assert.equal(v[0] * v[3], v[1] * v[2], 'the flipped proportion is still true');
    const eq = parseFlipped(f);
    assert.equal(solved(eq), null, 'not already solved before the student does anything');
    assert.equal(solveInverse(f), ans, 'inverse operation ' + f.join('|'));
    randomMoves(eq, ans, rnd);
  }
  return flips;
}

test('#92 proportion (2א): flip → inverse operation solves every exercise, never a wrong answer', () => {
  let flips = 0;
  for (let i = 0; i < N; i++) {
    const ex = T.genProportion();
    flips += checkFlipPath([ex.a, ex.b, ex.c], ex.d);
  }
  assert.ok(flips >= N * 2, 'flip path exercised');
});

test('#92 percent (2ב): flip → inverse operation solves every exercise, never a wrong answer', () => {
  let flips = 0;
  for (let i = 0; i < N; i++) {
    const ex = T.genPctCalc();
    const known = ex.type === 0 ? [ex.whole, ex.pct, 100] : ex.type === 1 ? [ex.part, ex.whole, 100] : [ex.part, ex.pct, 100];
    flips += checkFlipPath(known, ex.ans);
  }
  assert.ok(flips >= N * 2, 'flip path exercised');
});

test('#92 hand example: 3/12 = 5/x → flip 12/3 = x/5 → × 5 → x = 20', () => {
  const f = T.pqFlip([3, 12, 5, 'x']);
  assert.deepEqual(f, [12, 3, 'x', 5]);
  assert.equal(solved(op(parseFlipped(f), '×', 5).eq), 20);
});

// the two exercise screens (Ch2 = 2א, Ch4 = 2ב) and their shared solving step PqSolve
const body = name => { const i = mid.indexOf(`function ${name}(`); return mid.slice(i, mid.indexOf('\nfunction ', i + 10)); };

test('#92 no cross-multiplication after a flip (both screens)', () => {
  for (const name of ['Ch2', 'Ch4']) assert.match(body(name), /<PqSolve slots=\{eq\} onSolved=\{setSolved\}\/>/, name);
  const b = body('PqSolve');
  // EqBox offers "הכפלה בהצלבה" only while the fractions are not flipped
  assert.match(b, /<EqBox key=\{eqStr\} equation=\{eqStr\} cross=\{!flipped\}/);
  assert.match(b, /pqEqText\(flipped\?f:slots\)/);
  // the flip offer shows only when x is in a denominator, before flipping, before the first move
  assert.match(b, /\{down&&!flipped&&!started&&<div className="pq-flip">/);
  assert.match(b, /onClick=\{\(\)=>setFlipped\(true\)\}>⇅ הפוך את השברים<\/button>/);
});

test('#92 the half-coloured pictures by the question are gone (2א and 2ב)', () => {
  for (const name of ['Ch2', 'Ch4']) {
    const b = body(name);
    assert.doesNotMatch(b, /vis-wrap|<BarVis|<GlassVis/, name);
    assert.match(b, /className="q-text"/, name + ' still has the question');
  }
});
