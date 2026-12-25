// qtypes ix-2-1-c "נקודה שנעלמה": node --test src/topics/intersection/vanished-point.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, LINES, TEXT, check2, solved2, lesson, graphOf } from './vanished-point.js';
import { LINE_TEXT, lineStep, seeded } from '../equations-advanced/more-kit.js';
import { chainOk, lineLen, lineShares, lineDeckRules } from '../equations-advanced/more-testkit.mjs';
import { yOf, fx, ok, cards, pieces } from './more-testkit.mjs';

const KINDS = Object.values(LINES).flatMap(Object.keys);
const N = 4000, cs = cards(makeDeck, 21, N), share = (f) => cs.filter(f).length / N, near = (v, w, t = 0.03) => assert.ok(Math.abs(v - w) <= t, `${v} vs ${w}`), pct = (v) => `${(100 * v).toFixed(1)}%`;
const xsOf = (l) => (l.includes('[[') ? pieces(l) : [l]).map((p) => Number(p.slice(4)));
const ptsOf = (l) => (l.includes('[[') ? pieces(l) : [l]).map((p) => p.slice(1, -1).split(', ').map(Number));
const roots = (f) => { const o = []; for (let x = -40; x <= 40; x++) if (Math.abs(f(x)) < 1e-9) o.push(x); return o; };
const eqSet = (a, b) => a.length === b.length && a.every((v) => b.some((w) => String(v) === String(w)));

test('4000 cards from the SHOWN text: exactly one wrong line, every later line follows (y from the straight line)', () => {
  for (const it of cs) {
    const P = yOf(it.eqs[0]), L = yOf(it.eqs[1]), meet = roots((x) => P(x) - L(x)), [l1, l2, l3, l4] = it.lines;
    assert.equal(meet.length, 2); assert.ok(meet.includes(0) && P(1) - 2 * P(0) + P(-1) !== 0 && L(1) - 2 * L(0) + L(-1) === 0);
    const side = (l) => l.split(' = ').map(fx), [s1, t1] = side(l1), lost = it.kind === 'LOST', d2 = side(l2);
    const follows = (i) => [
      () => [-3, 1, 5].every((x) => s1(x) - t1(x) === P(x) - L(x)),
      () => [-3, 1, 5].every((x) => (d2[0](x) - d2[1](x)) === s1(x) - t1(x)),        // the same equation; divided by x it is not
      () => eqSet(xsOf(l3), lost ? roots((x) => (x ? d2[0](x) - d2[1](x) : 1)) : roots((x) => d2[0](x))),
      () => eqSet(ptsOf(l4), xsOf(l3).map((x) => [x, L(x)])),
    ][i]();
    assert.equal(chainOk(it.lines, follows, it.bad), true, it.lines.join(' ; '));
    assert.equal(/\|x\}/.test(l2), lost);
    const right = meet.map((x) => [x, L(x)]), own = ptsOf(l4); assert.ok(eqSet(it.points, right) && !eqSet(own, right));
    for (const [, y] of [...right, ...own]) assert.ok(Math.abs(y) <= 24);
    // why, true for its card and without a right number
    if (it.kind === 'ROOTSIGN') assert.ok(fx(l2.replace(/^-?\d*x/, '').split(' = ')[0])(xsOf(l3)[1]) !== 0);
    if (it.kind === 'YVAL') { const x = Number(pieces(it.why)[0].slice(4)); assert.notEqual(own.find((p) => p[0] === x)[1], L(x)); }
    if (it.kind === 'MOVE') { const bx = fx(pieces(it.why)[0]); assert.ok([1, 4].every((x) => bx(x) === (P(x) - P(-x)) / 2 && (t1(x) - s1(x)) === L(x) - P(x) + 2 * bx(x))); }
    // step 2: any order, the student's result, one point twice
    const s = (...ps) => ps.flat().map(String), [A, B] = right;
    assert.ok(check2(it, s(A, B)).ok.every(Boolean) && check2(it, s(B, A)).ok.every(Boolean));
    if (lost) assert.deepEqual(check2(it, s(own[0], own[0])).msgs, [TEXT.dup]); else assert.deepEqual(check2(it, s(...own)).msgs, [LINE_TEXT.same]);
    for (const w of [[A, [B[0], B[1] + 1]], [[7, 7], B], [B, [B[0], 3]], [[11, 2], [-9, 1]], [[0.5, 1], A], [[999, 1], B]]) {
      if (eqSet(w, right)) continue; const r = check2(it, s(...w)); assert.ok(r.msgs.length && !r.ok.every(Boolean));
      for (const t of r.msgs) { ok(t); if (/ערך הפרבולה/.test(t)) { const [x, p, l] = pieces(t).map((z) => Number(z.replace('x = ', ''))); assert.ok(p === P(x) && l === L(x) && p !== l, t); } }
    }
    for (const l of it.lines) { assert.ok(lineLen(l) <= 24, l); ok(l.includes('[[') ? l : `[[${l}]]`, 24); }
    for (const t of [it.why, solved2(it), lesson(it), TEXT.ask2, ...it.eqs.map((e) => `[[${e}]]`)]) ok(t);
    assert.equal(lineStep(it).right, String(it.bad));
    const g = graphOf(it); for (const [x, y] of right) assert.ok(x > g.x[0] && x < g.x[1] && y >= g.y[0] && y <= g.y[1]);
  }
  assert.match(check2(cs[0], ['0', '', '', '']).note, /השלימו גם את ה-/);
});
test('shares, and what the look alone gives', () => {
  const ls = lineShares(cs); assert.equal(KINDS.length, 4); ls.forEach((v) => near(v, 0.25, 0.02));
  near(share((c) => c.b === 0), 0.3); near(share((c) => c.k !== 0), 0.5); near(cs.filter((c) => c.kind === 'YVAL' && c.slip).length / cs.filter((c) => c.kind === 'YVAL').length, 0.5, 0.06);
  const best = (f) => { const g = {}; for (const c of cs) { const k = f(c); (g[k] = g[k] || [0, 0, 0, 0])[c.bad - 1] += 1 / N; } return Object.values(g).reduce((s, v) => s + Math.max(...v), 0); };
  console.log(`  ix-2-1-c: lines ${ls.map(pct).join(' ')}; "a fraction on line 2 → 2, else the best other line" ${pct(best((c) => c.lines[1].includes('{')))}; best by b = 0 ${pct(best((c) => c.b === 0))}, by the signs of a, m ${pct(best((c) => `${c.a > 0}${c.m > 0}`))}; cards ${new Set(cs.map((c) => c.sig)).size}`);
  assert.ok(best((c) => c.b === 0) < 0.4);
});
test('his own card is the first one of line 2; the rules of the deck', () => {
  lineDeckRules(makeDeck, seeded, (c) => c.sig === 'LOST|1|0|0|3|0'); const c = cs.find((x) => x.sig === 'LOST|1|0|0|3|0');
  assert.deepEqual([c.eqs, c.lines], [['y = x^2', 'y = 3x'], ['x^2 = 3x', '{x^2|x} = {3x|x}', 'x = 3', '(3, 9)']]); assert.equal(solved2(c), 'נקודות החיתוך: [[(0, 0)]] וגם [[(3, 9)]]');
});
