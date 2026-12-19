/* qtypes lf-3-1-h "מחירון: מה אומר כל מספר?": node --test src/topics/linear-function/price-rule.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { STORIES, make, story, intro2, rows2, msg1, check1, msg2, check2, solved2, ask3, optText, msg3, why3, count, costs, TEXT } from './price-rule.js';
import { makeDeck } from './more-kit.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const clean = (s) => !/undefined|NaN|null|\[\[\]\]/.test(s);
const small = (s) => clean(s) && (s.match(/\[\[/g) || []).length <= 4 && s.length <= 170;

test('cards: every guard on 3000 cards; Δx = 2 tables 30%; the far n is not in the table', () => {
  const r = seeded(21);
  let two = 0, big = 0;
  for (let t = 0; t < 3000; t++) {
    const it = make(r);
    const { a, b, xs, ys, n } = it;
    assert.ok(a >= 4 && a <= 30 && b >= 10 && b <= 60 && b !== a && b !== 2 * a);
    assert.ok(it.step === 1 ? xs.join() === '1,2,3' : xs.join() === '2,4,6');
    if (it.step === 2) { two++; assert.equal(n % 2, 0); }
    if (b > a) big++;
    assert.ok(n >= 8 && n <= 20 && !xs.includes(n) && it.ans === a * n + b && it.ans <= 700);
    ys.forEach((y, i) => assert.equal(y, a * xs[i] + b));
    assert.equal(new Set(it.opts).size, 3);
    assert.ok(it.opts.includes('R') && it.opts.includes('S'));
    // T / U always false: b is never the price of two items, a never the price of one
    assert.ok(b !== 2 * a + b && a !== a + b);
    // the traps of step 2 are three different numbers
    const traps = [it.ans, a * n, (it.y1 * n) / it.x1];
    assert.equal(new Set(traps).size, 3);
    // step 1 right, and the traps get their own message
    assert.deepEqual(check1(it, [String(a), String(b)]).ok, [true, true]);
    assert.deepEqual(check2(it, [String(it.ans)]).ok, [true]);
  }
  assert.ok(Math.abs(two / 3000 - 0.3) <= 0.04, `Δx=2 ${two / 3000}`);
  assert.ok(Math.abs(big / 3000 - 0.5) <= 0.04, `the fee is the bigger number ${big / 3000}`);
});

test('every message rule fires, and every message is true on a Δx = 2 table too', () => {
  const r = seeded(22);
  let seen = new Set();
  for (let t = 0; t < 3000; t++) {
    const it = make(r);
    const { a, b, x1, y1, n, s } = it;
    const m = (vals, i) => check1(it, vals).msgs;
    const sw = m([String(b), String(a)]);
    assert.equal(sw.length, 1); assert.match(sw[0], /החלפתם/); seen.add('swap');
    const y1a = m([String(y1), String(b)]);
    assert.match(y1a[0], new RegExp(`\\[\\[${y1}\\]\\] הוא המחיר של ${count(s, x1)}\\.`)); seen.add('a=y1');
    if (it.step === 2) { assert.match(m([String(2 * a), String(b)])[0], /מחלקים את ההפרש ב-\[\[2\]\]/); seen.add('a=2a'); }
    assert.match(m([String(a + 100), String(b)])[0], /גדל ב-\[\[1\]\]/); seen.add('a else');
    assert.match(m([String(a), String(y1)])[0], /x = 0/); seen.add('b=y1');
    assert.match(m([String(a), String(b + 1)])[0], new RegExp(`x = ${x1}\\]\\] בכלל\\. צריך לצאת \\[\\[${y1}\\]\\]`)); seen.add('b else');
    assert.match(msg2(it, a * n), /שכחתם/); seen.add('an');
    assert.match(msg2(it, (y1 * n) / x1), new RegExp(`פי \\[\\[${n / x1}\\]\\]`)); seen.add('scale');
    assert.ok(Number.isInteger(n / x1));
    assert.match(msg2(it, it.ans + 1), /הציבו/); seen.add('2 else');
    // T / U message compares with the real first row
    const tm = msg3(it, 'T');
    assert.equal(tm, msg3(it, 'U'));
    assert.equal(tm, `בטבלה ${s.two} ${costs(s, 2)} [[${2 * a + b}]], לא [[${b}]]`);
    assert.ok(it.xs.includes(2) && it.ys[it.xs.indexOf(2)] === 2 * a + b, 'the x = 2 row is in the table');
    for (const k of ['R', 'S', 'T', 'U']) assert.ok(small(optText(it, k)) || optText(it, k).length <= 90, optText(it, k));
    for (const txt of [story(it), intro2(it), rows2(it)[0].name, solved2(it), ask3(it), msg3(it, 'S'), tm, why3(it), ...sw, ...y1a]) assert.ok(small(txt), txt);
  }
  assert.equal(seen.size, 9);
});

test('the 5 stories fill every word; Hebrew forms', () => {
  for (const s of STORIES) for (const k of ['place', 'item', 'items', 'one', 'two', 'extra', 'fee']) assert.ok(s[k] && clean(s[k]), `${s.id}.${k}`);
  const P = STORIES.find((s) => s.id === 'parking'), T = STORIES.find((s) => s.id === 'taxi'), W = STORIES.find((s) => s.id === 'pool');
  assert.equal(count(P, 2), 'שעתיים'); assert.equal(costs(P, 2), 'עולות');
  assert.equal(count(T, 2), 'שני קילומטרים'); assert.equal(costs(T, 2), 'עולים');
  assert.equal(count(W, 2), 'שתי כניסות'); assert.equal(count(W, 1), 'כניסה אחת'); assert.equal(costs(W, 1), 'עולה');
  assert.equal(count(W, 10), '10 כניסות');
  // print every story × every message once (reviewed by eye in the build log)
  const r = seeded(23);
  const out = [];
  for (const s of STORIES) for (const step of [1, 2]) {
    let it; do { it = make(r); } while (it.s.id !== s.id || it.step !== step);
    out.push(`${s.id} Δx=${step}: ${story(it)} | ${intro2(it)} | ${check1(it, [String(it.y1), String(it.b)]).msgs[0]} | ${msg2(it, (it.y1 * it.n) / it.x1)} | R: ${optText(it, 'R')} | T: ${optText(it, 'T')} | ${msg3(it, 'T')} | ${msg3(it, 'S')}`);
  }
  if (process.env.SHOW) console.log(out.join('\n'));
  assert.ok(clean(out.join()));
});

test('step 3: the "most like the others" option is right only about half the time', () => {
  // features: which number comes first (b or a), wording (fee/each or one/two)
  const F = { R: ['b', 'fee'], S: ['a', 'fee'], T: ['b', 'cnt'], U: ['a', 'cnt'] };
  const r = seeded(24);
  let hit = 0;
  const N = 4000;
  for (let t = 0; t < N; t++) {
    const it = make(r);
    const score = (k) => it.opts.filter((o) => o !== k).reduce((sum, o) => sum + F[k].filter((f, i) => F[o][i] === f).length, 0);
    const best = Math.max(...it.opts.map(score));
    const tops = it.opts.filter((k) => score(k) === best);
    hit += tops.includes('R') ? 1 / tops.length : 0;
  }
  assert.ok(Math.abs(hit / N - 0.5) <= 0.04, `centre ${hit / N}`);
  assert.ok(small(TEXT.lesson));
});

test('deck: the story changes from card to card', () => {
  const deck = makeDeck(make, seeded(25));
  let last = null;
  for (let t = 0; t < 300; t++) { const it = deck(); assert.notEqual(it.sig, last); last = it.sig; }
});
