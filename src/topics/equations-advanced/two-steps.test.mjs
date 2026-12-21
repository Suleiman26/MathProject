// qtypes ea-4-2-d "שני צעדים": node --test src/topics/equations-advanced/two-steps.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded, gcd } from './more-kit.js';
import { makeDeck, TEXT, ways1, verdict1, line2, check2, solved2, check3, solved3, lesson } from './two-steps.js';
import { fx, lint, lintW, pieces } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const kindRow = (it) => ways1(it).map(({ key }) => { const v = verdict1(it, key); return v.best ? 'best' : v.also ? 'also' : 'no'; }).join(' ');

test('3000 cards from the SHOWN equation: the handy step, steps 2 and 3, every message true', () => {
  const cs = cards(71, 3000), n = cs.length, c = { DIV: 0, trap: 0, MUL: 0, xc: 0 }, seen = new Set(); let last = '';
  for (const it of cs) {
    assert.notEqual(it.sig, last); last = it.sig; seen.add(it.sig); c[it.kind] += 1;
    const [L, R] = it.eq.split(' = ').map(fx); assert.ok(Number.isInteger(it.x) && it.x !== 0 && Math.abs(it.x) <= 12); assert.ok(Math.abs(L(it.x) - R(it.x)) < 1e-9);
    const m = /^\{(-?\d*)x ([+-]) (\d+)\|(\d+)\} = (-?\d+)$/.exec(it.eq); assert.ok(m, it.eq);
    const a = Number(m[1] || 1), b = Number(m[2] + m[3]), d = Number(m[4]), rhs = Number(m[5]);
    const splits = a % d === 0 && b % d === 0; assert.equal(it.kind, splits ? 'DIV' : 'MUL'); assert.equal(kindRow(it), splits ? 'best also' : 'no best');
    if (splits) assert.equal(a, d); else { assert.notEqual(a % d, 0); assert.equal(gcd(gcd(a, b), d), 1); if (b % d === 0) c.trap += 1; }
    if (it.x === rhs) c.xc += 1;
    // step 2 = the honest line, step 3 from it
    const [l2, r2] = it.line.split(' = ').map(fx), k = splits ? 1 : d;
    for (const x of [-3, 0, 5]) { assert.ok(Math.abs(l2(x) - k * L(x)) < 1e-9); assert.equal(r2(x), k * rhs); }
    const want = splits ? b / d : rhs * d; assert.ok(check2(it, [String(want)]).ok[0]);
    const filled = it.parts2.map((s) => (s === 'א' ? `(${want})` : s)).join('').split(' = ').map(fx); assert.equal(filled[0](7), l2(7)); assert.equal(filled[1](7), r2(7));
    for (const v of [b, -want, rhs, want + 1, 0]) {
      if (v === want) continue; const [q] = check2(it, [String(v)]).msgs; assert.deepEqual(lintW(q), [], q);
      if (q === TEXT.sign) assert.equal(v, -want); else if (/^גם את \[/.test(q)) assert.equal(v, b); else if (/^גם את אגף/.test(q)) assert.equal(v, rhs);
      assert.ok(!pieces(q).includes(String(want)) || want === d, q);
    }
    assert.ok(check3(it, [String(it.x)]).ok[0]);
    for (const v of [it.x + 1, -it.x, rhs, 0, 2.5]) { if (v === it.x) continue; const [q] = check3(it, [String(v)]).msgs; assert.deepEqual(lintW(q), [], q); if (v % 1 === 0) { const p = pieces(q); assert.ok(Math.abs(fx(p[1])(0) - L(v)) < 1e-9 && p[1] !== p[2], q); } else assert.equal(q, TEXT.whole); }
    for (const w of ways1(it)) { assert.deepEqual(lintW(w.text), []); const v = verdict1(it, w.key); assert.deepEqual(lintW(v.best || v.also || v.no), []); }
    for (const t of [`[[${it.eq}]]`, line2(it), solved2(it), solved3(it), lesson(it)]) assert.deepEqual(lintW(t), [], t);
    assert.deepEqual(lint(it.parts2.join('')), []);
  }
  const pc = (v) => Math.round((1000 * v) / n) / 10;
  console.log(`  ea-4-2-d: first tap "divide" best ${pc(c.DIV)}%, "multiply" best ${pc(c.MUL)}% (never a counted error); traps ${Math.round((100 * c.trap) / c.MUL)}% of MUL; x = the right side ${pc(c.xc)}%; cards ${seen.size}`);
  assert.ok(Math.abs(c.DIV / n - 0.5) < 0.02 && c.trap / c.MUL > 0.28 && c.trap / c.MUL < 0.38 && seen.size > 900);
});
test('his own card is dealt early', () => { for (let s = 1; s < 60; s++) assert.ok(cards(s, 8).some((it) => it.eq === '{2x + 6|2} = 7' && it.x === 4 && it.line === 'x + 3 = 7')); });
