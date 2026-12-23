/* node --test src/topics/quadrilaterals/types/quad-by-order.test.mjs   (qtype qd-0-1-d) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded, pick } from '../../equations-advanced/more-kit.js';
import { A, BOX, D, DENT, H, NEAR, PAD, PLAIN, STARTS, TEXT, accept, angles, askOf, check, crossed, dragProps, makeDeck, match, message, rowsOf, solved, startsFor } from './quad-by-order.js';
import { dragOk } from '../../../components/geo/geodrag-testkit.mjs';
import { layout, toScreen } from '../../../components/geo/geo-core.js';
import { textOk } from './qd-testkit.mjs';

const R = 180 / Math.PI, GOALS = [...PLAIN, ...DENT];
/** the inner angles by turning at every corner, on its own way (not geo-core's) */
function measured({ B, C }) {
  const P = [A, B, C, D];
  return P.map((v, i) => { const p = P[(i + 3) % 4], q = P[(i + 1) % 4], a = Math.atan2(p[1] - v[1], p[0] - v[0]), b = Math.atan2(q[1] - v[1], q[0] - v[0]); let x = (a - b) * R; while (x < 0) x += 360; return 360 - x < 1e-9 ? 0 : x; }).map((x) => 360 - x);
}
const spot = (r) => [0, 1].map((k) => BOX[0][k] + Math.floor(r() * (BOX[1][k] - BOX[0][k] + 1)));
/** is the goal there? every way to give its angles to the corners */
const reached = (v, goal) => { const go = (i, left) => i === goal.length || left.some((x, k) => Math.abs(x - goal[i]) <= NEAR && go(i + 1, left.filter((_, j) => j !== k))); return go(0, v); };

test('60,000 places: the printed angles are the drawn ones (1°), they add to 360, 90 only for a right angle; right = the goal is there; every message is true', () => {
  const r = seeded(5); let cut = 0, right = 0; const said = new Set();
  for (let n = 0; n < 60000; n++) {
    const at = { B: spot(r), C: spot(r) }; if (!accept(at)) { n -= 1; continue; }
    const v = angles(at), g = pick(r, GOALS).goal, res = check(at, g), m = measured(at);
    const sum = m.reduce((a, b) => a + b);
    assert.equal(v === null, crossed(at)); assert.equal(Math.abs(sum - 360) > 1, crossed(at), JSON.stringify(at));
    if (!v) { cut += 1; assert.deepEqual(res, { empty: true, note: TEXT.crossed }); assert.ok(rowsOf(at).flat().every((x) => x.value === '–')); continue; }
    assert.equal(v.reduce((a, b) => a + b), 360);
    v.forEach((x, i) => { assert.ok(Math.abs(x - m[i]) <= 1.51, `${x} for ${m[i]}`); if (x === 90) assert.ok(Math.abs(m[i] - 90) < 1e-6); });
    assert.equal(res === true, reached(v, g));
    if (res === true) { right += 1; continue; }
    const t = res.msg, top = Math.max(...v), big = g[0] > 180, num = [...t.matchAll(/(\d+)°/g)].map((x) => +x[1]); textOk(t); said.add(t.replace(/\d+/g, '#'));
    if (/^אין זווית מעל/.test(t)) assert.ok(big && top <= 180);
    else if (/הזווית הגדולה/.test(t)) assert.ok(top > 180 && num[0] === top && num[1] === g[0] && Math.abs(top - g[0]) > NEAR);
    else { const a = /אין כאן/.test(t) ? num[1] : num[0], have = v.filter((x) => Math.abs(x - a) <= NEAR).length, want = g.filter((x) => x === a).length; assert.ok(want); assert.equal(have, /אין כאן/.test(t) ? 0 : /אחת/.test(t) ? 1 : 2, `${t} ${v} ${g}`); assert.ok(have < want); }
  }
  console.log('sides cross', cut, 'right by chance', right, 'kinds of messages', said.size);
});

test('every goal: the shown place is reached exactly, its angles add up, the last line is true, no start is near it', () => {
  for (const { goal, at } of GOALS) {
    const p = { B: at[0], C: at[1] }, v = angles(p); assert.ok(accept(p) && check(p, goal) === true, goal);
    const left = [...v]; for (const g of goal) { const k = left.indexOf(g); assert.ok(k >= 0, `${goal}: ${v}`); left.splice(k, 1); }
    const t = solved(p, goal); textOk(t, askOf(goal)); if (left.length) assert.ok(t.includes(`[[${left[0]}°]]`)); else assert.ok(!/הרביעית/.test(t));
    for (const s of STARTS) { const w = angles(s); assert.ok(accept(s) && w && Math.max(...w) < 170); }
    if (goal[0] < 180) assert.ok(startsFor(goal).length >= 4, `${goal}: ${startsFor(goal).length} starts`);
  }
  for (const { goal, at } of DENT) { const v = angles({ B: at[0], C: at[1] }), k = v.findIndex((x) => x > 180); assert.ok([v[(k + 1) % 4], v[(k + 3) % 4]].every((x) => goal.slice(1).includes(x)), `${goal}: the shown place keeps the hint`); }
  const c = makeDeck(seeded(1))(), p = dragProps(c); assert.deepEqual(p.rounds.map((x) => x.hint), [undefined, TEXT.hint2]);
  assert.equal(new Set(GOALS.map((g) => String(g.goal))).size, GOALS.length); textOk(TEXT.title, ...TEXT.labels, TEXT.over, TEXT.hint, TEXT.hint2, TEXT.still, TEXT.crossed, TEXT.lesson);
});

test('around the shown place of every goal: the green line says "up to 2° from the goal" exactly when the printed angles are not the goal, and its fourth angle is a printed one', () => {
  let near = 0, same = 0;
  for (const { goal, at: [b, c] } of GOALS) {
    let n = 0, e = 0; const w = 4;
    for (let i = -w; i <= w; i++) for (let j = -w; j <= w; j++) for (let k = -w; k <= w; k++) for (let l = -w; l <= w; l++) {
      const at = { B: [b[0] + i, b[1] + j], C: [c[0] + k, c[1] + l] };
      if (![at.B, at.C].every((p) => p.every((v, d) => v >= BOX[0][d] && v <= BOX[1][d])) || !accept(at) || check(at, goal) !== true) continue;
      const v = angles(at), t = solved(at, goal), all = goal.every((g) => v.filter((x) => x === g).length >= goal.filter((x) => x === g).length);
      assert.equal(/^הזוויות כאן במרחק של עד \[\[2°\]\] מהיעד\. /.test(t), !all, `${goal}: ${v} ${t}`);
      const four = t.match(/הרביעית היא \[\[(\d+)°/); assert.equal(!!four, goal.length === 3); if (four) assert.ok(v.includes(+four[1]));
      if (all) e += 1; else { n += 1; if (n === 1) textOk(t); }
    }
    assert.ok(n >= 10 && e >= 1, `${goal}: near ${n}, exact ${e}`); near += n; same += e;
  }
  console.log('accepted places: near', near, 'exact', same);
});

test('the goal can be reached in two drags by thinking: B on its line from A, then C along its line from D; and one point alone leaves room', () => {
  for (const { goal, at } of GOALS) {
    let one = 0; const [[x0, y0], [x1, y1]] = BOX;
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) { if (accept({ B: at[0], C: [x, y] }) && check({ B: at[0], C: [x, y] }, goal) === true) one += 1; if (accept({ B: [x, y], C: at[1] }) && check({ B: [x, y], C: at[1] }, goal) === true) one += 1; }
    assert.ok(one >= 3, `${goal}: ${one} places`);
  }
});

test('3,000 cards: sound (dragOk; places are 4px apart on purpose), how many differ; the letters stand clear', () => {
  const next = makeDeck(seeded(9)), cards = Array.from({ length: 3000 }, () => next()), sigs = new Set(cards.map((c) => c.sig));
  assert.deepEqual([cards[0].one.goal, cards[0].two.goal], [[100, 100, 100], [200, 40, 30]]);
  for (const c of cards) assert.ok(match(angles(c.start), c.one.goal).missing.length >= 2);
  for (const c of cards.slice(0, 3)) assert.deepEqual(dragOk(dragProps(c)).filter((x) => !/places 4\.0px apart/.test(x)), []);
  const L = layout(dragProps(cards[0]).fig, { H, pad: PAD }); assert.equal(L.fit.s, 4);
  for (const y of [BOX[1][1]]) assert.ok(toScreen(L, [0, y])[1] - toScreen(L, A)[1] >= 20);       // a handle never reaches the letters over AD
  console.log('different cards', sigs.size); assert.ok(sigs.size >= 400);
});
