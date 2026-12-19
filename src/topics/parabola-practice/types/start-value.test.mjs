// node --test src/topics/parabola-practice/types/start-value.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, FIXED, head, ask1, wrong1, why1, label2, ask2, msg2, check2, solved2, formula, yAt, leakTexts, numsIn, TEXT } from './start-value.js';
import { rng, elCount } from './pp-kit.js';

const N = 5000;
const cards = (() => { const r = rng(71); return Array.from({ length: N }, (_, i) => make(r, `v${i}`)); })();
const rate = (f) => cards.filter(f).length / N;
/** the formula as shown, evaluated by direct substitution (not through A, p, q) */
const evalShown = (it, t) => Function('t', `return ${formula(it).replace(/(\d)t/g, '$1*t').replace(/(\d|\))\(/g, '$1*(').replace(/\^2/g, '**2').replace(/^-\(/, '-1*(').replace(/^-t/, '-1*t')};`)(t);

test('cards: S and V answers by direct substitution of the shown formula; all four meanings checked by value', () => {
  for (const it of [...cards, FIXED[0]('t')]) {
    let top = -Infinity, when = null;
    for (let t = 0; t <= 10; t += 0.5) { const v = evalShown(it, t); if (v > top) { top = v; when = t; } }
    const start = evalShown(it, 0);
    assert.equal(it.form === 'S' ? top : start, it.ans, formula(it));
    const means = { start: start === it.N, top: top === it.N, when: when === it.N, rate: false };   // the change per hour is never constant
    assert.equal(Object.values(means).filter(Boolean).length, 1, `${formula(it)} N=${it.N}`);
    assert.ok(means[it.right]);
    assert.notEqual(it.ans, it.N, 'step 2 never asks for the written number');
    assert.notEqual(start, top);
    if (it.story === 'b' && it.form === 'S') assert.ok([20, 30].includes(it.B));
    if (it.story === 'b') assert.ok(it.q <= 57 && it.C >= 1, 'a ball between 1 m and 57 m');
    if (it.story === 'g' && it.form === 'S') assert.ok(it.p >= 3);
    if (it.story === 'g' && it.form === 'S') assert.ok(it.q <= 40 && it.C !== it.p);
  }
});

test('top − start is not one constant (Fable result MUST): per story and form more than one value; both ball B appear', () => {
  for (const st of ['g', 'b']) for (const fm of ['S', 'V']) {
    const diffs = new Set(cards.filter((it) => it.story === st && it.form === fm).map((it) => it.q - it.C));
    assert.ok(diffs.size > 1, `${st}${fm}: ${[...diffs]}`);
  }
  const bs = new Set(cards.filter((it) => it.story === 'b' && it.form === 'S').map((it) => it.B));
  assert.deepEqual([...bs].sort(), [20, 30]);
  const sum = cards.filter((it) => it.form === 'S').filter((it) => it.B + it.C === it.ans).length / cards.filter((it) => it.form === 'S').length;
  console.log(`pp-7-1-c: "add the last two numbers" on S cards ${sum.toFixed(3)}`);
  assert.ok(sum < 0.28);   // only the ball cards with B = 20 (5p^2 = 10p at p = 2): half of the ball S cards, 12.5% of the deck
});

test('the fixed card: y = −t^2 + 8t + 12: 12 is the start, the top 28', () => {
  const f = FIXED[0]('t');
  assert.equal(head(f), 'הטמפרטורה בחממה, במעלות, [[t]] שעות אחרי תחילת המדידה: [[y = -t^2 + 8t + 12]]');
  assert.equal(ask1(f), 'מה אומר המספר [[12]] בנוסחה?');
  assert.equal(f.right, 'start'); assert.equal(f.ans, 28); assert.equal(label2(f), 'הערך הגבוה ביותר');
  for (let s = 1; s <= 30; s++) { const d = makeDeck(rng(s)); assert.equal(Array.from({ length: 8 }, () => d()).filter((it) => it.key.startsWith('fixed')).length, 1); }
});

test('no message of step 1 or 2 prints the step-2 answer (Fable MUST 1); every message number recomputed', () => {
  for (const it of cards) {
    for (const s of leakTexts(it)) assert.ok(!numsIn(s).includes(it.ans), `${s} | ${it.ans}`);
    for (const o of it.opts) {
      if (o.key === it.right) continue;
      const m = wrong1(it, o.key);
      if (o.key === 'top') { const g = m.match(/\[\[(-?\d+)\]\] מתקבל כאשר \[\[t = 0\]\], וכבר כאשר \[\[t = 1\]\] מקבלים \[\[(-?\d+)\]\]/); assert.equal(Number(g[1]), evalShown(it, 0)); assert.equal(Number(g[2]), evalShown(it, 1)); }
      if (o.key === 'start') { const g = m.match(/\[\[(-?\d+)\]\] מתקבל כאשר \[\[t = (\d+)\]\]/); assert.equal(evalShown(it, Number(g[2])), Number(g[1])); }
      if (o.key === 'rate') { const g = m.match(/\[\[(-?\d+)\]\].*\[\[(-?\d+)\]\]/); assert.equal(Number(g[1]), evalShown(it, 1) - evalShown(it, 0)); assert.equal(Number(g[2]), evalShown(it, 2) - evalShown(it, 1)); assert.notEqual(g[1], g[2]); }
      assert.ok(elCount(m) + 1 <= 40, m);
      assert.ok(!/\]\]\./.test(m));
    }
    const typedStart = msg2(it, it.C);
    if (it.form === 'S') { const g = typedStart[0].match(/t = 1\]\] (?:היא|הוא) \[\[(-?\d+)\]\]/); assert.equal(Number(g[1]), evalShown(it, 1)); }
    assert.deepEqual(check2(it, [String(it.ans)]).ok, [true]);
    for (const t of [it.N, it.p, 0, 99, it.ans + 0.5]) for (const ln of msg2(it, t)) { assert.ok(elCount(ln, 1) + 1 <= 40); assert.ok(!/\]\]\./.test(ln)); }
    assert.ok(!/\]\]\./.test(why1(it) + ask1(it) + ask2(it) + head(it) + solved2(it)));
  }
  assert.ok(!/\]\]\./.test(TEXT.lesson));
});

test('V slips: typed q, typed q + |A|p^2, ball typed q − p^2 get their own line', () => {
  for (const it of cards.filter((c) => c.form === 'V').slice(0, 500)) {
    assert.match(msg2(it, it.q)[0], /וההתחלה היא כאשר/);
    assert.match(msg2(it, it.q - it.A * it.p * it.p)[0], /לפני הסוגריים/);
    if (it.A === -5) assert.equal(msg2(it, it.q - it.p * it.p)[0], 'לפני הסוגריים יש [[-5]]');
  }
});

test('shortcuts (5000 cards; numbers in the report)', () => {
  const always = (k) => rate((it) => it.right === k);
  const pos = [0, 1, 2, 3].map((i) => rate((it) => it.opts[i].key === it.right));
  const longest = rate((it) => it.opts.reduce((a, b) => (b.text.length > a.text.length ? b : a)).key === it.right);
  const stories = rate((it) => it.story === 'g');
  console.log(`pp-7-1-c: always-the-start ${always('start').toFixed(3)}, always-the-top ${always('top').toFixed(3)}, right option by place ${pos.map((v) => v.toFixed(3)).join('/')}, longest option ${longest.toFixed(3)}, greenhouse ${stories.toFixed(3)}, blind 0.25`);
  assert.ok(Math.abs(always('start') - 0.5) < 0.02 && Math.abs(always('top') - 0.5) < 0.02);
  for (const v of pos) assert.ok(v <= 0.3);
  assert.ok(longest <= 0.35);
  assert.ok(Math.abs(stories - 0.5) < 0.02);
});
