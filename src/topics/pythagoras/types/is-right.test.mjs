// node --test src/topics/pythagoras/types/is-right.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { layout, honestyIssues, textErrors } from '../../../components/geo/geo-core.js';
import { makeDeck, check, wrongMsg, TEXT, NEAR, topAngle } from './is-right.js';
import { about, len, lint, nums, passes, refused, sample, share, solvedTrue } from './y1-testkit.mjs';

const cards = sample(makeDeck, seeded(3), 6000), uniq = [...new Map(cards.map((c) => [c.sig, c])).values()];
const read = (c) => nums(c.text);
test('the truth from the three lengths in the text', () => {
  for (const c of cards) {
    const [a, b, m] = read(c).sort((x, y) => x - y), S = a * a + b * b, C = m * m;
    assert.ok(a + b > m && a < b && b < m); assert.ok(passes(check({ ...c }, [String(S), String(C)]))); assert.equal(c.right, S === C ? 'yes' : 'no');
    solvedTrue(c.solved); assert.deepEqual(nums(c.why).slice(0, S === C ? 1 : 2), S === C ? [S] : [S, C]);
    if (S !== C) { assert.equal(nums(c.why)[2], Math.round(topAngle([a, b, m]))); assert.ok(Math.abs(topAngle([a, b, m]) - 90) >= 3); }
  }
});
test('half and half, at most two of a kind in a row, never the same card twice; no blind rule beats a coin', () => {
  about(share(cards, (c) => c.right === 'yes'), 0.5, 0.02);
  for (let i = 1; i < cards.length; i++) assert.notEqual(cards[i].sig, cards[i - 1].sig);
  for (let i = 2; i < cards.length; i++) assert.ok(new Set(cards.slice(i - 2, i + 1).map((c) => c.right)).size > 1);
  const rules = { longLast: (c) => read(c)[2] === c.s[2], longEven: (c) => c.s[2] % 2 === 0, longBy5: (c) => c.s[2] % 5 === 0, small: (c) => c.s[2] <= 20, flat: (c) => c.s[1] / c.s[2] > 0.9, sameParity: (c) => c.s[0] % 2 === c.s[1] % 2, gap1: (c) => c.s[2] - c.s[1] === 1, allMult: (c) => [2, 3, 5].some((k) => c.s.every((x) => x % k === 0)), evenSum: (c) => (c.s[0] + c.s[1] + c.s[2]) % 2 === 0 };
  const out = Object.fromEntries(Object.entries(rules).map(([k, f]) => { const p = share(cards, (c) => f(c) === (c.right === 'yes')); return [k, +Math.max(p, 1 - p).toFixed(3)]; }));
  console.log('different cards', uniq.length, 'near', NEAR.length, 'blind yes/no', out);
  assert.ok(uniq.length > 100); for (const k of ['longLast', 'longEven', 'longBy5', 'small', 'flat']) assert.ok(out[k] < 0.62, k);
});
test('the drawing: exact, the angle written is the drawn one, everything in a clear place', () => {
  for (const c of cards.slice(0, 2500)) {
    const L = layout(c.fig, { H: c.h }); assert.deepEqual(textErrors(L), [], c.sig); assert.ok(c.h <= 200);
    for (const s of c.fig.sides) assert.ok(Math.abs(len(c.fig, s.a, s.b) - Number(s.value)) < 1e-6);
    assert.deepEqual(honestyIssues(c.fig, { shown: ['PQ', 'PT', 'QT', 'T'] }), [], c.sig); assert.equal(!!c.fig.angles[0].right, c.right === 'yes');
  }
});
test('every message is true for the number, and never names the answer', () => {
  for (const t of [TEXT.lesson.yes, TEXT.lesson.no, TEXT.ask]) lint(t);
  for (const c of uniq) {
    lint(c.text); lint(c.why); const [a, b, m] = c.s;
    const vs = new Set([-4, 0, 1, a + b, 2 * a + 2 * b, (a + b) ** 2, a * a, b * b, m, 2 * m, a * a + m * m, b * b + m * m, c.S + c.C, c.S, c.C, a * b, 77.5]); for (let v = 1; v < 1800; v += 13) vs.add(v);
    for (const v of vs) for (const i of [0, 1]) {
      if (v === c.answers[i]) continue;
      const t = wrongMsg(c, i, v); lint(t); assert.ok(!nums(t).includes(c.answers[i]), t);
      if (/חיברתם את הצלעות/.test(t)) assert.equal(v, a + b); if (/ורק אחר כך/.test(t)) assert.equal(v, (a + b) ** 2); if (/עומדת לבדה/.test(t)) assert.ok(v > m * m); if (/של צלע אחת|של צלע קצרה/.test(t)) assert.ok([a * a, b * b].includes(v)); if (/סכום הריבועים של/.test(t) && i) assert.equal(v, c.S); if (/זה הריבוע של הצלע הארוכה/.test(t)) assert.equal(v, c.C);
    }
  }
  const c = { ...uniq[0] }; refused(check(c, ['1', '2'])); assert.ok(check(c, ['1', '2']).note); assert.ok(check(c, ['', '']).empty); lint(check(c, ['5', '']).note.replace(/\.$/, ''));
});
