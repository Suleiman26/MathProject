/* node --test src/topics/powers-roots/pow-line.test.mjs
   "חזקות על הציר" (qtypes pr-2-6-d): every power's place exact (BigInt fractions via ./pow-eval.mjs), every
   message read back, the deck (all 12 sets, two negatives each), and how much a guessed place can win. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, eqQ, cleanText, seeded } from './pow-eval.mjs';
import { TICKS, SETS, check, lesson, makeDeck, snap, placeVal, pw, worked, question, TEXT } from './pow-line.js';

const chainOk = (m) => { const p = m.split('=').map((s) => evaluate(s, {})); return p.every((v) => eqQ(v, p[0])); };
const maths = (t) => [...t.matchAll(/\[\[(.*?)\]\]/g)].map((x) => x[1]);
const placeQ = (where, i) => evaluate(where === 'm' ? `${i}` : `{${i}|${TICKS}}`, {});
const EXPS = [3, 2, 1, 0, -1, -2, -3];

test('every power on every place: right exactly when 2^e equals the place; messages true', () => {
  const traps = new Set();
  for (const e of EXPS) {
    let rights = 0;
    assert.ok(chainOk(worked(e)), worked(e));
    for (const where of ['m', 'l']) for (let i = 0; i <= TICKS; i++) {
      const truth = eqQ(evaluate(pw(e), {}), placeQ(where, i));
      assert.ok(eqQ(evaluate(`{${placeVal(where, i).n}|${placeVal(where, i).d}}`, {}), placeQ(where, i)));
      const r = check(e, where, i);
      assert.equal(!!r.ok, truth, `${e} ${where} ${i}`);
      cleanText(assert, r.msg);
      for (const m of maths(r.msg)) assert.ok(chainOk(m) || /^2\^\{-\d\}$|^\{?\d/.test(m), m);
      if (r.ok) { rights++; continue; }
      traps.add(r.trap);
      // "ולא [[P]]" / "אינו [[P]]": P is the place, and it is NOT the value
      const not = /(?:ולא|אינו) \[\[([^\]]+)\]\]/.exec(r.msg);
      if (not && r.trap !== 'twice') assert.ok(eqQ(evaluate(not[1], {}), placeQ(where, i)) && !truth);
      if (r.trap === 'flip') assert.ok(e < 0 && where === 'm');
      if (r.trap === 'zero' || r.trap === 'zero0') assert.equal(i, 0);
    }
    assert.equal(rights, e === 0 ? 2 : 1); // 1 is on both axes
  }
  assert.deepEqual([...traps].sort(), ['big', 'exp', 'flip', 'frac', 'other', 'twice', 'zero', 'zero0']);
});

test('snap: the nearest tick, clamped', () => {
  assert.equal(snap(0), 0); assert.equal(snap(1), TICKS); assert.equal(snap(-0.3), 0); assert.equal(snap(1.4), TICKS);
  assert.equal(snap(0.25), 2); assert.equal(snap(0.06), 0); assert.equal(snap(0.07), 1); assert.equal(snap(0.5), 4);
});

test('sets: 12, each three of 2⁰…2³ and two negatives; texts clean; lesson true', () => {
  assert.equal(SETS.length, 12);
  assert.equal(new Set(SETS.map((s) => s.join())).size, 12);
  for (const s of SETS) {
    assert.equal(s.filter((e) => e < 0).length, 2);
    assert.equal(s.filter((e) => e >= 0).length, 3);
    const l = lesson(s);
    cleanText(assert, l);
    for (const m of maths(l)) assert.ok(chainOk(m), m);
  }
  cleanText(assert, question()); cleanText(assert, TEXT.intro);
});

test('deck: the idea first, then all sets, never the same set twice in a row', () => {
  const d = makeDeck(seeded(4), { idea: true });
  assert.deepEqual(d().es, [3, 1, 0, -1, -2]);
  const ids = [];
  for (let i = 0; i < 120; i++) ids.push(d().es.slice().sort((a, b) => b - a).join());
  for (let i = 1; i < ids.length; i++) assert.notEqual(ids[i], ids[i - 1]);
  assert.equal(new Set(ids).size, 12);
});

test('guessing: a random place wins ≤ 1/8; "exponent as the place" never; "2 · e" only where it is true (2¹, 2²)', () => {
  let hit = 0, all = 0;
  for (const e of EXPS) for (const where of ['m', 'l']) for (let i = 0; i <= TICKS; i++) { all++; if (check(e, where, i).ok) hit++; }
  assert.ok(hit / all <= 1 / 8, `${hit}/${all}`);
  for (const e of EXPS) if (e >= 0) assert.ok(!check(e, 'm', e).ok);
  for (const e of EXPS) if (e >= 0 && 2 * e <= TICKS) assert.equal(!!check(e, "m", 2 * e).ok, e === 1 || e === 2); // 2 · 1 = 2¹ and 2 · 2 = 2² are true facts
  for (const e of EXPS) if (e < 0) { assert.ok(!check(e, 'm', -e).ok); assert.ok(!check(e, 'm', 2 ** -e).ok); }
});

test('review fix: the first wrong drop of a chip never shows its value; the second does', () => {
  for (const e of [-3, -2, -1, 0, 1, 2, 3, 4]) for (const where of ['m', 'l']) for (let i = 0; i <= TICKS; i++) {
    const r0 = check(e, where, i, 0); if (r0.ok) continue;
    cleanText(assert, r0.msg); assert.ok(!r0.msg.includes(worked(e)), r0.msg);
    assert.ok(!/\[\[(\d+|\{1\|\d+\})\]\]/.test(r0.msg.replace('[[1]] חלקי', '').replace(/\[\[2\]\]/g, '')) || /אינו/.test(r0.msg), r0.msg);
    assert.ok(check(e, where, i, 1).msg.includes(worked(e)));
  }
});
