// node --test src/topics/parabola-practice/types/two-coefs.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, make, AS, CMAX, CARDS, FIRST, WIN, TEXT, spec, pic, ask1, ask2, check1, check2, msg2, solved1, solved2, line, formula } from './two-coefs.js';
import { rng } from './pp-kit.js';
import { fnOf } from './graph-types.testkit.mjs';
import { roomy, curve } from './graph-kit.js';
import { checkSlide, lint } from '../../../components/slide/slide-testkit.mjs';

const N = 3000, r0 = rng(3), cards = Array.from({ length: N }, (_, i) => make(r0, `c${i}`));
const val = (s) => (s.includes('{1|2}') ? (s.startsWith('-') ? -0.5 : 0.5) : Number(s));
const maths = (m) => [...m.matchAll(/\[\[(.*?)\]\]/g)].map((g) => g[1]);
const fn = (t) => fnOf(t.replace('{1|2}', '0.5'));

test('step 1: one right pair, true messages, the open picture does not know a', () => {
  const out = checkSlide({
    makeDeck: () => makeDeck(rng(8)), n: 1500,
    spec: (it) => ({
      ...spec(it), says: [`a = ${it.a}]`, formula(it)], other: { ...it, a: AS.find((a) => a !== it.a) },
      truth: (v, m) => {
        const g = maths(m);
        if (m.includes('ציר')) return v.c !== it.c && g[0] === `c = ${v.c}` && Number(g[2]) === v.c && Number(g[3]) === it.c;
        const [a, c, x, h, q] = g.map((s) => val(s.replace(/^[acx] = /, '')));
        return a === v.a && c === v.c && c === it.c && x === it.p && Math.abs(h - (v.a * x * x + v.c)) < 1e-9 && q === it.q && h !== q;
      },
    }),
  });
  console.log('pp-1-1-d', JSON.stringify(out), CARDS); assert.equal(out.places, 88); assert.ok(out.cards > 90);
});
test('cards: both points from the printed question fit the printed formula; no point covers a number; the start is wrong in both', () => {
  for (const it of [...FIRST, ...cards]) {
    const [p, q] = [...ask1(it).matchAll(/\((-?\d+), (-?\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]), f = fn(maths(solved1(it)).at(-1));
    assert.equal(f(p[0]), p[1]); assert.equal(f(q[0]), q[1]); assert.notEqual(p[1], q[1]);
    assert.ok(it.start.a !== it.a && it.start.c !== it.c && AS.includes(it.start.a) && Math.abs(it.start.c) <= CMAX);
    assert.ok(roomy(WIN, [p, q], pic(it, { v: it.start, tested: null, over: false }).still));
    [ask1(it), ask2(it), solved1(it), solved2(it)].forEach((s) => lint(s));
  }
  // every parabola the two sliders can give shows at least 1.5 units of itself
  for (const a of AS) for (let c = -CMAX; c <= CMAX; c++) { const y = curve({ a, h: 0, k: c }, WIN).pts.map((p) => p[1]); assert.ok(Math.max(...y) - Math.min(...y) >= 1.5, `${a} ${c}`); lint(`[[${Object.values(line({ a, c })).join(' ')}]]`); }
  Object.values(TEXT).forEach((s) => lint(s)); assert.equal(formula({ a: -0.5, c: 2 }), 'y = -{1|2}x^2 + 2');
});
test('step 2 and the shortcuts', () => {
  const hit = {}, one = {}, add = (o, k) => { o[k] = (o[k] || 0) + 1; };
  for (const it of cards) {
    const Y = fn(maths(solved1(it)).at(-1))(it.X); assert.equal(Y, it.Y); assert.deepEqual(check2(it, [String(Y)]).ok, [true]);
    assert.ok(Math.abs(it.X) > 3 && (Math.abs(it.Y) > 6 || Math.abs(it.X) > 7 || Math.abs(it.X) >= 4));
    const tries = { double: 2 * it.a * it.X + it.c, 'no c': it.a * it.X ** 2, 'power last': (it.a * it.X) ** 2 + it.c, sign: -it.a * it.X ** 2 + it.c, c: it.c, zero: 0, half: 0.5 };
    for (const [k, v] of Object.entries(tries)) {
      if (Math.abs(v - Y) < 1e-9) { add(hit, k); continue; }
      const { ok, msgs } = check2(it, [String(v)]); assert.deepEqual(ok, [false]); lint(msgs[0], { fb: true }); assert.ok(!msgs[0].includes(`[[${Y}]]`), msgs[0]);
      if (/ולא/.test(msgs[0])) assert.equal(v, it.a * 2 * it.X + it.c);
    }
    for (const [k, v] of Object.entries({ 'a = q': it.q, 'a = q - c': it.q - it.c, 'a = c - q': it.c - it.q, 'a = q : p²': it.q / it.p ** 2, 'a = (q - c) : p': (it.q - it.c) / it.p })) if (v === it.a) add(one, k);
    if (Math.abs(it.p) > 1) add(one, '|p| > 1');
  }
  const pc = (o) => JSON.stringify(Object.fromEntries(Object.entries(o).map(([k, v]) => [k, +(v / N).toFixed(3)])));
  console.log('pp-1-1-d step 1', pc(one), 'step 2', pc(hit)); for (const [k, v] of Object.entries({ ...one, ...hit })) if (k !== '|p| > 1') assert.ok(v / N < 0.5, k);
  assert.equal(solved1(FIRST[0]), '[[a + 3 = 1]], ולכן [[a = -2]] והנוסחה היא [[y = -2x^2 + 3]]'); assert.equal(solved2(FIRST[0]), '[[4^2 = 16]], ולכן [[-2 * 16 + 3 = -29]]');
  assert.equal(check1(FIRST[0], { a: 2, c: 3 }).msg, 'עם [[a = 2]] ועם [[c = 3]] הגובה ב-[[x = 1]] הוא [[5]], ולא [[1]]'); assert.match(msg2(FIRST[0], -13), /16\]\], ולא \[\[8/);
  assert.match(msg2(FIRST[0], 67), /כופלים במספר \[\[-2\]\]$/); assert.match(msg2({ ...FIRST[0], a: 2, Y: 35 }, 67), /כופלים ב-\[\[2\]\]$/);
  for (const it of cards) for (const v of [2 * it.a * it.X + it.c, it.a * it.X ** 2, (it.a * it.X) ** 2 + it.c, -it.Y, 0.5]) assert.doesNotMatch(msg2(it, v), /-[א-ת]/);
});
