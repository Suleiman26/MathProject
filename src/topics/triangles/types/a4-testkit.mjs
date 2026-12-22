/* Shared by the tests of batch A4: the truth is read back from the texts only (the expressions, the numbers), never from the card's own fields. */
import assert from 'node:assert/strict';
import { parseEquation } from '../../../components/eqbox/eq-core.js';
import { lint, places, strip } from './a4-testkit-base.mjs';

export * from './a4-testkit-base.mjs';
/** the value of "3(2x + 9)", "x + x - 8", "12" at x */
export function at(s, x) {
  const js = s.replace(/−/g, '-').replace(/(\d)(?=[x(])/g, '$1*').replace(/x/g, `(${x})`);
  assert.match(js, /^[\d+\-*(). ]+$/, s);
  return Function(`return ${js}`)();
}
/** the one x that solves a linear equation */
export function root(eq) {
  const [l, r] = eq.split(' = '), f = (x) => at(l, x) - at(r, x), b = f(0), k = f(1) - b;
  return k ? -b / k : null;
}
/** the four options: one right, the EqBox takes it, x comes out, every wrong one has another root, its own true-looking text, one line on a phone */
export function pickRules(c, x) {
  const { opts, right, msg } = c.pick;
  assert.equal(opts.length, 4); assert.equal(new Set(opts).size, 4); assert.equal(opts.filter((o) => o === right).length, 1); assert.equal(c.equation, right);
  assert.ok(Math.abs(root(right) - x) < 1e-9, `${right} → ${root(right)}, not ${x}`); assert.equal(c.x, x);
  assert.ok(parseEquation(right).ok, right);
  for (const o of opts) {
    assert.ok(o.length <= 18, o); lint(`[[${o}]]`);
    if (o === right) continue;
    const z = root(o); assert.ok(z === null || Math.abs(z - x) > 1e-9, `${o} is also solved by ${x}`);
    lint(msg(o)); assert.ok(!strip(msg(o)).includes(right), 'the message gives the right equation');
  }
}
/** what taps win without reading: the place, the longest / shortest, with a minus, the biggest / smallest first number, the one most like the others */
export function blindPick(what, cards, max = 0.5) {
  places(cards, (c) => c.pick.opts.indexOf(c.pick.right), 4, 0.03);
  const by = (f) => (c) => { const v = c.pick.opts.map(f), m = Math.max(...v), w = c.pick.opts.filter((o, i) => v[i] === m); return w.includes(c.pick.right) ? 1 / w.length : 0; };
  const first = (o) => +(o.match(/^\d+/) || [1])[0], bits = (o) => o.split(/ = |(?<=x) |(?<=\)) /);
  const rules = { longest: (o) => o.length, shortest: (o) => -o.length, plus: (o) => (o.includes('-') ? 0 : 1), minus: (o) => (o.includes('-') ? 1 : 0), 'big first': first, 'small first': (o) => -first(o), brackets: (o) => (o.includes('(') ? 1 : 0), 'big last': (o) => +(o.match(/\d+$/) || [0])[0], 'small last': (o) => -(o.match(/\d+$/) || [0])[0] };
  const out = Object.entries(rules).map(([k, f]) => [k, cards.reduce((s, c) => s + by(f)(c), 0) / cards.length]);
  const alike = (c) => { const sc = c.pick.opts.map((o, i) => c.pick.opts.reduce((s, q, j) => s + (i === j ? 0 : bits(o).filter((b) => bits(q).includes(b)).length), 0)), m = Math.max(...sc), w = c.pick.opts.filter((o, i) => sc[i] === m); return w.includes(c.pick.right) ? 1 / w.length : 0; };
  out.push(['most alike', cards.reduce((s, c) => s + alike(c), 0) / cards.length]);
  console.log(`blind ${what} equation: ${out.map(([k, v]) => `${k} ${(100 * v).toFixed(0)}%`).join(' · ')}`);
  for (const [k, v] of out) assert.ok(v <= max, `${what}: "${k}" wins ${v.toFixed(2)}`);
}
