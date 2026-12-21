// qtypes ea-7-3-b "שני מלבנים": node --test src/topics/equations-advanced/two-rects.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded, MOVE_SIGN, SIDE_POS, NOT_OUT } from './more-kit.js';
import { makeDeck, CARDS, TEXT, wrong1, line2, check2, solved2, valueAt, check3, solved3, lesson } from './two-rects.js';
import { fx, lintW, pieces } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const holds = (eq, x) => { const [l, r] = eq.replace(/\[\[|\]\]/g, '').split(' = ').map(fx); return Math.abs(l(x) - r(x)) < 1e-9; };

test('3000 cards: the story read back gives x, one option holds at it, messages true', () => {
  const cs = cards(62, 3000), n = cs.length, kinds = {}, pos = [0, 0, 0, 0], seen = new Set();
  for (const it of cs) {
    kinds[it.kind] = (kinds[it.kind] || 0) + 1; seen.add(it.sig);
    const [, d, , k] = pieces(it.text).map(Number); assert.equal(k, it.k);
    const other = /פי/.test(it.text) ? (x) => d * x : /גדול/.test(it.text) ? (x) => x + d : (x) => x - d;
    const sols = []; for (let x = 1; x <= 200; x++) if (other(x) > 0 && x * other(x) === k * x) sols.push(x);
    assert.deepEqual(sols, [it.x], it.text); assert.ok(it.x >= 2 && it.x <= 15 && d >= 2 && k >= 2 && other(it.x) >= 2);
    const ok = it.opts.filter((o) => holds(o.text, it.x)); assert.equal(ok.length, 1); assert.equal(ok[0].key, 'RR');
    assert.equal(it.opts.filter((o) => o.text.includes(` = ${k}x`)).length, 2); assert.equal(new Set(it.opts.map((o) => o.text)).size, 4);
    const left = ok[0].text.split(' = ')[0]; assert.equal(it.opts.filter((o) => o.text.startsWith(left)).length, 2);
    pos[it.opts.findIndex((o) => o.key === 'RR')] += 1;
    for (const o of it.opts) { assert.deepEqual(lintW(o.text), []); if (o.key !== 'RR') assert.deepEqual(lintW(wrong1(it, o.key)), []); }
    // step 2: the solved line = left side - right side of the right option
    const [l, r] = ok[0].text.slice(2, -2).split(' = ').map(fx), q = fx(it.quad); for (const v of [-2, 0, 1, 5]) assert.equal(q(v) + 0, l(v) - r(v) + 0);
    assert.ok(check2(it, [String(it.B)]).ok[0]);
    for (const v of [-it.B, d, -d, k, -k, d + k, 0, k - d, 1, 2.5]) {
      if (v === it.B) continue; const m = check2(it, [String(v)]).msgs; assert.equal(m.length, 1); assert.deepEqual(lintW(m[0]), [], m[0]); assert.ok(m[0].length > 5);
      const own = it.kind === 'LONG' ? d : it.kind === 'SHORT' ? -d : 0;
      if (/מאגף ימין/.test(m[0])) assert.equal(v - k, it.B); if (/מפתיחת/.test(m[0])) assert.equal(v + own, it.B);
      if (m[0] === MOVE_SIGN) assert.ok(v === own + k || v === -it.B);
    }
    // step 3
    assert.ok(check3(it, [String(it.x), '0']).ok.every(Boolean));
    assert.deepEqual(check3(it, ['0', String(it.x)]).msgs, [SIDE_POS]); assert.deepEqual(check3(it, [String(it.x), String(it.x)]).msgs, [NOT_OUT]);
    assert.deepEqual(check3(it, ['0', '0']), { ok: [false, true], msgs: [SIDE_POS] });
    for (const v of [it.x + 1, k, d, -it.x, 1]) for (const i of [0, 1]) {
      if (v === it.x || v === 0) continue; const t = [it.x, 0]; t[i] = v;
      const [m] = check3(it, t.map(String)).msgs; assert.deepEqual(lintW(m), [], m);
      if (/בהצבה/.test(m)) { const p = pieces(m); assert.equal(Number(p[1].replace(/,/g, '')), q(v)); assert.notEqual(q(v), 0); assert.equal(valueAt(it, v), q(v)); } else assert.ok(i === 0 && v <= 0);
    }
    for (const t of [it.text, line2(it), solved2(it), solved3(it), lesson(it), TEXT.gen]) assert.deepEqual(lintW(t), [], t);
    const f = pieces(lesson(it))[0].split(' = ')[0]; for (const v of [-2, 1, 4]) assert.equal(fx(f)(v) + 0, q(v) + 0, f);
  }
  const pc = (v) => Math.round((100 * v) / n);
  console.log(`  ea-7-3-b: ${Object.entries(kinds).map(([k, v]) => `${k} ${pc(v)}%`).join(', ')}; right by place ${pos.map(pc).join('/')}%; cards ${Object.values(CARDS).map((c) => c.length).join('+')}, seen ${seen.size}`);
  for (const p of pos) assert.ok(Math.abs(p / n - 0.25) < 0.04); assert.ok(Math.abs(kinds.LONG / n - 0.4) < 0.02);
});
test('his own card is dealt early', () => {
  for (let s = 1; s < 60; s++) assert.ok(cards(s, 8).some((it) => it.kind === 'LONG' && it.d === 4 && it.k === 6 && it.x === 2 && it.quad === 'x^2 - 2x'));
});
