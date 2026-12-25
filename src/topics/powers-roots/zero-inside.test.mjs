// node --test src/topics/powers-roots/zero-inside.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, KINDS, TEXT, solvedLine, check, checkPows, checkMul, checkLast, powHint, stepsOf, lesson, makeDeck } from './zero-inside.js';
import { evaluate, eqQ, toQ, cleanText, seeded } from './pow-eval.mjs';

const swap0 = (q, to) => q.replace(/(\([^)]*\)|\d+)\^0/g, (m, b) => (to === 'base' ? b : '0'));
/** the pieces of a hint with "=" are true */
const mathTrue = (t) => { for (const [, e] of t.matchAll(/\[\[([^\]]*)\]\]/g)) { const p = e.replace(/\u00a0/g, ' ').split(' = '); for (const x of p.slice(1)) assert.ok(eqQ(evaluate(p[0], {}), evaluate(x, {})), e); } };

test('the SHOWN question and every chain piece equal the stored value (BigInt); the 0 / base readings are right too', () => {
  for (const it of ITEMS) {
    const want = toQ(it.val);
    assert.ok(eqQ(evaluate(it.q, {}), want), it.q);
    for (const p of solvedLine(it).split(' = ')) assert.ok(eqQ(evaluate(p, {}), want), p);
    assert.ok(eqQ(evaluate(swap0(it.q, 'zero'), {}), toQ(it.zero)), `zero ${it.q}`);
    assert.ok(eqQ(evaluate(swap0(it.q, 'base'), {}), toQ(it.base)), `base ${it.q}`);
    assert.notEqual(it.zero, it.val); assert.notEqual(it.base, it.val); assert.notEqual(it.zero, it.base);
    assert.equal((it.q.match(/\^0/g) || []).length, 1);
    assert.ok(Math.abs(it.val) <= 9999 && Math.abs(it.base) <= 9999);
  }
});

test('the steps: every row of every item, read from the SHOWN math, has exactly the checked answer', () => {
  for (const it of ITEMS) {
    const steps = stepsOf(it);
    assert.equal(steps.length, it.kind === 'M' || it.kind === 'A' ? 3 : 2, it.q);
    for (const st of steps) {
      const rows = st.rows || [st.row];
      // the one whole number that makes each shown row true (the rows are linear in the box)
      const ans = rows.map((row) => {
        const text = (x) => row.map((p) => (p.t === 'm' ? p.s : x < 0 ? `(${x})` : String(x))).join(' ');
        const hits = [];
        for (let x = -20; x <= 1000 && !hits.length; x++) { const [l, r] = text(x).split(' = '); if (eqQ(evaluate(l, {}), evaluate(r, {}))) hits.push(x); }
        assert.equal(hits.length, 1, text('?'));
        return String(hits[0]);
      });
      assert.deepEqual(st.check(ans), { ok: true }, `${it.q}: ${ans}`);
      for (const line of [].concat(st.solved)) { const p = line.split(' = '); for (const x of p) assert.ok(eqQ(evaluate(x, {}), evaluate(p[0], {})), line); }
      // off by one in each box: a counted mistake that marks that box
      ans.forEach((a, i) => {
        const v = ans.slice(); v[i] = String(Number(a) + 1);
        const r = st.check(v);
        assert.ok(r.msg, `${it.q} ${v}`); cleanText(assert, r.msg);
        if (rows.length > 1) assert.deepEqual(r.bad, [i]);
      });
    }
    // together the steps use every power once and end in the value of the whole exercise
    assert.equal(steps[0].solved.length, (it.q.match(/\^/g) || []).length);
    assert.ok(steps[steps.length - 1].solved.endsWith(` = ${it.val}`));
  }
});

test('hints on one power: true, clean, and never the answer', () => {
  for (const it of ITEMS) for (const p of it.pows) for (const x of [0, p.num, -1, p.num * p.n, 77, -p.val]) {
    if (x === p.val) continue;
    const h = powHint(p, x);
    cleanText(assert, h); mathTrue(h);
    assert.ok(!h.replace(/\u00a0/g, ' ').includes(`${p.s} = ${p.val}]]`), h);
    if (p.n === 0) assert.ok(h.includes('מספר חלקי עצמו') && !/שווה 1|= 1\]/.test(h), h);
  }
});

test('the product and last steps: own hints for the known slips, true and clean', () => {
  for (const it of ITEMS) {
    if (it.mul) {
      if (it.val !== 0) assert.match(checkMul(it, [String(it.val)]).msg, /בשלב הבא/);
      if (it.kind === 'A') assert.match(checkMul(it, [String((it.k + 1) * it.bn)]).msg, /כפל קודם לחיבור/);
      assert.match(checkMul(it, ['0']).msg, /לא ב-0/);
      for (const x of [it.val, 0, it.bn + 1, it.bn + 50]) if (x !== it.bn) { const t = checkMul(it, [String(x)]).msg; cleanText(assert, t); mathTrue(t); }
    }
    for (const x of [it.zero, it.base, it.val + 1, -it.val, 0, 999]) if (x !== it.val) { const t = checkLast(it, [String(x)]).msg; cleanText(assert, t); mathTrue(t); assert.ok(!t.includes(`= ${it.val}`)); }
    if (it.kind === 'M' || it.minus) { const [a, b] = it.last.split(' - ').map(Number); assert.match(checkLast(it, [String(a + b)]).msg, /מחסרים, לא מחברים/); if (a !== b) assert.match(checkLast(it, [String(b - a)]).msg, /הסימן/); }
  }
});

test('empty and unreadable boxes are never a mistake', () => {
  for (const it of ITEMS) {
    const n = it.pows.length;
    assert.ok(checkPows(it, []).empty);
    if (n > 1) assert.ok(checkPows(it, ['1']).note);
    assert.ok(checkPows(it, Array(n).fill('x')).note);
    assert.ok(checkLast(it, ['']).empty); assert.ok(checkLast(it, ['2.5']).note); assert.ok(check(it, ['2.5']).note); assert.ok(check(it, ['']).empty);
  }
});

test('the result at once: right ok; 0-reading, base-reading, −1 and others each with their own hint', () => {
  for (const it of ITEMS) {
    assert.deepEqual(check(it, [String(it.val)]), { ok: true });
    assert.deepEqual(check(it, [` ${it.val} `]), { ok: true });
    const other = [it.val + 1, it.val - 1, it.val + 2, it.val + 3].find((x) => ![it.zero, it.base, it.neg1].includes(x));
    const m0 = check(it, [String(it.zero)]).msg, mb = check(it, [String(it.base)]).msg, mo = check(it, [String(other)]).msg;
    assert.match(m0, /הוא לא 0/); assert.match(mb, /המעריך הוא 0/); assert.equal(new Set([m0, mb, mo]).size, 3);
    for (const s of [m0, mb, mo, solvedLine(it), lesson(it)]) cleanText(assert, s);
    if (it.kind === 'N') { assert.ok(![it.val, it.zero, it.base].includes(it.neg1)); assert.match(check(it, [String(it.neg1)]).msg, /לא שלילי/); }
  }
});

test('deck: every kind about a fifth, no item twice within 10, both ways on every card', () => {
  const d = makeDeck(seeded(7)); const N = 5000; const k = {}; const last = [];
  for (let i = 0; i < N; i++) {
    const c = d(); const { it } = c;
    k[it.kind] = (k[it.kind] || 0) + 1; assert.ok(!last.includes(it)); last.push(it); if (last.length > 10) last.shift();
    assert.equal(c.alt.steps.length, 1);
  }
  for (const x of KINDS) assert.ok(Math.abs(k[x] / N - 0.2) < 0.03, x);
  for (const t of Object.values(TEXT)) if (typeof t === 'string') cleanText(assert, t);
});
