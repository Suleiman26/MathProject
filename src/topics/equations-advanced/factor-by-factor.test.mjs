import test from 'node:test';
import assert from 'node:assert/strict';
import { GS, NUMS, makeDeck, rules, TEXT, check2, msg2, solved, lesson, parts } from './factor-by-factor.js';
import { ev, lintW, pieces } from './more-testkit.mjs';
import { rng, lintText } from '../../components/tiles/tile-step-testkit.mjs';
import { walk, blindRun } from '../../components/tiles/move-testkit.mjs';

const CARDS = 3000;
const seenNow = (s) => [Math.abs(s.a), Math.abs(s.b)];
test(`${CARDS} cards: every order of moves, every message, step 2, rates`, () => {
  const r = rng(21), deal = makeDeck(r);
  let blind0 = 0, blind3 = 0, neg = 0, withX = 0, states = 0, longest = 0, early1 = 0, sums = 0;
  const tops = new Map();
  for (let i = 0; i < CARDS; i++) {
    const it = deal();
    assert.ok(GS.includes(it.g) && !NUMS.includes(it.g));
    assert.ok(it.A <= 90 && Math.abs(it.B) <= 90 && it.p >= 2 && it.p <= 9 && Math.abs(it.q) >= 2 && Math.abs(it.q) <= 9);
    if (it.q < 0) neg += 1; if (it.x) withX += 1;
    const w = walk(rules, it, (m, s, ids) => {
      const ps = pieces(m);
      if (ids === 'finish') { // true: some tile still works
        assert.ok(NUMS.some((n) => s.a % n === 0 && s.b % n === 0) || (it.x && !s.x)); return;
      }
      if (ids[0] === 'tx') { assert.equal(ps[0], String(Math.abs(s.b))); assert.ok(!it.x || s.x); return; }
      // the number named stands inside the brackets NOW, and the tile really does not divide it
      assert.equal(ps[0], ids[0].slice(1)); assert.ok(seenNow(s).includes(+ps[1])); assert.ok(+ps[1] % +ps[0] !== 0);
    }, (v) => { // the shown line always equals the expression
      const line = v.line.map((p) => p.math).join('').replace(/·/g, '*');
      for (const x of [2, -3, 5]) assert.equal(ev(line, x), ev(it.expr, x), line);
      longest = Math.max(longest, v.line.map((p) => p.math).join(' ').replace(/\^/g, '').length);
    });
    states = Math.max(states, w.states);
    assert.deepEqual(w.end, { g: it.g, x: it.x, a: it.p, b: it.q });
    const b = blindRun(rules, it, r); if (b === 0) blind0 += 1; if (b < 3) blind3 += 1;
    // "one number out (and x), then finish" is never enough
    for (const n of NUMS) { const m = rules.move(rules.start(it), [`t${n}`], it); if (m.state && rules.done({ ...m.state, x: it.x }, it)) early1 += 1; }
    // step 2, for one way of taking out
    const out = []; let s = rules.start(it);
    for (let k = 0; k < 9; k++) { const ok = [...NUMS].sort(() => r() - 0.5).find((n) => s.a % n === 0 && s.b % n === 0); if (!ok) break; out.push(ok); s = rules.move(s, [`t${ok}`], it).state; }
    assert.ok(out.length >= 2);
    if (out.reduce((a, c) => a + c, 0) === it.g) sums += 1;
    assert.deepEqual(check2(it, out, [String(it.g)]).ok, [true]);
    for (const v of [...Array(130).keys()].slice(1).concat(0, -it.g, 2.5)) {
      if (v === it.g) continue;
      const c = check2(it, out, [String(v)]);
      assert.deepEqual(c.ok, [false]);
      const m = msg2(it, out, v); assert.equal(c.msgs[0], m); lintText(m);
      pieces(m).forEach((p) => { assert.ok(p !== String(it.g) && !p.endsWith(`= ${it.g}`), `the answer in: ${m}`);
        if (p.includes('=')) { const [a, z] = p.replace(/·/g, '*').split(' = '); assert.equal(ev(a, 3), ev(z, 3), p); } });
    }
    assert.ok(check2(it, out, ['']).empty); assert.ok(check2(it, out, ['6x']).note); lintText(check2(it, out, ['6x']).note);
    for (const x of [2, -3]) { const [a, z] = pieces(solved(it))[0].split(' = '); assert.equal(ev(a, x), ev(z, x)); assert.equal(ev(parts(it).join('').replace('א', String(it.g)), x), ev(it.expr, x)); }
    lintText(lesson(it, out)); assert.deepEqual(lintW(solved(it), 26), []);
    tops.set(it.g, (tops.get(it.g) || 0) + 1);
  }
  lintText(TEXT.step1.ask); lintText(TEXT.line2);
  assert.equal(early1, 0); assert.equal(sums, 0);
  assert.ok(Math.abs(neg / CARDS - 0.4) < 0.01 && Math.abs(withX / CARDS - 0.7) < 0.01);
  const guess = Math.max(...tops.values()) / CARDS;
  assert.ok(blind0 / CARDS < 0.02 && blind3 / CARDS < 0.15 && guess < 0.2, `${blind0} ${blind3} ${guess}`);
  console.log('ea-2-1-f blind, no mistake', blind0 / CARDS, '· under 3 mistakes', blind3 / CARDS, '· best fixed answer in step 2', guess, '· states ≤', states, '· longest line', longest);
});
