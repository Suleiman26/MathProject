// qtypes qs-6-1-b "קודם המשוואה": node --test src/topics/quadratic-solver/types/first-equation.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, wrong1, why1, check2, solved2, opts3, right3, why3, wrong3, lesson } from './first-equation.js';
import { deal, okText, fx, pieces, nums, scan, share, near, noRepeat, keysUnique, fixedDealt, srt, sidesOf, pct } from './qs-testkit.mjs';

const cs = deal(makeDeck, 61, 4000);
/* the story read back: does the pair (small, big) fit it? */
function fits(it, p, q) {
  const n = pieces(it.text).map(Number), N = n[n.length - 1], d = /עוקבים/.test(it.text) ? 1 : n[0];
  if (q - p !== d || (/חיוביים/.test(it.text) && p <= 0)) return false;
  return /המכפלה/.test(it.text) ? p * q === N : p * p + q * q === N;
}
test('the story alone decides the equation, the roots and step 3; one right option each', () => {
  for (const it of cs) {
    const right = it.opts.filter((o) => { const [L, R] = sidesOf(pieces(o.text)[0]); return L(it.s) === R(0); });
    assert.equal(right.length, 1, it.text); assert.equal(right[0].key, it.kind); assert.equal(it.opts.length, 4);
    assert.deepEqual(scan(pieces(right[0].text)[0]), srt(it.roots)); assert.ok(it.N <= 200);
    for (const o of it.opts) if (o.key !== it.kind) for (const x of it.roots) { const [L, R] = sidesOf(pieces(o.text)[0]); assert.notEqual(L(x), R(0)); }
    const all = []; for (let p = -60; p <= 60; p++) for (const d of [it.d]) if (fits(it, p, p + d)) all.push([p, p + d]);
    const pairs = (t) => { const n = pieces(t).map(Number); return n.length === 2 ? [[n[0], n[1]]] : [[n[0], n[1]], [n[2], n[3]]]; };
    const good = opts3(it).filter((o) => { const ps = pairs(o.text); return ps.length === all.length && ps.every(([p, q]) => fits(it, p, q)); });
    assert.equal(good.length, 1, it.text); assert.equal(good[0].key, right3(it));
    assert.ok(check2(it, it.roots.map(String)).ok.every(Boolean));
    for (const t of [it.text, it.mark, solved2(it), ...it.opts.map((o) => o.text), ...opts3(it).map((o) => o.text)]) okText(t);
    for (const t of [why1(it), why3(it), lesson(it), ...it.opts.filter((o) => o.key !== it.kind).map((o) => wrong1(it, o.key)), ...opts3(it).filter((o) => o.key !== right3(it)).map((o) => wrong3(it, o.key))]) okText(t, true);
    if (!it.pos) { const n = pieces(wrong3(it, 'OFF')).filter((p) => p !== 'x').map(Number); assert.ok(n.includes(-(it.s + it.d)) && n.includes(-it.s)); }
  }
  near(share(cs, (c) => c.kind === 'PROD'), 0.5); near(share(cs, (c) => c.pos), 0.5); near(share(cs, (c) => c.pos && c.kind === 'PROD'), 0.25);
  noRepeat(cs); keysUnique(cs); fixedDealt(makeDeck, (c) => c.kind === 'PROD' && c.N === 72 && c.d === 1 && !c.pos);
  const pos = [0, 1, 2, 3].map((k) => share(cs, (c) => c.opts[k].key === c.kind));
  console.log(`  qs-6-1-b step 1: blind by place ${pos.map(pct).join(' ')}, "always the product" ${pct(share(cs, (c) => c.kind === 'PROD'))}; step 3 blind 50%`);
  pos.forEach((p) => near(p, 0.25, 0.04));
});
test('step 2 messages', () => {
  for (const it of cs.slice(0, 800)) {
    const L = fx(it.left);
    for (let v = -20; v <= 20; v++) if (!it.roots.includes(v)) {
      const t = check2(it, [String(v), String(it.roots[1])]).msgs[0]; okText(t, true);
      if (/הגדול/.test(t)) assert.ok(L(v - it.d) === it.N, t); else assert.deepEqual(nums(t), [v, L(v) + 0, it.N]);
    }
  }
});
