// node --test src/topics/parabola-practice/types/vertex-slip.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, pool, LINES, TEXT, check2, solved2, lesson } from './vertex-slip.js';
import { rng, elCount } from './pp-kit.js';
import { LINE_TEXT, lineStep } from '../../equations-advanced/more-kit.js';
import { fx, ev, lint, lintW, pieces, chainOk, lineLen, lineShares, lineDeckRules } from '../../equations-advanced/more-testkit.mjs';

const KINDS = Object.values(LINES).flatMap(Object.keys);
const N = 4000, deal = (seed, n) => { const d = makeDeck(rng(seed)); return Array.from({ length: n }, d); }, cs = deal(51, N);
const share = (f) => cs.filter(f).length / N, near = (v, want, tol = 0.03) => assert.ok(Math.abs(v - want) <= tol, `${v} vs ${want}`), pct = (v) => `${(100 * v).toFixed(1)}%`;
const rhs = (l) => l.slice(4);

test('4000 cards from the SHOWN text: exactly one wrong line, every later line follows, the vertex differs', () => {
  let longest = '', last = '';
  for (const it of cs) {
    assert.notEqual(it.sig, last); last = it.sig;
    const f = fx(rhs(it.eq)), c = f(0), a = (f(1) + f(-1)) / 2 - c, b = (f(1) - f(-1)) / 2, h = -b / (2 * a), k = f(h);
    const [l1, l2, l3, l4] = it.lines, x = Number(rhs(l2)), y = Number(rhs(l4)), m = /^x = \{(.+)\|(.+)\}$/.exec(l1);
    const follows = (i) => [
      () => ev(m[1]) === -b && ev(m[2]) === 2 * a,
      () => x === ev(rhs(l1)),
      () => { const v = l3.replace(new RegExp(`\\(${x}\\)`, 'g'), '(x)').replace(x > 0 ? new RegExp(`(?<=^y = -?(?:\\d\\*)?|\\d\\*)${x}(?=\\^2| |$)`, 'g') : /$^/, '(x)'); const g = fx(rhs(v)); return (v.match(/\(x\)/g) || []).length === 2 && [-3, 1, 4].every((t) => g(t) === f(t)); },
      () => y === ev(rhs(l3)),
    ][i]();
    assert.equal(chainOk(it.lines, follows, it.bad), true, it.lines.join(' ; '));
    assert.deepEqual([it.h, it.k], [h, k]); assert.ok(Number.isInteger(h) && h !== 0 && Math.abs(h) <= 6 && Math.abs(k) <= 30 && Math.abs(b) <= 12 && Math.abs(c) <= 9 && Number.isInteger(x));
    assert.ok(x !== h || y !== k);
    // why, true for the card
    if (it.kind === 'MINUS') assert.equal(ev(m[1]), b); if (it.kind === 'A2') assert.ok(ev(m[2]) === a && ev(m[1]) === -b);
    if (it.kind === 'DIVSIGN') assert.equal(x, -ev(rhs(l1))); if (it.kind === 'NEGSQ') assert.ok(x < 0 && y === -a * x * x + b * x + c);
    if (it.kind === 'NOSQ') assert.ok(!/\^2/.test(l3) && x === h && ev(rhs(l3)) === a * h + b * h + c);
    if (it.kind === 'LOSTNEG') assert.ok(x < 0 && x === h && l3.includes(`*${-x}`) && l3.includes(`(${x})^2`) && ev(rhs(l3)) === a * h * h - b * h + c);
    if (it.kind === 'ORDER') assert.ok(Math.abs(a) > 1 && x === h && y === (a * x) ** 2 + b * x + c);
    // step 2
    assert.ok(check2(it, [String(h), String(k)]).ok.every(Boolean)); assert.deepEqual(check2(it, [String(x), String(y)]).msgs, [LINE_TEXT.same]);
    for (const w of [[h, k + 1], [h + 1, k], [-h, k + 2], [0, 0], [2 * h + 1, y]]) {
      if (w[0] === h && w[1] === k) continue; const r = check2(it, w.map(String)); assert.ok(r.msgs.length); r.msgs.forEach((t) => assert.deepEqual(lintW(t), [], t)); assert.ok(elCount(r.msgs.join(' '), 2) <= 40);
      if (/ה-\[\[x\]\] נכון/.test(r.msgs[0])) assert.equal(w[0], h);
    }
    // texts: only line 3 may pass 24 characters (proved in the browser at 320px)
    for (const l of it.lines) { assert.deepEqual(lint(`[[${l}]]`), [], l); if (l !== l3) assert.ok(lineLen(l) <= 24, l); else if (lineLen(l) > lineLen(longest)) longest = l; }
    for (const t of [it.why, solved2(it), TEXT.ask2]) assert.deepEqual(lintW(t), [], t); assert.deepEqual(lint(lesson(it)), []); assert.deepEqual(lint(`[[${it.eq}]]`), []);
    assert.ok(!pieces(it.why).some((p) => /^-?\d/.test(p) && p !== '2a')); const [e] = pieces(lesson(it)); const s = e.split(' = '); assert.equal(ev(s[1]), Number(s[2]));
    assert.equal(lineStep(it).right, String(it.bad));
  }
  console.log(`  pp-5-1-b: longest line 3 = ${lineLen(longest)} characters: ${longest}`); assert.ok(lineLen(longest) <= 27, longest);
  assert.match(check2(cs[0], ['1', '']).note, /השלימו גם את ה-/);
});
test('shares, pools, and what the look alone gives', () => {
  [3 / 16, 1 / 16, 1 / 4, 1 / 8, 1 / 8, 1 / 6, 1 / 12].forEach((w, i) => near(share((c) => c.kind === KINDS[i]), w, 0.02));
  const ls = lineShares(cs), best = (f) => { const g = {}; for (const c of cs) { const k = f(c); (g[k] = g[k] || [0, 0, 0, 0])[c.bad - 1] += 1 / N; } return Object.values(g).reduce((s, v) => s + Math.max(...v), 0); };
  ls.forEach((v) => near(v, 0.25, 0.02));
  for (const k of KINDS) { const g = cs.filter((c) => c.kind === k); near(g.filter((c) => c.b > 0).length / g.length, 0.5, 0.06); }
  const looks = { x: best((c) => c.x < 0), b: best((c) => c.b < 0), a: best((c) => c.a < 0), ab: best((c) => `${c.a < 0}${c.b < 0}`) };
  const n = KINDS.map((k) => `${k} ${Object.values(pool(k)).reduce((s, v) => s + v.length, 0)}`);
  console.log(`  pp-5-1-b: lines ${ls.map(pct).join(' ')}; best by the sign of ${Object.entries(looks).map(([k, v]) => `${k} ${pct(v)}`).join(', ')}; pools ${n.join(', ')}`);
  for (const k of [1, 2, 3, 4]) { const g = cs.filter((c) => c.bad === k); near(g.filter((c) => c.x < 0).length / g.length, 0.666, 0.05); }
  for (const v of Object.values(looks)) assert.ok(v < 0.35, JSON.stringify(looks));
});
test('his own card is the first one of line 1: {-8|2*2}, -2, 25 → (2, -7); keys differ', () => {
  lineDeckRules(makeDeck, rng, (c) => c.eq === 'y = 2x^2 - 8x + 1' && c.lines[0] === 'x = {-8|2*2}' && c.lines[1] === 'x = -2' && c.lines[3] === 'y = 25' && solved2(c) === 'הקודקוד: [[(2, -7)]]');
  assert.equal(new Set(cs.map((c) => c.key)).size, N);
});
