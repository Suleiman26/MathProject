/* Shared by the tests of the circle "תרגול נוסף" types: the text rules every string must keep, and deck samples. */
import assert from 'node:assert/strict';
import { elCount } from './circ-kit.js';

export function lint(text, { fb = false } = {}) {
  const s = String(text), at = `«${s}»`;
  assert.ok(!/undefined|NaN|null/.test(s), at);
  assert.ok(!/(^|[^\d.])1π/.test(s), `1π ${at}`);
  assert.ok(!/(^|[^\d.])-?1[xrd](?![a-z])/.test(s), `1x ${at}`);
  assert.ok(!/\]\]\.(?!\d)/.test(s) || /\]\]\. \S/.test(s), `full stop after maths at the end ${at}`);
  assert.ok(!/\]\]\s*\[\[/.test(s), `two maths pieces side by side ${at}`);
  assert.ok(!/\d\.\d{3,}/.test(s), `raw float ${at}`);
  assert.ok(!/[\^*]/.test(s.replace(/\[\[.*?\]\]/g, '')), `^ or * outside maths ${at}`);
  assert.ok(!/(^|\s)1 (מטרים|סיבובים|פיצות|רווחים)/.test(s.replace(/\[\[|\]\]/g, '')), `1 + plural ${at}`);
  for (const m of s.matchAll(/\[\[(.*?)\]\]/g)) assert.ok(m[1].length <= 18, `long maths piece ${m[1]} ${at}`);
  if (fb) assert.ok(elCount(s, 1) + 1 <= 40, `too many elements for the stats ${at}`);
}
/** no full stop straight after maths anywhere in a message */
export const noStop = (s) => assert.ok(!/\]\]\./.test(s), `full stop after maths «${s}»`);
export const sample = (makeDeck, r, n) => { const d = makeDeck(r); return Array.from({ length: n }, () => d()); };
/** every deck keeps: no card twice in a row, each fixed card once among the first 8, unique keys */
export function deckRules(makeDeck, seeded, fixed) {
  for (let s = 1; s <= 25; s++) {
    const cards = sample(makeDeck, seeded(s * 77), 80);
    cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); });
    assert.equal(new Set(cards.map((c) => c.key)).size, cards.length);
    const f = cards.map((c, i) => (c.key.startsWith('fixed') ? i : -1)).filter((i) => i >= 0);
    assert.equal(f.length, fixed);
    assert.ok(Math.max(...f) <= 9, `fixed cards late: ${f}`);
  }
}
export const share = (cards, f) => cards.filter(f).length / cards.length;
export const about = (x, want, tol = 0.03) => assert.ok(Math.abs(x - want) <= tol, `${x.toFixed(3)} is not about ${want}`);
export const maths = (s) => [...s.matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]);
export const PIS = [3.14, 3.1416, Math.PI, 22 / 7];
/** a step's check accepts `vals` */
export const passes = (r) => !!r.ok && r.ok.every(Boolean);
