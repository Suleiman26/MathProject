/* A number step (./more-ui.jsx NumStep) in which the same wrong answer again is not a new try: it gets a yellow note with the same
   message, no new red line, and so no second row in the statistics. Use: check: (v) => onceCheck(it, 'side', v, (x) => check2(it, x)).
   it = the card (one object for as long as the card is on the screen), step = the step's own name. Pure logic, no React.
   Tests: node --test src/topics/statistics/once-check.test.mjs */
import { readNum } from './num-check.js';

export const SEEN = 'כבר בדקתם את התשובה הזאת';
const cards = new WeakMap();
const one = (v) => readNum(v) ?? String(v ?? '').trim();
const keyOf = (vals) => vals.map((v) => (Array.isArray(v) ? v.map(one).join('/') : one(v))).join('|');   // a fraction row is [n, d]

export function onceCheck(it, step, vals, check) {
  const r = check(vals);
  if (!r.ok || r.ok.every(Boolean)) return r;
  if (!cards.has(it)) cards.set(it, new Set());
  const seen = cards.get(it), key = `${step}:${keyOf(vals)}`;
  if (seen.has(key)) return { missing: [r.ok.indexOf(false)], note: r.msgs && r.msgs[0] ? `${SEEN}. ${r.msgs[0]}` : SEEN };
  seen.add(key);
  return r;
}
