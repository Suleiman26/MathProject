// node --test src/topics/equation-solver/dataPlan.test.mjs   (qtypes es-5-2-c "חבילת הגלישה")
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeR, seeded } from '../new/core.js';
import { make, deck, FIRST, checkEq, checkX, KINDS, ASK, ASK2, LABELS } from './dataPlan.js';

const R = makeR(seeded(5252));
const close = (u, v) => Math.abs(u - v) < 1e-9;
const dec1 = (v) => close(v * 10, Math.round(v * 10));

test('stories are consistent; the model equation and its forms are accepted', () => {
  const kinds = {};
  for (let i = 0; i < 5000; i++) {
    const ex = make(R);
    kinds[ex.kind] = (kinds[ex.kind] || 0) + 1;
    const { P, U, r, x0, L, T, W } = ex;
    assert.ok(Number.isInteger(x0) && x0 >= 2 && x0 <= 20);
    assert.ok(close(W, U + r * x0) && W <= P);
    if (ex.kind === 'left') assert.ok(L >= 1 && close(P - W, L));
    if (ex.kind === 'out') assert.ok(close(W, P) && Number.isInteger(U));
    if (ex.kind === 'total') assert.ok(close(W, T) && T < P);
    for (const v of [P, U, r, L ?? 0, T ?? 0, W]) assert.ok(dec1(v), `${v} in ${ex.key}`);
    assert.ok(checkEq(ex.eq, ex).ok, ex.eq);
    assert.ok(checkEq(`${ex.r}x + ${ex.U} = ${ex.target}`, ex).ok);
    if (ex.kind === 'left') assert.ok(checkEq(`${P} - ${U} - ${r}*x = ${L}`, ex).ok);
    assert.ok(checkX(String(x0), ex).ok); assert.ok(checkX(`x = ${x0}`, ex).ok);
  }
  for (const k of Object.keys(KINDS)) assert.ok(kinds[k] > 800, JSON.stringify(kinds));
});

test('traps get their own message; wrong never passes', () => {
  for (let i = 0; i < 3000; i++) {
    const ex = make(R);
    const { U, r, target, L, x0 } = ex;
    const noU = checkEq(`${r}x = ${target}`, ex);
    assert.ok(!noU.ok && /כבר/.test(noU.msg), noU.msg);
    if (ex.kind === 'left') {
      const asUsed = checkEq(`${U} + ${r}x = ${L}`, ex);
      assert.ok(!asUsed.ok && /מה שנשאר/.test(asUsed.msg), `${ex.key} ${asUsed.msg}`);
    }
    assert.ok(checkEq(`x = ${x0}`, ex).format);
    assert.ok(checkEq('5 = 5', ex).format);
    const all = checkEq(`${r}x + ${U} = ${U} + ${r}x`, ex);
    assert.ok(!all.ok && /לכל/.test(all.msg));
    for (const v of [x0 + 1, x0 - 1, x0 + 0.5]) assert.ok(!checkX(String(v), ex).ok);
    assert.ok(checkX('abc', ex).format); assert.ok(checkX('', ex).format);
  }
});

test('the first exercise is the idea example; no repeats within 10', () => {
  const f = FIRST();
  assert.equal(f.eq, '4 + 1.5x = 13');
  assert.ok(checkEq('4 + 1.5x = 13', f).ok);
  assert.ok(checkEq('20 - 4 - 1.5x = 7', f).ok);
  const d = deck(seeded(7)); const keys = [];
  for (let i = 0; i < 300; i++) keys.push(d().key);
  assert.equal(keys[0], f.key);
  for (let i = 1; i < keys.length; i++) assert.ok(!keys.slice(Math.max(0, i - 10), i).includes(keys[i]));
});

test('texts: no full stop right after math', () => {
  const all = [ASK, ASK2, ...Object.values(LABELS)];
  for (let i = 0; i < 400; i++) {
    const ex = make(R);
    all.push(...ex.story, ex.ask1, ...ex.steps, ex.win, checkX(String(ex.x0 + 1), ex).msg, checkEq(`${ex.r}x = ${ex.target}`, ex).msg, checkEq('2x = 1', ex).msg);
  }
  for (const s of all) assert.ok(!/\]\]\./.test(s), s);
});
