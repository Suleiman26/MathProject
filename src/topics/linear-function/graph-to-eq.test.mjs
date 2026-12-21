/* qtypes lf-6-3-a: node --test src/topics/linear-function/graph-to-eq.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, deck, FIXED, TEXT, MSG2, check1, solved1, check2, solved2, eqText, dots } from './graph-to-eq.js';
import { drawable } from './more-kit.js';
import { seeded, N, good, eq, pct, deckOk, lineFromText } from './lf3-testkit.mjs';

const w = (m, b) => `${m}x${b < 0 ? '' : '+'}${b}`;
test('cards: dots on the line and inside the window, shares of slopes', () => {
  const r = seeded(17); let one = 0, half = 0; const eqs = {};
  for (let t = 0; t < N; t++) {
    const it = make(r);
    eq(it.m * it.x + it.b, it.y);
    assert.ok(Number.isInteger(it.y) && it.y !== 0 && Math.abs(it.y) <= 7 && it.b && Math.abs(it.b) !== Math.abs(it.m) && drawable(it.m, it.b));
    if (Math.abs(it.m) === 1) one++; if (it.m % 1) half++;
    eqs[eqText(it)] = (eqs[eqText(it)] || 0) + 1;
    good(solved1(it), solved2(it), eqText(it)); assert.equal(dots(it).length, 2);
    const [dy, dx] = solved2(it)[0].match(/הוא \[\[(-?\d+)\]\]/g).map((s) => +s.match(/-?\d+/)[0]); assert.ok(dx > 0); eq(dy / dx, it.m);
    for (const f of solved2(it).join().match(/\{[^}]*\}/g) || []) assert.ok(f === '{1|2}' || f === '{x|2}', f);
    const l = lineFromText(eqText(it).replace(/\{1\|2\}x/, '0.5x')); eq(l.m, it.m); eq(l.b, it.b);
  }
  console.log(`±1 ${pct(one, N).toFixed(1)}%, ±1/2 ${pct(half, N).toFixed(1)}%, best constant equation ${pct(Math.max(...Object.values(eqs)), N).toFixed(1)}%`);
  assert.ok(pct(one, N) <= 25 && Math.abs(pct(half, N) - 20) < 3 && pct(Math.max(...Object.values(eqs)), N) < 5);
  deckOk(deck, FIXED, seeded); good(Object.values(TEXT), Object.values(MSG2));
});
test('step 1: every message true', () => {
  const r = seeded(23);
  for (let t = 0; t < N; t++) {
    const it = make(r);
    assert.deepEqual(check1(it, [`${it.b}`]).ok, [true]);
    for (const v of [-it.b, -it.b / it.m, 0, it.b + 1]) {
      if (Math.abs(v - it.b) < 1e-9) continue;
      const x = check1(it, [String(v)]); assert.deepEqual(x.ok, [false]); good(x.msgs);
      if (/ציר ה-\[\[x\]\]$/.test(x.msgs[0])) assert.ok(Math.abs(it.m * v + it.b) < 1e-5);
      assert.ok(!x.msgs[0].includes(`= ${it.b}]]`));
    }
  }
});
test('step 2: every way of writing it is right, every slip gets its own true line', () => {
  const r = seeded(29); const hit = {};
  for (let t = 0; t < N; t++) {
    const it = make(r), { m, b } = it;
    const forms = [w(m, b), `${b}${m < 0 ? '' : '+'}${m}x`, `y=${w(m, b)}`, `y = ${b} + (${m})*x`];
    if (m === 0.5) forms.push(`1/2x+(${b})`, `x/2+(${b})`, `(1/2)x+(${b})`); if (m === -0.5) forms.push(`-1/2x+(${b})`, `-x/2+(${b})`);
    if (m === 1) forms.push(`x+(${b})`); if (m === -1) forms.push(`-x+(${b})`);
    for (const f of forms) assert.deepEqual(check2(it, f), { ok: true }, f);
    assert.ok(check2(it, '').empty); assert.ok(check2(it, `${b}`).note && check2(it, 'x²').note);
    const wrong = [w(b, m), w(-m, b), `x/(${m})+(${b})`, w(m * Math.abs(it.x), b), w(m, -b), w(m + 1, b), w(m + 2, b + 1), w(7, -9), `x/3+(${b})`, 'x*x'];
    for (const f of wrong) {
      const x = check2(it, f); if (x.ok || x.note) continue;
      good(x.msg); hit[x.why] = (hit[x.why] || 0) + 1;
      const g = /x = (-?\d+)\]\] מקבלים \[\[y = (-?[\d.]+)\]\], ובגרף \[\[y = (-?[\d.]+)/.exec(x.msg);
      if (g) { eq(m * g[1] + b, Number(g[3])); assert.notEqual(g[2], g[3]); }
      assert.ok(!x.msg.includes(eqText(it)));
    }
    if (it.m % 1 && Math.abs(it.x) === 4) assert.ok(['value', 'generic'].includes(check2(it, `x/(${m})+(${b})`).why));
  }
  console.log(JSON.stringify(hit));
  for (const k of ['swap', 'sign', 'flip', 'nodiv', 'num', 'value']) assert.ok(hit[k] > 300, k);
});
