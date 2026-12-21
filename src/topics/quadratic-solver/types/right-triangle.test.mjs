// qtypes qs-6-1-a "משולש ויתר": node --test src/topics/quadratic-solver/types/right-triangle.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TRIPLES, TEXT, check1, msgs1, check2, msgs2, check3, msgs3, rows3, solved3, lesson } from './right-triangle.js';
import { deal, okText, fx, pieces, scan, share, near, noRepeat, keysUnique, fixedDealt, srt } from './qs-testkit.mjs';

const cs = deal(makeDeck, 71, 4000);
test('the 11 triples; both equations have the same roots; step 3 from the story; texts', () => {
  assert.equal(TRIPLES.length, 11); for (const [a, b, c] of TRIPLES) assert.ok(a < b && a * a + b * b === c * c && c <= 30);
  for (const it of cs) {
    const n = pieces(it.text).map(Number), c = it.story === 'LADDER' ? n[0] : n[n.length - 1], k = /במטר אחד/.test(it.text) ? 1 : it.story === 'LADDER' ? n[1] : n[0];
    const x = it.long ? it.b : it.a, br = fx(it.br);
    assert.equal(br(x), it.long ? x - k : x + k); assert.equal(x * x + br(x) ** 2, c * c);
    const want = srt(it.long ? [it.b, -it.a] : [it.a, -it.b]);
    assert.deepEqual(scan(it.eq1), want); assert.deepEqual(scan(it.eq2), want);
    const line = it.parts1.map((p) => (p === 'א' ? k : p === 'ב' ? c * c : p)).join(''); assert.equal(line, it.eq1);
    assert.ok(check1(it, [String(k), String(c * c)]).ok.every(Boolean)); assert.ok(check2(it, [String(it.A), String(it.B)]).ok.every(Boolean)); assert.ok(check3(it, [String(it.a), String(it.b)]).ok.every(Boolean));
    for (const t of [it.text, it.mark, `[[${it.eq1}]]`, `[[${it.eq2}]]`, solved3(it), lesson(it), TEXT.line2]) okText(t);
    okText(lesson(it), true); assert.ok(scan(it.eq2).includes(Number(pieces(lesson(it))[0].slice(4)))); assert.ok(!/1 מטרים|\[\[1\]\] מטרים/.test(it.text));
    assert.match(check3(it, [String(it.a), '']).note, /השלימו גם את ה/); assert.equal(rows3(it).length, 2);
  }
  near(share(cs, (c) => c.story === 'TRI'), 0.6); near(share(cs, (c) => c.long), 0.4); noRepeat(cs); keysUnique(cs);
  fixedDealt(makeDeck, (c) => c.story === 'TRI' && c.k === 7 && c.c === 13 && !c.long);
});
test('messages are true for the typed numbers', () => {
  for (const it of cs.slice(0, 600)) {
    const { c, k, A, B, a, b } = it;
    for (const vb of [c, 2 * c, k * k, 1, -5, c * c]) for (const va of [k, c, -k, 2 * k]) {
      const ok = [va === k, vb === c * c]; if (ok[0] && ok[1]) continue; const ms = msgs1(it, [va, vb], ok); assert.equal(ms.length, ok.filter((x) => !x).length); ms.forEach((t) => okText(t, true));
      if (/ בריבוע: /.test(ms.join())) assert.equal(vb, c); if (/כפול עצמו/.test(ms.join())) assert.equal(vb, 2 * c);
    }
    for (const va of [2 * A, -A, 0, 3, A]) for (const vb of [2 * B, -B, -2 * B, -c * c, 11, B]) {
      const ok = [va === A, vb === B]; if (ok[0] && ok[1]) continue; const ms = msgs2(it, [va, vb], ok); ms.forEach((t) => okText(t, true));
      if (/האיבר עם \[\[x\]\] מחלקים/.test(ms[0])) assert.equal(va, 2 * A); if (/מתהפך/.test(ms.join())) assert.ok(vb === -B || vb === -2 * B); if (/מספר חופשי/.test(ms.join())) assert.equal(vb, -c * c);
    }
    for (let p = -2; p < 32; p++) for (const q of [a, b, p + k, 3, 2.5]) {
      if (p === a && q === b) continue; const [t] = msgs3(it, [p, q]); okText(t, true);
      if (/סכום הריבועים/.test(t)) { assert.equal(q - p, k); assert.deepEqual(pieces(t).map(Number), [p * p + q * q, c * c]); assert.notEqual(p * p + q * q, c * c); }
      if (/בתיבה הראשונה/.test(t)) assert.ok(p === b && q === a);
    }
  }
  console.log('  qs-6-1-a: no step is free; known triples give step 3 (the maths itself)');
});
