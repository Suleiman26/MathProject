/* Shared by the tests of qtypes batch Y1 (py-1-1-b, py-2-1-a, py-2-1-b, py-2-1-e). Not shipped to the page. */
import assert from 'node:assert/strict';
import { lintW, pieces } from '../../equations-advanced/more-testkit.mjs';

export const nums = (s) => pieces(s).flatMap((p) => p.match(/\d+(\.\d+)?/g) || []).map(Number);
/** drawn elements of a text: the statistics ignore a message of more than 40 (src/lib/mp-runtime.js) */
const elements = (s) => pieces(s).reduce((n, p) => n + 2 + (p.match(/\^/g) || []).length + 3 * (p.match(/\|/g) || []).length, 1);
export function lint(text, max = 18) {
  const s = String(text), at = `«${s}»`;
  assert.deepEqual(lintW(s, max), [], at);
  assert.ok(!/\d\.\d{3,}/.test(s), `raw float ${at}`);
  assert.ok(!/[A-Z∢]/.test(s.replace(/\[\[.*?\]\]/g, '')), `letters outside maths ${at}`);
  assert.ok(!/ {2}|^ | $|undefined|NaN/.test(s) && elements(s) <= 40, at);
}
export const sample = (makeDeck, r, n) => { const d = makeDeck(r); return Array.from({ length: n }, () => d()); };
export const share = (cards, f) => cards.filter(f).length / cards.length;
export const about = (x, want, tol = 0.03) => assert.ok(Math.abs(x - want) <= tol, `${x.toFixed(3)} is not about ${want}`);
export const len = (fig, p, q) => Math.hypot(fig.points[p][0] - fig.points[q][0], fig.points[p][1] - fig.points[q][1]);
export const passes = (r) => !!r.ok && r.ok.every(Boolean);
/** a wrong answer: refused, with clean messages → the messages */
export function refused(r) { assert.ok(r.ok && !r.ok.every(Boolean), 'accepted'); assert.ok(r.msgs.length); r.msgs.forEach((m) => lint(m)); return r.msgs; }
export const evalLine = (s) => { const [l, r] = s.replace(/√(\d+)/g, 'Math.sqrt($1)').replace(/(\d+)\^2/g, '($1*$1)').replace(/\{(.*)\|(.*)\}/g, '(($1)/($2))').replace(/:/g, '/').split(/[=≈]/); return [Function(`return ${l}`)(), Function(`return ${r}`)()]; };
export function solvedTrue(lines) { for (const s of lines) { lint(`[[${s}]]`, 22); const [l, r] = evalLine(s); assert.ok(s.includes('≈') ? Math.abs(l - r) <= 0.005001 && Math.abs(l - r) > 1e-9 : Math.abs(l - r) < 1e-9, s); } }
