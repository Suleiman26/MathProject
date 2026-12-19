// node --test src/topics/parabola-practice/types/low-point.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, check, msgX, msgY, wrong2, why2, head, ask2, solved, TEXT } from './low-point.js';
import { rng, elCount } from './pp-kit.js';
import { readNum } from '../../statistics/num-check.js';

const N = 3000;
const cards = (() => { const r = rng(61); return Array.from({ length: N }, (_, i) => make(r, `l${i}`)); })();

test('the lowest point is (p, 0) (scan), x whole; p > 0 in 50 ± 3%; a > 0', () => {
  for (const it of cards) {
    assert.ok(it.a > 0 && Number.isInteger(it.p) && it.p !== 0);
    const f = (x) => it.a * (x - it.p) ** 2;
    let best = -20;
    for (let x = -20; x <= 20; x += 0.5) if (f(x) < f(best)) best = x;
    assert.equal(best, it.p);
    assert.equal(f(best), 0);
    assert.deepEqual(check(it, [String(it.p), '0']).ok, [true, true]);
  }
  assert.ok(Math.abs(cards.filter((it) => it.p > 0).length / N - 0.5) < 0.03);
});

test('readNum takes "−2" and "-2"; notes for blanks and non-numbers', () => {
  assert.equal(readNum('−2'), -2);
  assert.equal(readNum('-2'), -2);
  const it = cards[0];
  assert.ok(check(it, ['', '']).empty);
  assert.match(check(it, ['3', '']).note, /השלימו/);
  assert.match(check(it, ['x', '0']).note, /מספר בלבד/);
});

test('messages: −p shows its own number failing (never the answer); y-intercept caught; ≤ 2 lines, deduped', () => {
  for (const it of cards) {
    const m = msgX(it, -it.p);
    assert.ok(!m.includes(`[[x = ${it.p}]]`), m);     // never names the right x
    const inner = -it.p - it.p;
    assert.ok(m.includes(`= ${inner * inner}]]`) && m.includes('ולא [[0]]'));
    assert.match(msgX(it, it.p + 100), /מתאפס/);
    assert.match(msgY(it, it.a * it.p * it.p), /על ציר \[\[y\]\]/);
    const r = check(it, [String(-it.p), String(it.a * it.p * it.p)]);
    assert.deepEqual(r.ok, [false, false]);
    assert.equal(r.msgs.length, 2);
    for (const s of r.msgs) assert.ok(elCount(s) + 1 < 40);
    assert.ok(elCount(r.msgs.join(' '), 2) < 40);
    for (const t of [head(it), ask2(it), solved(it), why2(it), TEXT.lesson]) assert.ok(!t.includes('קודקוד'));
  }
});

test('step 2: one right direction; up/down and opposite messages are right', () => {
  for (const it of cards) {
    assert.equal(it.opts.filter((o) => o.key === it.right2).length, 1);
    assert.equal(it.right2, it.p > 0 ? 'right' : 'left');
    const opp = it.p > 0 ? 'left' : 'right';
    assert.ok(wrong2(it, opp).includes(it.p > 0 ? 'מימין' : 'משמאל'));
    assert.match(wrong2(it, 'up'), /נשאר \[\[0\]\]/);
    if (Math.abs(it.p) === 1) assert.ok(it.opts.every((o) => o.text.startsWith('יחידה אחת')));
    assert.ok(why2(it).includes(`(${it.p}, 0)`));
  }
});

test('deck never deals the same card twice in a row', () => {
  const d = makeDeck(rng(9));
  let last = null;
  for (let i = 0; i < 500; i++) { const it = d(); assert.notEqual(it.sig, last); last = it.sig; }
});
