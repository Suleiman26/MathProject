// node --test src/topics/circle/types/radius-sq.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TEXT, OPTS, PARTS, radii, head, why1, check2, msg2, solved2, check3, msg3, solved3 } from './radius-sq.js';
import { seeded } from './circ-kit.js';
import { lint, noStop, sample, deckRules, share, about, maths, PIS, passes } from './circ-testkit.mjs';

const cards = sample(makeDeck, seeded(41), 4000);
const partOf = (it) => (/כל העיגול/.test(head(it)) ? 1 : /שלושה רבעים/.test(head(it)) ? 0.75 : /חצי/.test(head(it)) ? 0.5 : 0.25);
// what each option says about a number of squares
const SAYS = { k4: (x) => x > 3 && x < 3.5, k3: (x) => x > 2 && x < 2.5, k2: (x) => x > 1.5 && x < 2, k1: (x) => x > 0.5 && x < 1 };

test('right answers from the shown text', () => {
  deckRules(makeDeck, seeded, 1);
  assert.equal([1, 2, 3, 4].reduce((n, k) => n + radii(k).length, 0), 31);
  for (const it of cards) {
    const r = Number(maths(head(it))[0]), p = partOf(it), S = r * r;
    assert.deepEqual(OPTS.filter((o) => SAYS[o.key](p * Math.PI)).map((o) => o.key), [it.right]);
    assert.ok(Math.abs(Number(maths(why1(it)).at(-1)) - p * Math.PI) < 0.01);
    assert.ok(passes(check2(it, [String(S)])));
    for (const v of PIS) if (r * r * p * Math.abs(v - 3.14) < 0.09 + 0.0029 * S * p) assert.ok(passes(check3(it, [String(v * S * p)])), `${it.sig} ${v}`);
    const area = 3.14 * S * p; assert.ok(Math.abs(area * 100 - Math.round(area * 100)) < 1e-6, `more than 2 decimals ${it.sig}`);
    assert.ok(passes(check3(it, [String(Math.round(area * 100) / 100)])));
    assert.equal(maths(solved3(it).at(-1))[0].split('= ').at(-1), String(Math.round(area * 100) / 100));
    assert.ok(Math.abs(area - 6.28 * r) > 0.3, `circumference = area ${it.sig}`);
  }
});
test('messages are true', () => {
  for (const it of cards) {
    const { r, k } = it, S = r * r;
    for (let v = 1; v < 160; v++) {
      if (v === S) continue;
      const m = check2(it, [String(v)]).msgs[0]; if (/הקוטר/.test(m)) assert.equal(v, 2 * r); if (/ההיקף/.test(m)) assert.equal(v, 4 * r); assert.ok(!maths(m).includes(String(S)) || S === 2 * r);
    }
    const say = (v) => { const c = check3(it, [String(Math.round(v * 100) / 100)]); assert.ok(c.ok && !c.ok[0], `${it.sig} ${v} ${JSON.stringify(c)}`); return c.msgs[0]; };
    if (k < 4) assert.match(say(3.14 * S), /כל העיגול/);
    if (!(k < 4 && r === 2)) assert.match(say(6.28 * r), /ההיקף/);
    if (S !== it.c || k === 4) { const c = check3(it, [String(S)]); if (c.ok) assert.ok(!c.ok[0]); }
    assert.match(msg3(it, S), /ריבוע אחד/); assert.match(msg2(it, 1), /הרדיוס/);
  }
});
test('texts and rates', () => {
  [...Object.values(TEXT).flat(), ...OPTS.map((o) => o.text)].forEach((s) => { lint(s); noStop(s); });
  for (const it of cards) {
    [head(it), solved2(it)].forEach((s) => { lint(s); noStop(s); });
    // the sum of step 3 may take a line of its own: up to 20 signs (looked at, 320 px)
    solved3(it).forEach((s) => { maths(s).forEach((m) => assert.ok(m.length <= 20, m)); lint(s.replace(' * ', '*').replace(' = ', '=')); noStop(s); });
    [why1(it), msg2(it, 2 * it.r), msg2(it, 4 * it.r), msg2(it, 1), msg3(it, 3.14 * it.r * it.r), msg3(it, 6.28 * it.r), msg3(it, it.r * it.r), msg3(it, 1)].forEach((s) => { lint(s, { fb: true }); noStop(s); });
  }
  for (const k of [1, 2, 3, 4]) about(share(cards, (it) => it.k === k), 0.25);
  assert.equal(PARTS[4].opt, OPTS[0].key);
});
