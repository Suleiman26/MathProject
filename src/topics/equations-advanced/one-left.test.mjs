// qtypes ea-2-1-g "כשנשאר 1 בסוגריים": node --test src/topics/equations-advanced/one-left.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, template, result, check, msgFor, lesson } from './one-left.js';
import { fx, clean } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };

test('2000 cards: the template with the answers multiplies back; kind shares; where the 1 is', () => {
  const cs = cards(51, 2000);
  const k = {}; let b1 = 0, a1 = 0, both = 0;
  for (const it of cs) {
    k[it.kind] = (k[it.kind] || 0) + 1;
    const filled = template(it).map((s) => (s === 'א' ? String(it.ans[0]) : s === 'ב' ? String(it.ans[1]) : s)).join('');
    const [l, r] = result(it).split(' = ');
    for (const x of [-2, 1, 3, 7]) { assert.equal(fx(l)(x), fx(filled)(x), `${it.expr} = ${filled}`); assert.equal(fx(l)(x), fx(r)(x)); }
    assert.ok(it.ans.every((v) => v > 0));
    const ones = it.ans.filter((v) => v === 1).length;
    if (it.kind === 'none') assert.equal(ones, 0); else if (it.kind === 'both') assert.equal(ones, 2); else assert.equal(ones, 1);
    if (it.ans[1] === 1) b1 += 1; if (it.ans[0] === 1) a1 += 1; if (ones === 2) both += 1;
    // checking by value: only the answer pair passes
    for (let x = 0; x <= 9; x++) for (let y = 0; y <= 9; y++) assert.equal(check(it, [String(x), String(y)]).ok.every(Boolean), x === it.ans[0] && y === it.ans[1]);
  }
  assert.deepEqual([k.last, k.first, k.both, k.none], [700, 700, 200, 400]);
  assert.ok(b1 / cs.length <= 0.45 + 1e-9, `1 in ב ${b1}`); assert.ok(a1 / cs.length <= 0.45 + 1e-9, `1 in א ${a1}`);
  assert.equal(both, 200, 'Sulaiman\'s own example form (p = 1) is in the pool');
});
test('messages true for their card', () => {
  for (const it of cards(52, 800)) {
    for (const i of [0, 1]) {
      const m0 = msgFor(it, i, 0); assert.ok(clean(m0));
      if (it.ans[i] === 1) {
        const d = /\[\[(.*) : (.*) = (1|x)\]\]/.exec(m0); assert.ok(d, m0);
        for (const x of [2, 5]) assert.equal(fx(d[1])(x) / fx(d[2])(x), fx(d[3])(x), m0);
      } else assert.doesNotMatch(m0, /לא \[\[0\]\]/);
      assert.match(msgFor(it, i, -it.ans[i]), /בלי מינוס/);
      const m = /חלקו את \[\[(.*)\]\] ב-\[\[(.*)\]\]/.exec(msgFor(it, i, 99));
      for (const x of [2, 3]) assert.equal(Math.abs(fx(m[1])(x) / fx(m[2])(x)), it.ans[i] * (it.xIn === i ? x : 1));
    }
    const ls = lesson(it); assert.ok(clean(ls));
    if (it.kind === 'none') assert.match(ls, /אף איבר/);
    else { const t = /האיבר \[\[(.*?)\]\]/.exec(ls)[1]; assert.equal(fx(t)(3), fx(it.G)(3)); }
  }
});
