// qtypes ea-6-5-h "ריבועים של מספרים עוקבים": node --test src/topics/equations-advanced/consecutive.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, TEXT, wrong1, check2, msgs2, solved2, rows3, check3, msg3, solved3, lesson } from './consecutive.js';
import { lint, pieces } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
// own evaluator: options have nested brackets, e.g. (x - (x - 1))^2
const ev = (s, x) => Function('x', `return (${s.replace(/(\d)x/g, '$1*x').replace(/\^2/g, '**2')});`)(x);
const XS = [1, 2, 5, 9];

test('2000 cards: the story numbers fit, exactly one option fits the story, Slots identity, shares, fixed card', () => {
  const cs = cards(91, 2000); const sh = { 1: 0, 2: 0, 3: 0, BIG: 0 }, pos = [0, 0, 0, 0];
  for (const it of cs) {
    sh[it.d] += 1; if (it.who === 'BIG') sh.BIG += 1;
    // the SHOWN head: d (1 = עוקבים) and N
    const nums = pieces(it.story).map(Number), N = nums[nums.length - 1], d = /עוקבים/.test(it.story) ? 1 : nums[0];
    assert.equal(d, it.d); assert.equal((it.s + d) ** 2 - it.s ** 2, N); assert.ok(it.s >= 1 && N <= 99);
    // options: the story's x (from the mark line) fits only R; all four texts differ
    assert.equal(new Set(it.opts.map((o) => o.text)).size, 4);
    const x = /הגדול/.test(it.mark) ? it.s + d : it.s;
    const fit = it.opts.filter((o) => { const [l, r] = pieces(o.text)[0].split(' = '); return ev(l, x) === Number(r); });
    assert.deepEqual(fit.map((o) => o.key), ['R']);
    pos[it.opts.findIndex((o) => o.key === 'R')] += 1;
    for (const xx of XS) assert.equal(ev(it.left, xx), ev(it.lin, xx));
    const filled = `${it.parts2[0] === 'א' ? 2 * d : ''}${it.parts2[1]}${d * d}`; for (const xx of XS) assert.equal(ev(it.left, xx), ev(filled, xx));
    assert.ok(check2(it, [String(2 * d), String(d * d)]).ok.every(Boolean) && check3(it, [String(it.s), String(it.s + d)]).ok.every(Boolean));
    for (const t of [it.story, it.mark, TEXT.ask1, TEXT.why1, ...it.opts.map((o) => o.text), solved2(it), solved3(it), lesson(it)]) assert.deepEqual(lint(t), [], t);
    for (const k of ['SQD', 'SUM', 'ORD']) assert.deepEqual(lint(wrong1(it, k)), []);
    const lp = pieces(lesson(it)); assert.equal(ev(lp[1].split(' = ')[0], it.x), N); assert.equal(lp[2], `x = ${it.x}`);
    // step 3 is not free: "2x + 1 = 15" never before step 3
    for (const t of [it.story, it.mark, ...it.opts.map((o) => o.text), solved2(it)]) assert.ok(!t.includes(`${it.lin} = ${N}`));
  }
  const p = (v) => v / 2000;
  assert.ok(Math.abs(p(sh[1]) - 0.5) < 0.03 && Math.abs(p(sh[2]) - 1 / 3) < 0.03 && Math.abs(p(sh.BIG) - 0.4) < 0.03, JSON.stringify(sh));
  for (const v of pos) assert.ok(Math.abs(p(v) - 0.25) < 0.04, pos.join());
  console.log(`  ea-6-5-h: right option at place 1-4: ${pos.map((v) => Math.round(100 * p(v))).join('/')}%; d = 1/2/3 ${[1, 2, 3].map((k) => Math.round(100 * p(sh[k]))).join('/')}%, x = the big one ${Math.round(100 * p(sh.BIG))}%`);
  for (let seed = 1; seed < 80; seed++) assert.ok(cards(seed, 8).some((it) => it.d === 1 && it.who === 'SMALL' && it.N === 15));
});

test('messages: true for their card (BIG cards too), every value ≠ right', () => {
  for (const it of cards(92, 1500)) {
    const { d, s, N } = it;
    for (let va = -10; va <= 12; va++) for (let vb = -10; vb <= 12; vb++) {
      if (va === 2 * d && vb === d * d) continue;
      const ms = msgs2(it, [va, vb]); assert.ok(ms.length >= 1);
      for (const t of ms) { assert.deepEqual(lint(t), [], t); if (/המינוס/.test(t)) assert.equal(it.who, 'BIG'); if (/נשאר, ורק/.test(t)) assert.equal(it.who, 'SMALL'); }
    }
    for (let u = -2; u <= 40; u++) for (const w of [s + d, s, u + d, 3]) {
      if (u === s && w === s + d) continue;
      const t = msg3(it, u, w); assert.deepEqual(lint(t), [], t);
      if (/כאן/.test(t)) { assert.equal(it.who, 'BIG'); assert.equal(u, s + d); }
      if (/^עם/.test(t)) { const [a, b, diff, want] = pieces(t).map(Number); assert.equal(b - a, d); assert.equal(b * b - a * a, diff); assert.equal(want, N); assert.notEqual(diff, N); }
    }
    assert.equal(rows3().length, 2);
    if (it.who === 'SMALL') assert.ok(msgs2(it, [-2 * d, d * d]).includes('המקדם של [[x]] כאן חיובי'));
  }
});
