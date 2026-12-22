// node --test src/topics/parabola-practice/types/bridge-cable.test.mjs   (qtypes pp-4-1-f)
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, FIXED, TEXT, ask1, step1, check2, solved2, ask3, check3, solved3 } from './bridge-cable.js';
import { rng } from './pp-kit.js';
import { checkGraph, deckOk, lintAll, msgsOk, pts } from './graph-types.testkit.mjs';

const metres = (s) => [...s.matchAll(/מטר אחד|\[\[(\d+)\]\] מטרים/g)].map((m) => (m[1] ? Number(m[1]) : 1));
test('step 1: halfway between the drawn poles, at the height of the question', () => {
  const out = checkGraph({
    n: 1200, makeDeck: () => makeDeck(rng(4)),
    spec: (it) => {
      const p = step1(it), [l, r] = p.given.filter((g) => g.kind === 'point').map((g) => g.at), [low] = metres(ask1(it));
      assert.equal(l[1], r[1]);
      const cab = p.after()[0].pts; assert.deepEqual([cab[0], cab[cab.length - 1]], [l, r]); assert.equal(Math.min(...cab.map((q) => q[1])), low);
      return {
        p, right: ([q]) => q[0] - l[0] === r[0] - q[0] && q[1] === low, says: [`(${it.m}, ${it.low})`],
        truth: (m, q) => {
          assert.equal(pts(m)[0].join(), q.join());
          if (/לא נמצאת בין/.test(m)) return q[0] < l[0] || q[0] > r[0];
          if (/על אחד העמודים/.test(m)) return q[0] === l[0] || q[0] === r[0];
          if (/רחוקה/.test(m)) { const [a, b] = metres(m); return a === q[0] - l[0] && b === r[0] - q[0] && a !== b; }
          if (/מתחת לכביש/.test(m)) return q[1] < 0;
          return q[0] === (l[0] + r[0]) / 2 && q[1] !== low && metres(m)[0] === low;
        },
      };
    },
  });
  console.log('pp-4-1-f', JSON.stringify(out)); assert.ok(out.cards > 80 && out.bestConstant < 15);
});
test('steps 2 and 3: the drop, the pulled cable; no wrong number is right by luck', () => {
  const r = rng(8), s2 = [0, 0, 0], n = 2000;
  for (let t = 0; t < n; t++) {
    const it = make(r), { m, low, H, drop, lift, p, q } = it;
    assert.equal(H - low, drop); assert.ok(new Set([m, low, drop]).size === 3 && drop - lift >= 1);
    assert.deepEqual(check2(it, [String(drop)]).ok, [true]); s2[0] += H - 2 === drop; s2[1] += (q - p) / 2 === drop; s2[2] += drop === 3;
    for (let v = -3; v <= 12; v++) if (v !== drop) {
      const res = check2(it, [String(v)]), [msg] = res.msgs; msgsOk(res);
      if (/הנקודה הנמוכה מעל/.test(msg)) assert.equal(v, low); if (/הקצוות מעל/.test(msg)) assert.equal(v, H); if (/בין העמודים/.test(msg)) assert.equal(v, q - p); if (/עד האמצע/.test(msg)) assert.equal(v, m - p); if (/חיובי/.test(msg)) assert.ok(v < 0);
    }
    const y = low + lift; assert.deepEqual(check3(it, [String(m), String(y)]).ok, [true, true]);
    if (m !== y) assert.match(check3(it, [String(y), String(m)]).msgs[0], /החליפו/);
    for (let v = -2; v <= 12; v++) {
      if (v !== m) { const res = check3(it, [String(v), String(y)]); msgsOk(res); assert.deepEqual(res.ok, [false, true]); }
      if (v !== y) {
        const res = check3(it, [String(m), String(v)]), [msg] = res.msgs; msgsOk(res); assert.deepEqual(res.ok, [true, false]);
        if (/הוא הגובה לפני/.test(msg)) assert.equal(v, low); if (/גדל/.test(msg)) assert.ok(v < low); if (/מהקצוות/.test(msg)) assert.equal(v, H - y);
      }
    }
    lintAll([ask1(it), ask3(it), solved2(it), solved3(it)]);
  }
  console.log('step 2 guesses: H − 2, half the width, always 3:', s2.map((v) => +((100 * v) / n).toFixed(1))); assert.ok(Math.max(...s2) / n < 0.5);
  const f = FIXED[0]('x'); assert.deepEqual([f.p, f.q, f.H, f.m, f.low, f.drop], [0, 8, 6, 4, 2, 4]); assert.match(check2(f, ['2']).msgs[0], /מעל הכביש/); assert.match(check3(f, ['5', '2']).msgs[0], /ישר למעלה/);
  lintAll(Object.values(TEXT)); deckOk(makeDeck, rng, f.sig);
});
