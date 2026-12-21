// qtypes ea-4-3-a "מתי יוצא אפס?": node --test src/topics/equations-advanced/zero-frac.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, TEXT, check1, solved1, OPTS2, reason2, check3, solved3, lesson } from './zero-frac.js';
import { fx, lintW, pieces } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };

test('3000 cards: the kind re-derived from the SHOWN fraction, one right option, messages true', () => {
  const cs = cards(31, 3000), n = cs.length, cnt = { LIN: 0, CONST: 0, SAME: 0, mirror: 0, k1: 0 }, seen = new Set();
  let last = '';
  for (const it of cs) {
    assert.notEqual(it.sig, last); last = it.sig; seen.add(it.sig);
    assert.doesNotMatch(it.eq, /[+-] 0/); assert.match(it.eq, / = 0$/);
    const [, top, den] = /^\{(.*)\|(.*)\} = 0$/.exec(it.eq), T = fx(top), D = fx(den);
    const zerosD = [], zerosT = []; for (let x = -30; x <= 30; x++) { if (D(x) === 0) zerosD.push(x); if (T(x) === 0) zerosT.push(x); }
    assert.deepEqual(zerosD, [it.q]);
    const sol = zerosT.filter((x) => D(x) !== 0);
    const kind = sol.length ? 'LIN' : zerosT.length ? 'SAME' : 'CONST';
    assert.equal(kind, it.kind, it.eq); cnt[kind] += 1; if (kind === 'LIN') { assert.deepEqual(sol, [it.r + 0]); if (it.r === -it.q) cnt.mirror += 1; }
    assert.equal(OPTS2.filter((o) => o.key === kind).length, 1);
    assert.ok(check1(it, [String(it.q)]).ok[0]);
    for (let v = -11; v <= 11; v++) {
      if (v !== it.q) { const [m] = check1(it, [String(v)]).msgs, p = pieces(m); assert.deepEqual(lintW(m), [], m); assert.equal(Number(p[1]), D(v)); assert.notEqual(p[1], '0'); }
      if (kind !== 'LIN' || v === it.r) continue;
      const [m] = check3(it, [String(v)]).msgs, p = pieces(m); assert.deepEqual(lintW(m), [], m);
      if (v === it.q) assert.match(m, /לא מוגדר/); else { assert.equal(Number(p[1]), T(v)); assert.notEqual(p[1], '0'); }
    }
    assert.deepEqual(lintW(check1(it, ['2.5']).msgs[0]), []);
    if (kind === 'LIN') { assert.ok(check3(it, [String(it.r)]).ok[0]); assert.ok(!pieces(reason2(it)).some((p) => p === `x = ${it.r}`)); } // step 2 never prints step 3
    if (kind === 'SAME') assert.equal(T(it.q), 0); if (kind === 'CONST') assert.equal(String(T(0)), it.top);
    for (const t of [`[[${it.eq}]]`, solved1(it), reason2(it), lesson(it), TEXT.ask2, ...OPTS2.map((o) => o.text), ...(kind === 'LIN' ? [solved3(it)] : [])]) assert.deepEqual(lintW(t), [], t);
  }
  const pc = (v) => Math.round((100 * v) / n);
  console.log(`  ea-4-3-a: one solution ${pc(cnt.LIN)}%, constant ${pc(cnt.CONST)}%, both zero ${pc(cnt.SAME)}%; LIN looking like SAME ${Math.round((100 * cnt.mirror) / cnt.LIN)}% of LIN; cards ${seen.size}`);
  assert.ok(Math.abs(cnt.LIN / n - 3 / 7) < 0.03 && Math.abs(cnt.CONST / n - 2 / 7) < 0.03);
});
test('his three cards are dealt early', () => {
  for (let s = 1; s < 60; s++) { const e = cards(s, 11).map((it) => it.eq); for (const q of ['{x - 3|x + 1} = 0', '{5|x - 2} = 0', '{x - 2|x - 2} = 0']) assert.ok(e.includes(q), q); }
});
