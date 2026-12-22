/* The step "which sign?" after dividing, shared by ineq-1-1-a (AllSteps) and ineq-3-1-a (TwoTogether): the four options are
   relOpts(n) (./iq-kit.js), and the two things that can go wrong are the direction and "is n itself a solution".
   it = { neg: the last division was by a negative number, op: the sign before that division, n }. Pure logic, no React.
   Tests: in the two types' own files. */
import { FLIP, isLeft, isClosed, relOf, relStr, num } from './iq-kit.js';

export const NEG = 'חילקנו במספר שלילי, ולכן הסימן מתהפך', POS = 'חילקנו במספר חיובי, ולכן הסימן נשאר';
/** ax op c, divided by a → lt | le | gt | ge */
export const relAfter = (op, neg) => { const o = neg ? FLIP[op] : op; return relOf(o[0] === '<', o.length === 2); };
export function signWrong({ neg, op, n }, said) {
  const rel = relAfter(op, neg), out = [];
  if (isLeft(said) !== isLeft(rel)) out.push(neg ? NEG : POS);
  if (isClosed(said) !== isClosed(rel)) {
    out.push(isClosed(rel) ? `כש-[[x = ${num(n)}]] שני האגפים שווים, והסימן כולל שוויון: גם [[${num(n)}]] פתרון`
      : `כש-[[x = ${num(n)}]] שני האגפים שווים, והסימן לא כולל שוויון: [[${num(n)}]] לא פתרון`);
  }
  return out.join('\n');
}
/** why the right one is right; an answer written "5 < x" is also read as "x > 5" */
export function signWhy({ neg, op, n }) {
  const rel = relAfter(op, neg), s = neg ? NEG : POS;
  return isLeft(rel) ? s : `${s}. את [[x ${isClosed(rel) ? '>=' : '>'} ${num(n)}]] כותבים גם [[${relStr(rel, n)}]]`;
}
