// qtypes ea-6-3-g "שתי דרכים, תוצאה אחת": node --test src/topics/equations-advanced/two-ways.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, check1, check2, check3, msg1, msg2, msg3, solved1, solved2, solved3, lesson } from './two-ways.js';
import { fx, clean } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const XS = [-3, -1, 0, 2, 5];
const same = (a, b) => XS.every((x) => Math.abs(fx(a)(x) - fx(b)(x)) < 1e-9);
const fill = (lead, parts, vals, letters) => `${lead.replace(/ =$/, '')} = ${parts.map((s) => (letters.includes(s) ? String(vals[letters.indexOf(s)]) : s)).join('')}`;
const eqHolds = (eq) => { const [l, r] = eq.replace(/\[\[|\]\]/g, '').split(' = '); return same(l, r); };

test('2000 cards: every shown line is a true identity, one right answer per box, kinds 2:3, Sulaiman\'s card', () => {
  const cs = cards(31, 2000); let opp = 0;
  for (const it of cs) {
    if (it.kind === 'OPP') opp += 1;
    const [L1, L2] = it.lines1;
    assert.ok(eqHolds(fill(L1.lead, L1.parts, it.ans1, ['א', 'ב'])), it.expr);
    assert.ok(eqHolds(fill(L2.lead, L2.parts, it.ans1.slice(2), ['ג', 'ד'])), it.expr);
    // each step-1 box: only its own number fills its line truly (1..200)
    for (let k = 0; k < 4; k++) {
      const L = it.lines1[k >> 1], own = it.ans1.slice((k >> 1) * 2, (k >> 1) * 2 + 2);
      let sols = 0;
      for (let v = 1; v <= 200; v++) { const vs = [...own]; vs[k % 2] = v; if (eqHolds(fill(L.lead, L.parts, vs, k < 2 ? ['א', 'ב'] : ['ג', 'ד']))) sols += 1; }
      assert.equal(sols, 1);
    }
    const [M1, M2] = it.lines2;
    assert.ok(eqHolds(fill(M1.lead, M1.parts, it.ans2, ['א'])));
    assert.ok(eqHolds(fill(M2.lead, M2.parts, it.ans2.slice(1), ['ב'])), M2.lead + M2.parts.join(''));
    assert.ok(eqHolds(fill(it.lead3, it.parts3, it.ans3, ['א', 'ב'])), it.expr);
    assert.ok(same(it.expr, `${it.ans2[0]} * (2x + ${it.p + it.q})`));
    assert.ok(it.ans3.every((v) => v !== 0));
    for (const s of [...solved1(it), solved2(it), solved3(it)]) assert.ok(eqHolds(s), s);
    const ps = [...lesson(it).matchAll(/\[\[([^\]]*)\]\]/g)].map((m) => m[1]);
    assert.ok(same(it.expr, ps[0]) && eqHolds(ps[1]) && same(ps[1].split(' = ')[1], ps[0]), lesson(it));
    assert.doesNotMatch(lesson(it), /\]\]\.|\+ -|\^(?![23])/);
    assert.ok(check1(it, it.ans1.map(String)).ok.every(Boolean) && check2(it, it.ans2.map((v) => `+${v}`)).ok.every(Boolean) && check3(it, it.ans3.map(String)).ok.every(Boolean));
  }
  assert.ok(Math.abs(opp / 2000 - 0.4) < 0.05, String(opp));
  for (let seed = 1; seed < 80; seed++) assert.ok(cards(seed, 8).some((it) => it.expr === '(x + 3)^2 - (x - 3)^2'));
});

test('messages: every wrong value gets a message that is true for its card; no step is free', () => {
  let seenMinus = { OPP: 0, GEN: 0 }, s2free = 0, s1free = 0, rows = 0;
  for (const it of cards(32, 1500)) {
    for (let i = 0; i < 4; i++) for (let v = -20; v <= 60; v++) if (v !== it.ans1[i]) { const t = msg1(it, i, v); assert.ok(clean(t) && t.length > 5); assert.doesNotMatch(t, /\]\]\./); }
    for (let i = 0; i < it.ans2.length; i++) for (let v = -20; v <= 20; v++) {
      if (v === it.ans2[i]) continue;
      const t = msg2(it, i, v); assert.ok(clean(t));
      if (/המינוס/.test(t)) { const [l, r] = t.match(/\[\[(.*)\]\]/)[1].split(' = '); assert.ok(same(l, r)); assert.equal(v, it.p + it.q); assert.ok(same(l, `-(x + ${it.q})`), t); }
    }
    // step 3: the row typed
    const gen = it.kind === 'GEN';
    const tryRow = (a, b) => { const r = check3(it, gen ? [String(a), String(b)] : [String(a)]); rows += 1; return r; };
    const slip = tryRow(2 * (it.p + it.q), it.p * it.p + it.q * it.q);
    assert.match(slip.msgs[0], /המינוס/); seenMinus[it.kind] += 1;
    const [l, r] = slip.msgs[0].match(/\[\[(.*)\]\]/)[1].split(' = '); assert.ok(same(l, r)); assert.ok(same(l.slice(2, -1), `(x + ${it.q})^2`), l);
    const w2 = tryRow(...it.ans2.concat(gen && it.ans2.length < 2 ? [0] : []));
    if (!w2.ok.every(Boolean)) { /* the row of step 2 typed is never the result */ } else s2free += 1;
    const w1 = tryRow(it.ans1[0], it.ans1[1]); if (w1.ok.every(Boolean)) s1free += 1;
    const w1b = tryRow(it.ans1[2], it.ans1[3]); if (w1b.ok.every(Boolean)) s1free += 1;
    if (gen) {
      assert.match(tryRow(it.X, it.C + 1).msgs[0], /המקדם של \[\[x\]\] נכון/);
      assert.match(tryRow(it.X + 1, it.C).msgs[0], /המספר נכון/);
      // step-2 numbers on a card where p + q = p² − q² (p − q = 1): the number is right, so that message
      if (it.p - it.q === 1) assert.match(tryRow(it.p - it.q, it.p + it.q).msgs[0], /המספר נכון/);
      else if (it.p - it.q !== it.X) assert.match(tryRow(it.p - it.q, it.p + it.q).msgs[0], /כפלו את שני הגורמים/);
    } else assert.match(tryRow(it.p - it.q).msgs[0], /כפלו את שני הגורמים/);
    for (let a = -30; a <= 30; a += 3) { const m = msg3(it, a, 7); assert.ok(clean(m)); }
  }
  assert.equal(s2free, 0, 'step-2 numbers typed as the result'); assert.equal(s1free, 0, 'step-1 numbers typed as the result');
  assert.ok(seenMinus.OPP > 0 && seenMinus.GEN > 0);
  console.log(`  ea-6-3-g: ${rows} step-3 rows tried; step-2 row typed as result right 0%, step-1 rows right 0%`);
});
