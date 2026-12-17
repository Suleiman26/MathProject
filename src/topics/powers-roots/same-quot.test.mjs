/* node --test src/topics/powers-roots/same-quot.test.mjs
   "אותה מנה, שלוש דרכים" (qtypes pr-2-2-e): every readout and message read back by the independent exact reader
   (./pow-eval.mjs), the deck's rules, and how much guessing can win. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, eqQ, toQ, cleanText, seeded } from './pow-eval.mjs';
import { CARDS, EMIN, EMAX, NEED, target, pairsOf, check, okLine, lesson, question, readout, makeDeck, keyOf, slotSub, TEXT } from './same-quot.js';

const chainOk = (m, vars = {}) => { const p = m.split('=').map((s) => evaluate(s, vars)); return p.every((v) => eqQ(v, p[0])); };
const maths = (t) => [...t.matchAll(/\[\[(.*?)\]\]/g)].map((x) => x[1]);

test('cards: the target is b^d, at least four pairs with exponents 1–10, the question names the number', () => {
  for (const it of CARDS) {
    assert.ok(pairsOf(it).length >= NEED + 1, `${it.b}^${it.d}`);
    assert.ok(eqQ(evaluate(`${it.b}^${it.d}`, {}), toQ(target(it))));
    cleanText(assert, question(it));
    assert.equal(maths(question(it))[0], String(target(it)));
  }
});

test('every slider position: the readout is exact; right exactly when bⁿ ÷ bᵐ = target; messages true', () => {
  const traps = new Set();
  for (const it of CARDS) {
    const T = toQ(target(it));
    for (let n = EMIN; n <= EMAX; n++) for (let m = EMIN; m <= EMAX; m++) {
      const [a, b] = readout(it, n, m);
      const s = `${a} ${b}`;
      assert.ok(chainOk(s), s);
      const truth = eqQ(evaluate(a, {}), T);
      for (const w of [0, 1]) {
        const r = check(it, n, m, [], w);
        assert.equal(!!r.ok, truth, `${it.b} ${n} ${m}`);
        if (r.ok) continue;
        traps.add(r.trap);
        cleanText(assert, r.msg);
        for (const x of maths(r.msg)) assert.ok(chainOk(x), x);
        // "ולא T": the shown quotient is NOT the target
        if (/ולא/.test(r.msg)) assert.ok(r.msg.includes(`ולא ${target(it)}`));
        if (w >= 1 && (r.trap === 'low' || r.trap === 'high')) assert.ok(r.msg.includes(`[[${target(it)} = ${it.b}^${it.d}]]`));
      }
    }
  }
  assert.deepEqual([...traps].sort(), ['div', 'high', 'low', 'same', 'small']);
});

test('a pair found before is a note (not counted); the last pair ends the card; ok lines and the lesson are true', () => {
  for (const it of CARDS) {
    const ps = pairsOf(it);
    const found = [];
    for (let k = 0; k < NEED; k++) {
      const [n, m] = ps[k];
      const r = check(it, n, m, found.map(([a, b]) => keyOf(a, b)));
      assert.ok(r.ok);
      assert.equal(r.left, NEED - k - 1);
      const t = okLine(it, n, m, r.left);
      cleanText(assert, t);
      for (const x of maths(t)) assert.ok(chainOk(x), x);
      found.push([n, m]);
      assert.ok(check(it, n, m, found.map(([a, b]) => keyOf(a, b))).dup);
    }
    const l = lesson(it, found);
    cleanText(assert, l);
    for (const x of maths(l)) assert.ok(chainOk(x, { n: 9, m: 4 }), x);
    for (const [n, m] of found) assert.ok(chainOk(slotSub(it, n, m)) && n - m === it.d);
    assert.ok(TEXT.win && TEXT.dup);
  }
});

test('guessing: a random pair wins ≤ 10%; only "n − m = d" wins; "n ÷ m = d" never does unless it is also n − m', () => {
  let hit = 0, all = 0;
  for (const it of CARDS) for (let n = EMIN; n <= EMAX; n++) for (let m = EMIN; m <= EMAX; m++) {
    all++;
    const ok = !!check(it, n, m).ok;
    if (ok) hit++;
    assert.equal(ok, n - m === it.d);
    if (n !== m && n % m === 0 && n / m === it.d && n - m !== it.d) assert.equal(check(it, n, m).trap, 'div');
  }
  assert.ok(hit / all <= 0.1, `${hit}/${all}`);
});

test('deck: the idea first (2, 16), then every card in each round, never again within 6', () => {
  const d = makeDeck(seeded(5), { idea: true });
  const first = d();
  assert.equal(`${first.b}:${first.d}`, '2:4');
  const ids = [];
  for (let i = 0; i < 200; i++) { const c = d(); ids.push(`${c.b}:${c.d}`); }
  for (let i = 0; i < ids.length; i++) for (let j = Math.max(0, i - 6); j < i; j++) assert.notEqual(ids[i], ids[j], `${i}`);
  assert.equal(new Set(ids).size, CARDS.length);
});
