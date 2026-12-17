/* qtypes es-5-2-b "גילים: עכשיו ובעוד כמה שנים": node --test src/topics/equation-solver/ages.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { deck, checkTable, checkEq, checkX, PAIRS } from './ages.js';

function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const N = 5000;
const all = (() => { const d = deck(rng(11)); return Array.from({ length: N }, () => d()); })();

// "40 + x = 3(10 + x)" read with a tiny evaluator of its own (no shared parser): both sides at x
function side(s, x) {
  // only what build() writes: numbers, x, + -, k(…), (…), "kx"
  const t = s.replace(/(\d)x/g, '$1*x').replace(/(\d)\(/g, '$1*(').replace(/x/g, `(${x})`).replace(/·/g, '*');
  if (!/^[\d\s+\-*().]+$/.test(t)) throw new Error('unexpected ' + s);
  return Function(`return (${t});`)();
}
const holds = (eq, x) => { const [l, r] = eq.split('='); return Math.abs(side(l, x) - side(r, x)) < 1e-9; };

test('the story numbers fit the relation at the answer; ages whole, positive and in range', () => {
  for (const e of all) {
    const { A, B, k, x0, N: S, kind, pair } = e;
    const P = PAIRS[pair];
    assert.ok(Number.isInteger(A) && Number.isInteger(B) && Number.isInteger(x0), e.key);
    assert.ok(B >= 2 && A > B && A <= P.maxA, e.key);
    assert.ok(A - B >= P.D[0] && A - B <= P.D[1], e.key);
    assert.ok(x0 >= 1 && x0 <= 12, e.key);
    if (kind === 'fut') assert.equal(A + x0, k * (B + x0), e.key);
    if (kind === 'past') { assert.equal(A - x0, k * (B - x0), e.key); assert.ok(B - x0 >= 1, e.key); }
    if (kind === 'sum') assert.equal(A + x0 + B + x0, S, e.key);
    assert.ok(holds(e.eq, x0), e.eq);
    assert.deepEqual(e.ages, kind === 'past' ? [A - x0, B - x0] : [A + x0, B + x0]);
  }
});

test('kinds and pairs all appear', () => {
  for (const k of ['fut', 'past', 'sum']) assert.ok(all.filter((e) => e.kind === k).length > N * 0.15, k);
  for (const p of Object.keys(PAIRS)) assert.ok(all.filter((e) => e.pair === p).length > N * 0.1, p);
});

test('every solution line is a true equation at the answer', () => {
  for (const e of all.slice(0, 1500)) {
    for (const st of e.steps.slice(1)) {
      const m = st.match(/.*\[\[(.*?)\]\]$/);
      assert.ok(m, st);
      if (!m[1].includes('=')) continue;
      assert.ok(holds(m[1], e.x0), `${e.key}: ${m[1]}`);
    }
    assert.ok(e.steps[e.steps.length - 1].includes(`x = ${e.x0}`) || e.steps[e.steps.length - 1].includes(`x = ${e.x0}]]`), e.steps.join(' | '));
  }
});

test('the table: right forms pass, traps and the other person fail with their own message', () => {
  for (const e of all.slice(0, 800)) {
    const [A, B] = [e.A, e.B];
    const op = e.kind === 'past' ? '-' : '+';
    assert.ok(checkTable([`${A}${op}x`, `${B}${op}x`], e).ok, e.key);
    assert.ok(checkTable([`x ${op} ${A}`.replace('x - ', '-x + '), `(${B} ${op} x)`], e).ok, e.key);
    const wrong = e.kind === 'past' ? `${A}+x` : `${A}-x`;
    const r1 = checkTable([wrong, `${B}${op}x`], e);
    assert.ok(!r1.ok && !r1.format && r1.at === 0 && r1.cells[1] === true, e.key);
    const r2 = checkTable([`${A}x`, `${B}${op}x`], e);
    assert.ok(!r2.ok && /כופלים/.test(r2.msg), r2.msg);
    const r3 = checkTable([`${A}${op}x`, `${A}${op}x`], e);
    assert.ok(!r3.ok && r3.at === 1 && /זה הביטוי של/.test(r3.msg), r3.msg);
    const r4 = checkTable([`${A}${op}x`, ''], e);
    assert.ok(!r4.ok && r4.format, 'empty');
    const r5 = checkTable([`${A}${op}x`, `${e.ages[1]}`], e);
    assert.ok(!r5.ok && r5.format !== true, 'a number is a try');
  }
});

test('the equation: the right one and equivalent forms pass; traps get their own message', () => {
  for (const e of all.slice(0, 1500)) {
    const { A, B, k, N: S, kind } = e;
    assert.ok(checkEq(e.eq, e).ok, e.eq);
    if (kind === 'sum') {
      assert.ok(checkEq(`2x + ${A + B} = ${S}`, e).ok);
      const r = checkEq(`${A} + ${B} + x = ${S}`, e);
      assert.ok(!r.ok && /שניהם מתבגרים/.test(r.msg), r.msg);
      continue;
    }
    const op = kind === 'past' ? '-' : '+';
    assert.ok(checkEq(`${k}(${B} ${op} x) = ${A} ${op} x`, e).ok);
    // missing parentheses: k·B ± x
    const r1 = checkEq(`${A} ${op} x = ${k}*${B} ${op} x`, e);
    assert.ok(!r1.ok && /סוגריים/.test(r1.msg), `${e.key} ${r1.msg}`);
    // swapped
    const r2 = checkEq(`${k}(${A} ${op} x) = ${B} ${op} x`, e);
    assert.ok(!r2.ok && /כופל את הגיל/.test(r2.msg), `${e.key} ${r2.msg}`);
    // the younger one does not age
    const r3 = checkEq(`${A} ${op} x = ${k}*${B}`, e);
    assert.ok(!r3.ok && /בסוגריים/.test(r3.msg), `${e.key} ${r3.msg}`);
    // the time the other way
    const other = kind === 'past' ? '+' : '-';
    const r4 = checkEq(`${A} ${other} x = ${k}(${B} ${other} x)`, e);
    assert.ok(!r4.ok, e.key);
  }
  const e = all[0];
  assert.ok(checkEq('x = 5', e).format);
  assert.ok(checkEq('40 = 30', e).format);
  assert.ok(checkEq('3x + ', e).format);
});

test('x: the answer passes; an age gets its own message; other numbers are substituted', () => {
  for (const e of all.slice(0, 1500)) {
    assert.ok(checkX(String(e.x0), e).ok);
    assert.ok(checkX(`x = ${e.x0}`, e).ok);
    const a = checkX(String(e.ages[0]), e);
    if (e.ages[0] !== e.x0) assert.ok(!a.ok && /הגיל של/.test(a.msg), a.msg);
    const w = checkX(String(e.x0 + 1 === e.ages[0] || e.x0 + 1 === e.ages[1] ? e.x0 + 2 : e.x0 + 1), e);
    assert.ok(!w.ok && /נציב/.test(w.msg), w.msg);
    assert.ok(checkX('abc', e).format);
  }
});

test('texts are clean', () => {
  for (const e of all) {
    for (const t of [...e.story, e.ask1, e.ask2, e.ask3, ...e.steps, e.win, ...e.parts.flatMap((p) => p.traps.map((x) => x[1]))]) {
      assert.ok(!/undefined|NaN|null/.test(t), t);
      assert.ok(!/ {2}/.test(t), t);
      assert.equal((t.match(/\[\[/g) || []).length, (t.match(/\]\]/g) || []).length, t);
      assert.ok(!/\]\]\. \[\[/.test(t), t);
    }
  }
});

test('no same story within 10', () => {
  for (let i = 1; i < all.length; i++) for (let j = Math.max(0, i - 10); j < i; j++) assert.notEqual(all[i].key, all[j].key);
});
