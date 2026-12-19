// node --test src/topics/parabola-practice/types/two-answers.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, check, fail, wrong1, why1, head, solved, steps, TEXT, OPTS } from './two-answers.js';
import { rng, elCount } from './pp-kit.js';

const N = 5000;
const cards = (() => { const r = rng(2201); return Array.from({ length: N }, (_, i) => make(r, `t${i}`)); })();
const share = (f) => cards.filter(f).length / N;
const near = (v, want, tol = 0.02) => assert.ok(Math.abs(v - want) <= tol, `${v} vs ${want}`);
const texts = (it) => [head(it), why1(it), TEXT.ask1, TEXT.ask2, TEXT.lesson, TEXT.label1, TEXT.label2,
  ...OPTS.filter((o) => o.key !== it.kind).map((o) => wrong1(it, o.key)), ...(it.kind === 'two' ? [solved(it)] : [])];

test('answers: exactly the p with a(x0 − p)^2 = y0 (brute force −20…20 step 0.5); one / none cards 1 / 0', () => {
  for (const it of cards) {
    const sols = [];
    for (let p = -20; p <= 20; p += 0.5) if (Math.abs(it.a * (it.x0 - p) ** 2 - it.y0) < 1e-9) sols.push(p);
    assert.deepEqual(sols, it.ans.slice().sort((x, y) => x - y));
    assert.equal(steps(it), it.kind === 'two' ? 2 : 1);
    assert.ok(Object.is(it.y0, 0) || it.y0 !== 0, 'y0 is never −0');
    assert.ok(it.x0 !== 0 && Math.abs(it.x0) <= 6);
    if (it.kind !== 'one') { assert.ok(it.d >= 2 && it.d <= 5); assert.equal(Math.abs(it.y0), it.d * it.d); }
    if (it.kind === 'two') assert.ok(it.ans.every((v) => Math.abs(v) <= 9));
  }
});

test('shares: kinds 50 / 25 / 25, a = −1 50%, "always two" 50%, sign-blind 62.5%, "x0 ± |y0|" 0%', () => {
  near(share((it) => it.kind === 'two'), 0.5);
  near(share((it) => it.kind === 'one'), 0.25);
  near(share((it) => it.kind === 'none'), 0.25);
  near(share((it) => it.a === -1), 0.5);
  const blind = share((it) => (it.y0 > 0 ? 'two' : it.y0 === 0 ? 'one' : 'none') === it.kind);
  near(blind, 0.625);
  assert.ok(blind < 0.65);
  const tw = cards.filter((it) => it.kind === 'two');
  assert.equal(tw.filter((it) => it.ans.includes(it.x0 + Math.abs(it.y0)) || it.ans.includes(it.x0 - Math.abs(it.y0))).length, 0);
  assert.equal(tw.filter((it) => it.ans[0] === -it.ans[1]).length, 0);
});

test('head is true on every kind (Fable MUST: "מחפשים p כך ש… תעבור"); no "קודקוד", no ">", no "^" outside math, no ". " after math', () => {
  for (const it of cards) {
    assert.ok(head(it).startsWith('מחפשים [[p]] כך שהפרבולה [[y = '), head(it));
    assert.ok(head(it).includes(it.a === 1 ? '[[y = (x - p)^2]]' : '[[y = -(x - p)^2]]'));
    for (const t of texts(it)) {
      assert.ok(!t.includes('קודקוד'), t);
      assert.ok(!/[>≥]/.test(t) && !/\]\]\./.test(t) && !t.includes('+ -') && !t.includes('- -'), t);
      assert.ok(!t.replace(/\[\[.*?\]\]/g, '').includes('^'), t);
      assert.ok(elCount(t, 1) <= 40, t);
    }
  }
});

test('step 1 messages: never print a value of p before the end; true facts by kind', () => {
  for (const it of cards) {
    for (const o of OPTS) {
      if (o.key === it.kind) continue;
      const m = wrong1(it, o.key);
      assert.ok(!/p = /.test(m), m);
      if (it.kind === 'two') assert.ok(m.includes(`[[${it.d * it.d}]]`));
      if (it.kind === 'none') assert.match(m, /אף פעם לא/);
    }
    if (it.kind === 'one') assert.ok(why1(it).includes(`[[p = ${it.x0}]]`));
  }
});

test('step 2: any order; duplicate rule; line 1 recomputed for every wrong t; line 2 only for x0 ± d^2 with one box wrong', () => {
  for (const it of cards.filter((c) => c.kind === 'two')) {
    const [p1, p2] = it.ans;
    assert.deepEqual(check(it, [String(p1), String(p2)]).ok, [true, true]);
    assert.deepEqual(check(it, [String(p2).replace('-', '−'), String(p1)]).ok, [true, true]);
    const dup = check(it, [String(p1), String(p1)]);
    assert.deepEqual(dup.ok, [true, false]);
    assert.deepEqual(dup.msgs, [`את [[${p1}]] כבר כתבתם: יש עוד ערך`]);
    for (const t of [0, it.x0, it.x0 + it.d * it.d, it.x0 - it.d * it.d, p1 - 1, p2 + 3, -p1, 2.5, -1.5]) {
      if (it.ans.includes(t)) continue;
      const r = check(it, [String(p1), String(t)]);
      assert.deepEqual(r.ok, [true, false]);
      const m = /^עם \[\[p = (-?[\d.]+)\]\] מקבלים \[\[(-?)\((-?\d+) - \(?(-?[\d.]+)\)?\)\^2\]\], כלומר \[\[(-?[\d.]+)\]\], ולא \[\[(-?\d+)\]\]$/.exec(r.msgs[0]);
      assert.ok(m, r.msgs[0]);
      assert.equal(Number(m[1]), t);
      assert.equal(Number(m[4]), t);
      if (t < 0) assert.ok(r.msgs[0].includes(`- (${t}))^2`), r.msgs[0]);
      assert.equal(Number(m[3]), it.x0);
      assert.equal(m[2] === '-' ? -1 : 1, it.a);
      assert.ok(Math.abs(Number(m[5]) - it.a * (it.x0 - t) ** 2) < 1e-9 && !/\d\.\d{4}/.test(m[5]));
      assert.equal(Number(m[6]), it.y0);
      const slip = t === it.x0 + it.d * it.d || t === it.x0 - it.d * it.d;
      assert.equal(r.msgs.length, slip ? 2 : 1);
      if (slip) assert.equal(r.msgs[1], `[[${it.d * it.d}]] הוא הריבוע: חפשו מספר שהריבוע שלו [[${it.d * it.d}]]`);
      assert.ok(elCount(r.msgs.join(' '), 2) <= 40, r.msgs.join(' '));
      for (const g of r.msgs.join(' ').matchAll(/\[\[(.*?)\]\]/g)) assert.ok(g[1].replace(/\^/g, '').length <= 18, `piece too wide at 320px: ${g[1]}`);
      const both = check(it, [String(t), String(t + 100)]);
      assert.deepEqual(both.ok, [false, false]);
      assert.equal(both.msgs.length, 2);
      assert.equal(check(it, [String(t), String(t)]).msgs.length, 1);
    }
  }
});

test('fixed card: (5, 4), a = 1 → 3 and 7, dealt among the first 8; a 1-step card exists', () => {
  const r = rng(5);
  const deck = makeDeck(r);
  const first = Array.from({ length: 8 }, () => deck());
  const f = first.find((c) => c.key.startsWith('fixed'));
  assert.ok(f);
  assert.equal(head(f), 'מחפשים [[p]] כך שהפרבולה [[y = (x - p)^2]] תעבור דרך הנקודה [[(5, 4)]]');
  assert.deepEqual(f.ans, [3, 7]);
  assert.equal(solved(f), '[[p = 3]] או [[p = 7]]: שתי פרבולות, אחת מכל צד של הנקודה');
  assert.ok(cards.some((c) => steps(c) === 1));
  const neg = cards.find((c) => c.kind === 'one' && c.a === -1);
  assert.ok(head(neg).endsWith(`[[(${neg.x0}, 0)]]`));
});
