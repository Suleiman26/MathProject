// node --test src/topics/powers-roots/prod-not-sum.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, equality, leftSolved, rightSolved, checkSides, checkTruth, truthText, isTrue, lesson, makeDeck } from './prod-not-sum.js';
import { evaluate, eqQ, toQ, cleanText, seeded } from './pow-eval.mjs';

test('each SHOWN side evaluates (BigInt) to its stored value; products always true, sums/differences never', () => {
  for (const it of ITEMS) for (const kind of ['prod', it.other]) {
    const e = equality(it, kind);
    assert.ok(eqQ(evaluate(e.L, {}), toQ(e.lv)), e.L); assert.ok(eqQ(evaluate(e.R, {}), toQ(e.rv)), e.R);
    for (const p of leftSolved(it, e).split(' = ')) assert.ok(eqQ(evaluate(p, {}), toQ(e.lv)), p);
    for (const p of rightSolved(it, e).split(' = ')) assert.ok(eqQ(evaluate(p, {}), toQ(e.rv)), p);
    assert.equal(isTrue(e), kind === 'prod');
    assert.ok(e.lv <= 9999 && e.rv <= 9999);
  }
});
test('answers: right sides ok; wrong sides and wrong truth picks are counted, clean messages', () => {
  for (const it of ITEMS) for (const kind of ['prod', it.other]) {
    const e = equality(it, kind);
    assert.deepEqual(checkSides(it, e, [String(e.lv), String(e.rv)]), { ok: true });
    for (const w of [[e.rv, e.rv], [e.lv, e.lv + 1], [e.lv + 1, e.rv]]) if (!(w[0] === e.lv && w[1] === e.rv)) { const r = checkSides(it, e, w.map(String)); assert.ok(r.msg); cleanText(assert, r.msg); }
    assert.deepEqual(checkTruth(e, isTrue(e) ? 'T' : 'F'), { ok: true });
    const r = checkTruth(e, isTrue(e) ? 'F' : 'T'); assert.ok(r.msg); cleanText(assert, r.msg);
    cleanText(assert, truthText(e));
  }
  for (const it of ITEMS) cleanText(assert, lesson(it, it.other));
  assert.ok(checkSides(ITEMS[0], equality(ITEMS[0], 'prod'), ['', '3']).empty);
});
test('deck: the true equality is first about half the time; 4 steps; no card twice within 10', () => {
  const d = makeDeck(seeded(8)); const N = 5000; let first = 0, sum = 0; const last = [];
  for (let i = 0; i < N; i++) {
    const c = d(); if (c.prodFirst) first++; if (c.it.other === 'sum') sum++;
    assert.equal(c.steps.length, 4); assert.ok(!last.includes(c.it)); last.push(c.it); if (last.length > 10) last.shift();
  }
  assert.ok(Math.abs(first / N - 0.5) < 0.03); assert.ok(Math.abs(sum / N - 0.7) < 0.04);
});

test('review fix: messages name the rows ("השורה הראשונה / השנייה"), qAria in words', () => {
  const d = makeDeck(seeded(4));
  for (let i = 0; i < 200; i++) {
    const c = d(); assert.ok(!/[\^·=]/.test(c.qAria), c.qAria);
    for (const e of c.eqs) for (const v of [[e.lv + 1, e.rv], [e.lv, e.rv + 1]]) { const m = checkSides(c.it, e, v.map(String)).msg; assert.ok(m && !/באגף/.test(m), m); }
  }
});
