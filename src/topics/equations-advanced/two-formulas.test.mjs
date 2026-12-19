// qtypes ea-6-3-c "פישוט עם שתי נוסחאות": node --test src/topics/equations-advanced/two-formulas.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, check, msg, solved, lesson, parts } from './two-formulas.js';
import { fx, clean } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const XS = [-3, -1, 0, 2, 5];
const same = (a, b) => XS.every((x) => Math.abs(fx(a)(x) - fx(b)(x)) < 1e-9);

test('2000 cards: the result equals the question, x² cancels, one right answer, DS 40%, Sulaiman\'s card', () => {
  const cs = cards(41, 2000); let ds = 0;
  for (const it of cs) {
    if (it.kind === 'DS') ds += 1;
    const filled = parts.map((s) => (s === 'א' ? String(it.ans[0]) : s === 'ב' ? `(${it.ans[1]})` : s)).join('');
    assert.ok(same(it.expr, filled), `${it.expr} = ${filled}`);
    assert.ok(same(it.expr, it.open) && same(it.open, it.result));
    assert.ok(it.ans.every((v) => v !== 0));
    // one right answer: a linear result is fixed by its two values
    assert.ok(check(it, it.ans.map(String)).ok.every(Boolean) && check(it, it.ans.map((v) => `+${v}`)).ok.every(Boolean));
    const ps = [...lesson(it).matchAll(/\[\[([^\]]*)\]\]/g)].map((m) => m[1].replace(/^= /, ''));
    assert.equal(ps.length, 3); assert.ok(same(ps[0], ps[1]) && same(ps[1], ps[2]));
    const [l, r] = solved(it).slice(2, -2).split(' = '); assert.ok(same(l, r));
    assert.doesNotMatch(lesson(it) + solved(it), /\+ -|- -|\]\]\./);
  }
  assert.ok(Math.abs(ds / 2000 - 0.4) < 0.05, String(ds));
  for (let seed = 1; seed < 80; seed++) assert.ok(cards(seed, 8).some((it) => it.expr === '(x + 4)^2 - (x + 2)(x - 2)'));
});

test('messages are true for the row typed; the SD answer on a DS card is always wrong', () => {
  let sdOnDs = 0, dsCards = 0; const seen = new Set();
  for (const it of cards(42, 1500)) {
    const { p, b } = it;
    if (it.kind === 'DS') { dsCards += 1; if (check(it, [String(2 * p), String(p * p + b * b)]).ok.every(Boolean)) sdOnDs += 1; }
    // the minus slip (2p, p² − b²): never right, always the minus message on the card's own bracket
    const s = check(it, [String(2 * p), String(p * p - b * b)]);
    assert.ok(!s.ok.every(Boolean)); assert.match(s.msgs[0], /המינוס/); seen.add(`slip-${it.kind}`);
    const [ml, mr] = s.msgs[0].match(/\[\[(.*)\]\]/)[1].split(' = '); assert.ok(same(ml, mr));
    assert.ok(same(ml, it.kind === 'SD' ? `-(x + ${b})(x - ${b})` : `-(x + ${p})^2`), ml);
    // forgot the 2
    const f = check(it, [String(p), String(it.C)]); assert.match(f.msgs[0], /מופיעה פעמיים/); assert.ok(it.expr.includes(f.msgs[0].match(/\[\[(.*)\]\]/)[1]));
    for (let a = -16; a <= 16; a++) for (let c = -110; c <= 110; c += 1) {
      if (a === it.X && c === it.C) continue;
      const t = msg(it, a, c); assert.ok(clean(t));
      if (/המקדם של \[\[x\]\] נכון/.test(t)) assert.ok(a === it.X && c !== it.C);
      if (/המספר נכון/.test(t)) assert.ok(c === it.C && a !== it.X);
      seen.add(t.slice(0, 10));
    }
  }
  assert.equal(sdOnDs, 0, 'the SD answer typed on a DS card'); assert.ok(dsCards > 400);
  assert.ok(seen.has('slip-SD') && seen.has('slip-DS') && seen.size >= 8, [...seen].join(' | '));
});
