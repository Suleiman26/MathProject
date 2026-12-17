// node --test src/topics/equation-solver/sides.test.mjs   (qtypes es-4-2-e "איפה האגפים נפגשים?")
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeR, seeded } from '../new/core.js';
import { make, deck, FIRST, val, readGuess, checkAt, pickSide, liveLine, XMIN, XMAX, MAXV, ASK, ASK1, ASK2, LABELS } from './sides.js';

const R = makeR(seeded(4242));
const ev = (s, x) => Function('x', `return ${s.replace(/(\d)x/g, '$1*x')}`)(x);

test('x0 is the only x on the slider where the sides are equal; values in range; texts match the model', () => {
  let flat0 = 0;
  for (let i = 0; i < 5000; i++) {
    const ex = make(R);
    assert.ok(ex.x0 >= 1 && ex.x0 <= 9);
    assert.notEqual(ex.L.a, ex.R.a);
    for (let x = XMIN; x <= XMAX; x++) {
      const l = val(ex.L, x), r = val(ex.R, x);
      assert.ok(l >= 0 && r >= 0 && l <= MAXV && r <= MAXV, ex.eq);
      assert.equal(ev(ex.lt, x), l); assert.equal(ev(ex.rt, x), r);
      assert.equal(checkAt(x, ex).ok, x === ex.x0, `${ex.eq} at ${x}`);
      // before x0 the steeper side is lower, after it higher
      const steepL = ex.L.a > ex.R.a;
      if (x > ex.x0) assert.equal(steepL ? l > r : r > l, true);
      if (x < ex.x0) assert.equal(steepL ? l < r : r < l, true);
    }
    if (ex.L.a === 0 || ex.R.a === 0) flat0++;
    assert.ok(!/\+ 0\b|^1x|[^\d]1x/.test(ex.eq), ex.eq);
  }
  assert.ok(flat0 > 300 && flat0 < 1800, `constant columns ${flat0}`);
});

test('step 3: the answer is the side that is really bigger; left/right about 50/50', () => {
  let left = 0;
  for (let i = 0; i < 5000; i++) {
    const ex = make(R);
    const x = ex.dir === 'above' ? ex.x0 + 0.5 : ex.x0 - 0.5;
    const big = val(ex.L, x) > val(ex.R, x) ? 0 : 1;
    assert.equal(ex.answer, big, ex.eq);
    assert.ok(pickSide(big, ex).ok); assert.ok(!pickSide(1 - big, ex).ok);
    if (ex.answer === 0) left++;
  }
  assert.ok(left > 2300 && left < 2700, `left ${left}`);
});

test('the guess and the first exercise', () => {
  assert.ok(readGuess('3').ok); assert.equal(readGuess(' 7 ').v, 7); assert.ok(readGuess('x=2').ok);
  assert.ok(!readGuess('').ok); assert.ok(!readGuess('11').ok); assert.ok(!readGuess('a').ok); assert.ok(!readGuess('-1').ok);
  const f = FIRST();
  assert.equal(f.eq, '2x + 1 = x + 5'); assert.equal(f.x0, 4); assert.equal(f.v0, 9);
  assert.equal(liveLine(2, f), 'כש-[[x = 2]]: [[2x + 1 = 5]] ו-[[x + 5 = 7]]');
  const d = deck(seeded(3)); const keys = [];
  for (let i = 0; i < 300; i++) keys.push(d().key);
  assert.equal(keys[0], f.eq);
  for (let i = 1; i < keys.length; i++) assert.ok(!keys.slice(Math.max(0, i - 10), i).includes(keys[i]));
});

test('texts: no full stop right after math', () => {
  const all = [ASK, ASK1, ASK2, ...Object.values(LABELS)];
  for (let i = 0; i < 300; i++) { const ex = make(R); all.push(ex.q3, ex.why, ex.win, pickSide(1 - ex.answer, ex).msg, checkAt(0, ex).msg || '', liveLine(3, ex)); }
  for (const s of all) assert.ok(!/\]\]\./.test(s), s);
});
