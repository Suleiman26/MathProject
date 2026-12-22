/* qtypes lf-2-1-c: node --test src/topics/linear-function/missing-corner.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { deck, make, FIXED, TEXT, head, given, step1, INTRO2, ASK2, list2, msg2, check2, solved2 } from './missing-corner.js';
import { checkGraph } from '../../components/graph/graph-testkit.mjs';
import { seeded, good, deckOk } from './lf3-testkit.mjs';

const pts = (s) => [...s.matchAll(/\((-?\d+), (-?\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]);
/** four points = the corners of a rectangle with sides along the axes */
const rect = (l) => { const xs = [...new Set(l.map((p) => p[0]))], ys = [...new Set(l.map((p) => p[1]))]; return l.length === 4 && xs.length === 2 && ys.length === 2 && new Set(l.map(String)).size === 4; };
test('step 1: the given corners and the marked ones make a rectangle; messages true', () => {
  const kinds = {};
  const out = checkGraph({
    makeDeck: () => deck(seeded(11)),
    spec: (it) => {
      const g = pts(given(it).join()); kinds[it.kind] = (kinds[it.kind] || 0) + 1;
      return {
        p: step1(it), right: (l) => rect([...g, ...l]),
        truth: (m, p) => { const sx = g.some((q) => q[0] === p[0]), sy = g.some((q) => q[1] === p[1]); return pts(m)[0].join() === p.join() && !(sx && sy) && (/וגם לא/.test(m) ? !sx && !sy : /אותו \[\[x\]\]/.test(m) ? !sx && sy : sx && !sy); },
        says: step1(it).answer.map((p) => `(${p.join(', ')})`),
      };
    },
  });
  console.log('lf-2-1-c', JSON.stringify(out), JSON.stringify(kinds)); assert.ok(out.cards > 900);
});
test('step 2: one fourth corner, read from the text; the place in the list says nothing', () => {
  const r = seeded(13), from = {}; const N = 3000;
  for (let t = 0; t < N; t++) {
    const it = make(r), g = pts(list2(it).join()), once = (a) => g.map((p) => p[a]).find((v, _, l) => l.filter((x) => x === v).length === 1), a = [once(0), once(1)];
    assert.ok(rect([...g, a])); assert.ok(check2(it, a.map(String)).ok.every(Boolean));
    assert.equal(check2(it, [String(a[1]), String(a[0])]).msgs.length, 1);
    const k = `${g.findIndex((p) => p[0] === a[0])}${g.findIndex((p) => p[1] === a[1])}`; from[k] = (from[k] || 0) + 1;
    for (const i of [0, 1]) for (const v of [...g.map((p) => p[i]), ...g.map((p) => -p[i]), 1]) {
      if (v === a[i]) continue;
      const m = msg2(it, i, v); good(m); if (/כבר מופיע/.test(m)) assert.equal(g.filter((p) => p[i] === v).length, 2);
      assert.ok(!m.includes(`[[${a[i]}]]`), m);
    }
    good(head(it), solved2(it), given(it).map((p) => `[[${p}]]`));
  }
  console.log('x of the n-th, y of the m-th point:', JSON.stringify(from)); assert.ok(Math.max(...Object.values(from)) / N < 0.2);
  good(Object.values(TEXT), INTRO2, ASK2); deckOk(deck, FIXED, seeded);
});
