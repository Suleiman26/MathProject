/* qtypes lf-6-2-g "מי תלול יותר?": node --test src/topics/linear-function/steeper.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, headLines, msg1, msg2, msg3, why3, OPTS1, OPTS3 } from './steeper.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const small = (s) => !/undefined|NaN|null/.test(s) && (s.match(/\[\[/g) || []).length <= 5 && s.length <= 170;
const N = 4000;
/** the slope and b read back from the line's text (also the flipped form) */
function readLine(text) {
  const rhs = text.replace(/^y = /, '').replace(/ /g, '');
  const f = Function('x', `return ${rhs.replace(/(\d)x/g, '$1*x')}`);
  return { m: f(1) - f(0), b: f(0) + 0 };
}

test('cards: sign mix, equal sizes, b₁ ≠ b₂, the text shows m and b right (flip too)', () => {
  const r = seeded(17);
  const mix = { '+-': 0, '-+': 0, '++': 0, '--': 0 };
  let eq = 0, flips = 0;
  for (let t = 0; t < N; t++) {
    const it = make(r);
    const [l1, l2] = it.lines;
    assert.ok(l1.b !== l2.b);
    for (const l of it.lines) {
      assert.ok(l.m !== 0 && Math.abs(l.m) <= 6 && Math.abs(l.b) <= 8);
      const back = readLine(l.text);
      assert.equal(back.m, l.m, l.text); assert.equal(back.b, l.b, l.text);
      if (l.flip) flips++;
    }
    mix[(l1.m > 0 ? '+' : '-') + (l2.m > 0 ? '+' : '-')]++;
    if (Math.abs(l1.m) === Math.abs(l2.m)) { eq++; assert.ok(l1.m === -l2.m); assert.equal(it.right3, 'eq'); }
    assert.equal(headLines(it).length, 2);
  }
  const pc = (a) => (100 * a) / N;
  console.log(`mix +- ${pc(mix['+-']).toFixed(1)} -+ ${pc(mix['-+']).toFixed(1)} ++ ${pc(mix['++']).toFixed(1)} -- ${pc(mix['--']).toFixed(1)}, equal ${pc(eq).toFixed(1)}%, flipped lines ${(100 * flips / (2 * N)).toFixed(1)}%`);
  for (const [k, w] of [['+-', 35], ['-+', 35], ['++', 15], ['--', 15]]) assert.ok(Math.abs(pc(mix[k]) - w) < 4, k);
  assert.ok(Math.abs(pc(eq) - 15) < 3);
});

test('answers right and single; shortcut rates of step 3', () => {
  const r = seeded(23);
  let unequal = 0, largerM = 0, largerB = 0, lineA = 0, eqPick = 0, oneUp = 0;
  for (let t = 0; t < N; t++) {
    const it = make(r);
    const [l1, l2] = it.lines;
    const up = [l1.m > 0, l2.m > 0];
    assert.equal(it.right1, up[0] && up[1] ? 'both' : up[0] ? 'A' : up[1] ? 'B' : 'none');
    assert.equal(it.right2, l1.b > l2.b ? 'A' : 'B');
    if (it.right3 !== 'eq') {
      unequal++;
      const steep = it.right3 === 'A' ? 0 : 1;
      assert.ok(Math.abs(it.lines[steep].m) > Math.abs(it.lines[1 - steep].m));
      if (it.lines[steep].m > it.lines[1 - steep].m) largerM++;
      if (it.lines[steep].b > it.lines[1 - steep].b) largerB++;
    } else eqPick++;
    if (it.right3 === 'A') lineA++;
    if (up[0] !== up[1]) oneUp++;
  }
  const pu = (a) => (100 * a) / unequal, pc = (a) => (100 * a) / N;
  console.log(`step 3 shortcuts: larger m ${pu(largerM).toFixed(1)}% (unequal), larger b ${pu(largerB).toFixed(1)}%, "line א" ${pc(lineA).toFixed(1)}%, "equal" ${pc(eqPick).toFixed(1)}%; step 1 "one line rises" ${pc(oneUp).toFixed(1)}%`);
  assert.ok(Math.abs(pu(largerM) - 50) < 4);
  assert.ok(Math.abs(pu(largerB) - 50) < 4);
  assert.ok(Math.abs(pc(lineA) - 42.5) < 4);
});

test('messages: step 1 names only signs, step 2 only b, step 3 sizes; all true', () => {
  const r = seeded(29);
  for (let t = 0; t < N; t++) {
    const it = make(r);
    const m1 = msg1(it);
    assert.ok(small(m1), m1);
    assert.doesNotMatch(m1, /תלול|\d/);
    it.lines.forEach((l, i) => assert.ok(m1.split('. ')[i].includes(l.m > 0 ? 'חיובי: הישר עולה' : 'שלילי: הישר יורד')));
    const m2 = msg2(it);
    assert.ok(m2.includes(`(0, ${it.lines[0].b})`) && m2.includes(`(0, ${it.lines[1].b})`));
    const [a1, a2] = it.lines.map((l) => Math.abs(l.m));
    for (const o of OPTS3) {
      if (o.key === it.right3) continue;
      const line = msg3(it, o.key);
      assert.ok(small(line), line);
      if (it.eq) assert.ok(line.includes(`[[${a1}]]`) && /באותה תלילות/.test(line));
      else if (o.key === 'eq') assert.ok(/לא שווים/.test(line));
      else assert.ok(line.includes(`[[${Math.max(a1, a2)}]] גדול מ-[[${Math.min(a1, a2)}]]`));
    }
    assert.ok(small(why3(it)));
    assert.ok(OPTS1.some((o) => o.key === it.right1));
  }
});
