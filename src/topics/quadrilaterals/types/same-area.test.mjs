// node --test src/topics/quadrilaterals/types/same-area.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT, AREAS, NEXT, draw2, pairs } from './same-area.js';
import { textOk, wrongTexts, different } from './qd-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(36)); for (let i = 0; i < 4000; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig, c])).values()];
const all = (S) => { const o = []; for (let w = 1; w <= S; w++) for (let l = w; l <= S; l++) if (w * l === S) o.push([w, l]); return o; };

test('the truth from the text: every rectangle is there, and only one is the smallest / largest', () => {
  for (const c of uniq) {
    const S = Number(c.text.match(/ששטחם \[\[(\d+)\]\]/)[1]), S2 = Number(c.ask.match(/הוא \[\[(\d+)\]\]/)[1]), R = all(S), R2 = all(S2);
    assert.deepEqual(c.pairs, R); assert.ok(R.length >= 3 && R.length <= 4); assert.equal(R2.length, 4); assert.notEqual(S, S2);
    assert.deepEqual(c.check1(R.map(([w, l]) => String(2 * w + 2 * l))).ok, R.map(() => true));
    const per = c.opts.map((o) => { const [w, l] = o.text.match(/\d+/g).map(Number); assert.equal(w * l, S2); return [2 * (w + l), o.key]; }).sort((x, y) => x[0] - y[0]);
    assert.equal(new Set(per.map((x) => x[0])).size, 4); assert.equal(c.right, (/הקטן/.test(c.ask) ? per[0] : per[3])[1]);
    for (const [p, k] of per) if (k !== c.right) { const t = c.wrong(k); textOk(t); assert.ok(t.includes(`[[${p}]]`)); }
    textOk(c.text, c.ask, c.why, c.done1, TEXT.lesson, c.opts.map((o) => o.text));
  }
});
test('the drawing: one scale, inside the view, no number on a line or on another', () => {
  for (const S of AREAS) {
    const d = draw2(S); assert.equal(d.rects.length, pairs(S).length);
    for (const q of d.rects) { assert.ok(Math.abs(q.w / q.p[1] - d.u) < 1e-9 && Math.abs(q.h / q.p[0] - d.u) < 1e-9); assert.ok(q.x >= 2 && q.x + q.w <= d.W - 2); }
    d.texts.forEach((t, i) => {
      assert.ok(t.x - t.w / 2 > 2 && t.x + t.w / 2 < d.W - 2 && t.y + t.h / 2 < d.H - 2, `${S} ${t.t}`);
      for (const u of d.texts.slice(i + 1)) assert.ok(Math.abs(t.x - u.x) > (t.w + u.w) / 2 + 2 || Math.abs(t.y - u.y) > (t.h + u.h) / 2 + 2, `${S} ${t.t} ${u.t}`);
      for (const q of d.rects) assert.ok(t.x + t.w / 2 < q.x - 2 || t.x - t.w / 2 > q.x + q.w + 2 || t.y + t.h / 2 < q.y - 2 || t.y - t.h / 2 > q.y + q.h + 2, `${S} ${t.t} on ${q.p}`);
    });
  }
});
test('step 2: smallest and largest by turns, every place', () => {
  const max = cards.filter((c) => /הגדול/.test(c.ask)).length / cards.length, at = [0, 0, 0, 0];
  for (const c of cards) at[c.opts.findIndex((o) => o.key === c.right)] += 1 / cards.length;
  assert.ok(Math.abs(max - 0.5) < 0.01); for (const x of at) assert.ok(Math.abs(x - 0.25) < 0.03, String(at));
});
test('step 1 messages: clean, true, no answer in them', () => {
  for (const c of uniq) {
    const R = c.pairs, ans = R.map(([w, l]) => 2 * (w + l));
    for (const [i, v, t] of wrongTexts(c.check1, ans, [c.S, 2 * c.S, ...ans, ...R.map(([w, l]) => w + l), ...R.map(([w, l]) => 2 * w + l), 1, 999], [...R.flat(), c.S])) {
      const [w, l] = R[i];
      if (/זה אורך ועוד/.test(t)) assert.equal(v, w + l);
      if (/זה השטח\./.test(t)) assert.equal(v, w * l);
      if (/שלוש צלעות/.test(t)) assert.ok(v === 2 * w + l || v === 2 * l + w);
      if (/מלבן אחר/.test(t)) assert.ok(ans.includes(v) && v !== ans[i]);
    }
  }
});
test('many cards', () => { cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); }); assert.ok(different(cards) > 250, String(different(cards))); assert.ok(NEXT.every((S) => pairs(S).length === 4)); });
