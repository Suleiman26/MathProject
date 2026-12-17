import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, check1, check2, check3, makeDeck, squareFree, hText, roundText, lesson } from './garden-fence.js';

const B = BigInt;
const seeded = (s) => () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
const clean = (t) => { assert.ok(t && !/undefined|NaN|  |\]\]\./.test(t), t); assert.equal((t.match(/\[\[/g) || []).length, (t.match(/\]\]/g) || []).length); };

test('the numbers, checked by squares', () => {
  assert.ok(ITEMS.length >= 60);
  for (const it of ITEMS) {
    assert.ok(squareFree(it.b) && it.a >= 2);
    assert.equal(it.a * it.a * it.b, it.N);                       // (a√b)² = the area
    assert.equal(it.k, it.S * it.a);                              // fence = S sides
    const M = B(it.k * it.k * it.b);                              // (k√b)²
    const R = B(it.R);
    assert.ok((2n * R - 1n) ** 2n <= 400n * M && 400n * M < (2n * R + 1n) ** 2n, 'R/10 is k√b rounded to a tenth');
    const H = B(it.H);
    assert.ok((2n * H - 1n) ** 2n <= 4000000n * B(it.b) && 4000000n * B(it.b) < (2n * H + 1n) ** 2n, 'H/1000 is √b rounded');
    assert.equal((B(it.k) * H + 50n) / 100n, R, 'the hint gives the same tenth');
    assert.equal(Number(roundText(it)) * 10, it.R);
    assert.equal(Math.round(Number(hText(it)) * 1000), it.H);
  }
  const s3 = ITEMS.filter((x) => x.S === 3).length;
  assert.ok(s3 / ITEMS.length > 0.4 && s3 / ITEMS.length < 0.6);
});

test('checks: right answers, mistakes with messages, notes not counted', () => {
  for (const it of ITEMS) {
    assert.deepEqual(check1(it, [String(it.a), String(it.b)]), { ok: true });
    assert.deepEqual(check2(it, [String(it.k), String(it.b)]), { ok: true });
    assert.deepEqual(check3(it, [roundText(it)]), { ok: true });
    assert.deepEqual(check3(it, [`${roundText(it)}${roundText(it).includes('.') ? '0' : '.0'}`]), { ok: true });
    // not simplified → a note (never counted)
    assert.ok(check1(it, ['1', String(it.N)]).note);
    assert.ok(check2(it, ['1', String(it.k * it.k * it.b)]).note);
    // counted mistakes
    for (const v of [[it.a * it.a, it.b], [it.a + 1, it.b], [it.a, it.b + 1]]) { const r = check1(it, v.map(String)); assert.ok(r.msg); clean(r.msg); }
    for (const v of [[it.a, it.b], [(7 - it.S) * it.a, it.b], [it.a, it.S * it.b], [it.k + 1, it.b]]) { const r = check2(it, v.map(String)); assert.ok(r.msg); clean(r.msg); }
    for (const t of [it.R - 1, it.R + 1, it.R + 30]) { const r = check3(it, [(t / 10).toFixed(1)]); assert.ok(r.msg, `${t}`); clean(r.msg); }
    assert.ok(check3(it, [(it.R / 10 + 0.01).toFixed(2)]).note);
    assert.ok(check3(it, ['']).empty);
    assert.ok(check3(it, ['abc']).note);
    assert.ok(check1(it, ['', '2']).empty);
    clean(lesson(it));
  }
});

test('the deck: three steps, no card twice within 10, texts clean', () => {
  const d = makeDeck(seeded(5));
  const seen = [];
  for (let i = 0; i < 300; i++) {
    const c = d();
    const k = `${c.it.a},${c.it.b},${c.it.S}`;
    assert.ok(!seen.slice(-10).includes(k));
    seen.push(k);
    assert.equal(c.steps.length, 3);
    for (const s of c.steps) { assert.ok(!/undefined|NaN/.test(s.solved)); clean(s.ask); }
  }
});
