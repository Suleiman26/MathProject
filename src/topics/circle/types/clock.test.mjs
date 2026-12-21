// node --test src/topics/circle/types/clock.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, make, TEXT, head, time, check, msg, solved, lesson, card } from './clock.js';
import { seeded } from './circ-kit.js';
import { lint, noStop, sample, deckRules, share, about, maths, passes } from './circ-testkit.mjs';

const cards = sample(makeDeck, seeded(44), 3000);
/** the smaller angle, by turning both hands minute by minute */
const real = (t) => { const [h, m] = t.split(':').map(Number); const a = Math.abs(((h % 12) * 60 + m) * 0.5 - m * 6); return Math.min(a, 360 - a); };
test('right answers, from the shown time; 22 times, never 6:00', () => {
  deckRules(makeDeck, seeded, 2);
  for (const it of cards) { const t = maths(head(it))[0]; assert.equal(real(t), it.ans); assert.ok(it.ans >= 15 && it.ans <= 165); assert.ok(passes(check(it, [`${real(t)}°`]))); }
  const all = new Set(cards.map(time)); assert.equal(all.size, 22); assert.ok(!all.has('6:00'));
});
test('messages are true', () => {
  for (const it of cards) {
    assert.match(msg(it, 360 - it.ans), /הגדולה/);
    if (it.kind === 'HALF') {
      // the small hand taken on the hour's number, or on the next one
      const next = it.h === 12 ? 1 : it.h + 1;
      for (const p of [it.h, next]) { const a = Math.abs((p % 12) * 30 - 180); assert.match(msg(it, a), new RegExp(`בין \\[\\[${it.h}\\]\\] ל-\\[\\[${next}\\]\\]`)); }
    } else assert.match(msg(it, it.ans / 30), /רווחים/);
    assert.match(msg(it, 1000), /30/);
    for (const v of [360 - it.ans, it.ans + 15, it.ans - 15, it.ans / 30, 1000]) { lint(msg(it, v), { fb: true }); noStop(msg(it, v)); }
    [head(it), solved(it), lesson(it)].forEach((s) => lint(s));
  }
  assert.match(msg(card('t', 'HALF', 12), 180), /בין \[\[12\]\] ל-\[\[1\]\]/);
  assert.ok(TEXT.labels.length === 1 && make);
});
test('rates', () => {
  about(share(cards, (it) => it.kind === 'FULL'), 0.4);
  const c = {}; cards.forEach((it) => { c[it.ans] = (c[it.ans] || 0) + 1; });
  console.log(`cir-2-1-a: best single guess ${(Math.max(...Object.values(c)) / cards.length).toFixed(3)}`);
});
