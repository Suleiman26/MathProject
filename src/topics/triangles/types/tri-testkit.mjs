/* Shared by the tests of the triangles "תרגול נוסף" types (qtypes tri-*): the text rules every string must keep, a drawing's
   rules, deck samples, and measures read back from the drawing. Not shipped to the page. */
import assert from 'node:assert/strict';
import { lintW, pieces } from '../../equations-advanced/more-testkit.mjs';
import { layout, snugH, honestyIssues, textErrors } from '../../../components/geo/geo-core.js';

/** drawn elements of a text: the statistics ignore a message of more than 40 (src/lib/mp-runtime.js) */
export const elements = (s) => pieces(s).reduce((n, p) => n + 2 + (p.match(/[a-z]|∢|\^/g) || []).length + 3 * (p.match(/\|/g) || []).length, 1);
/** one shown text; max = characters of the longest maths piece (18 fits a 320 phone) */
export function lint(text, max = 18) {
  const s = String(text), at = `«${s}»`, plain = s.replace(/\[\[|\]\]/g, '');
  assert.deepEqual(lintW(s, max), [], at);
  assert.ok(!/\d\.\d{3,}/.test(s), `raw float ${at}`);
  assert.ok(!/(^|\s)1 (מטרים|מעלות|צלעות|זוויות)/.test(plain), `1 + plural ${at}`);
  assert.ok(!/∢(?![^[]*\]\])/.test(s), `an angle outside maths ${at}`);
  assert.ok(!/[A-Z]/.test(s.replace(/\[\[.*?\]\]/g, '')), `letters outside maths (they turn around in Hebrew) ${at}`);
  assert.ok(!/  |^ | $|undefined|NaN/.test(s), at);
  assert.ok(elements(s) <= 40, `too many elements for the statistics ${at}`);
}
export const maths = pieces;
export const nums = (s) => pieces(s).flatMap((p) => p.match(/\d+(\.\d+)?/g) || []).map(Number);

export const sample = (makeDeck, r, n) => { const d = makeDeck(r); return Array.from({ length: n }, () => d()); };
export const share = (cards, f) => cards.filter(f).length / cards.length;
export const about = (x, want, tol = 0.03) => assert.ok(Math.abs(x - want) <= tol, `${x.toFixed(3)} is not about ${want}`);
export const distinct = (cards, f = (c) => c.sig) => new Set(cards.map(f)).size;
/** no card twice in a row, unique keys, every kind equally often; at least `min` different cards → how many there are */
export function deckRules(cards, min, kindOf) {
  cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); });
  assert.equal(new Set(cards.map((c) => c.key)).size, cards.length);
  if (kindOf) { const kinds = [...new Set(cards.map(kindOf))]; for (const k of kinds) about(share(cards, (c) => kindOf(c) === k), 1 / kinds.length, 0.02); }
  const n = distinct(cards);
  assert.ok(n >= min, `only ${n} different cards`);
  return n;
}
/** the right option stands in every place equally often; right(card) → its index, n places */
export function places(cards, right, n, tol = 0.03) { for (let k = 0; k < n; k++) about(share(cards, (c) => right(c) === k), 1 / n, tol); }

/** a drawing keeps every rule. A right angle that is marked says itself that the hypotenuse is the longest side, so a hypotenuse that looks
    close to a leg (12-13, 24-25) is fine; two LEGS that look equal are not, unless both are `shown` (['AB', 'BC']: their numbers are printed).
    Laid out at the height the page draws it (h="snug") unless H says another one. */
export function figOk(fig, { H, shown = [], at = '' } = {}) {
  const allow = [];
  for (const g of fig.polys || []) if (g.pts.length === 3) for (const a of (fig.angles || []).filter((x) => x.right && g.pts.includes(x.v))) {
    const [p, q] = g.pts.filter((x) => x !== a.v);
    allow.push(`${p}${q}=${a.v}${p}`, `${p}${q}=${a.v}${q}`);
  }
  assert.deepEqual(honestyIssues(fig, { allow, shown }), [], at);
  const L = layout(fig, { H: H || snugH(fig) });
  assert.deepEqual(L.errors, [], at); assert.deepEqual(textErrors(L), [], at);
  return L;
}
/** lengths and angles read back from the drawing (maths coordinates) */
export const len = (fig, ab) => { const [a, b] = [ab[0], ab.slice(1)].map((n) => fig.points[n]); return Math.hypot(a[0] - b[0], a[1] - b[1]); };
export function angle(fig, v, a, b) { const [V, A, B] = [v, a, b].map((n) => fig.points[n]), p = [A[0] - V[0], A[1] - V[1]], q = [B[0] - V[0], B[1] - V[1]]; return Math.atan2(Math.abs(p[0] * q[1] - p[1] * q[0]), p[0] * q[0] + p[1] * q[1]) * 180 / Math.PI; }
/** the letter whose angle is marked as right (the first mark: the triangle's own) */
export const rightAt = (fig) => fig.angles.find((a) => a.right).v;
/** the value printed on a side ('KM'), or undefined */
export const printed = (fig, ab) => { const s = (fig.sides || []).find((x) => [x.a, x.b].sort().join('') === ab); return s && (s.value ?? s.ask ?? s.expr); };
/** a NumStep check accepts / refuses with a text */
export const passes = (r) => !!r.ok && r.ok.every(Boolean);
export function refused(r, times = 1) { assert.ok(r.ok && !r.ok.every(Boolean), 'accepted'); assert.equal(r.msgs.length, times); r.msgs.forEach((m) => lint(m)); return r.msgs; }
