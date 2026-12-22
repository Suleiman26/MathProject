// qtypes ea-4-3-e "ליד האסור": node --test src/topics/equations-advanced/near-forbidden.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, FIRST, TEXT, stops, slider, frame, line, trail, valueAt, head, points1, ask1, rows1, check1, solved1, ask2, check2, solved2, step3, lesson, facts, asks } from './near-forbidden.js';
import { seeded } from './more-kit.js';
import { ticksOf } from '../../components/slide/slide-core.js';
import { checkLook } from '../../components/slide/slide-testkit.mjs';
import { deal, fresh, said, lint, ev, pieces, shortcuts, sums, near } from './sl2-testkit.mjs';

const cards = deal(makeDeck, seeded(8), 3000), all = [...new Map(cards.map((c) => [c.sig, c])).values()];
const frac = (it) => pieces(head(it))[0];
test('the slider never shows an answer, and step 1 needs it', () => {
  const out = checkLook({ makeDeck: () => makeDeck(seeded(9)), n: 2000, spec: (it) => ({ sliders: [slider(it)], shows: facts(it), asks: asks(it), needs: asks(it).slice(0, 2).map((a) => a.q) }) });
  assert.ok(out.cards > 250);
});
test('cards: eight places, every value whole, the forbidden number only at the end', () => {
  fresh(cards); assert.deepEqual(stops(FIRST), [1, 1.5, 1.8, 1.9, 2.1, 2.2, 2.5, 3]); assert.equal(FIRST.far, 8);
  for (const it of all) {
    const f = (x) => ev(frac(it), x), xs = stops(it), o = stops(it, true); assert.equal(ev(frac(it).replace(/\{.*\|(.*)\}/, '$1'), it.p), 0);
    assert.equal(xs.length, 8); assert.ok(!xs.includes(it.p) && !xs.includes(it.far) && !points1(it).some((x) => xs.includes(x))); assert.equal(o[4], it.p); assert.equal(o.length, 9); assert.equal(ticksOf(slider(it, true)).length, 9); assert.ok(o.includes(slider(it, true).start));
    for (const x of xs) {
      const v = valueAt(it, x), l = line(it, x); assert.ok(Number.isInteger(v) && near(v, f(x)), `${it.sig} ${x}`); assert.equal(sums(`[[${l.a} ${l.hot}]]`), 1); assert.equal(Number(l.hot), v); assert.ok(l.a.startsWith(`{${it.k}|${x}`)); lint(`[[${l.hot}]]`);
      const cut = Math.abs(v) > frame(it)[1]; assert.equal(cut, near(Math.abs(x - it.p), 0.1));
    }
    assert.equal(valueAt(it, it.p), null); lint(line(it, it.p)); assert.equal(sums(line(it, it.p)), 1);
    points1(it).forEach((x, i) => assert.ok(near(f(x), it.ans[i]))); assert.equal(f(it.far), it.t); assert.ok(Math.abs(it.far - it.p) > 1);
    [head(it), ask2(it), solved1(it), solved2(it)].forEach((t) => lint(t)); assert.equal(sums(solved1(it)), 2); assert.equal(sums(solved2(it)), 1);
    assert.deepEqual(rows1(it).map((r) => Number(/x = (\S+)⁩/.exec(r.name)[1].replace('−', '-'))), points1(it)); assert.equal(trail(it, [xs[7]]).filter((c) => c.y !== undefined).length, 1);
  }
  [ask1, lesson].forEach((t) => lint(t));
});
test('messages: true for the card, never the answer', () => {
  for (const it of all) {
    const f = (x) => ev(frac(it), x), [a, b] = it.ans, k = it.k;
    assert.deepEqual(check1(it, [`${a}`, `${b}`]).ok, [true, true]);
    for (const v of [b, k / 100, -k / 100, 0, k, 2 * k, 5 * k, 10 * k, -10 * k, -k, 1000 * k, 1, 100, 7.5]) for (const i of [0, 1]) {
      if (v === it.ans[i]) continue; const typed = i ? [`${a}`, `${v}`] : [`${v}`, `${b}`], r = check1(it, typed); assert.deepEqual(r.ok, i ? [true, false] : [false, true]);
      const m = said(r.msgs[0]), x0 = points1(it)[i]; assert.ok(!m.includes(`[[${it.ans[i]}]]`), m);
      const g = /^\[\[(.*?)\]\] הוא הערך ב-\[\[x = (.*?)\]\], ושם המכנה הוא \[\[(.*?)\]\]/.exec(m); if (g) { assert.ok(near(f(Number(g[2])), v) && near(Number(g[1]), v) && near(k / Number(g[3]), v)); assert.ok(stops(it).includes(Number(g[2]))); }
      const d = /^ב-\[\[x = (.*?)\]\] המכנה הוא \[\[(.*?)\]\]/.exec(m); if (d) { assert.equal(Number(d[1]), x0); assert.ok(near(Number(d[2]), x0 - it.p)); if (/שלילי/.test(m)) assert.ok(i === 1); if (/חיובי/.test(m)) assert.ok(i === 0); }
      const c = /^\[\[(.*?)\]\] מתקבל כשכופלים (?:ב-|במספר )\[\[(.*?)\]\]/.exec(m); if (c) assert.ok(Number(c[1]) === v && near(k * Number(c[2]), v) && near(Number(c[2]), x0 - it.p)); // the product with THIS denominator, sign included
      if (near(Math.abs(v), k * 0.01) && !c) assert.ok(d && !/שלילי|חיובי/.test(m)); assert.ok(g || d || /כשכופלים|רק כשהמונה/.test(m));
    }
    const two = check1(it, ['1', '1']).msgs.join(' ; '); lint(two, { fb: true });
    for (const v of [k, -k, it.p, it.p - it.t * k, it.p + 1, it.p - 2, 0, 1, it.p + 0.5, 2.345, 123456, it.far + 1]) {
      const r = check2(it, [`${v}`]); if (v === it.far) { assert.deepEqual(r.ok, [true]); continue; }
      const m = said(r.msgs[0]); assert.ok(!m.includes(`x = ${it.far}]]`), m); const g = /^ב-\[\[x = (.*?)\]\] המכנה הוא \[\[(.*?)\]\](.*)$/.exec(m);
      if (!g) { assert.match(m, /מחפשים מספר שלם/); assert.ok(Math.abs(v) > 9999 || !near(v * 100, Math.round(v * 100))); continue; }
      assert.equal(Number(g[1]), v); assert.ok(near(Number(g[2]), v - it.p)); const w = /והערך הוא \[\[(.*?)\]\]/.exec(g[3]); if (w) { assert.ok(near(Number(w[1]), f(v))); assert.notEqual(f(v), it.t); }
      assert.doesNotMatch(m, /אין ערך/); if (/המספר האסור/.test(m)) assert.equal(v, it.p); if (v === it.p) assert.match(m, /המספר האסור/); if (/לא שווה/.test(m)) { const q = pieces(g[3]); assert.ok(near(ev(q[0]), f(v)) && Number(q[1]) === it.t && f(v) !== it.t); }
    }
    const s = step3(it); assert.equal(s.opts.length, 3); assert.equal(s.right, 'none'); [s.ask, s.why, s.wrong('zero'), s.wrong('big')].forEach((t) => lint(t, { fb: true })); assert.equal(sums(s.why), 1); assert.ok(pieces(s.ask)[0] === `x = ${it.p}`);
  }
  assert.equal(check2(FIRST, ['6']).msgs[0], 'ב-[[x = 6]] המכנה הוא [[4]], והשבר [[{6|4}]] לא שווה [[1]]'); assert.ok(Object.values(TEXT).flat().every(Boolean));
});
test('shortcuts', () => {
  const out = shortcuts(cards, { 'step 1: 600': (c) => c.k === 6, 'step 2: k': (c) => c.far === c.k, 'step 2: p + k': (c) => c.far === c.p + c.k, 'step 2: always 8': (c) => c.far === 8, 'step 3: the first option': (c) => c.order[0] === 'none', 'step 3: "אין ערך" every time (the rule itself)': () => true });
  console.log('ea-4-3-e', all.length, 'cards', JSON.stringify(out)); assert.ok(out['step 2: k'] < 0.02 && out['step 1: 600'] < 0.2 && out['step 2: always 8'] < 0.1 && out['step 3: the first option'] < 0.4); assert.ok(out['step 2: p + k'] < 0.55);
});
