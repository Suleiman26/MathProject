// qtypes ea-7-2-a "אפס נפסל": node --test src/topics/equations-advanced/zero-out.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, make, TEXT, check1, msgs1, solved1, check2, solved2, opts3, right3, why3, wrong3, lesson, Q } from './zero-out.js';
import { fx, lint, pieces } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const sides = (eq) => eq.split(' = ').map((s) => fx(s));
const XS = [-3, -1, 2, 5, 7];

test('2000 cards: the SHOWN equation holds at the kept roots, is undefined at 0, step 1 = (left − right)·x, kinds 3:2', () => {
  const cs = cards(41, 2000); let zero = 0;
  for (const it of cs) {
    const [L, R] = sides(it.eq);
    if (it.kind === 'ZERO') zero += 1;
    for (const x of XS) assert.ok(Math.abs((L(x) - R(x)) * x - fx(it.quad)(x)) < 1e-9, it.eq);
    assert.equal(it.roots.length, 2); assert.ok(it.roots[0] < it.roots[1]);
    for (const v of it.roots) assert.equal(Q(it, v), 0);
    assert.ok(!Number.isFinite(L(0)) || !Number.isFinite(R(0)), it.eq); // the equation is not defined at 0
    // kept roots by the SHOWN equation
    const kept = it.roots.filter((v) => Number.isFinite(L(v)) && Math.abs(L(v) - R(v)) < 1e-9);
    assert.deepEqual(kept, it.kept);
    assert.equal(it.kind === 'ZERO', it.roots.includes(0));
    assert.ok(it.A !== 0 && it.m !== 0 && it.b !== 0 && Math.abs(it.m) <= 15 && Math.abs(it.b) <= 40);
    assert.doesNotMatch(it.eq, /\{-|\+ -|- -/);
    // exactly one right option: the option whose roots = the kept roots
    const opts = opts3(it), wantKey = right3(it);
    const sets = { both: it.roots, s1: [it.roots[0]], s2: [it.roots[1]] };
    assert.equal(opts.filter((o) => JSON.stringify(sets[o.key]) === JSON.stringify(kept)).length, 1);
    assert.deepEqual(sets[wantKey], kept);
    assert.ok(check1(it, [String(it.A), `+${it.B}`]).ok.every(Boolean));
    assert.ok(check2(it, [String(it.roots[1]), String(it.roots[0])]).ok.every(Boolean));
    for (const t of [it.eq && `[[${it.eq}]]`, solved1(it), solved2(it), why3(it), lesson(it), TEXT.line1, TEXT.ask3, ...opts.map((o) => o.text)]) assert.deepEqual(lint(t), [], t);
    const lp = pieces(lesson(it)); // x · quad, factored, the roots
    assert.equal(lp[1], `${it.quad} = 0`);
    for (const x of XS) assert.ok(Math.abs(fx(lp[1].split(' = ')[0])(x) - fx(lp[2].split(' = ')[0])(x)) < 1e-9, lp[2]);
    assert.deepEqual([lp[3], lp[4]], it.roots.map((v) => `x = ${v}`));
    // step 1 never prints a root as "x = …"
    assert.doesNotMatch(solved1(it), /\[\[x = /);
  }
  assert.ok(Math.abs(zero / 2000 - 0.6) < 0.03, String(zero));
  for (let seed = 1; seed < 80; seed++) assert.ok(cards(seed, 8).some((it) => it.eq === '{(x + 2)^2|x} = {4|x} + 5'));
  // the card counts of the plan
  const seen = { ZERO: new Set(), KEEP: new Set() };
  const r = seeded(5); for (let i = 0; i < 60000; i++) { const k = i % 2 ? 'ZERO' : 'KEEP'; seen[k].add(make(r, k).sig); }
  assert.equal(seen.ZERO.size, 144); assert.ok(seen.KEEP.size > 700, String(seen.KEEP.size));
});

test('messages: every wrong value gets a true message; shortcuts measured', () => {
  let both = 0, s2 = 0, bzero = 0, n = 0, zero = 0;
  for (const it of cards(42, 1500)) {
    n += 1;
    // step 1: each pattern only when its value is wrong, and the message fits
    for (let va = -20; va <= 20; va++) for (const vb of [it.B, it.B + 1, it.a * it.a + it.b, 2 * it.a, it.a * it.a - it.b - it.m]) {
      if (va === it.A && vb === it.B) continue;
      const res = check1(it, [String(va), String(vb)]);
      assert.ok(res.msgs.length >= 1);
      for (const t of res.msgs) assert.deepEqual(lint(t), [], t);
      for (const t of res.msgs) for (const p of pieces(t)) if (p.includes(' = ') && /\*/.test(p)) { const [l, r] = p.split(' = '); assert.equal(fx(l)(3), fx(r)(3)); }
      if (va === 2 * it.a + it.m && va !== it.A && !(vb !== it.B && va === 2 * it.a && vb === it.a * it.a - it.b - it.m)) assert.ok(res.msgs.includes('מעבירים איבר לאגף השני: הסימן שלו מתהפך'));
      if (/בפיתוח של/.test(res.msgs.join())) assert.equal(vb, 2 * it.a);
    }
    const pair = msgs1(it, 2 * it.a, it.a * it.a - it.b - it.m); assert.match(pair[0], /נכפל ב-\[\[x\]\]/);
    // step 2: wrong values
    for (let v = -12; v <= 12; v++) {
      if (it.roots.includes(v)) continue;
      const res = check2(it, [String(v), String(it.roots[1])]);
      assert.equal(res.ok[0], false);
      const sub = res.msgs.find((t) => /בהצבה/.test(t));
      assert.ok(sub, res.msgs.join());
      assert.equal(Number(pieces(sub)[1]), Q(it, v)); // the value printed is the card's own left side
      if (it.kind === 'ZERO') assert.equal(res.msgs[0], TEXT.common);
    }
    assert.match(check2(it, [String(it.roots[0]), '']).note, /הפתרון השני/);
    // step 3
    const right = right3(it);
    for (const o of opts3(it)) if (o.key !== right) { const w = wrong3(it, o.key); assert.deepEqual(lint(w), [], w); if (it.kind === 'KEEP') assert.ok(w.includes(`x = ${it.roots[o.key === 's1' ? 1 : 0]}`)); }
    if (right === 'both') both += 1; else if (right === 's2') s2 += 1;
    if (it.kind === 'ZERO') zero += 1;
    if (it.B === 0) bzero += 1;
  }
  const pc = (v, d = n) => Math.round((100 * v) / d);
  console.log(`  ea-7-2-a: blind "שני הפתרונות" ${pc(both)}%; ZERO right option 2nd ${pc(zero - s2, zero)}% / 3rd ${pc(s2, zero)}%; "ב = 0" right ${pc(bzero)}%; "0 → drop it" 100% (the rule)`);
  assert.ok(both / n < 0.45 && bzero / n < 0.65);
  assert.ok(s2 / zero > 0.35 && s2 / zero < 0.65);
});
