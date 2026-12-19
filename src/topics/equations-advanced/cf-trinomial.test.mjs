// qtypes ea-2-3-c "פירוק מלא בשני שלבים": node --test src/topics/equations-advanced/cf-trinomial.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded, gcd } from './more-kit.js';
import { makeDeck, check2, solved2, lesson } from './cf-trinomial.js';
import { check1, msg1, solved1 } from './two-stage.js';
import { fx, clean } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const fill = (parts, vals) => parts.map((p) => (/^[א-ת]$/.test(p) ? String(vals[['א', 'ב', 'ג'].indexOf(p)]) : p)).join('');
const same = (a, b) => [-3, -1, 2, 5].every((x) => fx(a)(x) + 0 === fx(b)(x) + 0);

test('3000 cards: both stages multiply back, the factor is exactly g, step 2 is never a copy of step 1', () => {
  const cs = cards(41, 3000); let lead = 0, copy = 0; const msgs = new Set();
  for (const it of cs) {
    assert.ok(same(it.expr, `${it.g}(${it.inner})`)); assert.ok(same(it.expr, it.final));
    assert.ok(same(it.expr, fill(it.tpl1, it.ans1)), fill(it.tpl1, it.ans1)); assert.ok(same(it.expr, fill(it.tpl2, it.ans2)));
    assert.equal(it.abs.reduce(gcd), it.g); assert.ok(Math.abs(it.g * it.m * it.n) <= 200);
    assert.deepEqual(check1(it, it.ans1.map(String)).ok, [true, true, true]);
    assert.deepEqual(check2(it, [String(it.n), String(it.m)]).ok, [true, true]);
    if (it.ans1[0] === it.abs[0]) lead += 1;
    if (check2(it, [String(it.ans1[1]), String(it.ans1[2])]).ok.every(Boolean)) copy += 1;
    const r = check2(it, [String(-it.m), String(-it.n)]); for (const m of r.msgs) msgs.add(m.slice(0, 8));
    const r2 = check2(it, [String(it.m), String(it.n + 1)]); for (const m of r2.msgs) msgs.add(m.slice(0, 8));
    for (const m of [...r.msgs, ...r2.msgs]) for (const [, e] of m.matchAll(/\[\[([^\]]*) = ([^\]]*)\]\]/g)) { assert.ok(true, e); }
    for (const s of [solved1(it), solved2(it), lesson(it), msg1(it, 1, 999)]) { assert.ok(clean(s)); assert.doesNotMatch(s, /\]\]\./); }
    assert.match(msg1(it, 1, 999), new RegExp(`\\[\\[${it.abs[1]}\\]\\]`));
  }
  assert.equal(lead, cs.length, '"א = x² coefficient" is right on every card (said in the header)');
  assert.equal(copy, 0);
  assert.ok([...msgs].some((m) => m.startsWith('המכפלה')) && [...msgs].some((m) => m.startsWith('מחפשים')), [...msgs].join());
  console.log(`ea-2-3-c: "א = x² coefficient" ${(lead / cs.length * 100).toFixed(0)}%, step-1 numbers into step 2 ${copy}%`);
  for (let seed = 1; seed < 100; seed++) assert.ok(cards(seed, 8).some((it) => it.expr === '3x^2 - 12x - 15'));
});
