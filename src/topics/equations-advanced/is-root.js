/* "פתרון או לא?" (qtypes ea-5-3-c), chapter "5 — ריבועית עם מכנה", unit "שני שברים"; UI ./IsRoot.jsx.
   {a|x} + {b|x + q} = c with two whole roots (|r| ≤ 12), both fractions whole at each root: a, b ∈ ±1..12, q ∈ ±1..5,
   c ∈ ±1..6 (736 cards). Four numbers, one tap each: a solution / not a solution / must not be substituted.
   (The idea said "tick the solutions"; the plan made it four one-tap questions, so every number gets its own reason.)
   Mix (bag 2 : 1 : 1): S2F1N1 / S1F1N2 / S1F2N1, shuffled: the fourth is not found by elimination.
   "Not" = one −root when it can be, the rest numbers near; its fractions have denominators ≤ 6; never a root, 0 or −q.
   His own card {6|x} + {6|x + 3} = 3 with 3, −2, −3, 6 is dealt once among the first 8.
   Shortcuts (test): always "solution" 37.5%, always "not" / "forbidden" 31%.
   Pure logic. Tests: node --test src/topics/equations-advanced/is-root.test.mjs */
import { num, reduce } from '../new/core.js';
import { pick, shuffle, bag, deckOf, withFixed, par, sumQ, ratStr, fracTerm, lin } from './more-kit.js';

export const TEXT = {
  title: 'פתרון או לא?', head: 'בודקים כל מספר בהצבה במשוואה',
  labels: ['1. מספר ראשון', '2. מספר שני', '3. מספר שלישי', '4. מספר רביעי'],
};
export const OPTS = [{ key: 'S', text: 'פתרון' }, { key: 'N', text: 'לא פתרון' }, { key: 'F', text: 'אסור להציב' }];
export const MIXES = ['SSFN', 'SFNN', 'SFFN'];

function list() {
  const out = [];
  for (let a = -12; a <= 12; a++) for (let b = -12; b <= 12; b++) for (let q = -5; q <= 5; q++) for (let c = -6; c <= 6; c++) {
    if (!a || !b || !q || !c) continue;
    const roots = [];
    for (let x = -12; x <= 12; x++) if (x && x !== -q && a % x === 0 && b % (x + q) === 0 && a / x + b / (x + q) === c) roots.push(x);
    if (roots.length === 2) out.push({ a, b, q, c, roots });
  }
  return out;
}
let all = null;
export const cardsAll = () => { if (!all) all = list(); return all; };

/** may v be a "not a solution" number of this card? */
export function okNot({ a, b, q, c, roots }, v) {
  if (v === 0 || v === -q || roots.includes(v) || Math.abs(v) > 12) return false;
  if (reduce(a, v)[1] > 6 || reduce(b, v + q)[1] > 6) return false;
  const [n, d] = sumQ([[a, v], [b, v + q]]);
  return n !== c * d;
}
function build(it, nums, key) {
  const { a, b, q, c, roots } = it;
  return {
    key, a, b, q, c, roots, nums, sig: `${a}|${b}|${q}|${c}`,
    eq: `${fracTerm(a, 'x', true)} ${fracTerm(b, lin(q))} = ${num(c)}`,
  };
}
export function make(r = Math.random, mix = 'SSFN', key = 'q1') {
  for (let t = 0; t < 400; t++) {
    const it = pick(r, cardsAll()), nN = [...mix].filter((k) => k === 'N').length, nF = [...mix].filter((k) => k === 'F').length, nS = 4 - nN - nF;
    const minus = shuffle(r, it.roots.map((v) => -v).filter((v) => okNot(it, v)));
    const near = shuffle(r, [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6].filter((v) => okNot(it, v) && !minus.includes(v)));
    const N = [...minus.slice(0, 1), ...near].slice(0, nN);   // at most one: a ± pair would answer two taps with one substitution
    if (N.length < nN) continue;
    const F = shuffle(r, [0, -it.q]).slice(0, nF), S = shuffle(r, it.roots).slice(0, nS);
    return build(it, shuffle(r, [...S, ...F, ...N]), key);
  }
  return FIXED[0](key);
}
export const FIXED = [(key) => build({ a: 6, b: 6, q: 3, c: 3, roots: [-2, 3] }, [3, -2, -3, 6], key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, MIXES, [2, 1, 1]), make, 'q'), FIXED); }

export const ask = (v) => `האם [[x = ${num(v)}]] הוא פתרון של המשוואה?`;
export const right = (it, v) => (v === 0 || v === -it.q ? 'F' : it.roots.includes(v) ? 'S' : 'N');
export function reason(it, v) {
  const { a, b, q, c } = it, k = right(it, v);
  if (k === 'F') return `המכנה [[${v === 0 ? 'x' : lin(q)}]] שווה [[0]] בהצבה הזו`;
  if (k === 'S') return `[[${num(a / v)} ${b < 0 ? '-' : '+'} ${par(Math.abs(b) / (v + q))} = ${num(c)}]], ולכן זה פתרון`;
  const [n, d] = sumQ([[a, v], [b, v + q]]);
  return `באגף שמאל מתקבל [[${ratStr(n, d)}]], לא [[${num(c)}]]`;
}
export const lesson = (it) => `הפתרונות הם [[x = ${num(it.roots[0])}]] וגם [[x = ${num(it.roots[1])}]], ואסור להציב [[0]] או [[${num(-it.q)}]], כי הם מאפסים מכנה`;
