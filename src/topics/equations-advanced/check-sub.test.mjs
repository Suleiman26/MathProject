// qtypes ea-1-1-c "בדיקה בהצבה": node --test src/topics/equations-advanced/check-sub.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, head, put, check, msgFor, solvedLines, wrong2, why2, lesson, brackets, sqSlip, rightKey } from './check-sub.js';
import { ev, fx, clean } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };

test('2400 cards: values from the SHOWN text, right ⇔ true expansion ⇔ same value', () => {
  for (const it of cards(11, 2400)) {
    const P = fx(it.prod)(it.x0), E = fx(it.exp)(it.x0);
    assert.equal(P + 0, it.P + 0); assert.equal(E + 0, it.E + 0);
    const truth = [it.p, it.p * it.b + it.a, it.a * it.b];
    const same = it.shown.every((v, i) => v === truth[i]);
    assert.equal(same, it.right, 'right ⇔ the true coefficients');
    for (const x of [-3, 0, 5, 7]) assert.equal(fx(it.prod)(x) === fx(it.good)(x), true);
    if (!it.right) { assert.notEqual(P, E, 'a wrong card is always caught'); assert.ok(!same); } else assert.equal(P, E);
    assert.ok(![0, 1].includes(it.x0)); assert.notEqual(it.P1, 0); assert.notEqual(it.P2, 0);
    assert.ok(it.mistake !== 'miss' || it.p * it.b + it.a !== 0, 'no "missing middle" when the middle IS 0');
  }
});
test('balance: exactly half right; no surface feature far from 50%; x0 negative ≤ 1/4', () => {
  const cs = cards(12, 2380);
  assert.equal(cs.filter((c) => c.right).length, 1190);
  const feats = {
    'c>0': (c) => c.shown[2] > 0, 'c<0': (c) => c.shown[2] < 0, 'mid>0': (c) => c.shown[1] > 0, 'mid<0': (c) => c.shown[1] < 0,
    'no mid': (c) => c.shown[1] === 0, 'px card': (c) => c.p > 1, 'x0<0': (c) => c.x0 < 0,
  };
  for (const [k, f] of Object.entries(feats)) {
    const sub = cs.filter(f); const pr = sub.filter((c) => c.right).length / sub.length;
    assert.ok(sub.length > 100, k); assert.ok(pr >= 0.35 && pr <= 0.65, `${k}: P(right) ${pr.toFixed(3)}`);
  }
  const neg = cs.filter((c) => c.x0 < 0).length / cs.length; assert.ok(neg <= 0.27, `neg ${neg}`);
  assert.ok(cs.some((c) => c.right && c.shown[1] === 0), 'right cards with no middle term exist');
});
test('messages are true for their card', () => {
  for (const it of cards(13, 800)) {
    assert.deepEqual(check(it, [String(it.P), String(it.E)]).ok, [true, true]);
    assert.deepEqual(check(it, [String(it.P).replace('-', '−'), String(it.E)]).ok, [true, true]);
    assert.ok(check(it, ['', '']).empty); assert.match(check(it, [String(it.P), '']).note, /הפתיחה/);
    const [b1, b2] = brackets(it); assert.equal(ev(b1) + 0, it.P1 + 0); assert.equal(ev(b2) + 0, it.P2 + 0);
    const r = check(it, [String(it.P + 1), String(it.E + 1)]); assert.deepEqual(r.ok, [false, false]); assert.equal(r.msgs.length, 2);
    if (it.x0 < 0) { assert.match(msgFor(it, 1, sqSlip(it)), /ריבוע של מספר שלילי/); assert.equal(ev(`(${it.x0})^2`), it.x0 * it.x0); }
    else assert.doesNotMatch(msgFor(it, 1, sqSlip(it)), /ריבוע של מספר שלילי/);
    const [l1, l2] = solvedLines(it);
    const m1 = /\[\[(.*) = (.*)\]\]/.exec(l1), m2 = /\[\[(.*) = (.*)\]\]/.exec(l2);
    const z = (v) => v + 0;
    assert.equal(z(ev(m1[1])), z(it.P)); assert.equal(z(Number(m1[2])), z(it.P)); assert.equal(z(ev(m2[1])), z(it.E)); assert.equal(z(Number(m2[2])), z(it.E));
    const w = wrong2(it);
    if (it.right) assert.match(w, /אותו מספר/); else assert.match(w, new RegExp(`${it.P} != ${it.E}`));
    assert.equal(rightKey(it), it.right ? 'yes' : 'no');
    for (const s of [head(it), put(it), w, why2(it), lesson(it), b1, b2, l1, l2]) assert.ok(clean(s), s);
    if (!it.right) { const m = /\[\[(.*) = (.*)\]\]/.exec(lesson(it)); for (const x of [-2, 3, 9]) assert.equal(fx(m[1])(x) + 0, fx(m[2])(x) + 0); }
  }
});
