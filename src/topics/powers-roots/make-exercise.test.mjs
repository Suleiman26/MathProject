import test from 'node:test';
import assert from 'node:assert/strict';
import { WORTHS, makeDeck, targets, rules, stepText, lesson, target } from './make-exercise.js';
import { rng, checkCard, lintText, lintMath, blindPass } from '../../components/tiles/tile-step-testkit.mjs';

const CARDS = 3000;
test('how many different cards', () => {
  let n = 0;
  for (let i = 0; i < WORTHS.length; i++) for (let j = i + 1; j < WORTHS.length; j++) for (let m = 0; m < 256; m++) {
    const pl = [2, 3, 4, 5, 6, 7, 8, 9].filter((e) => m & (1 << (e - 2)));
    if (pl.length === 5) { const es = [WORTHS[i], WORTHS[j], ...pl]; n += targets(es, es.map((_, k) => k < 2)).length; }
  }
  assert.ok(n > 1000, String(n)); console.log('pr-3-7-f cards', n);
});
/* truth: put 2 for the letter and work with whole powers of 2, read from the face of the tile */
const value = (t) => { const m = /^\([a-z]\^(\d)\)\^(\d)$/.exec(t.math); const e = m ? null : /^[a-z]\^(\d)$/.exec(t.math); return m ? (2n ** BigInt(m[1])) ** BigInt(m[2]) : 2n ** BigInt(e[1]); };
test(`${CARDS} cards: ways, messages, rates`, () => {
  const r = rng(13), deal = makeDeck(r);
  let blind = 0, first = 0, slip = 0;
  for (let i = 0; i < CARDS; i++) {
    const it = deal();
    const goal = 2n ** BigInt(it.E);
    let near = 0;
    const c = checkCard(it, rules, (ts) => (value(ts[0]) * value(ts[1]) !== goal * value(ts[2]) ? 'no' : ts.some((t) => t.math[0] === '(') ? 'yes' : 'near'), (m, ts, want) => {
      if (want === 'near') near += 1;
      if (want === 'no') {
        const told = Number([...m.msg.matchAll(/= (-?\d+)\]\]/g)][0][1]); assert.notEqual(told, it.E);
        if (m.msg.includes('כי ב')) { slip += 1; assert.ok(ts.some((t) => t.q)); }
      }
    });
    assert.ok(c.ways >= 3 && c.ways <= 6); assert.equal(c.sets, 105); assert.ok(near >= 2); assert.equal(it.need, 2);
    first += c.ways / c.sets;
    if (blindPass(it, rules, r)) blind += 1;
    lintMath(target(it)); lintText(stepText(it).ask); lintText(lesson(it));
  }
  assert.ok(first / CARDS < 0.06 && blind / CARDS < 0.05); assert.ok(slip > 0);
  console.log('pr-3-7-f blind first try', (first / CARDS).toFixed(3), 'blind pass', blind / CARDS);
});
