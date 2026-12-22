/* qtypes lf-8-1-e: node --test src/topics/linear-function/walk-to-axis.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, deck, card, FIRST, TEXT, yAt, head, sliders, stops, trail, stepLine, facts, asks, check1, check2, msg1, solved1, solved2, intro1, intro2 } from './walk-to-axis.js';
import { seeded, N, good, eq, pct } from './lf3-testkit.mjs';
import { checkLook, lint } from '../../components/slide/slide-testkit.mjs';

/** m and b from the table alone, as a student reads it */
function fromTable(it) {
  const c = trail(it, { v: it.x0, far: stops(it)[it.x0 > 0 ? 0 : 3] }).filter((k) => k.y !== undefined);
  assert.equal(c.length, 4); const m = (c[3].y - c[0].y) / (c[3].x - c[0].x); return { m, b: c[0].y - m * c[0].x };
}
test('the slider never shows an answer, and both answers need it', () => {
  const out = checkLook({ makeDeck: () => deck(seeded(9)), n: 3000, spec: (it) => ({ sliders: sliders(it), shows: facts(it), asks: asks(it), needs: asks(it).map((a) => a.q) }) });
  console.log('lf-8-1-e', JSON.stringify(out)); assert.ok(out.cards > 700);
});
test('cards: whole heights, the axis out of reach, the answers from the table alone', () => {
  const r = seeded(5), n = { half: 0, neg: 0 };
  for (let t = 0; t < N; t++) {
    const it = make(r), k = fromTable(it); eq(k.m, it.m); eq(k.b, it.b); eq(yAt(it, it.x2), it.y2);
    const st = stops(it); assert.equal(st.length, 4); assert.ok(!st.includes(0) && st.includes(it.x0)); assert.ok(it.x2 * it.x0 < 0);
    st.forEach((x) => assert.ok(Number.isInteger(yAt(it, x)) && Math.abs(yAt(it, x)) <= 30, `${it.sig} ${x}`));
    assert.ok(Math.min(...st.map(Math.abs)) >= 2 * it.s, 'at least two steps left'); assert.ok(it.b && it.y2 && Number.isInteger(it.y2));
    if (it.s === 2) n.half++; if (it.m < 0) n.neg++;
    good(head(it), solved1(it), solved2(it), intro2(it)); [head(it), ...solved1(it), solved2(it), intro2(it)].forEach((s) => lint(s));
    // the finished card names m, and says how y changes when x GROWS: the same number, whichever way the walk went
    const w = /כש-\[\[x\]\] גדל ב-\[\[(\d)\]\] ה-\[\[y\]\] (עולה|יורד) ב-\[\[(\d+)\]\], ולכן \[\[m = (-?)(?:(\d)|\{(\d)\|2\})\]\]/.exec(solved1(it)[1]); assert.ok(w, solved1(it)[1]);
    eq((w[2] === 'עולה' ? 1 : -1) * w[3] / w[1], it.m); eq((w[4] ? -1 : 1) * (w[5] ? w[5] : w[6] / 2), it.m);
  }
  console.log(`half slopes ${pct(n.half, N).toFixed(1)}%, falling ${pct(n.neg, N).toFixed(1)}%`); good(intro1, TEXT.lesson);
});
test('the table: fills with the walk, "?" on the axis until b is found, opens at the end; left to right', () => {
  const it = FIRST, show = (o) => trail(it, o).map((c) => (c.gap ? '…' : `${c.x}:${c.y ?? '?'}`)).join(' ');
  assert.equal(show({ v: 8, far: 8 }), '0:? … 5:? 6:? 7:? 8:19'); assert.equal(show({ v: 7, far: 6 }), '0:? … 5:? 6:15 7:17 8:19');
  assert.equal(show({ v: 5, far: 5, known: true }), '0:3 … 5:13 6:15 7:17 8:19'); assert.equal(show({ v: 0, far: 5, known: true, open: true }), '-2:-1 -1:1 0:3 1:5 2:7');
  const neg = card(-1.5, 4, -8, 4); assert.deepEqual(trail(neg, { v: -8, far: -6 }).map((c) => c.x), [-8, -6, -4, -2, undefined, 0]);
  assert.deepEqual(stops(neg, true), [-8, -6, -4, -2, 0, 2, 4]);
  for (const o of [false, true]) { const x = stops(it, o); assert.ok(x.every((v, i) => !i || v > x[i - 1])); }
});
test('messages: true for the card, never the answer; shortcuts', () => {
  const r = seeded(11), hit = {}; let at = 0;
  for (let t = 0; t < N; t++) {
    const it = make(r), near = stops(it).reduce((a, b) => (Math.abs(a) < Math.abs(b) ? a : b)), y = yAt(it, near), sg = Math.sign(it.x0) * it.s;
    assert.deepEqual(check1(it, [`${it.b}`]).ok, [true]); assert.deepEqual(check2(it, [`${it.y2}`]).ok, [true]);
    const one = { last: y, 'one more step': yAt(it, near - sg), 'one step short': yAt(it, sg), 'one too many': yAt(it, -sg), 'wrong way': it.y0 + it.m * it.x0, 'sign of b': -it.b, y0: it.y0, zero: 0, odd: it.b + it.m / 3 };
    const two = { b: it.b, mirror: yAt(it, -it.x2), 'one short': yAt(it, it.x2 + sg), sign: -it.y2, odd: it.y2 + 1 / 3 };
    for (const [chk, set, ans, no] of [[check1, one, it.b, 0], [check2, two, it.y2, it.x2]]) for (const [k, v] of Object.entries(set)) {
      const id = `${no ? 2 : 1} ${k}`; if (Math.abs(v - ans) < 1e-9) { hit[id] = (hit[id] || 0) + 1; continue; }
      const x = chk(it, [`${v}`]); assert.deepEqual(x.ok, [false]); good(x.msgs); lint(x.msgs[0], { fb: true });
      const g = /בגובה \[\[(-?[\d.]+)\]\] ב-\[\[x = (-?[\d.]+)\]\]/.exec(x.msgs[0]);
      if (g) { at++; eq(yAt(it, Number(g[2])), Number(g[1])); eq(Number(g[1]), v); assert.notEqual(Number(g[2]), no); }
      if (/בכל צעד/.test(x.msgs[0])) { const d = yAt(it, it.x0 - sg) - it.y0; assert.ok(stepLine(it).includes(d < 0 ? 'יורד' : 'עולה') && stepLine(it).endsWith(`[[${Math.abs(d)}]]`)); }
      if (!no && k === 'wrong way') assert.match(x.msgs[0], new RegExp(it.x0 > 0 ? 'שמאלה' : 'ימינה'));
      assert.ok(!x.msgs[0].includes(no ? `[[${it.y2}]]` : `b = ${it.b}`) || Math.abs(it.y2) === it.s * Math.abs(it.m) || it.y2 === it.b, x.msgs[0]);
    }
  }
  const out = Object.fromEntries(Object.entries(hit).map(([k, v]) => [k, +(v / N).toFixed(3)])); console.log('lf-8-1-e shortcuts', JSON.stringify(out));
  assert.ok(at > N); for (const v of Object.values(out)) assert.ok(v < 0.2);
  assert.equal(msg1(FIRST, 35), 'כשהולכים שמאלה, לכיוון הציר, בכל צעד ה-[[y]] יורד ב-[[2]]'); assert.equal(msg1(FIRST, 5), 'הישר נמצא בגובה [[5]] ב-[[x = 1]], ועל הציר [[x = 0]]');
  assert.deepEqual(solved1(card(-0.5, 4, 8, -2)), ['כשהולכים שמאלה, בכל צעד של [[2]] יחידות ה-[[y]] עולה ב-[[1]], וב-[[x = 0]] מגיעים ל-[[y = 4]], ולכן [[b = 4]]', 'כש-[[x]] גדל ב-[[2]] ה-[[y]] יורד ב-[[1]], ולכן [[m = -{1|2}]] והישר הוא [[y = -{1|2}x + 4]]']);
  const d = deck(seeded(2)); assert.equal(d().sig, FIRST.sig); let last = null; for (let i = 0; i < 60; i++) { const c = d(); assert.notEqual(c.sig, last); last = c.sig; }
});
