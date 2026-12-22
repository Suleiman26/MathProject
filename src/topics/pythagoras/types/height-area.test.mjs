// node --test src/topics/pythagoras/types/height-area.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { layout, honestyIssues, textErrors } from '../../../components/geo/geo-core.js';
import { makeDeck, check, wrongMsg, TEXT } from './height-area.js';
import { len, lint, nums, passes, refused, sample, solvedTrue } from './y1-testkit.mjs';

const cards = sample(makeDeck, seeded(5), 5000), uniq = [...new Map(cards.map((c) => [c.sig, c])).values()];
const read = (c) => { const [n, legs, base] = [...c.text.matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]); return { n, legs, L: +legs.split(' = ')[2], b: base.split(' = ')[0], base: +base.split(' = ')[1] }; };
test('the truth from the text: height, area; the drawing is that triangle', () => {
  for (const c of cards) {
    const { n, legs, L, b, base } = read(c), h = Math.sqrt(L * L - (base / 2) ** 2), S = (base * h) / 2, T = n[0];
    assert.ok(Number.isInteger(h) && passes(check({ ...c }, 0, [String(h)])) && passes(check({ ...c }, 1, [String(S)]))); solvedTrue(c.solved.flat());
    for (const x of legs.split(' = ').slice(0, 2)) assert.ok(Math.abs(len(c.fig, x[0], x[1]) - L) < 1e-6 && x[0] === T); assert.ok(Math.abs(len(c.fig, b[0], b[1]) - base) < 1e-6); assert.ok(Math.abs(len(c.fig, T, '_D') - h) < 1e-6);
  }
});
test('22 cards, all before one comes again', () => {
  assert.equal(uniq.length, 22); for (let i = 1; i < cards.length; i++) assert.notEqual(cards[i].sig, cards[i - 1].sig);
  console.log('cards', uniq.length, 'heights', uniq.map((c) => c.H).join());
});
test('every drawing: honest, clear, low', () => {
  for (const c of cards.slice(0, 1500)) { const L = layout(c.fig, { H: c.H }), { legs, b } = read(c); assert.deepEqual(textErrors(L), [], c.sig); assert.ok(c.H <= 200); assert.deepEqual(honestyIssues(c.fig, { shown: [...legs.split(' = ').slice(0, 2), b] }), [], c.sig); assert.equal(L.texts.filter((t) => /\d/.test(t.text)).length, 3); }
});
test('messages: true for the number, never the answer', () => {
  lint(TEXT.lesson);
  for (const c of uniq) {
    lint(c.text); const { L, base } = read(c), m = base / 2, [h, S] = c.answers;
    for (const k of [0, 1]) for (const v of [...Array.from({ length: 220 }, (_, i) => i / 2 - 2), h * h, base * h, base * L, m * L, S, S / 2, 2 * L + base, L * L - base * base, L * L + m * m, Math.sqrt(L * L + m * m), Math.round(100 * Math.sqrt(Math.abs(L * L - base * base))) / 100]) {
      if (Math.abs(v - c.answers[k]) < 1e-6) continue; const t = wrongMsg(c, k, v); lint(t); assert.ok(!nums(t).includes(c.answers[k]), `${c.sig} ${v} ${t}`);
      if (k === 0) { if (/קצר ממנה/.test(t)) assert.ok(v >= L); if (/חצי הבסיס\. עכשיו/.test(t)) assert.equal(v, m); } else { if (/המלבן השלם/.test(t)) assert.equal(v, base * h); if (/ההיקף/.test(t)) assert.equal(v, 2 * L + base); if (/חצי משולש/.test(t)) assert.equal(v, S / 2); }
    }
    if (L > base) assert.match(wrongMsg(c, 0, Math.round(100 * Math.sqrt(L * L - base * base)) / 100), /רק חצי בסיס/);
  }
  const c = { ...uniq[0] }; refused(check(c, 0, ['1.5'])); assert.ok(check(c, 0, ['1.5']).note);
});
