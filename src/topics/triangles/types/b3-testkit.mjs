/* Shared by the tests of batch B3 (tap the drawing). Not shipped to the page. */
import assert from 'node:assert/strict';
import { layout, honestyIssues, textErrors } from '../../../components/geo/geo-core.js';
import { tapCheck } from '../../../components/geo/geotap-core.js';
import { tapsClear, tapOk } from '../../../components/geo/geotap-testkit.mjs';
import { tapMeaning } from '../../../components/geo/interact-core.js';
import { ambigOf } from '../../../components/geo/geotap-core.js';
import { lint } from './tri-testkit.mjs';

/** the longest text of a message: two lines on a 375 phone */
export const short = (m, max = 72) => assert.ok(m.replace(/\[\[|\]\]/g, '').length <= max, `${m.replace(/\[\[|\]\]/g, '').length} letters: ${m}`);
const seen = new Set();
/** mayAsk(line): a place where the chooser "איזה?" is fine (a line ends ON the other one there) */
/** once per drawing: honest in EVERY triangle of it (parts = lists of corners), every text clear, a finger on a line means that line */
export function drawingOk(key, fig, { h, pad, targets = [], parts = [], allow = [], shown = [], from = 0.25, to = 0.75, need = 1, off = 4, mayAsk = () => false }) {
  if (seen.has(key)) return; seen.add(key);
  const L = layout(fig, { H: h, pad });
  assert.deepEqual(L.errors, [], key); assert.deepEqual(textErrors(L), [], key);
  assert.deepEqual(honestyIssues(fig, { allow, shown }), [], key);
  for (const pts of parts) {
    const P = pts.map((n) => fig.points[n]), d = (i, j) => Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]);
    const s = [d(1, 2), d(0, 2), d(0, 1)].sort((x, y) => x - y);
    for (let i = 0; i < 2; i++) assert.ok((s[i + 1] - s[i]) / s[i + 1] >= 0.08 || Math.abs(s[i + 1] - s[i]) < 1e-6, `two sides of ${pts.join('')} look equal: ${key}`);
  }
  assert.deepEqual(tapsClear(fig, targets, { h, pad, from, to, need, off }).filter((x) => !(x.includes('asks between') && mayAsk(x))), [], key);
}
/** one tap step: the shown answer is right, every wrong tap has a clean message that does not name the right part → [[id, message]] */
export function tapStep(props, { rightName } = {}) {
  assert.deepEqual(tapOk(props), []);
  const out = [], ids = [...props.targets.map((t) => t.id), ...(props.none ? ['none'] : [])];
  [props.ask, props.solved, props.hint, props.empty, props.none].filter((x) => typeof x === 'string').forEach((x) => lint(x));
  for (const id of ids) {
    const r = tapCheck([id], props);
    if (r.ok === true) continue;
    const m = r.msg || r.note;
    lint(m); short(m);
    if (rightName) assert.ok(!m.includes(`[[${rightName}]]`), `names the right one: ${m}`);
    out.push([id, m, r]);
  }
  return out;
}
/** how much of the drawing means this part at once, without the chooser: px² */
export function roomOf(L, id, ids, need = 1, step = 3) {
  let n = 0;
  for (let x = 1; x < L.W; x += step) for (let y = 1; y < L.H; y += step) if (tapMeaning(L, [x, y], ids, undefined, ambigOf(need)).pick === id) n++;
  return n * step * step;
}
/** how often a blind rule is right */
export const rate = (cards, f) => Number((cards.filter(f).length / cards.length).toFixed(3));
