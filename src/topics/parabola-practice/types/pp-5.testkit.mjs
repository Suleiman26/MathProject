/* Text rules every string of the batch-5 types must pass (used by the five *.test.mjs of this batch). */
import assert from 'node:assert/strict';
import { elCount } from './pp-kit.js';

export function lint(t, { msg = false, max = 18, lines = 1 } = {}) {
  const s = String(t);
  assert.ok(s && !/undefined|NaN|null|Infinity/.test(s), s);
  assert.ok(!/\]\]\./.test(s), `full stop after maths: ${s}`);
  assert.ok(!/\]\][\s,]*\[\[/.test(s) || /\]\], \[\[/.test(s), `adjacent maths: ${s}`);
  assert.ok(!/[>≥]/.test(s), `">": ${s}`);
  assert.ok(!s.replace(/\[\[.*?\]\]/g, '').includes('^'), `raw ^: ${s}`);
  assert.ok(!/\+ -|- -|--|-0(?![.\d])/.test(s), `signs: ${s}`);
  assert.ok(!/(^|[^\d.])1[a-z]/.test(s), `1x: ${s}`);
  assert.ok(!/\d\.\d{4,}/.test(s), `raw float: ${s}`);
  for (const g of s.matchAll(/\[\[(.*?)\]\]/g)) assert.ok(g[1].replace(/[\^{}]/g, '').length <= max, `wide piece (${max}): ${g[1]}`);
  if (msg) assert.ok(elCount(s, lines) <= 40, `more than 40 elements: ${s}`);
}
/** NumStep / pairBoxes result: a wrong check has a message; a right one none */
export function lintRes(res) {
  if (res.note) { lint(res.note); return; }
  if (res.ok.every(Boolean)) { assert.deepEqual(res.msgs, []); return; }
  assert.ok(res.msgs.length >= 1, 'a wrong check with no message');
  res.msgs.forEach((m) => lint(m));
  assert.ok(elCount(res.msgs.join(' '), res.msgs.length) <= 40, res.msgs.join(' | '));
}
export const nums = (s) => [...String(s).matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
export const near = (v, want, tol = 0.03) => assert.ok(Math.abs(v - want) <= tol, `${v.toFixed(3)} vs ${want}`);
export const mode = (list) => { const m = {}; for (const x of list) m[x] = (m[x] || 0) + 1; return Math.max(...Object.values(m)) / list.length; };
