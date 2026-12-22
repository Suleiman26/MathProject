// node --test src/topics/quadrilaterals/types/which-fit.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { honestyIssues } from '../../../components/geo/geo-core.js';
import { miniErrors } from '../../../components/geo/mini-core.js';
import { makeDeck, SHAPES, mini, TEXT, NUMS, diagClear } from './which-fit.js';
import { shows, figOk, textOk, wrongTexts, different, long } from './qd-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(75)); for (let i = 0; i < 1600; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig, c])).values()], ALL = Object.keys(SHAPES);
/** the angle between the drawn diagonals, 0…90 */
const crossing = (f) => { const [a, b, c, d] = f.polys[0].pts.map((n) => f.points[n]), p = [c[0] - a[0], c[1] - a[1]], q = [d[0] - b[0], d[1] - b[1]]; return (Math.acos(Math.abs(p[0] * q[0] + p[1] * q[1]) / Math.hypot(...p) / Math.hypot(...q)) * 180) / Math.PI; };
const area = (f) => Math.abs(f.polys[0].pts.reduce((s, n, i, o) => { const p = f.points[n], q = f.points[o[(i + 1) % 4]]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;

test('the small figures: exact, readable, and the formula fits exactly where the answer says', () => {
  for (const k of ALL) for (const pose of [0, 1]) {
    const f = mini(k, pose, false), P = f.polys[0].pts, d1 = long(f, P[0] + P[2]), d2 = long(f, P[1] + P[3]);
    assert.equal(Math.abs((d1 * d2) / 2 - area(f)) < 1e-9, SHAPES[k].fit, k);
    if (SHAPES[k].fit) assert.ok(Math.abs(crossing(f) - 90) < 1e-6); else assert.ok(crossing(f) < 75, `${k}: ${crossing(f)}`);
    assert.deepEqual(miniErrors(f), [], k); assert.equal(f.angles.length, 0, 'no right angle at the crossing before the check');
    assert.deepEqual(honestyIssues(f, { allow: f.allow }).filter((t) => !/looks right unmarked/.test(t)), [], k);
    if (SHAPES[k].fit) { const m = mini(k, pose, true); assert.equal(m.angles.length, 1); assert.deepEqual(honestyIssues(m, { allow: m.allow }).filter((t) => !/looks right unmarked/.test(t)), []); assert.deepEqual(miniErrors(m), []); }
  }
});
test('step 1: five of the six, the right set, every message true', () => {
  for (const c of cards) {
    assert.equal(new Set(c.list).size, 5); const no = /לא מתאימה/.test(c.ask); assert.equal(no, c.no);
    assert.deepEqual([...c.right].sort(), c.list.filter((k) => SHAPES[k].fit !== no).sort()); textOk(c.ask, c.why);
  }
  for (const c of uniq.slice(0, 60)) for (let m = 1; m < 32; m++) {
    const p = c.list.filter((_, i) => m & (1 << i)), bad = p.filter((k) => !c.right.includes(k)), miss = c.right.filter((k) => !p.includes(k)).length;
    if (!bad.length && !miss) continue;
    const t = c.msg(p); textOk(t);
    if (bad.length) { const k = bad.find((x) => t.startsWith(SHAPES[x].of)); assert.ok(k); assert.equal(/ שבציור /.test(t), !SHAPES[k].fit); assert.equal(/לא ניצבים/.test(t), !SHAPES[k].fit); assert.equal(/לא מתאימה/.test(t), !SHAPES[k].fit); }
    else { assert.equal(/^חסר /.test(t), miss === 1); assert.equal(/לא ניצבים/.test(t), c.no); }
  }
});
test('step 2: the truth from the text and from the drawing; messages', () => {
  for (const c of uniq) {
    const n = [...c.intro.matchAll(/\[\[([\d.]+)\]\]/g)].map((m) => Number(m[1])), rect = /במלבן/.test(c.intro), d = n[n.length - 1];
    const S = rect ? n[0] * n[1] : ((n[0] + n[1]) * n[2]) / 2, F = (d * d) / 2, u = long(c.fig, 'BC') / (rect ? n[0] : n[1]);
    assert.ok(Math.abs(area(c.fig) / u ** 2 - S) < 1e-6); assert.ok(diagClear(c.fig, c.h0), `the number of the diagonal: ${c.sig}`);
    for (const x of ['AC', 'BD']) assert.ok(Math.abs(long(c.fig, x) / u - d) < 1e-9);
    assert.ok(F > S && crossing(c.fig) < 88); assert.deepEqual(c.check2([String(S), String(F)]).ok, [true, true]);
    assert.deepEqual(Object.values(shows(c.fig)).sort(), n.map(String).sort());
    figOk(c.fig, c.h0, rect ? {} : { heights: [[c.from, '_H', 'BC']] }); textOk(c.intro, c.done2, TEXT.lesson, TEXT.text);
    for (const [i, v, t] of wrongTexts(c.check2, [S, F], [S / 2, 2 * S, S, F, d * d, d, 2 * d, 2 * (n[0] + n[1]), 1])) {
      if (/ההיקף/.test(t)) assert.ok(!i && rect && v === 2 * (n[0] + n[1]));
      if (/^חסרה/.test(t)) assert.equal(v, i ? d * d : 2 * S);
      if (/לא את הצלעות|לא את הבסיסים/.test(t)) assert.ok(i && /הצלעות/.test(t) === rect && [S, S / 2].includes(v));
    }
  }
});
test('many cards; the answers rotate', () => {
  for (const x of NUMS) assert.ok(cards.some((c) => c.x === x && x.m ** 2 + x.n ** 2 === x.d ** 2), JSON.stringify(x));
  cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); });
  const sets = {}; for (const c of cards) { const k = [...c.right].sort().join(); sets[k] = (sets[k] || 0) + 1 / cards.length; }
  console.log('different', different(cards), 'step 1 answers', Object.values(sets).map((x) => x.toFixed(2)).join(' ')); assert.ok(Math.max(...Object.values(sets)) < 0.3); assert.ok(different(cards) >= 120);
});
