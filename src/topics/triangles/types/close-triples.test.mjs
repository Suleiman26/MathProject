// node --test src/topics/triangles/types/close-triples.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rng, checkCard, blindPass, orders } from '../../../components/tiles/tile-step-testkit.mjs';
import { judge, waysOf, pick } from '../../../components/tiles/tile-step-core.js';
import { miniErrors } from '../../../components/geo/mini-core.js';
import { honestyIssues } from '../../../components/geo/geo-core.js';
import { angle, lint, sample } from './tri-testkit.mjs';
import { makeDeck, trays, rules, remember, figOf, TEXT, NEED, triplesOf } from './close-triples.js';

const deg = (t) => Number(t.math.replace('°', '')), key = (t) => t.map(deg).sort((a, b) => a - b).join();
test('every tray: eight different angles, the triples counted again, one or two right-angled', () => {
  const P = trays(), first = [];
  console.log(`trays ${P.length}`); assert.ok(P.length > 600); assert.ok(P.some((s) => s.join() === '20,35,45,55,60,75,90,100'), 'his example');
  sample(makeDeck, rng(3), P.length).forEach((it, n) => {
    assert.equal(new Set(it.tiles.map((t) => t.math)).size, 8); assert.ok(it.tiles.every((t) => ![85, 95].includes(deg(t))));
    const ts = triplesOf(it.tiles.map(deg)), r = ts.filter((t) => t.includes(90)).length;
    assert.ok(ts.length >= 4 && ts.length <= 6 && r >= 1 && r <= 2 && ts.length - r >= 2, it.sig); first.push(ts.length / 56);
    if (n % 6) return;
    const c = checkCard(it, rules, (x) => (x.reduce((a, t) => a + deg(t), 0) === 180 ? 'yes' : 'no'), (m, x, want) => { lint(m.msg); if (want === 'no') assert.ok(m.msg.includes(`${x.reduce((a, t) => a + deg(t), 0)}°`)); });
    assert.equal(c.ways, ts.length);
  });
  const r = rng(9), blind = sample(makeDeck, rng(4), 1500).filter((it) => blindPass(it, rules, r)).length / 1500;
  console.log(`blind first try ${(first.reduce((a, b) => a + b) / first.length).toFixed(3)}, all three before the third mistake ${blind.toFixed(3)}`); assert.ok(blind < 0.02);
});
test('memory: a third triple without a right angle is a note, never counted; with one it is the end; showing always has a right angle', () => {
  const r = rng(12);
  for (const it of sample(makeDeck, r, 400)) {
    const ways = waysOf(it, rules), sq = ways.filter((w) => pick(it, w.ids).some((t) => deg(t) === 90)), no = ways.filter((w) => !sq.includes(w)), seen = [];
    const g = remember(it, (l) => seen.push(l.length)), found = [], put = (w) => { const j = judge(it, g.rules, w.ids, found); if (j.kind === 'new') found.push(j.key); return j; };
    assert.equal(put(no[0]).kind, 'new'); assert.equal(put(no[0]).kind, 'dup'); assert.equal(put(no[1]).kind, 'new');
    if (no[2]) { const j = put(no[2]); assert.equal(j.kind, 'near'); assert.equal(j.msg, TEXT.near); }
    assert.equal(put(no[1]).kind, 'dup');
    const bad = orders(8, 3).find((ids) => pick(it, ids).reduce((a, t) => a + deg(t), 0) !== 180); assert.equal(judge(it, g.rules, bad, found).kind, 'bad');
    const shown = remember(it); judge(it, shown.rules, no[0].ids, []); judge(it, shown.rules, no[1].ids, []);
    const all = shown.end('shown'); assert.equal(all.length, NEED); assert.equal(new Set(all.map(String)).size, NEED); assert.ok(all.some((t) => t.includes(90)));
    assert.deepEqual(waysOf(it, shown.rules).map((w) => key(pick(it, w.ids))).sort(), all.map(String).sort(), 'the step lists nothing else');
    const none = remember(it).end('shown'); assert.ok(none.some((t) => t.includes(90)) && none.length === NEED);
    assert.equal(put(sq[0]).kind, 'new'); assert.deepEqual(seen, [1, 2, 3]); assert.equal(g.end('done').length, 3);
    assert.equal(waysOf(it, g.rules).length, ways.length, 'after the end all the other triples may be listed');
  }
});
test('the drawings are exact, readable and look like what they are', () => {
  const all = new Set(trays().flatMap((s) => triplesOf(s).map(String)));
  for (const k of all) for (const flip of [false, true]) {
    const t = k.split(',').map(Number), f = figOf(t, flip), got = [angle(f, 'A', 'B', 'C'), angle(f, 'B', 'A', 'C'), angle(f, 'C', 'A', 'B')].sort((a, b) => a - b);
    got.forEach((x, i) => assert.ok(Math.abs(x - t[i]) < 1e-6));
    assert.deepEqual(miniErrors(f), [], k); assert.equal(f.angles.length, t.includes(90) ? 1 : 0);
    assert.deepEqual(honestyIssues(f, { allow: t.includes(90) ? ['AB=BC', 'AB=AC', 'BC=AB', 'AC=AB'] : [] }), [], k);
  }
  console.log(`different triangles ${all.size}`);
});
test('texts', () => { for (const t of [TEXT.ask, TEXT.lesson, TEXT.near, TEXT.dup, TEXT.shown]) lint(t); });
