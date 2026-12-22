// node --test src/topics/triangles/types/right.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SETS, TRIPLES, CLEAR_TRIPLES, rightFig, turnsFor, side, areaMsg, SAY } from './right.js';
import { figOk, len, angle, lint, rightAt, printed } from './tri-testkit.mjs';

test('the triples are right, and every one there is up to 30', () => {
  const all = []; for (let a = 1; a < 30; a++) for (let b = a; b < 30; b++) { const c = Math.sqrt(a * a + b * b); if (Number.isInteger(c) && c <= 30) all.push([a, b, c].join()); }
  assert.deepEqual(TRIPLES.map(String).sort(), all.sort()); assert.equal(TRIPLES.length, 11); assert.equal(CLEAR_TRIPLES.length, 10);
});
test('the drawing is exact, large and clean in every turn, with every letter set, plain and with the height', () => {
  let n = 0;
  for (const s of SETS) for (const [a, b, c] of TRIPLES) for (const legs of [[a, b], [b, a]]) for (const turn of turnsFor(...legs)) for (const altitude of [false, true]) {
    const [r, p, q] = s, h = Math.round(a * b / c * 10) / 10, at = `${s} ${legs} ${turn}`;
    if (altitude && a / b < 0.7) continue;                             // the height type draws 3-4-5 shapes
    const fig = rightFig({ r, p, q, legs, turn, altitude, marks: { rp: { value: String(legs[0]) }, rq: { value: String(legs[1]) }, pq: { value: String(c) }, ...(altitude ? { rh: { expr: String(h) } } : {}) } });
    const L = figOk(fig, { shown: [side(r, p), side(r, q)], at });
    assert.ok(Math.abs(len(fig, r + p) - legs[0]) < 1e-6 && Math.abs(len(fig, r + q) - legs[1]) < 1e-6 && Math.abs(len(fig, p + q) - c) < 1e-6);
    assert.ok(Math.abs(angle(fig, r, p, q) - 90) < 1e-6); assert.equal(rightAt(fig), r); assert.equal(printed(fig, side(p, q)), String(c));
    if (altitude) { assert.ok(Math.abs(angle(fig, '_H', r, p) - 90) < 1e-6); assert.ok(Math.abs(Math.hypot(fig.points._H[0], fig.points._H[1]) - a * b / c) < 1e-6); }
    assert.ok(L.s * c >= 135, `small: ${at} ${Math.round(L.s * c)}px`); n++;
  }
  assert.ok(n > 300, String(n));
});
test('the wrong area messages', () => {
  for (const [v, t] of [[108, SAY.half], [67.5, SAY.noHyp], [180, SAY.noHyp], [50, SAY.area], [0, SAY.positive]]) assert.equal(areaMsg(v, [9, 12, 15]), t);
  assert.match(areaMsg(36, [9, 12, 15]), /^זה ההיקף/); for (const t of Object.values(SAY)) lint(t);
});
