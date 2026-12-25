import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, ERRS, chain, lines, fineText, mistakeText, checkFix, makeDeck } from './where-wrong.js';

const B = BigInt;
const seeded = (s) => () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
const norm = ([p, q]) => { const k = gcd(p, q); return [p / k, q / k]; };
const mul = (x, y) => norm([x[0] * y[0], x[1] * y[1]]);

/* an independent reader of what the screen shows: {num|den}, " · " products, (k v^e)^n, k v^e, v^{-e} */
function evalLine(s, v, x) {
  const fr = /^\{(.*)\|(.*)\}$/.exec(s);
  if (fr) { const a = evalLine(fr[1], v, x), b = evalLine(fr[2], v, x); return mul(a, [b[1], b[0]]); }
  let out = [1n, 1n];
  for (const f of s.split(' · ')) {
    const re = new RegExp(`^(?:\\((\\d*)${v}(?:\\^(\\d+))?\\)\\^(\\d+)|(\\d*)${v}(?:\\^(?:\\{(-?\\d+)\\}|(\\d)))?)$`);
    const m = re.exec(f);
    assert.ok(m, `cannot read "${f}" in "${s}"`);
    let k, e, n = 1n;
    if (m[3]) { k = B(m[1] || 1); e = B(m[2] || 1); n = B(m[3]); } else { k = B(m[4] || 1); e = B(m[5] || m[6] || 1); }
    const ve = e >= 0n ? [x ** e, 1n] : [1n, x ** -e];
    let t = [k * ve[0], ve[1]];
    t = [t[0] ** n, t[1] ** n];
    out = mul(out, t);
  }
  return out;
}
const same = (a, b) => a[0] * b[1] === a[1] * b[0];
const all = () => [...['T1', 'T2'].flatMap((T) => [2, 3, 4].flatMap((l) => ITEMS[T][l]))];

test('every kind of mistake exists, in both templates', () => {
  for (const T of ['T1', 'T2']) for (const l of [2, 3, 4]) for (const k of ERRS[T][l]) assert.ok(ITEMS[T][l].filter((x) => x.kind === k).length > 50, `${T} ${l} ${k}`);
});

test('exact check of every shown solution (v = 2, 3, 7): right lines equal line 1, exactly one wrong step', () => {
  const list = all();
  for (let i = 0; i < list.length; i += 3) {
    const it = list[i];
    const ok = chain(it, null), w = chain(it, { line: it.line, kind: it.kind });
    const R = lines(it, ok, 'x'), S = lines(it, w, 'x');
    for (const x of [2n, 3n, 7n]) {
      const v1 = evalLine(R[0], 'x', x);
      for (const l of R) assert.ok(same(evalLine(l, 'x', x), v1), `right chain ${l}`);
      // the shown chain: lines before the wrong one equal line 1; the wrong one differs from the line before it;
      // every later line equals the wrong one
      for (let k = 1; k < it.line - 1; k++) assert.ok(same(evalLine(S[k], 'x', x), v1));
      const wv = evalLine(S[it.line - 1], 'x', x);
      if (x === 2n || x === 3n) assert.ok(!same(wv, v1) || x === 2n, `wrong line equals at x=${x}: ${S.join(' ; ')}`);
      for (let k = it.line; k < 4; k++) assert.ok(same(evalLine(S[k], 'x', x), wv));
    }
    assert.ok(!same(evalLine(S[it.line - 1], 'x', 3n), evalLine(S[0], 'x', 3n)) || !same(evalLine(S[it.line - 1], 'x', 7n), evalLine(S[0], 'x', 7n)));
    // the answer: K v^E is the value of line 1
    assert.ok(same(evalLine(`${ok.K4}x^{${ok.E4}}`, 'x', 5n), evalLine(R[0], 'x', 5n)));
    assert.deepEqual(checkFix(it, ok, w, [String(ok.K4), String(ok.E4)]), { ok: true });
    const shownBack = checkFix(it, ok, w, [String(w.K4), String(w.E4)]);
    assert.ok(shownBack.msg && shownBack.msg.includes('השורה המסומנת'));
    for (const t of [fineText(it, w, it.line === 2 ? 3 : 2), mistakeText(it, ok, 'x'), checkFix(it, ok, w, [String(ok.K4 + 1), String(ok.E4)]).msg, checkFix(it, ok, w, [String(ok.K4), String(ok.E4 + 1)]).msg]) {
      assert.ok(t && !/undefined|NaN|  |\]\]\./.test(t), t);
      assert.equal((t.match(/\[\[/g) || []).length, (t.match(/\]\]/g) || []).length);
    }
    assert.ok(checkFix(it, ok, w, ['', '3']).empty);
    assert.ok(checkFix(it, ok, w, ['2.5', '3']).note);
  }
});

test('guessing the line stays near a third', () => {
  const d = makeDeck(seeded(11));
  const N = 3000;
  const hit = { 2: 0, 3: 0, 4: 0, bigExp: 0, bigCoefJump: 0 };
  const lineSeen = { 2: 0, 3: 0, 4: 0 };
  const nums = (s) => (s.match(/\d+/g) || []).map(Number);
  for (let i = 0; i < N; i++) {
    const c = d();
    lineSeen[c.wrong]++;
    for (const k of [2, 3, 4]) if (c.wrong === k) hit[k]++;
    const mx = [2, 3, 4].map((k) => Math.max(...nums(c.lines[k - 1].replace(/^.*?\|/, ''))));
    if (2 + mx.indexOf(Math.max(...mx)) === c.wrong) hit.bigExp++;
    const sizes = c.lines.map((l) => Math.max(...nums(l)));
    const jumps = [1, 2, 3].map((k) => Math.abs(sizes[k] - sizes[k - 1]));
    if (2 + jumps.indexOf(Math.max(...jumps)) === c.wrong) hit.bigCoefJump++;
  }
  for (const k of [2, 3, 4]) assert.ok(Math.abs(lineSeen[k] / N - 1 / 3) < 0.04, `line ${k}: ${lineSeen[k] / N}`);
  for (const [k, n] of Object.entries(hit)) assert.ok(n / N < 0.45, `${k}: ${n / N}`);
  console.log('guess rates', Object.fromEntries(Object.entries(hit).map(([k, n]) => [k, (n / N).toFixed(3)])));
});

test('the deck: two steps, choices 2–4, no card twice within 10', () => {
  const d = makeDeck(seeded(3));
  const seen = [];
  for (let i = 0; i < 300; i++) {
    const c = d();
    const k = JSON.stringify(c.it);
    assert.ok(!seen.slice(-10).includes(k));
    seen.push(k);
    assert.deepEqual(c.steps[0].choices.map((x) => x.key), [2, 3, 4]);
    // the button IS the line: the choice shows exactly the line it stands for, and the exercise is the question itself
    assert.deepEqual([c.q, ...c.steps[0].choices.map((x) => x.s)], c.lines);
    assert.deepEqual(c.steps[0].check(c.wrong), { ok: true });
    for (const k2 of [2, 3, 4].filter((x) => x !== c.wrong)) assert.match(c.steps[0].check(k2).msg, /^בשורה שלחצתם עליה אין טעות: היא שווה לשורה שמעליה/);
    // no line numbers anywhere (board #205)
    for (const t of [c.steps[0].solvedText, c.steps[1].ask, ...[2, 3, 4].filter((x) => x !== c.wrong).map((x) => c.steps[0].check(x).msg)]) assert.ok(!/שורה \d/.test(t), t);
    assert.ok(!/undefined|NaN/.test(c.qAria + c.steps[1].solved));
  }
});

test('the wrong line really is the only one that does not equal the line above it, on 4000 dealt cards', () => {
  const d = makeDeck(seeded(21));
  for (let i = 0; i < 4000; i++) {
    const c = d();
    const val = (x) => c.lines.map((l) => evalLine(l, c.v, x));
    const [A, C] = [val(3n), val(7n)];
    const differ = [2, 3, 4].filter((k) => !same(A[k - 1], A[k - 2]) || !same(C[k - 1], C[k - 2]));
    assert.deepEqual(differ, [c.wrong], c.lines.join(' ; '));
  }
});

test('the place is random: a third each, every ordered pair of places follows, never three times running', () => {
  const d = makeDeck(seeded(5)); const N = 9000; const seen = []; const pairs = {}; const kinds = {};
  for (let i = 0; i < N; i++) { const c = d(); seen.push(c.wrong); kinds[`${c.it.T} ${c.it.kind}`] = (kinds[`${c.it.T} ${c.it.kind}`] || 0) + 1; }
  for (let i = 1; i < N; i++) { const k = `${seen[i - 1]}${seen[i]}`; pairs[k] = (pairs[k] || 0) + 1; }
  for (const k of [2, 3, 4]) assert.ok(Math.abs(seen.filter((x) => x === k).length / N - 1 / 3) < 0.02);
  for (const a of [2, 3, 4]) for (const b of [2, 3, 4]) assert.ok(pairs[`${a}${b}`] / N > 0.07, `${a}${b}`);
  for (let i = 2; i < N; i++) assert.ok(!(seen[i] === seen[i - 1] && seen[i] === seen[i - 2]));
  assert.equal(Object.keys(kinds).length, Object.values(ERRS).flatMap((x) => Object.values(x).flat()).length);
});

test("Sulaiman's own card: 8t^4 · 4t^2 = 12t^6 is the wrong line, and the line above it is explained", () => {
  const it = ITEMS.T2[4].find((x) => x.c === 2 && x.n === 3 && x.a === 2 && x.b === 2 && x.d === 4 && x.g === 2 && x.kind === 'ADDCOEF');
  const w = chain(it, { line: 4, kind: 'ADDCOEF' });
  assert.deepEqual(lines(it, w, 't'), ['(2t^2)^3 · t^{-2} · 4t^2', '8t^6 · t^{-2} · 4t^2', '8t^4 · 4t^2', '12t^6']);
  assert.match(mistakeText(it, chain(it, null), 't').replace(/\u00a0/g, ' '), /8 · 4 = 32/);
});
