// qtypes qs-4-1-c "טעות בנוסחה": node --test src/topics/quadratic-solver/types/formula-slip.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, pool, LINES, TEXT, check2, solved2, lesson, rightX, last } from './formula-slip.js';
import { LINE_TEXT, lineStep, seeded } from './qs-kit.js';
import { chainOk, lineLen, lineShares, lineDeckRules } from '../../equations-advanced/more-testkit.mjs';
import { deal, okText, fx, pieces, nums, share, near, noRepeat, keysUnique, sidesOf, srt, pct } from './qs-testkit.mjs';

const KINDS = Object.values(LINES).flatMap(Object.keys);
const cs = deal(makeDeck, 41, 4000);
const val = (s) => fx(s)(0), eqs = (a, b) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 1e-9);
/** the four lines read back from what is SHOWN */
function read(it) {
  const [l1, l2, l3, l4] = it.lines, m1 = /^Δ = (\d+) - 4(\*(\d))?\*\(?(-?\d+)\)?$/.exec(l1), m2 = /^Δ = (\d+) ([+-]) (\d+) = (\d+)$/.exec(l2), m3 = /^x = \{(-?\d+) ± (\d+)\|(\d+)\}$/.exec(l3);
  assert.ok(m1 && m2 && m3, it.lines.join(' ; '));
  return { l1, l2, a1: m1[3], c1: Number(m1[4]), bb: Number(m1[1]), d1: val(l1.slice(4)), mid: val(l2.slice(4).split(' = ')[0]), d2: Number(m2[4]), sub: Number(m2[2] + m2[3]), m: Number(m3[1]), t: Number(m3[2]), den: Number(m3[3]), xs: pieces(l4).map((p) => Number(p.slice(4))) };
}
test('4000 cards from the SHOWN text: exactly one wrong line, every later line follows, the results differ', () => {
  for (const it of cs) {
    const [L] = sidesOf(it.eq), c = L(0), a = (L(1) + L(-1)) / 2 - c, b = (L(1) - L(-1)) / 2, D = b * b - 4 * a * c, s = Math.sqrt(D), z = read(it);
    assert.ok([2, 4, 5].includes(a) && Number.isInteger(s) && s > 0);
    const right = [(-b + s) / (2 * a), (-b - s) / (2 * a)];
    const follows = (i) => [
      () => z.bb === b * b && z.a1 === String(a) && z.c1 === c,
      () => z.mid === z.d2 && z.d2 === z.d1 && z.sub === z.d1 - z.bb,
      () => z.m === -b && z.t * z.t === z.d2 && z.den === 2 * a,
      () => eqs(z.xs, [(z.m + z.t) / z.den, (z.m - z.t) / z.den]),
    ][i]();
    assert.equal(chainOk(it.lines, follows, it.bad), true, it.lines.join(' ; '));
    if (it.kind === 'DSIGN') assert.ok(z.mid === z.d2 && z.sub === -(z.d1 - z.bb));   // only the sign turned, the sum itself is right
    assert.ok(eqs(it.roots, right) && !eqs(srt(z.xs), srt(right))); if (it.kind !== 'LAST') assert.ok(!z.xs.some((x) => right.some((y) => Math.abs(x - y) < 1e-9)));
    else assert.ok(Math.abs(z.xs[0] - right[0]) < 1e-9 && z.xs[0] !== z.xs[1]);
    for (const x of [...z.xs, ...right]) assert.ok(Math.abs(x * 100 - Math.round(x * 100)) < 1e-7);
    // step 2
    assert.ok(check2(it, right.map(String)).ok.every(Boolean) && check2(it, [...right].reverse().map(String)).ok.every(Boolean));
    for (const w of [z.xs, [...z.xs].reverse()]) assert.deepEqual(check2(it, w.map(String)).msgs, [LINE_TEXT.same]);
    for (const v of [right[0] + 1, -right[1], 0, 7.123]) { const [t] = check2(it, [String(right[0]), String(v)]).msgs || []; if (!t) continue; okText(t, true); if (/^בהצבה/.test(t) && !/לא שווים/.test(t)) { const n = nums(t); assert.ok(Math.abs(n[1] - L(n[0])) < 1e-9 && n[1] !== 0 && n[2] === 0); } }
    // texts; the sentence about the mistake never names a right solution or the right line
    for (const t of it.lines) { assert.ok(lineLen(t) <= 24, t); okText(t.includes('[[') ? t : `[[${t}]]`); }
    okText(it.why, true); assert.ok(!pieces(it.why).some((p) => /^-?[\d.]+$/.test(p) && Number(p) !== 2), it.why);
    for (const t of [`[[${it.eq}]]`, solved2(it), lesson(it), TEXT.ask2]) okText(t);
    assert.equal(lineStep(it).right, String(it.bad)); assert.ok(eqs([1, -1].map((g) => val(rightX(it).slice(4).replace('± ', g > 0 ? '+ ' : '- '))), right));
  }
  noRepeat(cs); keysUnique(cs); lineDeckRules(makeDeck, seeded, (c) => c.eq === '2x^2 + 3x - 2 = 0' && c.lines[2] === 'x = {-3 ± 5|2}' && c.lines[3] === '[[x = 1]] או [[x = -4]]' && c.bad === 3);
});
test('why is true for its card', () => {
  for (const it of cs) {
    const z = read(it);
    if (it.kind === 'DIV2') assert.ok(z.den === 2 && it.a !== 1); if (it.kind === 'MINUSB') assert.equal(z.m, it.b); if (it.kind === 'NOA') assert.equal(z.a1, undefined);
    if (it.kind === 'LAST') { const [e] = pieces(it.why); assert.ok(val(e) / z.den !== z.xs[1] && val(e) === -it.b - it.s, it.why); }
    if (it.kind === 'CSIGN') assert.ok(it.c < 0 && z.c1 === -it.c && z.a1 === String(it.a));
    if (it.kind === 'DROPC') assert.ok(z.sub === -4 * it.a && z.c1 === it.c);
    if (it.kind === 'DSIGN') assert.ok(/שלילי/.test(it.why) ? it.c < 0 && z.sub < 0 : it.c > 0 && z.sub > 0);
  }
  assert.deepEqual([last(3, 5), last(5, 3), last(-3, 5), last(-5, 3)], [-2, 8, 2, null]);
});
test('shares, pools, and what the look alone gives', () => {
  const ls = lineShares(cs), best = (f) => { const g = {}; for (const c of cs) { const k = f(c); (g[k] = g[k] || [0, 0, 0, 0])[c.bad - 1] += 1 / cs.length; } return Object.values(g).reduce((s, v) => s + Math.max(...v), 0); };
  KINDS.forEach((k, i) => near(share(cs, (c) => c.kind === k), [1 / 6, 1 / 12, 1 / 6, 1 / 12, 3 / 16, 1 / 16, 1 / 4][i], 0.02, k));
  ls.forEach((v) => near(v, 0.25, 0.02));
  const looks = { sign_c: best((c) => c.c > 0), sign_b: best((c) => c.b > 0), a: best((c) => c.a), signs: best((c) => `${c.b > 0}${c.c > 0}`) };
  console.log(`  qs-4-1-c: lines ${ls.map(pct).join(' ')}; best by ${Object.entries(looks).map(([k, v]) => `${k} ${pct(v)}`).join(', ')}; pools ${KINDS.map((k) => `${k} ${pool(k).length}`).join(', ')}`);
  for (const v of Object.values(looks)) assert.ok(v < 0.45, JSON.stringify(looks));
});
