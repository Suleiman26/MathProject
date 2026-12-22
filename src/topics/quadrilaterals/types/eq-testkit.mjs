/* Test helpers of the five "equation" types (batch E1; not shipped to the page). Kit: ./eq-kit.js */
import assert from 'node:assert/strict';
import { ev, widthOf } from '../../equations-advanced/more-testkit.mjs';
import { parseEquation, checkGoal } from '../../../components/eqbox/eq-core.js';
import { textOk } from './qd-testkit.mjs';

/** "2x − 15" as it stands in the drawing, at x */
export const valueOf = (s, x) => ev(String(s).replace(/−/g, '-').replace('°', ''), x);
const plain = (eq) => eq.replace(/\{(.*)\|(.*)\}/, '(($1)/($2))');
export const holds = (eq, x) => { const [l, r] = plain(eq).split('='); return Math.abs(ev(l, x) - ev(r, x)) < 1e-9; };
/** four different options, only the right one is true for the x of the drawing, it opens in the tool, its messages are clean and never name an equation */
export function optionsOk(c, x) {
  const { opts, right, msg } = c.pick;
  assert.equal(opts.length, 4); assert.equal(new Set(opts).size, 4);
  assert.deepEqual(opts.filter((e) => holds(e, x)), [right], `${opts} at ${x}`);
  for (const e of opts) {
    assert.ok(widthOf(e.replace(/\{(.*)\|(.*)\}/, '$1')) <= 18, `wide ${e}`);
    if (e === right) continue;
    const t = msg(e); textOk(t); assert.ok(!t.includes('='), `names an equation: ${t}`); assert.ok(!new RegExp(`\\b${x}\\b`).test(t) || [180, 360].includes(x) || e.includes(String(x)), `names x: ${t}`);
  }
  const q = parseEquation(c.equation); assert.ok(q.ok, c.equation); assert.ok(!checkGoal(q.eq), `solved from the start: ${c.equation}`);
  textOk(c.solved, ...(c.hint ? [c.hint] : []), ...(c.ask ? [c.ask] : []));
}
/** the line over the boxes of step 2 says exactly what the drawing says: "∢A = 2x + 30" for each written angle (or side) */
export function knownOk(c, shown, idOf) {
  textOk(c.known.map((s) => `[[${s}]]`));
  assert.deepEqual(c.known.map((s) => s.split(' = ')).map(([n, e]) => [idOf(n.replace('∢', '')), e.replace('-', '−')]).sort(), Object.entries(shown).filter(([, v]) => v !== '?').sort());
}
const nums = (e) => (e.match(/\d+/g) || []).map(Number), parts = (e) => e.match(/\d+|x|[+\-=(){|]/g) || [];
/** what a student gets who never looks at the drawing: { strategy: share right } (a tie = a throw) */
export function blind(cards) {
  const score = {
    first: (e, o) => -o.indexOf(e), last: (e, o) => o.indexOf(e),
    longest: (e) => e.length, shortest: (e) => -e.length,
    'biggest numbers': (e) => nums(e).reduce((s, v) => s + v, 0), 'smallest numbers': (e) => -nums(e).reduce((s, v) => s + v, 0),
    'biggest left side': (e) => nums(e.split('=')[0]).reduce((s, v) => s + v, 0), 'smallest left side': (e) => -nums(e.split('=')[0]).reduce((s, v) => s + v, 0),
    'most like the others': (e, o) => parts(e).reduce((s, t) => s + o.filter((y) => y !== e && parts(y).includes(t)).length, 0) / parts(e).length,
    'least like the others': (e, o) => -parts(e).reduce((s, t) => s + o.filter((y) => y !== e && parts(y).includes(t)).length, 0) / parts(e).length,
    'most parts': (e) => parts(e).length, 'fewest parts': (e) => -parts(e).length,
  };
  const out = {};
  for (const [n, f] of Object.entries(score)) {
    out[n] = cards.reduce((s, c) => { const v = c.pick.opts.map((e) => f(e, c.pick.opts)), top = Math.max(...v), best = c.pick.opts.filter((_, i) => Math.abs(v[i] - top) < 1e-9); return s + (best.includes(c.pick.right) ? 1 / best.length : 0); }, 0) / cards.length;
  }
  return out;
}
/** the right option stands in every place, and no blind way is worth more than max */
export function blindOk(cards, max = 0.52) {
  const b = blind(cards), at = [0, 0, 0, 0];
  for (const c of cards) at[c.pick.opts.indexOf(c.pick.right)] += 1 / cards.length;
  for (const a of at) assert.ok(Math.abs(a - 0.25) < 0.04, String(at));
  if (process.env.BLIND) console.log(Object.entries(b).map(([k, v]) => `${k} ${Math.round(v * 100)}%`).join(', '));
  for (const [k, v] of Object.entries(b)) assert.ok(v <= max, `${k}: ${v}`);
}
