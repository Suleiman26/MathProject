// qtypes st-1-1-e "האחוזים זזים": node --test src/topics/statistics/moving-percents.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, step1, story, ask1, ask2, check2, solved2, askEq, checkEq, standardEq, wayLines, WAY, TEXT, CARDS, MAX } from './moving-percents.js';
import { pickEquation } from '../../components/eqbox/solve-steps.js';
import { checkData, inMaths, lint, seeded } from '../../components/data/data-testkit.mjs';

const sum = (l) => l.reduce((s, v) => s + v, 0);
test('step 1: one height only gives the percent, messages true, no percent in them', () => {
  checkData({
    makeDeck, spec: step1, n: 2500,
    right(it, l) { const [t] = inMaths(ask1(it)), i = it.cats.findIndex((c) => ask1(it).includes(`"${c}"`)); return 100 * l[i] === t * sum(l); },
    says: (it) => [`[[${it.to + it.b + it.c}]] ${it.who}`],   // the new total
    truth(msg, l, it) {
      const [n, v] = inMaths(msg); assert.equal(n, sum(l)); assert.equal(v, l[it.ia]); assert.ok(!msg.includes('%'));
      if (/גם הסך הכול גדל/.test(msg)) assert.equal(100 * v, it.t * sum(it.f)); assert.ok(n > sum(it.f));
    },
  });
});
test('step 2 and the cards', () => {
  const next = makeDeck(seeded(6)), at = {}, slip = { n: 0, same: 0 }; const N = 4000;
  for (let t = 0; t < N; t++) {
    const it = next(), n0 = sum(it.f), n1 = n0 - it.a + it.to; at[it.t] = (at[it.t] || 0) + 1;
    [it.a, it.b, it.c].forEach((v) => assert.equal((100 * v) % n0, 0)); [it.to, it.b, it.c].forEach((v) => assert.equal((100 * v) % n1, 0));
    const right = (100 * it.b) / n1, was = (100 * it.b) / n0; assert.ok(was > right && it.to + 2 <= MAX);
    assert.ok(ask2(it).includes(`"${it.cats[it.ib]}"`)); assert.equal(it.f[it.ib], it.b); assert.deepEqual(inMaths(ask2(it)), [was]);
    assert.ok(check2(it, [String(right)]).ok[0]);
    for (const v of [was, it.b, n1, 100 - it.t, 1, 99]) {
      if (v === right) continue;
      const m = check2(it, [String(v)]).msgs[0]; lint(m, { fb: true }); assert.ok(!inMaths(m).includes(right));
      if (/לא השתנתה/.test(m)) assert.equal(v, was); if (/הוא הגובה/.test(m)) assert.equal(v, it.b);
    }
    if (Number.isInteger((it.t * n0) / 100) && (it.t * n0) / 100 > it.a) slip.n += 1; if (right === 100 - it.t) slip.same += 1;
    [story(it), solved2(it)].forEach((x) => lint(x)); assert.deepEqual(inMaths(solved2(it)), [it.b, n1, right, was]);
  }
  console.log('cards', CARDS.length, 'targets', at, 'the old-total slip is possible on', (slip.n / N).toFixed(2), '"100 − t"', (slip.same / N).toFixed(3));
  assert.ok(slip.same === 0); Object.values(TEXT).forEach((x) => lint(x));
});
test('the equation (board #211): any right form, true messages, the way in the end; the story says who is in the diagram (#210)', () => {
  const next = makeDeck(seeded(9)), seen = new Set();
  for (let k = 0; k < 2500; k++) {
    const it = next(), { t, a, to } = it, R = sum(it.f) - a, n0 = a + R;
    assert.match(story(it), /כל ה\S+ שהשתתפו בסקר/); assert.ok(!inMaths(story(it)).length, 'the total is for the student');
    assert.equal(100 * to, t * (to + R)); const root = (100 * 0 + t * R) / (100 - t); assert.ok(Math.abs(root - to) < 1e-9);
    const ok = (s) => { const r = checkEq(it, s); assert.ok(r.ok && r.eq, `${s} ${JSON.stringify(r)}`); };
    [standardEq(it), `x=${t}/100*(x+${R})`, `x = ${t}%·(x+${it.b}+${it.c})`, `x:(x+${R})=${t}:100`, `${t / 100}(X+${R})=x`, `${100 - t}/100*(x+${R})=${R}`, `${100 - t}x=${t}*${R}`].forEach(ok);
    const no = (s, re, format) => { const r = checkEq(it, s); assert.ok(!r.ok && !!r.format === !!format, `${s} ${JSON.stringify(r)}`); lint(r.msg, { fb: true }); assert.match(r.msg, re, s); seen.add(re.source); };
    if ((t * n0) / 100 !== to) no(`x=${t}/100*${n0}`, /הקודם/);
    no(`x=${t}/100*${R}`, /שתי העמודות האחרות/); no(`x=${to}`, /כבר התוצאה/, true); no('5=5', /הנעלם/, true); no('x+3', /סימן =/, true); no('', /כתבו/, true); no('x=x', /לכל/);
    no(`x=${t}(x+${R})`, /ולא/); const tw = (t * n0) / (100 - t) === to + R;   // there two slips have one root: the general line
    no(`x=${t}/100*(x+${n0})`, tw ? /ועוד \[\[x\]\]/ : /כבר כלולים/); no(`x/(x+${n0})=${t}/100`, tw ? /ועוד \[\[x\]\]/ : /כבר כלולים/); no(`(${a}+x)/(${n0}+x)=${t}/100`, /ולא רק כמה/, true);
    const chance = checkEq(it, `x+${R}=${t}`); assert.ok(!chance.ok, 'a sum that has the right root by chance'); assert.match(chance.msg, to + R === t ? /ועוד \[\[x\]\]/ : /./); no(`${a}+x=${t}/100*(${n0}+x)`, /ולא רק כמה/, true); no(`${100 - t}/100*x=${R}`, /ולא הסך הכול/, true);
    const l = wayLines(it); [askEq(it), ...l].forEach((x) => lint(x));
    assert.deepEqual(inMaths(l[0]), [R, R]); assert.deepEqual(inMaths(l[1]), [t, t, 100, R]); assert.deepEqual(inMaths(l[2]), [100, 100, t, t * R]);
    const q = inMaths(l[3]); assert.deepEqual(q, [t, 100 - t, t * R, 100 - t, to]); assert.equal(q[2] / q[3], q[4]);
    const p = pickEquation(`x = ${t / 100}(x + ${R})`, standardEq(it)); assert.ok(p && !p.own); assert.ok(pickEquation(standardEq(it), standardEq(it)).own);
  }
  assert.equal(seen.size, 12); lint(WAY);
});
