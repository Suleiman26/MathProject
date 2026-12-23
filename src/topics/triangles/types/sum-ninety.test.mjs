import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck } from './sum-ninety.js';
import { about, angle, at, blindPick, deckRules, figOk, lint, nums, passes, pickRules, refused, sample, share, strip } from './a4-testkit.mjs';

const cards = sample(makeDeck, seeded(22), 4000);
/** the base angle, from the sentence only */
const read = (c) => { const m = strip(c.text).match(/(זווית הבסיס|הזווית שבין הגובה לשוק) (גדולה|קטנה) ב-(\d+)°/), base = (90 + ((m[1] === 'זווית הבסיס') === (m[2] === 'גדולה') ? 1 : -1) * +m[3]) / 2; return { base, x: /את זווית הבסיס/.test(c.ask) ? base : 90 - base }; };
test('3-8-g: the sentence gives the angles, the equation gives x, the drawing is exact', () => {
  for (const c of cards) {
    const { base, x } = read(c); pickRules(c, x); assert.ok(passes(c.check([base, 180 - 2 * base]))); assert.ok(passes(c.check([`${base}°`, `${180 - 2 * base}`])));
    assert.ok(Math.abs(angle(c.fig, 'B', 'A', 'C') - base) < 1e-6); assert.ok(Math.abs(angle(c.fig, 'A', 'B', 'M') - (90 - base)) < 1e-6);
    // the two marks in the drawing are the two sides of the equation
    const v = c.veil(null), one = v['a:B'] ? 'B' : 'A', ex = c.fig.angles.find((a) => a.expr); assert.equal(at(ex.expr, x), one === 'B' ? 90 - base : base);
    assert.equal(at(c.line.replace(/°/g, '').split(' = ')[0], 0), 180); for (const t of [c.text, c.ask, c.solved]) lint(t); lint(`[[${c.line}]]`, 24);
    refused(c.check([90 - base, 90 - base])); refused(c.check([base, 180 - base])); refused(c.check([base, 2 * base === 180 - 2 * base ? 1 : 2 * base])); refused(c.check([base, base]));
  }
});
test('3-8-g: wrong equations: the text is true for that equation', () => {
  for (const c of cards) for (const o of c.pick.opts) {
    if (o === c.pick.right) continue; const { x, base } = read(c), t = c.pick.msg(o), other = x === base ? 90 - base : base;
    if (o.endsWith('180')) assert.match(t, /זווית ישרה/);
    else if (/לפי המשוואה הזאת/.test(t)) { const d = nums(t)[0], sg = o.includes('-') ? 'קטנה' : 'גדולה'; assert.equal(Math.abs(other - x), d); assert.ok(strip(t).includes(`${sg} ב-${d}°`)); assert.ok(strip(t).endsWith(`${other > x ? 'גדולה' : 'קטנה'} ממנה`)); }
    else assert.equal(o.split('x').length, 2);
  }
});
test('3-8-g: every drawing is clean, also with the numbers in it', () => { for (const c of cards.slice(0, 1200)) figOk(c.fig); });
test('3-8-g: the note of an empty box is Hebrew; + and - equally often', () => {
  const c = cards[0]; assert.match(c.check([read(c).base, '']).note, /השלימו גם את הגודל של זווית הראש/); assert.match(c.check(['', '90']).note, /הגודל של זווית הבסיס/);
  about(share(cards, (k) => /x \+ x \+/.test(k.pick.right)), 0.5);
});
test('3-8-g: different cards, kinds, blind', () => {
  console.log('3-8-g different:', deckRules(cards, 36, (c) => c.kind)); blindPick('3-8-g', cards);
  const word = share(cards, (c) => /גדולה/.test(c.text) === c.pick.right.includes('+')); console.log('3-8-g "bigger = plus":', word.toFixed(2)); about(word, 0.5, 0.06);
});
