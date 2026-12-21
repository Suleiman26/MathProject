/* "ממילים לסימן" (qtypes ineq-2-1-b), chapter "2. ציר מספרים". One number n (1…20) and two sentences about x; for each one
   choose its inequality out of the same four (relOpts: < ≤ on either side).
   Fable review: n only 1…20 ("קטן מ-−5" shows two dashes in a row); a bare number is only "גדול מ-" / "קטן מ-" for the
   strict relations, so "יותר" / "פחות" stand only in sentences that INCLUDE the number (או יותר, לא פחות מ-, …).
   Pairs (bag of 20, symmetric): each step ge 30%, le 30%, gt 20%, lt 20%; in 20% both sentences mean the same (two different
   phrases), so step 1's answer cannot be crossed out in step 2.
   Pure logic, no React. Tests: ./words-sign.test.mjs */
import { ri, pick, bag, deckOf, withFixed, relOpts, relStr, isLeft, isClosed } from './iq-kit.js';

export const TEXT = {
  title: 'ממילים לסימן', head: 'בכל שלב בחרו את אי-השוויון שמתאים למשפט', labels: ['1. המשפט הראשון', '2. המשפט השני'],
  lesson: '״לפחות״ ו״לא פחות מ״: המספר עצמו או יותר ממנו. ״לכל היותר״ ו״לא יותר מ״: המספר עצמו או פחות ממנו',
};
export const PHRASES = {
  ge: [(n) => `הוא לפחות [[${n}]]`, (n) => `הוא לא פחות מ-[[${n}]]`, (n) => `הוא [[${n}]] או יותר`],
  gt: [(n) => `גדול מ-[[${n}]]`],
  le: [(n) => `הוא לכל היותר [[${n}]]`, (n) => `הוא לא יותר מ-[[${n}]]`, (n) => `הוא [[${n}]] או פחות`],
  lt: [(n) => `קטן מ-[[${n}]]`],
};
const PAIRS = [['ge-ge', 2], ['le-le', 2], ['ge-le', 2], ['le-ge', 2], ['ge-gt', 1], ['gt-ge', 1], ['ge-lt', 1], ['lt-ge', 1],
  ['le-gt', 1], ['gt-le', 1], ['le-lt', 1], ['lt-le', 1], ['gt-lt', 2], ['lt-gt', 2]];

/* the "… או יותר" / "… או פחות" sentence says its sign almost word for word: 1 of 5, the other two 2 of 5 each */
const which = (rel) => (PHRASES[rel].length > 1 ? [0, 0, 1, 1, 2] : [0]);
function build(key, n, two) {          // two: [[rel, phrase index], …]
  return { key, n, two: two.map(([rel, i]) => ({ rel, i, text: `המספר [[x]] ${PHRASES[rel][i](n)}` })), sig: `${n}|${two.join('|')}` };
}
export function make(r = Math.random, kind = 'ge-le', key = 'w1') {
  const [a, b] = kind.split('-');
  const i = pick(r, which(a));
  const j = pick(r, which(b).filter((k) => a !== b || k !== i));
  return build(key, ri(r, 1, 20), [[a, i], [b, j]]);
}
export const FIXED = [
  (key) => build(key, 18, [['ge', 0], ['le', 1]]),
  (key) => build(key, 5, [['lt', 0], ['ge', 1]]),
  (key) => build(key, 3, [['le', 1], ['le', 0]]),
];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, PAIRS.map((p) => p[0]), PAIRS.map((p) => p[1])), make, 'w'), FIXED);

export const opts = (it) => relOpts(it.n);
export function wrong(it, k, said) {
  const { n } = it, { rel } = it.two[k];
  if (isLeft(rel) !== isLeft(said)) {
    const t = isLeft(rel) ? n - 2 : n + 2;     // fits the sentence, not the chosen inequality
    return `[[${t}]] מתאים למשפט, אבל לא מקיים את [[${relStr(said, n)}]]`;
  }
  return isClosed(rel) ? `גם [[${n}]] עצמו מתאים למשפט` : `[[${n}]] עצמו לא מתאים למשפט`;
}
export function why(it, k) {
  const { rel } = it.two[k];
  return `כל המספרים ש${isLeft(rel) ? 'קטנים' : 'גדולים'} מ-[[${it.n}]], ${isClosed(rel) ? 'וגם' : 'בלי'} [[${it.n}]] עצמו`;
}

