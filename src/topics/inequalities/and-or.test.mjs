// qtypes ineq-3-1-c "וגם מול או" (built, OFF): node --test src/topics/inequalities/and-or.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, spec, lesson } from './and-or.js';
import { checkLine, lint } from '../../components/line/line-testkit.mjs';
import { marksToText } from '../../components/line/line-core.js';
import { seeded, sat, cardsOf, near, pct, noRepeat, clean } from './iq-testkit.mjs';

const OP = ['and', 'or'], one = (it, i) => sat(it.lines[i].slice(8));
const fits = (it, k) => (x) => (k ? one(it, 0)(x) || one(it, 1)(x) : one(it, 0)(x) && one(it, 1)(x));
test('every card × every drawing × both steps: only the right set passes, every message is true', () => {
  const out = checkLine({
    makeDeck: () => makeDeck(seeded(8)), specs: (it) => OP.map((o) => spec(it, o)), fits, n: 4000,
    says: (it, k) => (it.kind === 'MEET' && !k ? [marksToText(it.truth.and)] : []),
    more: (msg, w, d, it) => {
      const n = [0, 1].filter((i) => one(it, i)(w.x)).length;
      const s = /הסימן לידו הוא \[\[(<=?)\]\]/.exec(msg);
      if (s) assert.ok(it.lines.some((t) => t.includes(`[[${w.x} ${s[1]} `) || t.includes(` ${s[1]} ${w.x}]]`)), msg);
      if (/אף אחד/.test(msg)) assert.equal(n, 0, msg);
      if (/מקיים את שני/.test(msg)) assert.equal(n, 2, msg);
    },
  });
  for (const it of out.list) { clean(it.lines.map((t) => t.slice(8))); lint(lesson(it)); assert.equal(spec(it, 'or').live, undefined); }
  console.log(`  ineq-3-1-c: ${out.cards} cards, ${out.messages} messages`);
});
test('one fixed picture never wins more than a third', () => {
  const cs = cardsOf(makeDeck)(9, 6000); noRepeat(cs);
  const shape = (v) => v.btn || v.on.map(Number).join('');
  const best = (f) => Math.max(...Object.values(cs.reduce((m, it) => { const s = f(it); m[s] = (m[s] || 0) + 1; return m; }, {}))) / cs.length;
  const a = best((it) => shape(it.truth.and)), o = best((it) => shape(it.truth.or)), both = best((it) => `${shape(it.truth.and)}/${shape(it.truth.or)}`);
  console.log(`  ineq-3-1-c: best fixed picture וגם ${pct(a)}, או ${pct(o)}, both steps ${pct(both)} (before the circles)`);
  for (const v of [a, o, both]) assert.ok(v <= 0.34);
  assert.deepEqual(cs[0].lines, ['תנאי 1: [[x < 1]]', 'תנאי 2: [[4 < x]]']);
});
