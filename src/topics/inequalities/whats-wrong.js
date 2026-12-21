/* "מה לא נכון כאן?" (qtypes ineq-2-1-c), chapter "2. ציר מספרים". A ray on the axis and a student's inequality.
   Step 1: what is wrong: the direction, the circle, both, or nothing (Fable MUST: the idea's word "העיגול", never "הקצה",
   which reads as if the number were wrong; the number is always right). Step 2 (not when the answer is right): choose the
   right inequality out of the four; no message of step 1 prints it.
   Bag DIR 2 : END 2 : BOTH 2 : OK 1; the true relation is drawn evenly inside. value −9…9.
   Pure logic, no React. Tests: ./whats-wrong.test.mjs */
import { ri, pick, bag, deckOf, withFixed, RELS, relOpts, relStr, relOf, isLeft, isClosed, num } from './iq-kit.js';

export const TEXT = {
  title: 'מה לא נכון כאן?', head: 'התבוננו בציר ובתשובה שכתבו לו', label1: '1. בודקים את התשובה', ask1: 'מה נכון לומר על התשובה?',
  label2: '2. מתקנים', ask2: 'איזה אי-שוויון מתאים לציר?', lesson: 'בודקים שני דברים בנפרד: לאיזה כיוון הולך הקו הצבוע, והאם העיגול מלא או ריק',
};
export const NAMES = ['דנה', 'יובל', 'נועה', 'עומר', 'מאיה'];
export const KINDS = ['DIR', 'END', 'BOTH', 'OK'];
export const WEIGHTS = [2, 2, 2, 1];
export const OPTS1 = [
  { key: 'DIR', text: 'רק הכיוון שגוי' }, { key: 'END', text: 'רק העיגול שגוי' },
  { key: 'BOTH', text: 'גם הכיוון וגם העיגול שגויים' }, { key: 'OK', text: 'התשובה נכונה' },
];
const dirBad = (k) => k === 'DIR' || k === 'BOTH';
const endBad = (k) => k === 'END' || k === 'BOTH';

function build(key, v, rel, kind, name) {
  const left = isLeft(rel), closed = isClosed(rel);
  const said = relOf(dirBad(kind) ? !left : left, endBad(kind) ? !closed : closed);
  return { key, v, rel, kind, name, left, closed, said, sig: `${v}|${rel}|${kind}` };
}
export const make = (r = Math.random, kind = 'DIR', key = 'd1') => build(key, ri(r, -9, 9), pick(r, RELS), kind, pick(r, NAMES));
export const FIXED = [(key) => build(key, 2, 'le', 'DIR', 'דנה')];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, KINDS, WEIGHTS), make, 'd'), FIXED);

export const given = (it) => `התשובה של ${it.name}: [[${relStr(it.said, it.v)}]]`;
/** lines only about what was misjudged; the right inequality is never printed */
export function wrong1(it, said) {
  const V = `[[${num(it.v)}]]`, ans = `[[${relStr(it.said, it.v)}]]`, out = [];
  const goes = `הקו הצבוע הולך ${it.left ? 'שמאלה' : 'ימינה'}`;
  const side = (left) => `מספרים ${left ? 'משמאל' : 'מימין'} ל-${V}`;
  if (dirBad(it.kind) !== dirBad(said)) {
    out.push(dirBad(it.kind) ? `${goes}, אבל ${ans} מתאר ${side(isLeft(it.said))}` : `הכיוון נכון: ${goes}, וגם ${ans} מתאר ${side(it.left)}`);
  }
  if (endBad(it.kind) !== endBad(said)) {
    const full = it.closed ? 'מלא' : 'ריק', inAns = isClosed(it.said) ? 'כלול' : 'לא כלול';
    out.push(endBad(it.kind) ? `העיגול ${full}, אבל בתשובה המספר ${V} ${inAns}` : `העיגול נכון: הוא ${full}, וגם בתשובה המספר ${V} ${inAns}`);
  }
  return out.join('\n');
}
export const WHY1 = {
  DIR: 'העיגול מתאים לתשובה, והכיוון לא', END: 'הכיוון מתאים לתשובה, והעיגול לא',
  BOTH: 'גם הכיוון וגם העיגול לא מתאימים לתשובה', OK: 'גם הכיוון וגם העיגול מתאימים לתשובה',
};
export const opts2 = (it) => relOpts(it.v);
export function wrong2(it, said) {
  const V = `[[${num(it.v)}]]`, out = [];
  if (isLeft(said) !== it.left) out.push(`הקו הצבוע הולך ${it.left ? 'שמאלה' : 'ימינה'}, אל המספרים ש${it.left ? 'קטנים' : 'גדולים'} מ-${V}`);
  if (isClosed(said) !== it.closed) out.push(it.closed ? `העיגול מלא: גם ${V} שייך לפתרון` : `העיגול ריק: המספר ${V} לא שייך לפתרון`);
  return out.join('\n');
}
export const why2 = (it) => `הקו הולך ${it.left ? 'שמאלה' : 'ימינה'}, והעיגול ${it.closed ? 'מלא' : 'ריק'}`;
