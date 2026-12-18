/* node --test src/topics/powers-roots/simplest-root.test.mjs
   "מפושט עד הסוף?" (qtypes pr-4-2-h): square-free judged independently; every answer exact (BigInt); every message
   claim true; "looks like" rules near chance; card shares as the bag. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { split, item, S_LIST, NS_LIST, IDEA, makeDeck, check1, check2, answerLine, lesson, TEXT } from './simplest-root.js';
import { chainTrue, textOk, seeded } from './root-eval.mjs';

const B = BigInt;
const isFree = (r) => { for (let k = 2; k * k <= r; k++) if (r % (k * k) === 0) return false; return true; };

test('lists and answers: simplified ⇔ square-free; answer (c·k)√r equal and finished', () => {
  for (const R of S_LIST) assert.ok(isFree(R) && R >= 2 && R <= 70);
  for (const R of NS_LIST) assert.ok(!isFree(R) && !Number.isInteger(Math.sqrt(R)) && R >= 8 && R <= 75);
  assert.ok(S_LIST.length > 35 && NS_LIST.length > 15);
  for (const R of [...S_LIST, ...NS_LIST]) for (let c = 1; c <= 5; c++) {
    const it = item(c, R);
    assert.equal(it.simple, isFree(R));
    assert.ok(isFree(it.r));
    assert.equal(B(it.C) * B(it.C) * B(it.r), B(c) * B(c) * B(R));
    if (!it.simple) { assert.ok(chainTrue(answerLine(it)), answerLine(it)); textOk(assert, lesson([it])); }
  }
  assert.deepEqual(IDEA.map((x) => x.simple), [false, false, true, true]);
  assert.equal(answerLine(IDEA[0]).replace(/ /g, ' '), '2√18 = 6√2');
});

test('step 1: only the right marks pass; each message names a really wrong tile with a true reason', () => {
  const d = makeDeck(seeded(9), { idea: true });
  for (let n = 0; n < 400; n++) {
    const { items } = d();
    for (let m = 0; m < 16; m++) {
      const marks = [0, 1, 2, 3].map((i) => !!(m & (1 << i)));
      const res = check1(items, marks);
      if (!m) { assert.equal(res.note, TEXT.none); continue; }
      const right = items.every((it, i) => marks[i] === it.simple);
      if (right) { assert.ok(res.ok); continue; }
      assert.ok(res.msg);
      textOk(assert, res.msg);
      const it = items[res.bad[0]];
      assert.notEqual(marks[res.bad[0]], it.simple);
      if (it.simple) assert.ok(res.msg.includes('כבר מפושט') && isFree(it.R));
      else {
        const k2 = Number(/מתחלק ב-\[\[(\d+)\]\]/.exec(res.msg)[1]);
        assert.ok(k2 > 1 && Number.isInteger(Math.sqrt(k2)) && it.R % k2 === 0);
      }
      assert.equal(res.bad.length, items.filter((x, i) => marks[i] !== x.simple).length);
    }
  }
});

test('step 2: right rows pass; every wrong row gets a true message', () => {
  for (const R of NS_LIST) for (let c = 1; c <= 5; c++) {
    const it = item(c, R);
    const rows = [it];
    assert.ok(check2(rows, [String(it.C), String(it.r)]).ok);
    assert.ok(check2(rows, ['', '']).empty);
    assert.equal(check2(rows, ['3', '']).note, TEXT.all);
    assert.equal(check2(rows, ['0', '2']).note, TEXT.pos);
    assert.equal(check2(rows, ['a', '2']).note, TEXT.whole);
    for (let C = 1; C <= 30; C++) for (let r = 1; r <= 80; r++) {
      if (C === it.C && r === it.r) continue;
      const res = check2(rows, [String(C), String(r)]);
      assert.ok(res.msg);
      textOk(assert, res.msg);
      if (res.msg.includes('אפשר להמשיך')) {
        assert.equal(B(C) * B(C) * B(r), B(c) * B(c) * B(R));
        const k2 = Number(/מתחלק ב-\[\[(\d+)\]\]/.exec(res.msg)[1]);
        assert.ok(k2 > 1 && Number.isInteger(Math.sqrt(k2)) && r % k2 === 0);
      }
    }
  }
  // two rows: the bad list is exact
  const two = [item(2, 18), item(3, 8)];
  const res = check2(two, ['6', '2', '3', '8']);
  assert.deepEqual(res.bad, [1]);
});

test('deck: the idea first; 1/2/3 simplified as the bag; look rules near chance (35–65% simplified)', () => {
  const d = makeDeck(seeded(21), { idea: true });
  assert.deepEqual(d().items.map((x) => x.disp), ['2√18', '3√8', '6√2', '5√3']);
  const per = { 1: 0, 2: 0, 3: 0 };
  const rules = { even: [0, 0], big: [0, 0], bare: [0, 0], bigC: [0, 0], small: [0, 0] };
  let all = [0, 0];
  const N = 20000;
  for (let i = 0; i < N; i++) {
    const { items } = d();
    assert.equal(new Set(items.map((x) => x.disp)).size, 4);
    per[items.filter((x) => x.simple).length]++;
    for (const it of items) {
      const s = it.simple ? 1 : 0;
      all[0] += s; all[1]++;
      if (it.R % 2 === 0) { rules.even[0] += s; rules.even[1]++; }
      if (it.R >= 30) { rules.big[0] += s; rules.big[1]++; }
      if (it.R < 30) { rules.small[0] += s; rules.small[1]++; }
      if (it.c === 1) { rules.bare[0] += s; rules.bare[1]++; }
      if (it.c >= 3) { rules.bigC[0] += s; rules.bigC[1]++; }
    }
  }
  assert.ok(Math.abs(per[1] / N - 0.25) < 0.02 && Math.abs(per[2] / N - 0.5) < 0.02 && Math.abs(per[3] / N - 0.25) < 0.02, JSON.stringify(per));
  const share = {};
  for (const [k, [s, n]] of Object.entries(rules)) { share[k] = s / n; assert.ok(s / n > 0.35 && s / n < 0.65, `${k} ${(s / n).toFixed(3)}`); }
  console.log('simplified share overall', (all[0] / all[1]).toFixed(3), JSON.stringify(Object.fromEntries(Object.entries(share).map(([k, v]) => [k, +v.toFixed(3)]))));
});

test('review fix: retyping the same writing (2√18 → 2, 18) says "not simplified yet", not "2√18 = 2√18"', () => {
  for (const R of NS_LIST) for (let c = 1; c <= 5; c++) {
    const it = item(c, R);
    const m = check2([it], [String(it.c), String(it.R)]).msg; assert.match(m, /עוד לא פישטתם/); textOk(assert, m);
  }
  assert.match(lesson([item(2, 18)]), /מחלק שהוא ריבוע/);
});
