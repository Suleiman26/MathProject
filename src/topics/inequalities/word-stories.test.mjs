// qtypes ineq-1-1-c "סיפורים": node --test src/topics/inequalities/word-stories.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TEXT, wrong1, why1, ask2, check2, msg2, solved2, ask3, check3, msg3, solved3, lesson } from './word-stories.js';
import { sat, setOf, clean, cardsOf, near, pct, noRepeat, fixedEarly, pieces, fx } from './iq-testkit.mjs';
const cards = cardsOf(makeDeck);
const XS = Array.from({ length: 121 }, (_, i) => i / 10);
const money = (it) => { const n = pieces(it.text).map(Number); return { F: n[0], p: n[1], B: n[2] }; };

test('2700 cards: inequality and whole answer from the story by counting up, clean sums, shares, his card', () => {
  const cs = cards(61, 2700), s = {}; noRepeat(cs); let whole = 0, most = 0;
  for (const it of cs) {
    const { F, p, B } = money(it), up = /לכל היותר/.test(it.text);
    assert.equal(up, !/לפחות/.test(it.text)); assert.equal(up, it.most); most += up ? 1 : 0; s[it.story] = (s[it.story] || 0) + 1;
    assert.ok(B % 5 === 0 && Number.isInteger(B) && F !== p);
    const ok = (n) => (up ? F + p * n <= B + 1e-9 : F + p * n >= B - 1e-9);
    assert.deepEqual(it.opts.filter((o) => setOf(sat(o.text), XS) === setOf(ok, XS)).map((o) => o.key), ['ok']);
    let n = 0; if (up) { while (ok(n + 1)) n += 1; } else while (!ok(n)) n += 1;
    assert.equal(n, it.ans); assert.ok(n >= 3);
    assert.ok(Math.abs(F + p * it.x - B) < 1e-9); assert.ok(check2(it, [String(it.x)]).ok[0]); assert.ok(check3(it, [String(n)]).ok[0]);
    if (it.x === n) whole += 1;
    assert.equal(setOf(sat(pieces(solved2(it))[0]), XS), setOf(ok, XS));
    clean([it.text, why1(it), ask2(it), solved2(it), ask3(it), solved3(it), lesson(it), ...it.opts.map((o) => o.text)]);
    assert.doesNotMatch(it.text + solved3(it), /\[\[1\]\]/);
    for (const o of it.opts) if (o.key !== 'ok') { const ls = wrong1(it, o.key).split('\n'); clean(ls); assert.equal(ls.length, (o.sign ? 0 : 1) + (o.role ? 0 : 1)); }
    // the two sums of the closing line
    const m = pieces(solved3(it)).map(Number); for (let i = 0; i + 1 < m.length; i += 2) assert.equal(F + p * m[i], m[i + 1]);
    assert.equal(/למטה/.test(lesson(it)), up && it.x !== n); assert.equal(/למעלה/.test(lesson(it)), !up && it.x !== n);
  }
  near(whole / 2700, 1 / 9, 0.03, 'whole'); near(most / 2700, 0.5, 0.03, 'MOST'); assert.equal(Object.keys(s).length, 4);
  fixedEarly(cards, [(c) => c.ineq === '50 + 30x <= 275' && c.x === 7.5 && c.ans === 7]);
  clean([TEXT.ask1, TEXT.dec]);
});

test('messages of steps 2 and 3 are true and fire only on wrong numbers; shortcuts', () => {
  const kinds = new Set(); let down = 0, up = 0, school = 0, n = 0;
  for (const it of cards(62, 1800)) {
    const { F, p, B } = money(it); n += 1;
    for (const v of [(B + F) / p, B - F, B / p, Math.floor(it.x), Math.ceil(it.x), Math.round(100 * B / p) / 100, 1, 0, -4, 2.5, it.x + 0.1, it.x + 1e-5, 300]) {
      if (Math.abs(v - it.x) < 1e-6) continue;
      const t = msg2(it, v); clean([t]);
      if (it.x % 1 && Number.isInteger(v) && Math.abs(v - it.x) < 1) assert.match(t, /בלי לעגל/);   // rounding too early always gets its own line
      if (/לעגל/.test(t)) { assert.ok(it.x % 1 && Number.isInteger(v) && Math.abs(v - it.x) < 1); kinds.add('round'); }
      else if (/בהצבה/.test(t)) { const q = pieces(t); assert.ok(Math.abs(F + p * Number(q[0].slice(4)) - Number(q[1])) < 0.1); assert.notEqual(q[1], q[2]); assert.equal(Number(q[2]), B); kinds.add('sub'); }
      else if (/נשאר לחלק/.test(t)) { assert.equal(v, B - F); kinds.add('div'); }
      else if (/לא מוסיפים/.test(t)) { assert.ok(Math.abs(v - (B + F) / p) < 0.01); kinds.add('plus'); }
      else if (/קודם/.test(t)) { assert.ok(Math.abs(v - B / p) < 0.01); kinds.add('first'); }
    }
    for (const v of [-2, 0, 0.5, it.x, ...Array.from({ length: 16 }, (_, i) => i + 1)]) {
      if (v === it.ans) continue;
      const t = msg3(it, v); clean([t]);
      if (/שלם/.test(t)) assert.ok(v <= 0 || v % 1);
      else if (/יותר מ-|פחות מ-/.test(t)) {
        const q = pieces(t).map(Number); if (v === 1) assert.match(t, /אחד|אחת/); assert.equal(q.at(-2), F + p * v); assert.equal(q.at(-1), B);
        assert.equal(/יותר מ-/.test(t), F + p * v > B); assert.equal(/פחות מ-/.test(t), F + p * v < B);
      } else assert.equal(/גדול יותר/.test(t), v < it.ans);
    }
    if (Math.floor(it.x) === it.ans) down += 1; if (Math.ceil(it.x) === it.ans) up += 1; if (Math.round(it.x) === it.ans) school += 1;
  }
  assert.equal(kinds.size, 5, [...kinds].join());
  console.log(`  ineq-1-1-c step 3: always round down ${pct(down / n)}, always up ${pct(up / n)}, school rounding ${pct(school / n)}; step 1 blind 25%`);
  assert.ok(down / n < 0.59 && up / n < 0.59 && school / n < 0.5);
  assert.ok(fx('1 + 1')(0) === 2);
});
