// qtypes ineq-1-1-f "מאזניים נוטים": node --test src/topics/inequalities/tilt-scale.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, CARDS, TEXT, given, left, pans, check1, answer1, solved1, opts, right, final, why2, wrong2, ask3, ans3, msg3, check3, solved3, lesson } from './tilt-scale.js';
import { sat, setOf, clean, cardsOf, near, pct, noRepeat, fixedEarly, pieces, fx } from './iq-testkit.mjs';
const cards = cardsOf(makeDeck);
const XS = Array.from({ length: 241 }, (_, i) => i / 20);   // 0 … 12
const strip = (s) => s.replace(/\[\[|\]\]/g, '');

test('3000 cards: every line keeps the solutions of the shown inequality, one right option, the whole weight counted', () => {
  assert.equal(CARDS.length, 54);
  const cs = cards(71, 3000), n = { lt: 0, both: 0, rank: [0, 0, 0], hidden: 0, first: [0, 0, 0, 0, 0, 0] }; noRepeat(cs);
  for (const it of cs) {
    const g = given(it), S = setOf(sat(g), XS), p = pans(it);
    // the pans are the shown sides, at every x
    const [l, , r] = g.split(/\s*([<>])\s*/); for (const x of [2, 3.5, 7]) { assert.equal(fx(l)(x), p.L.b * x + p.L.w); assert.equal(fx(r)(x), p.R.b * x + p.R.w); }
    assert.ok(p.L.b <= 4 && p.R.b <= 2 && p.L.w <= 5 && p.R.w <= 12 && p.L.b - p.R.b >= 2);
    assert.equal(setOf(sat(left(it)), XS), S); assert.equal(setOf(sat(final(it)), XS), S);
    const os = opts(it); assert.equal(new Set(os.map((o) => o.text)).size, 6);
    assert.deepEqual(os.filter((o) => setOf(sat(o.text), XS) === S).map((o) => o.key), [right(it)]);
    assert.ok(os.every((o) => !/>/.test(o.text)));
    const whole = XS.filter((x) => Number.isInteger(x) && x > 0 && sat(g)(x)), a = it.op === '<' ? Math.max(...whole) : Math.min(...whole);
    assert.equal(ans3(it), a); assert.ok(check3(it, [String(a)]).ok[0]); assert.match(ask3(it), it.op === '<' ? /הגדול/ : /הקטן/);
    // step 1: the full removal leaves bags against weights; same things on both, unfinished = a note; different = a try
    assert.ok(check1(it, answer1(it)).ok); assert.ok(check1(it, [...answer1(it)].reverse()).ok); assert.ok(check1(it, []).empty);
    const w = (s) => ({ s, k: 'w' });
    if (it.b + it.c > 1) assert.equal(check1(it, [w('L'), w('R')]).note, TEXT.more); else assert.ok(check1(it, [w('L'), w('R')]).ok);
    assert.equal(check1(it, [w('L')]).msg, TEXT.diff); assert.equal(check1(it, [{ s: 'L', k: 'b' }, w('R')]).msg, TEXT.diff);
    // messages: true for the card
    for (const o of os) if (o.key !== right(it)) {
      const t = wrong2(it, o.key), ls = t.split('\n'); if (o.n === it.near) { const [e, m, m2, k] = pieces(ls[0]); const [u, v] = e.split(' = '); const [k2, y] = u.split(' * ').map(Number); assert.ok(k2 * y === Number(v) && y === o.n && Number(v) !== Number(m) && m === m2 && Number(k) === k2 && Number(m) / k2 === it.x); } assert.equal(ls.length, (o.n !== it.x) + (o.lt !== (it.op === '<'))); clean(ls);
      if (/קלה/.test(t)) assert.equal(it.op, '<'); if (/כבדה/.test(t)) assert.equal(it.op, '>');
    }
    const [q, v] = pieces(why2(it))[0].split(' = '); const [m, k] = q.match(/\d+/g).map(Number); assert.equal(m / k, Number(v)); assert.equal(Number(v), it.x);
    for (const y of [it.x, 0, -1, it.x + 0.5, it.x - 0.5, it.x + 2, it.x - 2, 1, 9]) {
      if (y === a) continue; const t = msg3(it, y); assert.equal(check3(it, [String(y)]).ok[0], false); clean([t]);
      if (/מאוזנים/.test(t)) assert.equal(fx(l)(y), fx(r)(y)); if (/אפשרי/.test(t)) { assert.ok(sat(g)(y) && Number.isInteger(y)); assert.ok(it.op === '<' ? a > y : a < y); }
      if (/לקיים/.test(t)) assert.ok(!sat(g)(y)); if (/מספר שלם$/.test(t)) assert.ok(sat(g)(y) && !Number.isInteger(y));
    }
    clean([`[[${g}]]`, `[[${left(it)}]]`, solved1(it), why2(it), ask3(it), solved3(it), ...os.map((o) => o.text)]); assert.doesNotMatch(g + left(it), /\b[01]x/);
    n.lt += it.op === '<' ? 1 : 0; n.both += it.c > 0 ? 1 : 0; assert.ok(Math.abs(it.near - it.x) === 1 && it.near !== it.k && it.near >= 1); n.rank[[it.x, it.other, it.near].sort((u, v) => u - v).indexOf(it.x)] += 1; n.hidden += pieces(`[[${left(it)}]]`)[0].match(/\d+/g).map(Number).includes(it.x) ? 0 : 1 / os.filter((o) => ![it.k, it.m].includes(o.n)).length * 2; n.first[os.findIndex((o) => o.key === right(it))] += 1;
  }
  near(n.lt / 3000, 0.5, 0.03, '<'); near(n.both / 3000, 0.5, 0.03, 'bags on both');
  // step 2 without the division: the direction off the sign, then the smallest / middle / largest number, a number that is
  // not printed in "2x < 6" (a guess among them), or a place in the list
  const rank = n.rank.map((v) => v / 3000), hidden = n.hidden / 3000, place = Math.max(...n.first) / 3000;
  assert.ok(Math.max(...rank, hidden) < 0.55, [...rank, hidden].map(pct).join()); assert.ok(place < 0.35, n.first.join());
  console.log(`ineq-1-1-f, direction known: smallest / middle / largest ${rank.map(pct).join(' / ')}, not printed ${pct(hidden)}; best place ${pct(place)}`);
  clean([...Object.values(TEXT), lesson]);
  fixedEarly(cards, [(c) => strip(given(c)) === '2x + 1 < 7' && ans3(c) === 2]);
});
