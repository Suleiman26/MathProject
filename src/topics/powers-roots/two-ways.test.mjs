// node --test src/topics/powers-roots/two-ways.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, TEXT, makeDeck, options, question, okText, solvedText } from './two-ways.js';
import { evaluate, eqQ, cleanText, seeded } from './pow-eval.mjs';

const N = 3000, deal = (s, n = N) => { const d = makeDeck(seeded(s)); return Array.from({ length: n }, () => d()); };
const val = (s, v) => evaluate(s, { [v]: 2n });
const drawn = (s) => s.replace(/[{}^ \u00a0]/g, '').length;
const text = (s) => { cleanText(assert, s); assert.doesNotMatch(s, /\]\]\.|\]\][\s,:;.]*\[\[/, s); assert.ok(!/\^/.test(s.replace(/\[\[.*?\]\]/g, '')), s); for (const p of s.matchAll(/\[\[(.*?)\]\]/g)) assert.ok(drawn(p[1]) <= 18, s); };

test('every item: two first steps equal the shown expression, both wrong ones never do; the answers by the shown text', () => {
  assert.ok(ITEMS.length > 300, String(ITEMS.length));
  for (const it of ITEMS) {
    const want = val(question(it, 'x'), 'x'), E = [2, 3].map((x) => evaluate(`x^{${it.E}}`, { x: BigInt(x) }));
    assert.ok(eqQ(want, E[0])); assert.ok(it.E >= 2 && it.E <= 20);
    for (const bad of ['IN', 'OUT']) { const o = options(it, 'x', bad); assert.ok(eqQ(val(o.A, 'x'), want)); assert.ok(eqQ(val(o.B, 'x'), want)); assert.ok(!eqQ(val(o.W, 'x'), want), `${bad} ${o.W} = ${question(it, 'x')}`); assert.equal(new Set(Object.values(o)).size, 3); }
  }
});
test('3000 cards: the checks, the messages, the order of the boxes', () => {
  const cs = deal(5); let inn = 0; const at = [0, 0, 0];
  cs.forEach((c, i) => { if (i) assert.notEqual(c.sig, cs[i - 1].sig); }); assert.equal(new Set(cs.map((c) => c.key)).size, N);
  for (const c of cs) {
    const { it, steps: [s1, s2, s3] } = c, v = it.v, want = val(c.q, v); inn += c.bad === 'IN' ? 1 : 0;
    const wrong = s1.choices.filter((o) => !eqQ(val(o.s, v), want)); assert.equal(wrong.length, 1); at[s1.choices.indexOf(wrong[0])]++;
    for (const o of s1.choices) { const r = s1.check(o.key); assert.equal(!!r.ok, o === wrong[0]); if (!r.ok) text(r.msg); assert.ok(drawn(o.s) <= 20, o.s); }
    assert.match(s1.solvedText, /=/.test(wrong[0].s) ? /./ : wrong[0].s.startsWith('(') ? /כפל את המעריכים/ : /חיבר את המעריך/);
    // a chain line's exponents, read back from the solved text, all equal in value
    for (const [s, right] of [[s2, [it.a + it.b, (it.a + it.b) * it.n, it.E]], [s3, [it.a * it.n, it.b * it.n, it.E]]]) {
      for (const p of s.solved[0].split(' = ')) assert.ok(eqQ(val(p, v), want), p);
      assert.ok(s.check(right.map(String)).ok); assert.equal(s.check(['', '', '']).empty, true); assert.ok(s.check(['x', '1', '2']).note);
      for (let i = 0; i < 3; i++) for (const d of [1, -1, 7]) { const t = [...right]; t[i] += d; const r = s.check(t.map(String)); assert.ok(r.msg || r.note, `${c.q} ${t}`); text(r.msg || r.note); }
    }
    const A = it.a * it.n, B = it.b * it.n, msg = (s, x) => { const r = s.check(x.map(String)); assert.ok(r.msg, x.join()); text(r.msg); return r.msg; };
    assert.match(msg(s2, [it.a * it.b, it.a * it.b * it.n, it.E]), /מחברים/); assert.match(msg(s2, [it.S, it.S + it.n, it.E]), /כופלים/); assert.match(msg(s2, [it.S, it.P, it.P + it.c]), /מחסרים/);
    assert.match(msg(s3, [A, it.b, it.E]), /חל גם על/); assert.match(msg(s3, [it.a + it.n, it.b + it.n, it.E]), /כופלים/); assert.match(msg(s3, [A, B, it.P]), new RegExp(`לחלק ב-\\[\\[${v}\\^\\{${it.c}\\}`));
    if (A * B - it.c !== it.P) assert.match(msg(s3, [A, B, A * B - it.c]), /לא כופלים/);
    assert.ok(s3.check([B, A, it.E].map(String)).note);
    [c.lesson, s1.solvedText, okText('A'), okText('B')].forEach(text);
    // step 1 prints none of the numbers that steps 2 and 3 ask for
    for (const o of s1.choices) for (const e of o.s.matchAll(/\^\{(\d+)\}/g)) assert.equal(Number(e[1]), it.c);
  }
  assert.ok(Math.abs(inn / N - 0.5) < 0.03); for (const k of at) assert.ok(Math.abs(k / N - 1 / 3) < 0.03, at.join());
  for (let s = 1; s < 40; s++) assert.ok(deal(s * 7, 8).some((c) => c.q === '(x^{3} · x^{2})^4 ÷ x^{8}'));
  text(solvedText('IN')); text(solvedText('OUT')); Object.values(TEXT).flat().forEach((x) => cleanText(assert, x));
});
test('shortcuts', () => {
  const cs = deal(8), rate = (f) => cs.filter((c) => { const o = f(c); return o && o.key === 'W'; }).length / N, two = (o) => /\} · /.test(o.s);
  const R = {
    'the first one': (c) => c.steps[0].choices[0], 'the one with one bracket': (c) => c.steps[0].choices.find((o) => !two(o)),
    'the one without brackets': (c) => c.steps[0].choices.find(two), 'the odd one out by its shape': (c) => { const t = c.steps[0].choices.filter(two); return t.length === 1 ? t[0] : c.steps[0].choices.find((o) => !two(o)); },
  };
  for (const [k, f] of Object.entries(R)) { const v = rate(f); console.log(`two-ways: ${k} ${v.toFixed(3)}`); assert.ok(v <= 0.55, k); }
});
