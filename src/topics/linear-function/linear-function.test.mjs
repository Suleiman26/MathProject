/* linear-function tests (improve2 2026-12-11): node --test src/topics/linear-function/linear-function.test.mjs
   - the answer checkers, pulled out of Topic.jsx by name (the real code, no copies)
   - label placement of the "try it" graphs (LinePlay.jsx): nothing on a line, an axis number or another label */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const DIR = new URL('./', import.meta.url).pathname;
const jsx = (code) => ts.transpileModule(code, { compilerOptions: { jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext } }).outputText;

/* ── Topic.jsx pieces, by name ── */
const SRC = readFileSync(DIR + 'Topic.jsx', 'utf8');
function block(src, head) {
  const i = src.indexOf(head); if (i < 0) throw new Error('not found: ' + head);
  let d = 0; const j = src.indexOf('{', src.indexOf(')', i));
  for (let k = j; k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}' && --d === 0) return src.slice(i, k + 1); }
  throw new Error('unbalanced ' + head);
}
const fn = (name) => block(SRC, `function ${name}(`);
const h = new Function('React', jsx(`
  const M=()=>null, Frac=()=>null;
  ${['fmtN', 'inSub', 'rqGcd', 'rqSimpFrac', 'parseDeltaInput', 'parseSlopeInput', 'mbHint', 'mbInputHint'].map(fn).join('\n')}
  // SlopeWork's check(), run on one set of typed values → 'ok' | 'err'
  function slope(A,B,mN,mD,vals){
    let out='?'; const setFb=(f)=>{out=f.type;}; const onSolved=null, okMsg='ok', sub=()=>null, calc=()=>null;
    ${block(block(SRC, 'function SlopeWork('), 'function check(')}
    check(); return out;
  }
  return {parseDeltaInput,parseSlopeInput,mbHint,mbInputHint,slope};`))({ createElement: () => ({}), Fragment: null });

test('Δ inputs: numbers, "+3" and a subtraction written like the page writes it', () => {
  const P = h.parseDeltaInput;
  for (const [s, v] of [['6', 6], ['-6', -6], ['−6', -6], ['+6', 6], ['5-2', 3], ['5 − 2', 3], ['5-(-1)', 6], ['5 − (−1)', 6], ['(-2)-(-5)', 3], ['-2--5', 3], ['(4)', 4]])
    assert.equal(P(s), v, s);
  for (const s of ['', 'x', '5-', '(5', '5-(1', '2.5', '5+1', '½']) assert.ok(Number.isNaN(P(s)), s);
});
test('slope input: whole, decimal, comma, fraction; never text', () => {
  const P = h.parseSlopeInput;
  for (const [s, v] of [['2', 2], ['-1.5', -1.5], ['1,5', 1.5], ['+2', 2], ['3/2', 1.5], ['-6/4', -1.5], ['6/-4', -1.5], ['.5', 0.5]]) assert.equal(P(s), v, s);
  for (const s of ['x', '2x', '½', '3/0', '', '-', '1.5.2']) assert.ok(Number.isNaN(P(s)), s);
});
test('SlopeWork: a slope that is not a number is never accepted (was: "x", "½", "2x" counted as right)', () => {
  const A = { x: -2, y: -1 }, B = { x: 2, y: 5 };
  for (const m of ['x', '½', '1.5x', 'abc']) assert.equal(h.slope(A, B, 3, 2, { dy: '6', dx: '4', m }), 'err', m);
  for (const [dy, dx, m] of [['6', '4', '1.5'], ['6', '4', '3/2'], ['-6', '-4', '6/4'], ['5-(-1)', '2-(-2)', '1,5'], ['−1−5', '−2−2', '1.5']])
    assert.equal(h.slope(A, B, 3, 2, { dy, dx, m }), 'ok', `${dy} / ${dx} = ${m}`);
  for (const [dy, dx, m] of [['6', '-4', '-1.5'], ['4', '6', '1.5'], ['6', '4', '2']]) assert.equal(h.slope(A, B, 3, 2, { dy, dx, m }), 'err', `${dy} / ${dx} = ${m}`);
});
test('m / b boxes: "2x" in m and a point in b get a reason, real numbers do not', () => {
  assert.ok(h.mbInputHint({ m: '2x', b: '3' }));
  assert.ok(h.mbInputHint({ m: '−x', b: '3' }));
  assert.ok(h.mbInputHint({ m: '2', b: '(0, −3)' }));
  assert.ok(h.mbInputHint({ m: '2', b: '0,-3' }));
  assert.ok(h.mbInputHint({ m: '2', b: '3x' }));
  for (const [m, b] of [['2', '3'], ['-1', '-6'], ['1.5', '0'], ['+2', '+3']]) assert.equal(h.mbInputHint({ m, b }), null, `${m}, ${b}`);
  assert.ok(/החלפתם/.test(h.mbHint(3, 2, 2, 3)));
  assert.equal(h.mbHint(2, 3, 2, 3), null);
});

/* ── LinePlay.jsx label placement ── */
const LP = jsx(readFileSync(DIR + 'LinePlay.jsx', 'utf8').replace(/^import React.*$/m,
  'const React={createElement:()=>null}; const useEffect=()=>{}, useRef=()=>({}), useState=(v)=>[v,()=>{}];'));
const lp = await import('data:text/javascript;base64,' + Buffer.from(LP).toString('base64'));
const CELL = 21.25, PAD = 30;
const toSvg = (x, y) => [PAD + (x + 8) * CELL, PAD + (8 - y) * CELL];
const START = lp.__test.START;

test('ch.4 play: at its start nothing touches (A, B, Δx, Δy)', () => {
  const L = lp.slopeLayout(toSvg, START.A, START.B);
  assert.equal(L.clash + L.onAxis, 0, JSON.stringify(L.at));
});
test('ch.4 play: every A / B position — when A and B are apart, labels stay clear', () => {
  // close points (Δx < 3 or Δy < 2) leave no room for four labels; they are counted, not judged
  let n = 0, bad = 0, axn = 0, far = 0, farBad = 0;
  for (let ax = -7; ax <= 7; ax++) for (let ay = -7; ay <= 7; ay++) for (let bx = -7; bx <= 7; bx++) for (let by = -7; by <= 7; by++) {
    if (ax === bx) continue; n++;
    const L = lp.slopeLayout(toSvg, { x: ax, y: ay }, { x: bx, y: by });
    const isFar = Math.abs(ax - bx) >= 3 && Math.abs(ay - by) >= 2;
    if (L.clash > 0) bad++; else if (L.onAxis > 0) axn++;
    if (isFar) { far++; if (L.clash > 0) farBad++; }
  }
  console.log(`  ch.4: a label on a line / label / point in ${(100 * bad / n).toFixed(1)} % of all positions, ${(100 * farBad / far).toFixed(1)} % of far-apart ones; only over an axis band: ${(100 * axn / n).toFixed(1)} %`);
  assert.ok(farBad / far < 0.05, `${farBad} of ${far}`);
});
test('ch.6 play: every (m, b) — "1", m and (0, b) never sit on a line, a point or each other', () => {
  const { stairPlan, placeLabel, axisBoxes, AROUND } = lp.__test;
  const bad = [], onAx = [], split = [];
  for (let m = -4; m <= 4; m++) for (let b = -6; b <= 6; b++) {
    if (b + 2 * m > 8 || b + 2 * m < -8) continue;
    const [bx, by] = toSvg(0, b), [mx, my] = toSvg(2, b + 2 * m);
    const hc = [[bx, by, 15], [mx, my, 15]];
    const st = stairPlan(toSvg, m, b, hc);
    const bAt = placeLabel(bx, by, `(0, ${b})`, AROUND, { segs: st.segs, boxes: st.boxes, circles: hc, soft: axisBoxes(toSvg) });
    if (st.one.hit + (st.mm ? st.mm.hit : 0) + bAt.hit) bad.push(`m=${m} b=${b}`);
    else if (st.one.soft + (st.mm ? st.mm.soft : 0) + bAt.soft) onAx.push(`m=${m} b=${b}`);
  }
  console.log(`  ch.6: label on a line / point / label: ${bad.length}; only over an axis band: ${onAx.length}`, bad.join(' '));
  assert.equal(bad.length, 0, bad.join(' '));
});
