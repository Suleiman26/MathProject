// qtypes ea-5-3-b "הפרש ריבועים": node --test src/topics/equations-advanced/sq-den.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, TEXT, ask1, opts1, why1, wrong1, ask2, accept2, xLine, opts3, reason3, lesson } from './sq-den.js';
import { parseEquation, sideText } from '../../components/eqbox/eq-core.js';
import { fx, lintW, pieces } from './more-testkit.mjs';
import { drive, rootsOf } from './eq-drive.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };

test('3000 cards from the SHOWN equation: step 1, the solution, rejected or not, messages true', () => {
  const cs = cards(77, 3000), n = cs.length, c = { REJECT: 0, KEEP: 0, plus: 0, first: 0 }, seen = new Set(), at = [0, 0, 0]; let last = '';
  for (const it of cs) {
    assert.notEqual(it.sig, last); last = it.sig; seen.add(it.sig); c[it.kind] += 1;
    const [L, R] = it.eq.split(' = ').map(fx), ds = [...it.eq.matchAll(/\|([^}]*)\}/g)].map((m) => m[1]), [d1, d2, d3] = ds.map(fx), bad = rootsOf(d3);
    assert.equal(bad.length, 2); for (const x of [0, 9, 11]) assert.equal(d1(x) * d2(x), d3(x));
    // cleared line: one whole solution
    const f = (x) => Math.round((L(x + 0.5) - R(x + 0.5)) * d3(x + 0.5) * 1e6) / 1e6, slope = f(1) - f(0), x0 = 0.5 - f(0) / slope; assert.ok(Math.abs(x0 - it.x) < 1e-5, it.eq);
    assert.equal(it.kind, bad.includes(it.x) ? 'REJECT' : 'KEEP'); if (it.kind === 'KEEP') assert.ok(Math.abs(L(it.x) - R(it.x)) < 1e-9 && it.x !== 0);
    const [l2, r2] = it.line.split(' = ').map(fx); assert.equal(l2(it.x), r2(it.x)); assert.ok(Math.abs(l2(7.5) - r2(7.5) - (L(7.5) - R(7.5)) * d3(7.5)) < 1e-6);
    // step 1: exactly one option times the asked bracket is x^2 - p^2
    const os = opts1(it); assert.equal(new Set(os.map((o) => o.text)).size, 3); const good = os.filter((o) => [1, 8, 12].every((x) => fx(o.text)(x) * d1(x) === d3(x))); assert.deepEqual(good.map((o) => o.key), ['other']);
    at[os.findIndex((o) => o.key === 'other')] += 1; if (/\+/.test(good[0].text)) c.plus += 1; assert.equal(pieces(ask1(it))[1], ds[0]);
    { const [s, sq] = pieces(wrong1(it, 'same')); assert.notEqual(fx(s)(20), fx(sq)(20)); assert.ok(Math.abs(fx(s)(9) - d1(9) ** 2) < 1e-9); }
    { const [a, b] = pieces(why1(it)); assert.equal(fx(a)(6), fx(b)(6)); }
    // step 3
    const q = reason3(it), p = pieces(q);
    if (it.kind === 'REJECT') { c.first += it.x === rootsOf(d1)[0] ? 1 : 0; assert.equal(fx(p[1])(it.x), 0); assert.ok(p[1] === ds[0] || p[1] === ds[1]); } else assert.ok([d1, d2, d3].every((d) => d(it.x) !== 0));
    assert.equal(opts3(it).filter((o) => o.key === it.kind).length, 1);
    assert.deepEqual(lintW(`[[${it.eq}]]`, 25), [], it.eq);
    for (const t of [ask1(it), why1(it), wrong1(it, 'same'), wrong1(it, 'whole'), ask2(it), xLine(it), q, lesson(it), ...os.map((o) => o.text)]) assert.deepEqual(lintW(t), [], t);
    assert.ok(lesson(it).includes('אין פתרון') === (it.kind === 'REJECT')); assert.ok(!/1x/.test(it.box));
  }
  const pc = (v) => Math.round((1000 * v) / n) / 10;
  console.log(`  ea-5-3-b: step 1 "x + p" right ${pc(c.plus)}%, place ${at.map(pc).join('/')}%; "none" ${pc(c.REJECT)}% (first denominator 0 in ${Math.round((100 * c.first) / c.REJECT)}% of them); cards ${seen.size}`);
  assert.ok(Math.abs(c.plus / n - 0.5) < 0.03 && Math.abs(c.REJECT / n - 0.5) < 0.02 && at.every((v) => v / n < 0.38) && seen.size > 700);
});
test('EqBox: the third denominator is drawn as ONE fraction over the product; the answer on 500 cards', () => {
  for (const it of cards(78, 500)) {
    const { eq } = parseEquation(it.box, { noRatio: true }); assert.equal(eq.left.length, 2); assert.equal(eq.right.length, 1, it.box); assert.equal(eq.right[0].df.length, 2, it.box); assert.ok(sideText(eq.right));
    const r = drive(it.box, 'value', 'lcd'); assert.equal(r.chips.length, 3); assert.ok(accept2(it)(r), it.box); assert.ok(!accept2(it)({ kind: 'value', value: it.x + 1 }) && !accept2(it)({ kind: 'none' }));
  }
});
test('his own card is dealt early', () => { for (let s = 1; s < 60; s++) assert.ok(cards(s, 8).some((it) => it.eq === '{1|x - 2} + {1|x + 2} = {4|x^2 - 4}' && it.line === '2x = 4' && it.kind === 'REJECT')); assert.ok(TEXT.none); });
