// qtypes qs-3-1-c "סיפור קצר": node --test src/topics/quadratic-solver/types/short-story.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TEXT, OPTS2, check1, msg1, solved1, right2, why2, check3, msg3, solved3, lesson } from './short-story.js';
import { deal, okText, pieces, scan, share, near, noRepeat, keysUnique, fixedDealt, pct } from './qs-testkit.mjs';

const cs = deal(makeDeck, 41, 4000);
/* the equation rebuilt from the numbers of the story text only */
function fromStory(it) {
  const n = pieces(it.text).map(Number), words = { שני: 2, שתי: 2, שלושה: 3, שלוש: 3, ארבעה: 4, ארבע: 4, חמישה: 5, חמש: 5 };
  if (it.kind === 'SHAPES') return Math.sqrt(n[0] / words[it.text.split(' ')[0]]);
  if (it.kind === 'RECT') return Math.sqrt(n[1] / n[0]);
  if (it.kind === 'POOL') return Math.sqrt(n[0] + n[1]);
  if (it.kind === 'PATH') return Math.sqrt(n[1] - n[0]);
  if (/כופלים/.test(it.text)) return Math.sqrt(n[1] / n[0]);
  return Math.sqrt(/מחסרים/.test(it.text) ? n[1] + n[0] : n[1] - n[0]);
}
test('the story alone gives t; the shown equation has ±t; bag; fixed card; texts', () => {
  for (const it of cs) {
    assert.equal(fromStory(it), it.t, it.text); assert.deepEqual(scan(it.eq), [-it.t, it.t], it.eq);
    assert.ok(it.N > 0 && it.n > 0); assert.ok(check1(it, [String(it.t ** 2)]).ok[0]);
    assert.equal(OPTS2.filter((o) => o.key === right2(it)).length, 1);
    assert.equal(right2(it), it.len || /חיובי/.test(it.text) ? 1 : 2);
    assert.ok(check3(it, it.two ? [String(-it.t), String(it.t)] : [String(it.t)]).ok.every(Boolean));
    for (const t of [it.text, it.mark, TEXT.intro1, solved1(it), solved3(it), lesson(it), why2(it)]) okText(t, true);
    for (const t of [solved1(it), why2(it)]) assert.ok(!pieces(t).includes(`x = ${it.t}`));
  }
  near(share(cs, (c) => c.two), 0.5); noRepeat(cs); keysUnique(cs);
  fixedDealt(makeDeck, (c) => /^שלושה שטיחים/.test(c.text) && c.N === 48);
  console.log(`  qs-3-1-c step 2: blind ${pct(Math.max(share(cs, (c) => c.two), share(cs, (c) => !c.two)))}`);
});
test('messages are true', () => {
  for (const it of cs.slice(0, 1500)) {
    for (let v = -5; v <= 120; v++) {
      if (v !== it.sq) {
        const t = msg1(it, v); okText(t, true);
        if (t === it.total) assert.equal(v, it.N); if (t === it.side) assert.equal(v, it.t);
        if (/מתהפך/.test(t)) assert.ok(it.op !== 'MUL' && v === it.N + (it.op === 'SUB' ? -it.n : it.n));
      }
      if (v !== it.t && !(it.two && v === -it.t)) {
        const t = msg3(it, v, [v]); okText(t, true);
        if (/^הריבוע של/.test(t)) assert.deepEqual(pieces(t).map(Number), [v, v * v, it.sq]);
        if (/אורך הוא/.test(t)) assert.ok(it.len && v < 0); if (/זה הריבוע/.test(t)) assert.equal(v, it.sq);
      }
    }
    if (it.op === 'MUL') assert.equal(msg1(it, it.N), it.total);
  }
});
