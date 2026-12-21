// node --test src/topics/circle/types/chord-dist.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TEXT, ALL, head, check1, check2, check3, msg1, msg2, msg3, solved1, solved2, solved3 } from './chord-dist.js';
import { seeded } from './circ-kit.js';
import { lint, noStop, sample, deckRules, maths, passes } from './circ-testkit.mjs';

const cards = sample(makeDeck, seeded(62), 2000);
const given = (it) => { const [m, h] = maths(head(it)).map(Number); return { m, h, a: m / 2, r: Math.sqrt((m / 2) ** 2 + h * h) }; };
test('right answers, from the shown text', () => {
  deckRules(makeDeck, seeded, 1);
  assert.equal(ALL.length, 16); assert.equal(new Set(cards.map((it) => it.sig)).size, 16);
  for (const it of cards) {
    const { a, r } = given(it);
    assert.ok(Number.isInteger(r)); assert.ok(passes(check1(it, [String(a)]))); assert.ok(passes(check2(it, [String(r)]))); assert.ok(passes(check3(it, [String(2 * r), `${r * r}π`])));
  }
});
test('wrong ideas: never accepted, each gets a true message', () => {
  for (const it of cards) {
    const { m, h, a, r } = given(it);
    const no = (x, k = 0) => { assert.equal(x.ok[k], false, it.sig); return x.msgs[0]; };
    assert.match(no(check1(it, [String(m)])), /כולו/); assert.match(no(check1(it, [String(h)])), /המרחק/);
    const s2 = (v) => no(check2(it, [String(Math.round(v * 100) / 100)]));
    assert.match(s2(a + h), a + h === Math.abs(a * a - h * h) ? /סכום הריבועים/ : /לא מחברים/); assert.match(s2(r * r), /שורש/); assert.match(s2(Math.sqrt(Math.abs(a * a - h * h))), /מחברים את הריבועים/); assert.match(s2(Math.sqrt(m * m + h * h)), /חצי המיתר/);
    assert.match(s2(2 * r), /הקוטר/); assert.match(s2(Math.max(a, h)), /היתר ארוך/); assert.match(s2(Math.min(a, h)), /היתר ארוך|הריבועים/);
    for (let v = 1; v < 700; v++) if (v !== r) { const t = msg2(it, v); if (/היתר ארוך/.test(t)) assert.ok(v <= Math.max(a, h)); if (/שורש/.test(t)) assert.equal(v, r * r); if (/הקוטר/.test(t)) assert.equal(v, 2 * r); }
    const sw = check3(it, [String(r * r), String(2 * r)]); assert.deepEqual(sw.ok, [false, false]); assert.deepEqual(sw.msgs, ['התחלפו ההיקף והשטח']);
    assert.match(no(check3(it, [String(r), String(r * r)])), /שכחתם/); assert.match(no(check3(it, [String(2 * r), String(4 * r * r)]), 1), /הקוטר בריבוע/);
    assert.match(no(check3(it, [String(2 * r), (3.14 * r * r).toFixed(1)]), 1), /כבר כתוב/);
  }
});
test('texts', () => {
  [TEXT.lesson, ...TEXT.why].forEach((s) => { lint(s); noStop(s); });
  for (const it of cards) {
    const { a, h, r, chord } = it;
    [head(it), solved1(it), solved2(it), solved3(it)].forEach((s) => { lint(s); noStop(s); });
    const ms = [msg1(it, chord), msg1(it, h), msg1(it, 1), ...[a + h, Math.abs(a * a - h * h), r * r, 2 * r, 1, 500, Math.sqrt(chord * chord + h * h)].map((v) => msg2(it, v)), ...[0, 1].flatMap((i) => [r, 2 * r, r * r, 4 * r * r, 1].map((v) => msg3(it, i, v, [v, v])))];
    ms.forEach((s) => { lint(s, { fb: true }); noStop(s); });
  }
});
