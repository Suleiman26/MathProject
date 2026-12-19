/* "הגינה השתנתה" (qtypes ea-6-3-b), chapter "2 — פירוק לגורמים", unit "מעורב: פירוק לגורמים"; UI ./Garden.jsx.
   A garden with sides x + d and x − d has area x² − d² (d = 0: a square). One side is lengthened by c and the other
   shortened by c, so the sides become x ± d′ and the area changes by d² − d′² (one number, the same for every x).
   Kinds (bag, total 18):
     SQ     6  square, c ∈ 1..9                         → smaller by c²            (Sulaiman's, c = 3)
     APART  2  the LONG side lengthened, d′ = d + c     → smaller by 2cd + c²
     CLOSER 2  the long side shortened, c < d           → larger by d² − (d − c)²
     TOSQ   2  the long side shortened, c = d (a square) → larger by d²
     OVER   1  the long side shortened, d < c < 2d       → larger by d² − (c − d)²
     SWAP   3  the long side shortened, c = 2d           → the same garden turned around: unchanged (no step 2)
     FAR    2  the long side shortened, c > 2d (Fable MUST 2026-12-19) → smaller by c² − 2cd
   Answers: קטן 10/18 = 56%, גדל 5/18 = 28%, לא השתנה 3/18 = 17%. "the long side shortened" has all three outcomes
   (גדל 5 : לא השתנה 3 : קטן 2 of 10), so only the real rule works: compare the difference between the sides before and
   after. "square → קטן" and "the long side lengthened → קטן" are right on 100%: that IS the rule (the difference grows).
   Amounts ≤ 99 and never equal to c. The bound printed is max(d, |d′|) (every side stays positive).
   Pure logic, no React. Tests: node --test src/topics/equations-advanced/garden-area.test.mjs */
import { num, sum } from '../new/core.js';
import { ri, bag, deckOf, withFixed, plus, noStop } from './more-kit.js';
import { checkBoxes } from '../statistics/num-check.js';

export const TEXT = {
  title: 'הגינה השתנתה', label1: '1. השטח', ask1: 'מה קרה לשטח של הגינה?', label2: '2. בכמה?',
  formula: '[[(a + b)(a - b) = a^2 - b^2]]',
};
export const OPTS = [{ key: 'up', text: 'גדל' }, { key: 'down', text: 'קטן' }, { key: 'same', text: 'לא השתנה' }];
export const KINDS = ['SQ', 'APART', 'CLOSER', 'TOSQ', 'OVER', 'SWAP', 'FAR'];
export const WEIGHTS = [6, 2, 2, 2, 1, 3, 2];

/** a length change: 1 → "במטר אחד", else "ב-[[c]] מטרים" (never "ב-1 מטרים") */
export const byM = (c) => (c === 1 ? 'במטר אחד' : `ב-[[${c}]] מטרים`);
const side = (v) => sum([[1, 'x'], [v, '']]); // x + 4, x - 4, x
/** the area as a product of the two sides (x · x → x^2) */
const prod = (s1, s2) => (s1 === 'x' && s2 === 'x' ? 'x^2' : `(${s1})(${s2})`);

function build(kind, d, c, key) {
  const long = kind !== 'APART';              // the rectangle's long side x + d is shortened (APART: lengthened)
  const before = [d, -d];                     // the sides' numbers: x + d, x − d
  const after = kind === 'APART' ? [d + c, -d - c] : [d - c, -d + c];
  const dn = Math.abs(after[0]);              // |d′|
  const delta = d * d - dn * dn;              // area after − area before
  const right = delta > 0 ? 'up' : delta < 0 ? 'down' : 'same';
  const bound = Math.max(d, dn);
  const it = {
    key, kind, d, c, dn, delta, right, amount: Math.abs(delta), bound, sig: `${kind}|${d}|${c}`,
    sidesBefore: before.map(side), sidesAfter: after.map(side), shortened: long,
  };
  it.areaBefore = d === 0 ? 'x^2' : prod(...it.sidesBefore);
  it.areaAfter = prod(...it.sidesAfter);
  it.openBefore = sum([[1, 'x^2'], [-d * d, '']]);
  it.openAfter = sum([[1, 'x^2'], [-dn * dn, '']]);
  if (d === 0) {
    it.story = [`גינה ריבועית שצלעה [[x]] מטרים ([[x]] גדול מ-[[${c}]])`, `צלע אחת הוארכה ${byM(c)} והשנייה קוצרה ${byM(c)}`];
  } else {
    const [lw, ww] = long ? ['קוצר', 'הוארך'] : ['הוארך', 'קוצר'];
    it.story = [
      `גינה מלבנית: אורכה [[${it.sidesBefore[0]}]] מטרים ורוחבה [[${it.sidesBefore[1]}]] מטרים ([[x]] גדול מ-[[${bound}]])`,
      `האורך ${lw} ${byM(c)} והרוחב ${ww} ${byM(c)}`,
    ];
  }
  return it;
}
export function make(r = Math.random, kind = 'SQ', key = 'g1') {
  let d = 0, c;
  for (let t = 0; t < 500; t++) {
    if (kind === 'SQ') { d = 0; c = ri(r, 1, 9); }
    if (kind === 'APART') { d = ri(r, 1, 6); c = ri(r, 1, 9); }
    if (kind === 'CLOSER') { d = ri(r, 2, 6); c = ri(r, 1, d - 1); }
    if (kind === 'TOSQ') { d = ri(r, 2, 9); c = d; }
    if (kind === 'OVER') { d = ri(r, 2, 6); c = ri(r, d + 1, 2 * d - 1); }
    if (kind === 'SWAP') { d = ri(r, 1, 6); c = 2 * d; }
    if (kind === 'FAR') { d = ri(r, 1, 5); c = ri(r, 2 * d + 1, 14); }
    const it = build(kind, d, c, key);
    if (it.amount <= 99 && it.amount !== c) return it; // amount = c (SQ c = 1, OVER 2·3, FAR c = 2d + 1) would let "type the change in the side" win
  }
  return build('SQ', 0, 3, key);
}
export const FIXED = [(key) => build('SQ', 0, 3, key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, KINDS, WEIGHTS), make, 'g'), FIXED); }

/* step 1 (no amount in why / wrong: step 2 asks it) */
export function why(it) {
  if (it.right === 'same') return `האורך והרוחב רק החליפו מקומות: [[${it.areaBefore}]] ו-[[${it.areaAfter}]]`;
  return it.right === 'down' ? 'ההפרש בין הצלעות גדל, ולכן השטח קטן' : 'ההפרש בין הצלעות קטן, ולכן השטח גדל';
}
export const wrong1 = (it) => `כתבו את השטח לפני ואחרי: [[${it.areaBefore}]] ו-[[${it.areaAfter}]], ופתחו בנוסחה ${TEXT.formula}`;

/* step 2 (not on SWAP): the change in square metres */
export const rows2 = [{ name: 'השינוי', unit: 'מ״ר' }];
export function msg2(it, v) {
  const { c, d, dn, amount } = it;
  const is = (x) => v === x && x !== amount;
  if (!Number.isInteger(v) || v <= 0) return 'כתבו בכמה מ״ר השטח השתנה: מספר שלם, גדול מ-[[0]]';
  if (is(c)) return `[[${c}]] הוא השינוי בצלע במטרים. השטח משתנה במ״ר: חשבו את שני השטחים`;
  if (d > 0 && dn > 0 && is(dn * dn)) return 'זה המספר שמחסרים מ-[[x^2]] בשטח החדש. גם בשטח הקודם מחסרים מספר';
  if (is(d * d + dn * dn)) return 'מחסרים את השטחים, לא מחברים';
  if ([2 * c, 2 * d, 2 * dn].filter((x) => x > 0).some(is)) return `בנוסחה ${TEXT.formula} המספר מופיע בריבוע`;
  return 'כשמחסרים את השטחים, [[x^2]] מתבטל ונשאר מספר';
}
export const check2 = (it, vals) => noStop(checkBoxes([it.amount], plus(vals), (i, v) => msg2(it, v), ['שינוי בשטח']));
export const solved2 = (it) => `השטח ${it.right === 'up' ? 'גדל' : 'קטן'} ב-[[${num(it.amount)}]] מ״ר`;
export function lesson(it) {
  if (it.right === 'same') return `האורך והרוחב החליפו מקומות, והשטח לא השתנה: [[${it.openBefore}]]`;
  const word = it.right === 'up' ? 'גדל' : 'קטן';
  const bf = it.d === 0 ? '[[x^2]]' : `[[${it.areaBefore} = ${it.openBefore}]]`;
  const af = it.dn === 0 ? `[[${it.areaAfter}]]` : `[[${it.areaAfter} = ${it.openAfter}]]`;
  return `לפני: ${bf}, ואחרי: ${af}, ולכן השטח ${word} ב-[[${num(it.amount)}]] מ״ר לכל [[x]]`;
}
