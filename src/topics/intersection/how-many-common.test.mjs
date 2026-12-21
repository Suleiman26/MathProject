// qtypes ix-2-1-a "כמה נקודות משותפות?": node --test src/topics/intersection/how-many-common.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, FIXED, TEXT, OPTS3, head, check1, solved1, intro2, check2, solved2, why3, intro4, rows4, check4, solved4 } from './how-many-common.js';
import { cards, deckRules, fx, ok, pc, pieces, yOf } from './more-testkit.mjs';

const N = 4000, cs = cards(makeDeck, 41, N);

test('4000 cards: the shown parabola and line give every answer; shares; ranges; fixed cards', () => {
  const by = { T: 0, N: 0, W: 0 }; const seen = new Set(); let negD = 0;
  for (const it of cs) {
    by[it.kind] += 1; if (it.kind === 'T') seen.add(it.sig);
    const [tp, tl] = pieces(head(it)), P = yOf(tp), L = yOf(tl), E = fx(pieces(solved1(it))[0].split(' = ')[0]);
    for (const x of [-3, -1, 0, 2, 5]) assert.equal(P(x) - L(x), E(x), head(it));
    const D = it.A ** 2 - 4 * it.B; assert.equal(it.D, D); if (D < 0) negD += 1;
    const roots = []; for (let x = -40; x <= 40; x++) if (E(x) === 0) roots.push(x);
    if (it.kind === 'N') assert.ok(D < 0 && D >= -40 && !roots.length);
    if (it.kind === 'T') assert.ok(D === 0 && roots.length === 1);
    if (it.kind === 'W') assert.ok(D > 0 && roots.length === 2);
    assert.deepEqual(roots, it.xs.map((x) => x + 0));
    assert.ok(it.A && it.B && it.m && Math.abs(it.m) <= 4 && Math.abs(it.b) <= 6 && Math.abs(it.n) <= 6 && it.c >= -10 && it.c <= 16);
    assert.deepEqual(check1(it, [String(it.A), String(it.B)]).ok, [true, true]);
    assert.deepEqual(check2(it, [String(D)]).ok, [true]);
    assert.equal(OPTS3.filter((o) => o.key === it.kind).length, 1);
    if (it.kind === 'T') { const x = roots[0]; assert.equal(P(x), L(x)); assert.deepEqual(check4(it, [String(x), String(P(x))]).ok, [true, true]); assert.equal(pieces(solved4(it))[0], `(${x}, ${P(x)})`); }
    if (it.kind === 'W') { assert.deepEqual(check4(it, roots.map(String).reverse()).ok, [true, true]); roots.forEach((x, i) => assert.equal(pieces(solved4(it))[i], `(${x}, ${P(x)})`)); }
    const shown = [head(it), TEXT.intro1, TEXT.signed, solved1(it), intro2, solved2(it), TEXT.ask3, why3(it), TEXT.lesson, ...(it.kind === 'N' ? [] : [intro4(it), solved4(it)])];
    for (const t of shown) ok(t.replace('?x + ? ', '2x + 2 '), 19);
  }
  assert.ok(Math.abs(pc(by.T, N) - 40) < 3 && Math.abs(pc(by.N, N) - 35) < 3 && Math.abs(pc(by.W, N) - 25) < 3, JSON.stringify(by));
  console.log(`  ix-2-1-a: best constant ${pc(by.T, N).toFixed(1)}% (T), N ${pc(by.N, N).toFixed(1)}%, W ${pc(by.W, N).toFixed(1)}%, different T cards ${seen.size}`);
  deckRules(makeDeck, FIXED.map((f) => f('k').sig));
});

test('messages: true for the card', () => {
  for (const it of cs.slice(0, 2000)) {
    for (let v = -12; v <= 22; v++) {
      if (v !== it.A) { const r = check1(it, [String(v), String(it.B)]); assert.deepEqual(r.ok, [false, true]); ok(r.msgs[0]); if (/מתהפך/.test(r.msgs[0])) assert.equal(v, it.b + it.m); assert.doesNotMatch(r.msgs[0], /חיובי/); }
      if (v !== it.B) { const r = check1(it, [String(it.A), String(v)]); ok(r.msgs[0]); if (/מתהפך/.test(r.msgs[0])) assert.equal(v, it.c + it.n); }
    }
    assert.deepEqual(check1(it, [String(-it.A), String(-it.B)]).msgs, ['השאירו את [[x^2]] חיובי']);
    for (const v of [it.A ** 2 + 4 * it.B, -(it.A ** 2) - 4 * it.B, it.D + 1, it.A ** 2]) if (v !== it.D) {
      const t = check2(it, [String(v)]).msgs[0]; ok(t);
      if (/מינוס/.test(t)) assert.equal(v, it.A ** 2 + 4 * it.B);
      if (/בריבוע הוא/.test(t)) assert.ok(it.A < 0 && v === -(it.A ** 2) - 4 * it.B);
    }
    if (it.kind === 'N') continue;
    for (let v = -8; v <= 8; v++) if (!it.xs.includes(v)) {
      const r = check4(it, [String(v), it.kind === 'W' ? String(it.xs[1]) : '99']); assert.equal(r.ok[0], false); assert.equal(r.msgs.length, 1); ok(r.msgs[0]);
      const p = pieces(r.msgs[0]); assert.equal(Number(p[1]), v * v + it.A * v + it.B); assert.notEqual(Number(p[1]), 0);
    }
    if (it.kind === 'T') assert.match(check4(it, [String(it.xs[0]), '99']).msgs[0], /משוואת הישר/);
    assert.equal(rows4(it).length, 2);
  }
});
