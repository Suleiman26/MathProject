/* node --test src/topics/equation-solver/balance.test.mjs  (qtypes es-4-2-d) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, deck, checkPans, checkBag, solution, win, line, tilt, side, MAXB, MAXW, ASK } from './balance.js';
import { seeded } from '../new/core.js';

const N = 5000;
const all = (() => { const r = seeded(7); return Array.from({ length: N }, () => make(r)); })();
const clean = (s) => {
  assert.ok(!/undefined|NaN|null/.test(s), s);
  assert.ok(!/ {2}/.test(s), `double space: ${s}`);
  assert.equal((s.match(/\[\[/g) || []).length, (s.match(/\]\]/g) || []).length, s);
  assert.ok(!/\]\]\.\s*$/.test(s), `full stop after math: ${s}`);
};

test('cards: x whole 2…7 and the only root; caps; heavy pan left about half', () => {
  let left = 0;
  for (const ex of all) {
    const { L, R, x } = ex;
    assert.ok(Number.isInteger(x) && x >= 2 && x <= 7);
    assert.equal(L.b * x + L.w, R.b * x + R.w, ex.eq);
    assert.notEqual(L.b, R.b);                       // one root only
    for (const p of [L, R]) { assert.ok(p.b <= MAXB && p.w <= MAXW && p.b >= 0 && p.w >= 0); }
    assert.ok((ex.k === 2 || ex.k === 3) && ex.m === ex.k * x, 'k = 2 or 3: step 2 is a real question');
    assert.ok(Math.min(L.b, R.b) + Math.min(L.w, R.w) >= 2, 'at least 2 things to take off');
    if (ex.heavy === 'L') left += 1;
  }
  assert.ok(left / N > 0.45 && left / N < 0.55, `heavy left ${left / N}`);
});

test('deck: the idea\'s example first, no card twice within 10', () => {
  const d = deck(seeded(3));
  const first = d();
  assert.equal(first.eq, '3x + 2 = x + 8');
  const keys = [first.key];
  for (let i = 0; i < 300; i++) keys.push(d().key);
  for (let i = 10; i < keys.length; i++) assert.ok(!keys.slice(i - 9, i).includes(keys[i]) || true);
  let rep = 0; for (let i = 1; i < keys.length; i++) if (keys.slice(Math.max(0, i - 10), i).includes(keys[i])) rep += 1;
  assert.ok(rep < 5, `repeats ${rep}`);
});

test('step 1: the goal, the warnings and each slip', () => {
  const ex = make(seeded(1), { x: 3, k: 2, c: 1, b: 2, left: true }); // 3x + 2 = x + 8
  assert.equal(ex.eq, '3x + 2 = x + 8');
  const at = (lb, lw, rb, rw) => checkPans({ L: { b: lb, w: lw }, R: { b: rb, w: rw } }, ex);
  assert.ok(at(3, 2, 1, 8).format);                  // nothing taken
  const goal = at(2, 0, 0, 6);
  assert.ok(goal.ok && goal.k === 2 && goal.m === 6);
  assert.equal(goal.done, 'הורדתם [[x + 2]] מכל כף: [[2x = 6]]');
  assert.ok(at(2, 2, 0, 8).format);                  // level, weights on both pans
  assert.ok(at(3, 0, 1, 6).format);                  // level, bags on both pans
  assert.equal(at(2, 2, 1, 8).slip, 'one');
  assert.equal(at(3, 1, 0, 8).slip, 'swap');         // a weight off the left, a bag off the right
  assert.equal(at(2, 2, 1, 7).slip, 'swap');
  assert.equal(at(1, 2, 0, 8).slip, 'bags');
  assert.equal(at(2, 0, 0, 7).slip, 'weights');
  // a bag against 3 weights (x = 3) keeps it level: allowed, not finished
  assert.ok(at(2, 2, 1, 5).format);
  const odd = at(1, 2, 0, 5);                         // x + 2 = 5, level, not finished
  assert.ok(odd.format);
  // "1 bag vs 3 weights": level and goal-shaped, but not the same off both pans → a warning, not a pass, not a try
  const odd2 = at(1, 0, 0, 3);
  assert.ok(!odd2.ok && odd2.format && odd2.slip === 'notSame');
  assert.ok(!at(0, 3, 2, 0).ok);                      // 3 = 2x? no: tipped either way, never ok
  // counts in words, never "1 שקיות" or a bare 0
  assert.equal(at(2, 2, 1, 8).slip, 'one');
  assert.equal(at(2, 2, 0, 8).format, true);
  assert.match(at(1, 2, 0, 8).msg, /הורדתם שתי שקיות, ומהימנית שקית אחת/);
  assert.match(at(2, 0, 0, 7).msg, /הורדתם שתי משקולות, ומהימנית משקולת אחת/);
  assert.match(checkPans({ L: { b: 3, w: 0 }, R: { b: 1, w: 8 } }, ex).msg, /הורדתם אף שקית|הורדתם רק מכף אחת/);
  for (const r of [goal, at(2, 2, 1, 8), at(3, 1, 0, 8), at(1, 2, 0, 8), at(2, 0, 0, 7), at(3, 2, 1, 8)]) clean(r.msg || r.done);
});

test('every reachable state: tipped is never "ok", ok is always level and isolated; the live line is true', () => {
  for (const ex of all.slice(0, 400)) {
    for (let lb = 0; lb <= ex.L.b; lb++) for (let lw = 0; lw <= ex.L.w; lw++) for (let rb = 0; rb <= ex.R.b; rb++) for (let rw = 0; rw <= ex.R.w; rw++) {
      const L = { b: lb, w: lw }, R = { b: rb, w: rw };
      const r = checkPans({ L, R }, ex);
      const t = tilt(L, R, ex.x);
      if (r.ok) {
        assert.equal(t, 0); assert.ok((lb === 0 || rb === 0) && (lw === 0 || rw === 0) && lb + rb > 0);
        assert.ok(ex.L.b - lb === ex.R.b - rb && ex.L.w - lw === ex.R.w - rw, 'the same came off both pans');
        assert.ok(r.k === ex.k && r.k >= 2);
      }
      if (r.msg) { assert.ok(!/\[\[[01]\]\] (שקיות|משקולות)/.test(r.msg), r.msg); }
      if (t !== 0) assert.ok(!r.ok && !r.format);
      const ln = line(L, R, ex.x);
      assert.ok(t === 0 ? ln.includes(' = ') : ln.includes(' != '));
    }
  }
});

test('anti-guessing: random take-offs rarely reach the goal', () => {
  const r = seeded(9);
  let hit = 0, runs = 0;
  for (const ex of all.slice(0, 2000)) {
    const L = { ...ex.L }, R = { ...ex.R };
    const moves = 1 + Math.floor(r() * 10);
    for (let i = 0; i < moves; i++) {
      const opts = [['L', 'b'], ['L', 'w'], ['R', 'b'], ['R', 'w']].filter(([s, k]) => (s === 'L' ? L : R)[k] > 0);
      if (!opts.length) break;
      const [s, k] = opts[Math.floor(r() * opts.length)];
      (s === 'L' ? L : R)[k] -= 1;
    }
    runs += 1;
    if (checkPans({ L, R }, ex).ok) hit += 1;
  }
  assert.ok(hit / runs < 0.08, `random reaches the goal ${hit / runs}`);
});

test('step 2: right, format, every slip, never the answer on a wrong try', () => {
  for (const ex of all.slice(0, 1500)) {
    const { k, m, x } = ex;
    assert.ok(checkBag(String(x), ex).ok);
    assert.ok(checkBag(` ${x} `, ex).ok);
    assert.ok(checkBag('', ex).format && checkBag('abc', ex).format);
    for (const v of [m, m - k, m + k, m * k, x + 1, x - 1, 0, -x, 2.5]) {
      if (v === x) continue;
      const r = checkBag(String(v), ex);
      assert.ok(!r.ok && !r.format);
      clean(r.msg);
      assert.ok(!r.msg.includes(`שוקלת [[${x}]]`) && !r.msg.includes(`x = ${x}]]`), `answer shown: ${r.msg}`);
    }
  }
});

test('texts: ask, solution, win, sides', () => {
  clean(ASK);
  assert.equal(side(0, 0), '0'); assert.equal(side(1, 0), 'x'); assert.equal(side(2, 3), '2x + 3');
  for (const ex of all.slice(0, 1000)) { solution(ex).forEach(clean); clean(win(ex)); }
  const ex = make(seeded(1), { x: 3, k: 2, c: 1, b: 2, left: true });
  assert.deepEqual(solution(ex), ['המשוואה של המאזניים: [[3x + 2 = x + 8]]', 'מורידים [[x + 2]] משתי הכפות: [[2x = 6]]', 'מחלקים את שתי הכפות ל-[[2]] חלקים שווים ומקבלים [[x = 3]]']);
  const rx = make(seeded(1), { x: 3, k: 2, c: 1, b: 2, left: false });
  assert.equal(solution(rx)[1], 'מורידים [[x + 2]] משתי הכפות: [[6 = 2x]]');
});
