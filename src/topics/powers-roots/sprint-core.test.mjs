/* node --test src/topics/powers-roots/sprint-core.test.mjs
   The sprint round (qtypes tool, pr-3-2-e and pr-3-5-f): one answer per card, the clock only counts open questions,
   streaks, the end summary and the round dealer's rules. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROUND, dealRound, longestRun, start, resume, pause, elapsed, answer, next, summary, clock, keyPick, perfectNow, isLast, score } from './sprint-core.js';

const cards = Array.from({ length: ROUND }, (_, i) => ({ key: `c${i}`, answer: i % 3 }));

test('one answer per card: double taps and taps outside "ask" change nothing', () => {
  let s = resume(start(cards), 0);
  s = answer(s, 0, 1000);
  assert.equal(s.phase, 'right');
  assert.equal(answer(s, 1, 1100), s);
  assert.equal(answer(s, 0, 1100), s);
  s = next(s, 1700);
  assert.equal(s.i, 1);
  s = answer(s, 0, 3000); // card 1 wants 1
  assert.equal(s.phase, 'wrong');
  assert.equal(answer(s, 1, 3100), s, 'no second try on the same card');
  assert.equal(s.picks.length, 2);
  assert.equal(answer(start(cards), 'x', 0).phase, 'ask');
});

test('the clock counts only open questions (a wrong-answer message costs nothing)', () => {
  let s = resume(start(cards), 0);
  assert.equal(elapsed(s, 2500), 2500);
  s = answer(s, 1, 4000); // wrong
  assert.equal(elapsed(s, 60000), 4000, 'reading the message is free');
  s = next(s, 60000);
  assert.equal(elapsed(s, 61000), 5000);
  s = pause(s, 62000); // page hidden
  assert.equal(elapsed(s, 99000), 6000);
  s = resume(s, 99000);
  assert.equal(elapsed(s, 100000), 7000);
  assert.equal(resume(s, 1).runFrom, 99000, 'resume twice keeps the first start');
});

test('streak, best streak, score, perfect round and the end summary', () => {
  let s = resume(start(cards), 0);
  const plan = [1, 1, 1, 0, 1, 1, 1, 1, 0, 1]; // 1 = right
  plan.forEach((ok, i) => {
    const want = cards[i].answer;
    s = answer(s, ok ? want : (want + 1) % 3, i * 1000 + 500);
    assert.equal(isLast(s), i === ROUND - 1);
    s = next(s, i * 1000 + 1000);
  });
  assert.equal(s.phase, 'end');
  assert.equal(score(s), 8);
  const sum = summary(s, 99999);
  assert.deepEqual([sum.score, sum.of, sum.best, sum.ms], [8, 10, 4, 5000]);
  assert.deepEqual(sum.missed.map((m) => m.card.key), ['c3', 'c8']);
  assert.equal(perfectNow(s), false);
  let p = resume(start(cards), 0);
  for (let i = 0; i < ROUND; i++) { p = answer(p, cards[i].answer, i); if (i < ROUND - 1) { assert.equal(perfectNow(p), false); p = next(p, i); } }
  assert.equal(perfectNow(p), true);
  assert.equal(p.best, 10);
});

test('clock text, keys 1/2/3', () => {
  assert.deepEqual([0, 7000, 59999, 60000, 102000, 725000].map(clock), ['0:00', '0:07', '0:59', '1:00', '1:42', '12:05']);
  assert.deepEqual(['1', '2', '3', '4', '0', 'a', 'Enter'].map((k) => keyPick(k, 3)), [0, 1, 2, -1, -1, -1, -1]);
  assert.equal(keyPick('3', 2), -1);
});

test('the dealer: no key twice, the balance rule is kept', () => {
  let n = 0;
  const draw = () => ({ key: `k${n++ % 13}`, answer: n % 2 });
  const round = dealRound(draw, Math.random, ROUND, (c) => longestRun(c) <= 3);
  assert.equal(new Set(round.map((c) => c.key)).size, ROUND);
  assert.equal(longestRun([{ answer: 1 }, { answer: 1 }, { answer: 0 }, { answer: 0 }, { answer: 0 }]), 3);
});
