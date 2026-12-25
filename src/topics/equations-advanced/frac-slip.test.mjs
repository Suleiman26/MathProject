// qtypes ea-4-2-a "איפה השתבש?": node --test src/topics/equations-advanced/frac-slip.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded, LINE_TEXT, lineStep } from './more-kit.js';
import { makeDeck, LINES, TEXT, check2, solved2, lesson } from './frac-slip.js';
import { fx, ev, lint, lintW, pieces, chainOk, lineLen, lineShares, lineDeckRules } from './more-testkit.mjs';

const KINDS = Object.values(LINES).flatMap(Object.keys);
const N = 4000, deal = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); }, cs = deal(42, N), pct = (v) => `${(100 * v).toFixed(1)}%`;
const line = (s) => { const f = fx(s); return [f(1) - f(0), f(0)]; };                       // "3x - x + 2" → [2, 2]
const X = [-4, 0, 3, 7];
test('4000 cards from the SHOWN text: exactly one wrong line, every later line follows, the results differ, messages true', () => {
  let last = '';
  for (const it of cs) {
    assert.notEqual(it.sig, last); last = it.sig;
    const [L, R] = it.eq.split(' = ').map(fx), m = /^x - \{(2?)x ([+-]) (\d)\|(\d)\} = (\d)$/.exec(it.eq); assert.ok(m, it.eq);
    const d = Number(m[4]), c = Number(m[5]), S = it.lines.map((l) => l.split(' = ').map(fx)), xBad = S[3][1](0);
    const follows = (i) => [
      () => X.every((x) => Math.abs(S[0][0](x) - d * L(x)) < 1e-9) && S[0][1](0) === d * c,
      () => X.every((x) => S[1][0](x) === S[0][0](x)) && S[1][1](0) === S[0][1](0),
      () => { const [a, b] = line(it.lines[1].split(' = ')[0]); return S[2][0](1) === a && S[2][0](0) === 0 && S[2][1](0) === S[1][1](0) - b; },
      () => S[2][0](xBad) === S[2][1](0),
    ][i]();
    assert.equal(chainOk(it.lines, follows, it.bad), true, it.lines.join(' ; ')); assert.doesNotMatch(it.lines[1], /\(/);
    const x = it.x; assert.ok(Number.isInteger(x) && x !== 0 && Math.abs(x) <= 15 && Math.abs(L(x) - R(0)) < 1e-9 && L(1) - L(0) !== 0 && xBad !== x && Number.isInteger(xBad));
    if (it.kind === 'WHOLE') assert.ok(S[0][1](0) === c && it.why.includes(`[[${c}]]`) && it.why.includes(`[[${d}]]`));
    if (it.kind === 'MINUS') assert.ok(X.every((v) => S[1][0](v) === d * v - (Number(m[1] || 1) * v) + Number(m[2] + m[3])));
    if (it.kind === 'MOVE') assert.equal(S[2][1](0), S[1][1](0) + line(it.lines[1].split(' = ')[0])[1]);
    if (it.kind === 'TAKE') { const k = S[2][0](1); assert.ok(xBad === S[2][1](0) - k && k * x === S[2][1](0) && pieces(it.why).join() === `${k},${k}x,${k}`); }
    // step 2
    assert.ok(check2(it, [String(x)]).ok[0]); assert.deepEqual(check2(it, [String(xBad)]).msgs, [LINE_TEXT.same]);
    for (const v of [x + 1, -x, 0, d, 40]) { if (v === x || v === xBad) continue; const [t] = check2(it, [String(v)]).msgs; assert.deepEqual(lintW(t), [], t); const z = pieces(t); assert.ok(Math.abs(ev(z[1]) - L(v)) < 1e-9 && z[1] !== z[2]); }
    assert.equal(check2(it, ['0.5']).msgs[0], TEXT.whole);
    for (const l of it.lines) { assert.ok(lineLen(l) <= 24, l); assert.deepEqual(lint(`[[${l}]]`), [], l); }
    for (const t of [it.why, solved2(it)]) assert.deepEqual(lintW(t), [], t); assert.deepEqual(lintW(lesson(it), 24), []); assert.ok(!pieces(it.why).includes(String(c * d)) || it.kind !== 'WHOLE');
    for (const g of it.good) { const [a, b] = g.split(' = ').map(fx); assert.ok(a(x) === b(x)); }
    assert.equal(lineStep(it).right, String(it.bad));
  }
  assert.equal(new Set(cs.map((c) => c.key)).size, N);
});
test('shares, the sign of q equal inside every kind, looks', () => {
  const ls = lineShares(cs); ls.forEach((v) => assert.ok(Math.abs(v - 0.25) < 0.02, ls));
  const best = (f) => { const g = {}; for (const c of cs) { const k = f(c); (g[k] = g[k] || [0, 0, 0, 0])[c.bad - 1] += 1 / N; } return Object.values(g).reduce((s, v) => s + Math.max(...v), 0); };
  for (const k of KINDS) { const g = cs.filter((c) => c.kind === k); assert.ok(Math.abs(g.filter((c) => c.q > 0).length / g.length - 0.5) < 0.04, k); }
  const looks = { 'the sign shown on line 2': best((c) => c.lines[1].includes('+')), p: best((c) => c.p), 'the sign of x': best((c) => c.own > 0) };
  console.log(`  ea-4-2-a: lines ${ls.map(pct).join(' ')}; best by ${Object.entries(looks).map(([k, v]) => `${k} ${pct(v)}`).join(', ')}; cards ${KINDS.map((k) => `${k} ${new Set(cs.filter((c) => c.kind === k).map((c) => c.sig)).size}`).join(', ')}`);
  for (const v of Object.values(looks)) assert.ok(v < 0.4, JSON.stringify(looks));
});
test('his own card is the first one of line 2: 3x - x - 2 = 12, x = 7 → tap line 2 → 5', () => {
  lineDeckRules(makeDeck, seeded, (c) => c.eq === 'x - {x - 2|3} = 4' && c.lines.join(';') === '3x - (x - 2) = 12;3x - x - 2 = 12;2x = 14;x = 7' && c.x === 5 && c.bad === 2);
});
