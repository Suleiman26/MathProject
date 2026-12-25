import test from 'node:test';
import assert from 'node:assert/strict';
import { nextBase, checkBase, nextCalc, checkCalc, squares, POWERS, FORMS, askBase } from './ch1-own.js';

test('base and exponent: ranges, forms, answers and mistakes over 20,000 exercises', () => {
  let ex = null; const seen = new Set();
  for (let i = 0; i < 20000; i++) {
    const p = ex; ex = nextBase(p);
    if (!p) assert.equal(ex.form, 'pow'); else assert.notEqual(ex.form, p.form);
    seen.add(ex.form);
    assert.ok(ex.base >= 2 && ex.base <= (ex.form === 'prod' ? 9 : 12) && ex.exp >= 2 && ex.exp <= (ex.form === 'prod' ? 6 : 9));
    assert.notEqual(ex.base, ex.exp);
    assert.ok(checkBase(ex, String(ex.base), ` ${ex.exp} `).ok);
    const sw = checkBase(ex, String(ex.exp), String(ex.base));
    assert.match(sw.msg, /החלפתם/); assert.deepEqual(sw.bad, [true, true]);
    assert.deepEqual(checkBase(ex, String(ex.base), '77').bad, [false, true]);
    assert.deepEqual(checkBase(ex, '77', String(ex.exp)).bad, [true, false]);
    assert.ok(checkBase(ex, '', '').note && checkBase(ex, '3', '').at === 1 && checkBase(ex, '', '3').at === 0 && checkBase(ex, 'x', '3').note);
    // the question never prints the answer's shape in words
    assert.ok(!/תבנית|\^/.test(askBase(ex)));
  }
  assert.equal(seen.size, FORMS.length);
});
test('the value of a power: every item is drawn with exactly that many squares, none overlapping', () => {
  for (const p of POWERS) {
    let v = 1; for (let i = 0; i < p.exp; i++) v *= p.base;
    assert.equal(p.ans, v); assert.ok(v <= 256);
    const { w, h, cells } = squares(p.base, p.exp);
    assert.equal(new Set(cells.map(String)).size, v);
    for (const [x, y] of cells) assert.ok(x >= 0 && y >= 0 && x + 10 <= w + 1e-9 && y + 10 <= h + 1e-9);
    for (let i = 0; i < cells.length; i++) for (let j = i + 1; j < cells.length; j++) {
      const dx = Math.abs(cells[i][0] - cells[j][0]), dy = Math.abs(cells[i][1] - cells[j][1]);
      assert.ok(dx >= 11 || dy >= 11);
    }
    assert.ok(checkCalc(p, String(v)).ok);
    for (let t = 0; t <= v + 30; t++) if (t !== v) {
      const r = checkCalc(p, String(t));
      assert.ok(r.msg && !r.ok);
      // no hint prints the answer
      assert.ok(!new RegExp(`(^|\\D)${v}(\\D|$)`).test(r.msg.replace(/\[\[.*?\]\]/g, '')) || [p.base, p.exp].includes(v), `${p.base}^${p.exp} ${t}: ${r.msg}`);
    }
    assert.ok(checkCalc(p, ' ').note && checkCalc(p, '4·4').note);
  }
});
test('calc: starts with a small square, never the same exercise twice in a row', () => {
  let ex = nextCalc(null); assert.equal(ex.exp, 2);
  const seen = new Set();
  for (let i = 0; i < 5000; i++) { const n = nextCalc(ex); assert.notEqual(n, ex); ex = n; seen.add(`${n.base}^${n.exp}`); }
  assert.equal(seen.size, POWERS.length);
});
