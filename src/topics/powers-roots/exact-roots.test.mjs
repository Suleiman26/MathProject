/* node --test src/topics/powers-roots/exact-roots.test.mjs
   "שורשים של שברים ועשרוניים" (qtypes pr-4-1-a): every shown chain judged exactly by squares (./root-eval.mjs);
   the right answer accepted, every wrong one gets a true message; the deck keeps its shares. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KINDS, items, question, solvedLine, lesson, check, makeDeck, TEXT, HINT } from './exact-roots.js';
import { sq, eqR, chainTrue, textOk, seeded } from './root-eval.mjs';

const B = BigInt;
const answerOf = (it) => (it.kind === 'FR' ? [String(it.a), String(it.b)] : [String(it.r)]);

test('every item: the root is exact, the chain and the lesson are true, the answer is accepted', () => {
  for (const kind of KINDS) {
    const all = items(kind);
    assert.ok(all.length >= 12, `${kind} ${all.length}`);
    for (const it of all) {
      const q = question(it);
      // the root of what is shown, squared back, is what is under it
      assert.ok(chainTrue(solvedLine(it)), solvedLine(it));
      assert.ok(chainTrue(`${q} = ${it.kind === 'FR' ? `{${it.a}|${it.b}}` : it.r}`), q);
      textOk(assert, lesson(it));
      assert.ok(check(it, answerOf(it)).ok, `${q} ${answerOf(it)}`);
      if (kind === 'FR') assert.equal(Number(B(it.a) % 1n), 0) || assert.ok(it.a !== it.b);
    }
  }
});

test('fractions: every n/d 0–30 / 1–30 → ok, a "reduce" note (equal value) or a true message', () => {
  for (const it of items('FR')) for (let n = 0; n <= 30; n++) for (let d = 1; d <= 30; d++) {
    const res = check(it, [String(n), String(d)], (n + d) % 2);
    const equal = n * it.b === d * it.a;
    if (n === it.a && d === it.b) { assert.ok(res.ok); continue; }
    if (equal) { assert.equal(res.note, TEXT.reduce); continue; }
    assert.ok(res.msg, `${n}/${d}`);
    textOk(assert, res.msg);
    if ((n + d) % 2) assert.ok(res.msg.endsWith(HINT.FR));
  }
  const it = items('FR')[0];
  assert.ok(check(it, ['', '']).empty);
  assert.equal(check(it, ['3', '']).note, TEXT.both);
  assert.equal(check(it, ['3', '0']).note, TEXT.zero);
  assert.equal(check(it, ['x', '2']).note, TEXT.whole);
  assert.equal(check(it, ['-1', '2']).msg, TEXT.neg);
});

test('decimals: every 0.00–3.00 and whole 0–20 → ok only for the root, else a true message', () => {
  for (const it of items('DEC')) {
    for (let h = 0; h <= 300; h++) {
      const s = (h / 100).toFixed(2);
      const res = check(it, [s], h % 2);
      if (eqR(sq(s), sq(it.r))) { assert.ok(res.ok, s); continue; }
      assert.ok(res.msg, s);
      textOk(assert, res.msg);
    }
    for (let v = 0; v <= 20; v++) { const res = check(it, [String(v)]); assert.ok(res.msg); textOk(assert, res.msg); }
    assert.ok(check(it, [it.r.replace('.', ',')]).ok);
    assert.ok(check(it, [it.r.replace(/^0/, '')]).ok);
    assert.equal(check(it, ['1/2']).note, TEXT.dec);
    assert.equal(check(it, ['-0.5']).msg, TEXT.neg);
    // two digits after the point inside, one in the root (the lesson says so)
    assert.match(String(it.N), /\.\d\d$/);
    assert.match(String(it.r), /\.\d$/);
  }
});

test('round numbers and products: every whole 0–600 → ok only for the root, else a true message', () => {
  for (const kind of ['ROUND', 'PROD']) for (const it of items(kind)) {
    if (kind === 'ROUND') { const z = /0*$/.exec(String(it.N))[0].length; assert.equal(z % 2, 0); assert.equal(/0*$/.exec(String(it.r))[0].length, z / 2); }
    for (let v = 0; v <= 600; v++) {
      const res = check(it, [String(v)], v % 2);
      if (v === it.r) { assert.ok(res.ok); continue; }
      assert.ok(res.msg, `${v}`);
      textOk(assert, res.msg);
    }
    assert.equal(check(it, ['2.5']).note, TEXT.int);
  }
});

test('deck: kinds one quarter each (±3%), no item twice within 10 of its kind', () => {
  const d = makeDeck(seeded(7));
  const n = Object.fromEntries(KINDS.map((k) => [k, 0]));
  const seen = Object.fromEntries(KINDS.map((k) => [k, []]));
  const N = 4000;
  for (let i = 0; i < N; i++) {
    const c = d();
    const it = c.it;
    n[it.kind]++;
    const id = question(it);
    assert.ok(!seen[it.kind].slice(-10).includes(id), id);
    seen[it.kind].push(id);
    assert.equal(c.steps.length, 1);
    assert.equal(c.steps[0].row.filter((p) => p.t !== 'm').length, 1);
  }
  for (const k of KINDS) assert.ok(Math.abs(n[k] / N - 0.25) < 0.03, `${k} ${n[k]}`);
});

test('review fix: 5–6 digit whole answers are read (√40000 typed 20000 is a counted mistake, not "type a whole number")', () => {
  for (const it of items('ROUND').filter((x) => x.r >= 200)) {
    const r = check(it, [String(it.r * it.r / 2)]); assert.ok(r.msg && !r.note, JSON.stringify(r)); assert.ok(r.msg.includes(`${it.r * it.r / 2}`));
  }
  const fr = items('FR')[0];
  assert.ok(check(fr, ['-2', '-3']).note, 'both minus: a note'); assert.ok(!check(fr, ['-2', '-3']).msg);
  assert.ok(items('DEC').every((x) => x.r !== '0.45') && /0\.45/.test(TEXT.dec));
});
