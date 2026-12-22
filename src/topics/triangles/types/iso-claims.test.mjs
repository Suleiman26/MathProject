// node --test src/topics/triangles/types/iso-claims.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { layout, textErrors, honestyIssues, snugH } from '../../../components/geo/geo-core.js';
import { makeDeck, CLAIMS, TEXT } from './iso-claims.js';
import { sample, deckRules, lint, maths, nums, places, share } from './tri-testkit.mjs';
import { blind, longest, shortest, strip, RAD } from './a2-testkit.mjs';

const cards = sample(makeDeck, seeded(36), 5600);
/* every isosceles triangle with half-degree angles: a = apex, b = base angle, q = base : leg · every triangle with whole angles */
let ISO = []; for (let b = 0.5; b < 90; b += 0.5) ISO.push({ a: 180 - 2 * b, b, q: 2 * Math.cos(b * RAD), t: [180 - 2 * b, b, b] });
const ANY = []; for (let x = 1; x < 179; x++) for (let y = 1; x + y < 180; y++) ANY.push([x, y, 180 - x - y]);
const every = (f) => ISO.every(f), some = (f) => ISO.some(f), eq = (x, y) => Math.abs(x - y) < 1e-9, two = (t) => new Set(t).size < 3;
/* what each text SAYS, found by its words → true / false. Claims, right reasons and wrong ones in one table */
const SAYS = [
  [/^משולש שווה שוקיים יכול להיות גם ישר זווית/, () => some((s) => s.t.includes(90))],
  [/^אם אחת הזוויות במשולש שווה שוקיים היא (\d+)°, היא זווית הראש/, (v) => every((s) => !eq(s.b, v)) && some((s) => eq(s.a, v))],
  [/^זווית הראש במשולש שווה שוקיים יכולה להיות קטנה מזוויות הבסיס/, () => some((s) => s.a < s.b)],
  [/^משולש שיש בו שתי זוויות של 55° הוא תמיד שווה שוקיים/, () => ANY.filter((t) => t.filter((x) => x === 55).length > 1).every((t) => ISO.some((s) => String([...s.t].sort()) === String([...t].sort())))],
  [/^הצלעות שמול שתי הזוויות השוות שוות/, () => ANY.filter(two).every((t) => { const s = t.map((x) => Math.sin(x * RAD)); return [[0, 1], [0, 2], [1, 2]].every(([i, j]) => t[i] !== t[j] || eq(s[i], s[j])); })],
  [/^השוקיים יכולות להיות קצרות מהבסיס/, () => some((s) => s.q > 1)],
  [/^מזווית בסיס אחת אפשר תמיד לחשב/, () => every((s) => s.a === 180 - 2 * s.b && s.a > 0)],
  [/^זווית בסיס במשולש שווה שוקיים היא תמיד חדה/, () => every((s) => s.b < 90)],
  [/^במשולש שווה שוקיים יכולות להיות שתי זוויות קהות/, () => some((s) => s.t.filter((x) => x > 90).length > 1)],
  [/^זווית בסיס במשולש שווה שוקיים יכולה להיות 90°/, () => some((s) => s.b === 90)],
  [/^הבסיס של משולש שווה שוקיים הוא תמיד הצלע הקצרה ביותר/, () => every((s) => s.q < 1)],
  [/^זווית הראש במשולש שווה שוקיים היא תמיד חדה/, () => every((s) => s.a < 90)],
  [/^אם בשני משולשים שווי שוקיים זווית הראש היא 50°, גם השוקיים שלהם באותו אורך/, () => false],            // the legs are free: 6 and 9 with the same apex (the drawing is measured below)
  [/^הבסיס הוא תמיד הצלע שנמצאת למטה/, () => false],                                                      // turned drawings (measured below)
  [/^אם זווית הראש במשולש שווה שוקיים היא (\d+)°, זווית בסיס יכולה להיות (\d+)°/, (a, b) => some((s) => s.a === a && s.b === b)],
  // right reasons
  [/^כשזווית הראש היא 90°, לזוויות הבסיס נשאר יחד 90°/, () => every((s) => s.a !== 90 || 2 * s.b === 90)],
  [/^שתי זוויות בסיס של (\d+)° הן יחד יותר מ-180°/, (v) => 2 * v > 180],
  [/^כשזוויות הבסיס הן (\d+)° כל אחת, לזווית הראש נשאר (\d+)°/, (b, a) => 180 - 2 * b === a && a > 0],
  [/^כשזווית הראש היא 90°, הבסיס הוא היתר, והוא ארוך מכל ניצב/, () => every((s) => s.a !== 90 || s.q > 1)],          // the apex is the right angle: the base faces it
  [/^זווית הבסיס השנייה שווה לה, והסכום של כולן 180°/, () => every((s) => s.a + 2 * s.b === 180)],
  [/^שתי זוויות הבסיס שוות, והן יחד פחות מ-180°/, () => every((s) => 2 * s.b < 180)],
  [/^שתי זוויות קהות הן יחד יותר מ-180°/, () => 90.5 + 90.5 > 180],
  [/^גם זווית הבסיס השנייה הייתה 90°, ולראש לא נשאר כלום/, () => 180 - 2 * 90 === 0],
  [/^כשהשוקיים הן (\d+) והבסיס (\d+), הבסיס הוא הצלע הארוכה/, (l, b) => b > l && b < 2 * l],
  [/^כשזוויות הבסיס הן יחד פחות מ-90°, זווית הראש קהה/, () => every((s) => 2 * s.b >= 90 || s.a > 90)],
  [/^אפשר להגדיל משולש בלי לשנות את הזוויות שלו/, () => true],
  [/^הבסיס הוא הצלע שמול זווית הראש, בכל כיוון/, () => true],
  [/^שתי זוויות הבסיס שוות, ולכן כל אחת היא (\d+)°/, (v) => 2 * v + 40 === 180],                                    // f7: the apex is 40°
  // wrong reasons: false by themselves
  [/^בכל משולש ישר זווית יש שתי צלעות שוות/, () => ANY.filter((t) => t.includes(90)).every(two)],
  [/^כשזווית הבסיס היא 90°, לזווית הראש נשאר 90°/, () => 180 - 2 * 90 === 90],
  [/^זווית הראש היא תמיד הזווית הגדולה ביותר/, () => every((s) => s.a >= s.b)],
  [/^שתי זוויות בסיס של (\d+)° הן יחד פחות מ-180°/, (v) => 2 * v < 180],
  [/^בכל משולש יש לפחות שתי זוויות שוות/, () => ANY.every(two)],
  [/^השוקיים נפגשות תמיד בזווית של 60°/, () => every((s) => s.a === 60)],
  [/^הבסיס הוא תמיד הצלע הארוכה ביותר/, () => every((s) => s.q >= 1)],
  [/^כשזווית הראש היא 90°, הבסיס הוא ניצב/, () => false],                                                 // the base faces the right angle
  [/^זווית הראש היא תמיד הזווית הקטנה ביותר/, () => every((s) => s.a <= s.b)],
  [/^שתי זוויות הבסיס שוות, והן יחד יותר מ-180°/, () => every((s) => 2 * s.b > 180)],
  [/^גם זווית הבסיס השנייה הייתה 90°, ולראש נשאר 90°/, () => 180 - 2 * 90 === 90],
  [/^כל שלוש הזוויות במשולש שווה שוקיים שוות לה תמיד|^זוויות הבסיס שוות תמיד לזווית הראש/, () => every((s) => s.a === s.b)],
  [/^זווית הבסיס השנייה שווה לה, והסכום של כולן 90°/, () => every((s) => s.a + 2 * s.b === 90)],
  [/^שתי זוויות הבסיס שוות, והן יחד תמיד 90°/, () => every((s) => 2 * s.b === 90)],
  [/^במשולש שווה שוקיים אין אף פעם זווית קהה/, () => every((s) => s.a <= 90)],
  [/^שתי זוויות קהות הן יחד פחות מ-180°/, () => 90.5 + 90.5 < 180],
  [/^זווית הבסיס קטנה תמיד מזווית הראש/, () => every((s) => s.b < s.a)],
  [/^כשזוויות הבסיס הן יחד יותר מ-90°, זווית הראש קהה/, () => every((s) => 2 * s.b <= 90 || s.a > 90)],
  [/^כשמגדילים משולש, גם הזוויות שלו גדלות/, () => false], [/^אין שני משולשים שונים עם אותה זווית ראש/, () => false], [/^כשמסובבים את הציור, צלע אחרת נעשית הבסיס/, () => false],
];
const says = (text) => { const s = strip(text), hit = SAYS.map(([re, f]) => [s.match(re), f]).filter(([m]) => m); assert.equal(hit.length, 1, `${hit.length} readings: ${s}`); return hit[0][1](...hit[0][0].slice(1).map(Number)); };
const one = [...new Map(cards.map((c) => [c.sig, c])).values()];

test('14 claims, 7 true; each claim and each reason is what its words say; exactly one true reason', () => {
  assert.equal(Object.keys(CLAIMS).length, 14); assert.equal(Object.values(CLAIMS).filter((c) => c.t).length, 7); assert.equal(new Set(one.map((c) => c.id)).size, 14);
  for (const c of one) { assert.equal(says(c.text), c.t, c.text); assert.equal(c.one.right, c.t ? 'yes' : 'no'); assert.deepEqual(c.two.opts.filter((o) => says(o.text)).map((o) => o.key), ['r'], c.text); }
});
test('no sentence depends on whether an equilateral triangle is isosceles', () => {
  const full = ISO, read = () => one.flatMap((c) => [c.text, ...c.two.opts.map((o) => o.text)].map((t) => [t, says(t)])), a = read(); ISO = full.filter((s) => s.a !== 60);
  try { assert.deepEqual(read(), a); } finally { ISO = full; }
  for (const c of one) for (const t of [c.text, c.cap, c.one.wrong, ...c.two.opts.map((o) => o.text), c.two.wrong('w1'), c.two.wrong('w2')]) assert.ok(!/שווה צלעות|60°, 60°|שלוש הצלעות/.test(t), t);
});
test('the counterexamples: real triangles; step 1 never says the reason of step 2', () => {
  for (const c of one) for (const t of [c.one.wrong, c.two.wrong('w1'), c.two.wrong('w2')]) {
    lint(t);
    for (const p of maths(t)) { const n = nums(`[[${p}]]`); if (n.length < 3) continue; if (p.includes('°')) { assert.equal(n[0] + n[1] + n[2], 180, t); if (!/90°, 60°, 30°/.test(p)) assert.equal(new Set(n).size, 2, t); } else assert.ok(n[0] === n[1] && n[2] < 2 * n[0]); }
    assert.ok(!strip(c.one.wrong).includes(strip(c.two.opts.find((o) => o.key === 'r').text)));
  }
});
test('the example at the end is drawn exactly, and shows what its caption says', () => {
  for (const c of one) {
    lint(c.cap); const f = c.fig, L = layout(f, { H: snugH(f) }); assert.deepEqual([...L.errors, ...textErrors(L)], [], c.id);
    const P = f.points, d = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]), deg = (a) => { const [v, x, y] = [a.v, a.a, a.b].map((n) => P[n]), u = [x[0] - v[0], x[1] - v[1]], w = [y[0] - v[0], y[1] - v[1]]; return Math.atan2(Math.abs(u[0] * w[1] - u[1] * w[0]), u[0] * w[0] + u[1] * w[1]) / RAD; };
    for (const a of f.angles) assert.ok(Math.abs(deg(a) - parseFloat(a.value)) < 1e-6, c.id);
    const pr = f.sides.filter((s) => s.value); for (const s of pr) assert.ok(Math.abs(d(s.a, s.b) / +s.value - d(pr[0].a, pr[0].b) / +pr[0].value) < 1e-6, c.id);
    if (c.id === 'f5') { assert.equal(f.polys.length, 2); assert.deepEqual(honestyIssues(f), []); continue; }
    assert.deepEqual(honestyIssues(f), [], c.id); assert.ok(Math.abs(d('_A', '_B') - d('_A', '_C')) < 1e-6);
    if (c.id === 'f6') assert.ok(P._B[1] === P._C[1] && P._A[1] < P._B[1]);
    if (['t5', 'f3'].includes(c.id)) assert.ok(d('_B', '_C') > d('_A', '_B'));
  }
});
test('texts, deck, blind rules', () => {
  Object.values(TEXT).forEach((t) => lint(t)); for (const c of one) [c.text, c.one.wrong, ...c.two.opts.map((o) => o.text)].forEach((t) => lint(t));
  places(cards, (c) => c.two.opts.findIndex((o) => o.key === 'r'), 3);
  for (let i = 0; i + 14 <= cards.length; i += 14) assert.equal(new Set(cards.slice(i, i + 14).map((c) => c.id)).size, 14);
  const s = (c) => strip(c.text), F = (c) => c.fig;
  blind('3-4-b step 1', cards, (c) => c.one.right, { 'always "true"': () => 'yes', '"always" = false': (c) => (/תמיד/.test(s(c)) ? 'no' : 'yes'), '"can" = true': (c) => (/יכול/.test(s(c)) ? 'yes' : 'no'), 'long = true': (c) => (s(c).length > 45 ? 'yes' : 'no'), 'long = false': (c) => (s(c).length > 45 ? 'no' : 'yes'), 'a number = true': (c) => (/\d/.test(s(c)) ? 'yes' : 'no') }, 0.65);
  blind('3-4-b step 2', cards, () => 'r', { longest: (c) => longest(c.two.opts), shortest: (c) => shortest(c.two.opts), 'no "always"': (c) => { const o = c.two.opts.filter((x) => !/תמיד|אף פעם|אין|בכל/.test(x.text)); return (o.length === 1 ? o[0] : c.two.opts[0]).key; }, 'no always / every / never': (c) => { const o = c.two.opts.filter((x) => !/תמיד|אף פעם|בכל |אין/.test(x.text)); return o[0].key; }, 'only number': (c) => { const o = c.two.opts.filter((x) => /\d/.test(x.text)); return (o.length === 1 ? o[0] : c.two.opts[0]).key; } }, 0.6);
  for (const c of one) console.log(c.id, c.two.opts.map((o) => `${o.key}:${strip(o.text).length}`).sort().join(' '));
  void F; void share; console.log('different cards', deckRules(cards, 18));
});
