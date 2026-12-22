/* Helpers of the number line tests, batch 2: read the formula a student reads, seeded chance, true messages. */
import assert from 'node:assert/strict';
import { lint } from '../sort/sort-testkit.mjs';
export { lint };
export const seeded = (s) => () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
/** "-(x - 1)(x - 5)", "2x^2 - 3x + 1" → a function of x */
export function fn(text) {
  const js = text.replace(/^y = /, '').replace(/−/g, '-').replace(/(\d|x|\))\s*(?=\()/g, '$1*').replace(/(\d)x/g, '$1*x').replace(/\^/g, '**');
  assert.match(js, /^[-+*\dx() ]+$/, text);
  return new Function('x', `return 0 ${js.trim().startsWith('-') ? '' : '+ '}${js}`);
}
export const cards = (makeDeck, s, n) => { const deal = makeDeck(seeded(s)); return Array.from({ length: n }, () => deal()); };
export const uniq = (cs) => [...new Map(cs.map((c) => [c.sig, c])).values()];
export const share = (cs, f) => cs.filter(f).length / cs.length;
export const near = (v, want, by, what) => assert.ok(Math.abs(v - want) <= by, `${what}: ${v}`);
export const pct = (v) => `${Math.round(v * 100)}%`;
export const fresh = (cs) => { for (let i = 1; i < cs.length; i++) assert.notEqual(cs[i].sig, cs[i - 1].sig, 'the same card twice in a row'); };
/** a message a student gets after a check: lint + one colon at most, no dash before a minus */
export function said(msg) { lint(msg, { fb: true }); assert.ok((msg.match(/:/g) || []).length <= 1, msg); assert.doesNotMatch(msg, /-\[\[-/, msg); return msg; }
export const nums = (t) => [...t.matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]);
