/* "צובעים תחום" (qtypes ineq-2-2-b "שתי קרניים"), chapter "2. ציר מספרים". An inequality in signs → its range on the line, with
   two ends. Bag of 10:
     OUT  x < -1  או  3 <= x        two parts, 50%    REV  the same with the larger one written first, 20%
     IN   -1 < x <= 3               the middle, 30%  (otherwise "always the two sides" needs no thought)
   Ends −4…4 on the axis −6…6, 2 or more apart; the four pairs of circles come equally often.
   Uses the word "או", which the topic teaches only in chapter 4: OFF in ./more.jsx until Sulaiman says yes.
   Pure logic, no React. Tests: node --test src/topics/inequalities/two-parts.test.mjs */
import { ri, pick, bag, deckOf, firstFixed, COMBOS } from './iq-kit.js';
import { relCond, dblCond, say } from './line-words.js';
import { pair } from '../../components/line/line-core.js';

export const TEXT = {
  title: 'צובעים תחום', label: 'סימון על הציר', ask: 'סמנו על הציר את כל המספרים שמתאימים', or: 'או',
  OUT: 'כשכתוב ״או״, מספיק שמספר מקיים אחד מאי-השוויונות, ולכן צובעים שני חלקים נפרדים',
  IN: 'המספרים שמתאימים נמצאים בין שני הקצוות, ולכן צובעים חלק אחד',
};
export function build(key, kind, lo, cl, ch, hi) {
  const inside = kind === 'IN', out = [relCond(cl ? 'le' : 'lt', lo), relCond(ch ? 'ge' : 'gt', hi)];
  const conds = inside ? [dblCond(lo, cl, ch, hi)] : kind === 'REV' ? out.reverse() : out;
  return { key, kind, lo, hi, conds, lines: conds.map((c) => `[[${c.text}]]`), truth: pair(lo, cl, ch, hi, inside), sig: `${kind}|${lo}|${cl}|${ch}|${hi}` };
}
export function make(r = Math.random, kind = 'OUT', key = 'p1', combo = pick(r, COMBOS)) {
  const lo = ri(r, -4, 2), hi = ri(r, lo + 2, 4);
  return build(key, kind, lo, combo[0] === 'c', combo[1] === 'c', hi);
}
export const FIXED = [(key) => build(key, 'OUT', -1, false, true, 3)];   // his example
export function makeDeck(r = Math.random) {
  const dots = bag(r, COMBOS, [1, 1, 1, 1]);
  return firstFixed(deckOf(r, bag(r, ['OUT', 'IN', 'REV'], [5, 3, 2]), (q, kind, key) => make(q, kind, key, dots()), 'p'), FIXED);
}
export const spec = (it) => ({
  label: TEXT.label, ask: TEXT.ask, min: -6, max: 6, ends: 2, dots: 'pick', parts: 'paint', color: '#7c3aed',
  truth: it.truth, say: (w, val) => say(it.conds, it.kind === 'IN' ? 'and' : 'or', w, val),
});
export const lesson = (it) => (it.kind === 'IN' ? TEXT.IN : TEXT.OUT);
