// qtypes ineq-2-2-b "צובעים תחום" (built, OFF): node --test src/topics/inequalities/two-parts.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, spec, lesson } from './two-parts.js';
import { checkLine, lint } from '../../components/line/line-testkit.mjs';
import { seeded, sat, cardsOf, near, pct, noRepeat, clean } from './iq-testkit.mjs';

const fits = (it) => sat(it.lines.join(' או '));
test('every card × every drawing: only the right set passes, every message is true', () => {
  const out = checkLine({
    makeDeck: () => makeDeck(seeded(4)), specs: (it) => [spec(it)], fits, n: 4000,
    more: (msg, w, d, it) => {
      const s = /הסימן לידו הוא \[\[(<=?)\]\]/.exec(msg);
      if (s) assert.ok(it.lines.some((t) => t.includes(`[[${w.x} ${s[1]} `) || t.includes(` ${s[1]} ${w.x}]]`)), msg);
      if (/אף אחד/.test(msg)) assert.ok(it.lines.length === 2 && it.lines.every((t) => !sat(t)(w.x)), msg);
    },
  });
  for (const it of out.list) { clean(it.lines); lint(lesson(it)); assert.ok(it.lo >= -4 && it.hi <= 4 && it.hi - it.lo >= 2); assert.equal(spec(it).live, undefined); }
  console.log(`  ineq-2-2-b: ${out.cards} cards, ${out.messages} messages`);
});
test('shares and shortcuts', () => {
  const cs = cardsOf(makeDeck)(6, 4000), k = {}, dots = {}; noRepeat(cs);
  for (const it of cs) { k[it.kind] = (k[it.kind] || 0) + 1; const d = it.truth.ends.map((e) => +e.full).join(''); dots[d] = (dots[d] || 0) + 1; }
  near(k.OUT / 4000, 0.5, 0.02, 'OUT'); near(k.IN / 4000, 0.3, 0.02, 'IN'); for (const v of Object.values(dots)) near(v / 4000, 0.25, 0.02, 'circles');
  console.log(`  ineq-2-2-b: "always the two sides" ${pct((k.OUT + k.REV) / 4000)} of the colouring, ${pct((k.OUT + k.REV) / 16000)} with guessed circles`);
  assert.deepEqual(cs[0].lines, ['[[x < -1]]', '[[3 <= x]]']);
});
