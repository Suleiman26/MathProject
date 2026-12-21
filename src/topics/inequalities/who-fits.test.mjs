// qtypes ineq-2-3-c "מי מתאים?": node --test src/topics/inequalities/who-fits.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, opts1, wrong1, why1, ask2, check2, solved2, TEXT, STORIES } from './who-fits.js';
import { sat, setOf, clean, cardsOf, near, noRepeat, fixedEarly, pieces } from './iq-testkit.mjs';
const cards = cardsOf(makeDeck);
/* the story read on its own */
function read(t) {
  const [lo, hi] = pieces(t).map(Number), s = t.replace(/\[\[.*?\]\]/g, '#');
  const cl = !/יותר מ-#/.test(s), ch = !/(פחות מ-#|לא מלאו להם #)/.test(s);
  assert.ok(cl ? /(לפחות #|מגיל #|לבני #)/.test(s) : true); assert.ok(ch ? /(לכל היותר #|עד גיל #, כולל|עד #, כולל)/.test(s) : true, s);
  return (x) => (cl ? x >= lo : x > lo) && (ch ? x <= hi : x < hi);
}

test('3000 cards: one right option by the story, chips, true messages, shares, his card', () => {
  const cs = cards(51, 3000), k = {}, st = {}; noRepeat(cs);
  for (const it of cs) {
    k[it.right] = (k[it.right] || 0) + 1; st[it.story] = (st[it.story] || 0) + 1;
    const f = read(it.text), XS = Array.from({ length: 60 }, (_, i) => i / 2), want = setOf(f, XS);
    assert.deepEqual(opts1(it).filter((o) => setOf(sat(o.text), XS) === want).map((o) => o.key), [it.right]);
    if (/הגיל/.test(it.what)) assert.ok(it.cl);
    assert.ok(it.items.length >= 8 && it.items.length <= 10 && it.items[0] >= 2);
    assert.deepEqual(it.sols, it.items.filter(f)); assert.ok(it.sols.length >= 2 && it.sols.length <= 6);
    clean([it.text, it.xLine, why1(it), ask2(it), solved2(it)]);
    const s2 = pieces(solved2(it)).map(Number); assert.deepEqual(s2, [it.sols[0], it.sols.at(-1)]);
    for (const o of opts1(it)) if (o.key !== it.right) for (const l of wrong1(it, o.key).split('\n')) {
      clean([l]); const v = Number(pieces(l)[0]); assert.equal(/לא מתאים/.test(l), !f(v)); assert.notEqual(sat(o.text)(v), f(v));
    }
    assert.ok(check2(it, it.sols).ok);
    for (const mk of [it.items, it.sols.slice(1), it.items.filter((x) => x >= it.lo && x <= it.hi), [it.items[0]]]) {
      const r = check2(it, mk); if (mk.join() === it.sols.join()) { assert.ok(r.ok); continue; }
      clean([r.msg]);
      if (/לא מקיים/.test(r.msg)) { const [v, q] = pieces(r.msg); assert.ok(mk.includes(Number(v)) && !sat(q)(Number(v)) && r.bad === Number(v)); }
      else assert.ok(mk.every(f) && it.sols.some((x) => !mk.includes(x)));
    }
  }
  for (const c of ['oo', 'oc', 'co', 'cc']) near(k[c] / 3000, 0.25, 0.03, c);
  assert.equal(Object.keys(st).length, Object.keys(STORIES).length);
  fixedEarly(cards, [(c) => c.text === 'הסרט מיועד לבני [[12]] ומעלה שעוד לא מלאו להם [[16]]' && c.sols.join() === '12,13,14,15']);
  clean([TEXT.ask1, TEXT.lesson]);
});
