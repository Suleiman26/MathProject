// node --test src/topics/triangles/types/always.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { lintW } from '../../equations-advanced/more-testkit.mjs';
import { layout, honestyIssues, angleDeg, snugH } from '../../../components/geo/geo-core.js';
import { makeDeck, CLAIMS, TRIPLES, TEXT, tripleFig } from './always.js';

const cards = []; { const d = makeDeck(seeded(21)); for (let i = 0; i < 3600; i++) cards.push(d()); }
const ALL = []; for (let a = 1; a < 179; a++) for (let b = 1; a + b < 180; b++) ALL.push([a, b, 180 - a - b]);
const cnt = (t, f) => t.filter(f).length;
/* the claim read from its WORDS → a test on a triangle (null = the "if" part does not hold) */
function read(text) {
  const n = [...text.replace(/\((גדולה|קטנה|גדולות|קטנות) מ-\[\[90°\]\]\)/g, '').matchAll(/(\d+)°/g)].map((m) => +m[1]);
  const T = [
    [/^יש במשולש לפחות שתי זוויות חדות/, (t) => cnt(t, (v) => v < 90) >= 2],
    [/^הסכום של שתי זוויות במשולש קטן/, (t) => [0, 1, 2].every((i) => 180 - t[i] < n[0])],
    [/^אם זווית אחת במשולש היא/, (t) => (t.includes(n[0]) ? 180 - n[0] === n[1] : null)],
    [/^אם יש במשולש זווית ישרה/, (t) => (t.includes(90) ? cnt(t, (v) => v < 90) === 2 : null)],
    [/^אם יש במשולש זווית קהה/, (t) => (Math.max(...t) > 90 ? 180 - Math.max(...t) < n[0] : null)],
    [/^הזווית הגדולה במשולש היא לפחות/, (t) => Math.max(...t) >= n[0]],
    [/^יש במשולש שתי זוויות ישרות/, (t) => cnt(t, (v) => v === 90) >= 2],
    [/^יש במשולש שתי זוויות קהות/, (t) => cnt(t, (v) => v > 90) >= 2],
    [/^יש במשולש זווית ישרה וגם זווית קהה/, (t) => t.includes(90) && Math.max(...t) > 90],
    [/^כל שלוש הזוויות במשולש קטנות/, (t) => t.every((v) => v < n[0])],
    [/^כל שלוש הזוויות במשולש גדולות/, (t) => t.every((v) => v > n[0])],
    [/^יש במשולש זווית של .* וגם זווית של/, (t) => t.includes(n[0]) && t.includes(n[1])],
    [/^יש במשולש זווית קהה/, (t) => Math.max(...t) > 90],
    [/^יש במשולש זווית ישרה$/, (t) => t.includes(90)],
    [/^כל שלוש הזוויות במשולש חדות/, (t) => t.every((v) => v < 90)],
    [/^יש במשולש שתי זוויות שוות/, (t) => new Set(t).size < 3],
    [/^יש במשולש זווית גדולה מ-/, (t) => Math.max(...t) > n[0]],
    [/^שתיים מהזוויות במשולש הן יחד/, (t) => t.some((v) => 180 - v === n[0])],
  ].filter(([re]) => re.test(text));
  assert.equal(T.length, 1, text);
  return T[0][1];
}
const nums3 = (s) => s.match(/\d+/g).map(Number);

test('always / sometimes / never is true over every triangle with whole angles; the pairs and examples too', () => {
  for (const c of new Map(cards.map((x) => [x.sig, x])).values()) {
    const f = read(c.text), res = ALL.map(f).filter((x) => x !== null);
    assert.ok(res.length > 50, c.text);
    assert.equal(res.every(Boolean) ? 'always' : res.some(Boolean) ? 'sometimes' : 'never', c.t, c.text);
  }
  for (const c of cards.filter((x) => x.t === 'sometimes')) {
    const f = read(c.text);
    assert.deepEqual(c.good.map(f), [true, false]);
    const good = c.opts.filter((o) => { const v = nums3(o.text), p = v.slice(0, 3), q = v.slice(3); for (const t of [p, q]) assert.equal(t[0] + t[1] + t[2], 180); return f(p) !== f(q); });
    assert.deepEqual(good.map((o) => o.key), ['r'], c.text);
    const [y, n] = c.pairs.w1.map(f); assert.ok(y && n); assert.ok(c.pairs.w2.map(f).every((x) => !x));
    assert.equal(f(nums3(c.wrong1('never'))), true); assert.equal(f(nums3(c.wrong1('always'))), false);
    const used = [...Object.values(c.pairs).flat(), ...c.eg].map((t) => [...t].sort().join()); assert.equal(new Set(used).size, used.length);
  }
});
test('texts are clean; n6: the sum is said right', () => {
  for (const c of cards) {
    const all = [c.text, c.lesson, ...c.opts.map((o) => o.text), ...(c.why ? [c.why] : []), ...['always', 'sometimes', 'never'].filter((s) => s !== c.t).map(c.wrong1), c.wrong2('w1'), c.wrong2('w2')];
    for (const t of all) assert.deepEqual(lintW(t), [], t);
    if (c.id === 'n6') { const [a, b] = nums3(c.text); assert.ok(a + b > 180 && a < 180 && b < 180); assert.equal(nums3(c.right)[0], a + b); }
    assert.equal(c.opts.length, 3); assert.equal(new Set(c.opts.map((o) => o.text)).size, 3);
  }
  assert.ok(TEXT.askPair);
});
test('the gloss agrees with its noun; the reasons: only the right one is true, and it is not the one to guess by its length', () => {
  let long = 0, all = 0;
  for (const c of new Map(cards.map((x) => [x.id, x])).values()) {
    assert.ok(!/זוויות (חדות|קהות) \((גדולה|קטנה) /.test(c.text) && !/זווית (חדה|קהה) \((גדולות|קטנות) /.test(c.text), c.text);
    if (c.t === 'sometimes') continue;
    const len = (k) => c.opts.find((o) => o.key === k).text.replace(/[[\]]/g, '').length;
    all++; if (len('r') > Math.max(len('w1'), len('w2'))) long++;
  }
  assert.equal(all, 12); assert.ok(long <= 6, `the right reason is the longest on ${long} of ${all}`);
});
test('the drawn triangles: the printed angles are the drawn ones, every text clear', () => {
  for (const t of TRIPLES) {
    const fig = tripleFig(t), P = fig.points;
    for (const a of fig.angles) assert.ok(Math.abs(angleDeg(P[a.a], P[a.v], P[a.b]) - parseInt(a.value, 10)) < 1e-6);
    for (const H of [136, 168, 200].filter((x) => x >= snugH(fig))) assert.deepEqual(layout(fig, { H }).errors, [], `${t} H ${H}`);   // a pair is drawn at the larger height of the two
    assert.deepEqual(honestyIssues(fig, { shown: ['_P', '_Q', '_R'] }).filter((x) => !/unmarked$/.test(x) || /looks/.test(x)), [], String(t));
  }
});
test('the deck: a third each, every claim comes', () => {
  const n = {}, at = [0, 0, 0]; for (const c of cards) { n[c.t] = (n[c.t] || 0) + 1; at[c.opts.findIndex((o) => o.key === 'r')] += 1 / 3600; }
  assert.deepEqual(n, { always: 1200, sometimes: 1200, never: 1200 });
  for (const a of at) assert.ok(Math.abs(a - 1 / 3) < 0.04);
  for (const id of Object.keys(CLAIMS)) assert.ok(cards.filter((c) => c.id === id).length > 150);
});
