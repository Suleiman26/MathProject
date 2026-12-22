/* qtypes lf-2-1-f: node --test src/topics/linear-function/other-signs.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { deck, make, FIXED, TEXT, WIN, head, step1, msg2, check2, solved2 } from './other-signs.js';
import { checkGraph } from '../../components/graph/graph-testkit.mjs';
import { seeded, good, deckOk } from './lf3-testkit.mjs';

const pts = (s) => [...s.matchAll(/\((-?\d+), (-?\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]);
const abs = (p) => p.map(Math.abs);
test('step 1: three points with the same sizes and other signs; messages true', () => {
  const out = checkGraph({
    makeDeck: () => deck(seeded(3)),
    spec: (it) => {
      const [q] = pts(head(it)), [a, b] = abs(q);            // from the text the student reads
      return {
        p: step1(it), right: (l) => new Set(l.map(String)).size === 3 && l.every((p) => abs(p).join() === `${a},${b}` && p.join() !== q.join()),
        truth: (m, p) => pts(m)[0].join() === p.join() && (/החליפו מקום/.test(m) ? abs(p).join() === `${b},${a}` && m.includes(`[[${a}]], חיובי או שלילי`) : m.includes(`הם [[${abs(p)[0]}]] ו-[[${abs(p)[1]}]], ולא [[${a}]] ו-[[${b}]]`) && abs(p).join() !== `${a},${b}`),
        says: step1(it).answer.map((p) => `(${p.join(', ')})`),
      };
    },
  });
  console.log('lf-2-1-f', JSON.stringify(out)); assert.equal(out.cards, 48);
});
test('step 2: width and height; the trap messages say what was typed', () => {
  const r = seeded(5);
  for (let t = 0; t < 2000; t++) {
    const it = make(r), xs = [it.x, -it.x], ys = [it.y, -it.y], W = Math.max(...xs) - Math.min(...xs), H = Math.max(...ys) - Math.min(...ys);
    assert.ok(check2(it, [String(W), String(H)]).ok.every(Boolean)); assert.ok(W <= 8 && H <= 8 && WIN);
    for (let v = -9; v <= 12; v++) for (const i of [0, 1]) {
      if (v === (i ? H : W)) continue;
      const m = msg2(it, i, v); good(m);
      if (/זה המרחק מהציר/.test(m)) assert.equal(v, (i ? H : W) / 2);
      if (/נמדד/.test(m)) assert.equal(v, i ? W : H);
      if (/חיובי/.test(m)) assert.ok(v < 0);
    }
    good(solved2(it), head(it));
  }
  assert.equal(check2(FIXED, ['4', '6']).msgs.length, 1); assert.match(check2(FIXED, ['4', '6']).msgs[0], /נמדד/); assert.match(check2(FIXED, ['3', '2']).msgs[0], /מהציר/);
  good(Object.values(TEXT)); deckOk(deck, FIXED, seeded);
});
