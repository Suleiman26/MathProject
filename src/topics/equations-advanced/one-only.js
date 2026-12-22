/* "כמה פתרונות יש?" (qtypes ea-5-1-f), chapter "5 — ריבועית עם מכנה", unit "מכנה x"; UI ./OneOnly.jsx.
   px + {c|x} = k → px^2 − kx + c = 0, under the root k² − 4pc. The student looks for k (in the live ea-5-1-a k is given and the equation is
   solved). Step 1: what is taken off k². Step 2: the TWO k with one solution only, ±2√(pc). Step 3: two values of k near the border, none or two
   solutions for each: four answers, 25% each, signs mixed ("k שלילי, אין פתרון" does not pay). The letter is k, not b as on the idea card: b is a
   letter of the formula. pc = 1, 4, 9, 16, 25, 36: 15 equations. "דיסקרימיננטה" is not a word of this topic: "מתחת לשורש".
   Pure logic. Tests: node --test src/topics/equations-advanced/one-only.test.mjs */
import { num } from '../new/core.js';
import { ri, pick, bag, deckOf, slotBoxes, pairBoxes, noStop } from './more-kit.js';

export const TEXT = {
  title: 'כמה פתרונות יש?', head: 'במשוואה הזאת [[k]] הוא מספר שעוד לא נבחר:',
  label1: '1. מתחת לשורש', label2: '2. פתרון אחד בלבד', label3: '3. כמה פתרונות?',
  ask1: 'מה יוצא מתחת לשורש בנוסחת השורשים?',
  ask2: 'לאילו שני ערכים של [[k]] יש למשוואה פתרון אחד בלבד?', whole: 'מחפשים מספרים שלמים', twice: 'את אותו ערך כתבתם פעמיים. יש עוד ערך אחר',
  one: 'פתרון אחד', two: 'שני פתרונות', none: 'אין פתרון',
  lesson: 'המספר שמתחת לשורש קובע. שלילי: אין פתרון, אפס: פתרון אחד, חיובי: שני פתרונות',
};
/** [p, c]: p·c is a square number */
export const PAIRS = [[1, 1], [1, 4], [1, 9], [1, 16], [1, 25], [1, 36], [2, 2], [2, 8], [2, 18], [3, 3], [3, 12], [4, 1], [4, 4], [4, 9], [5, 5]];
const px = (p) => (p === 1 ? '' : p);
export function card(key, p, c, ks) {
  const F = 4 * p * c, B = Math.sqrt(F), root = `${px(p)}x`;
  return { key, p, c, F, B, ks, eq: `${root} + {${c}|x} = k`, quad: `${root}^2 - kx + ${c} = 0`, right: ks.map((k) => (Math.abs(k) < B ? 'N' : 'T')).join(''), sig: `${p}|${c}` };
}
const inside = (r, B) => ri(r, Math.max(1, B - 2), B - 1), outside = (r, B) => ri(r, B + 1, B + 3);
export function make(r, combo, key) {
  const [p, c] = pick(r, PAIRS), B = 2 * Math.sqrt(p * c);
  for (;;) {
    const ks = [...combo].map((z) => (z === 'N' ? inside : outside)(r, B) * pick(r, [1, -1]));
    if (ks[0] !== ks[1]) return card(key, p, c, ks);
  }
}
export const COMBOS = ['NN', 'NT', 'TN', 'TT'];
/** first the equation of the idea card, x + {4|x}, then a bag of the four answers of step 3 */
export function makeDeck(r = Math.random) {
  const deal = deckOf(r, bag(r, COMBOS), make, 'oo');
  let last = null;
  return () => {
    let it = last ? deal() : card('first', 1, 4, [-3, 5]);
    while (last && it.sig === last.sig) it = deal();
    last = it; return it;
  };
}

/* step 1 */
export const line1 = (it) => `כופלים ב-[[x]] ומסדרים: [[${it.quad}]]`;
export const PARTS1 = ['k^2 - ', 'א'];
export function msg1(it, v) {
  if (v === -it.F) return 'המינוס כבר כתוב: בתיבה כותבים מספר חיובי';
  if (v === it.p * it.c && it.F !== 4) return 'שכחתם לכפול ב-[[4]]: מתחת לשורש כתוב [[b^2 - 4ac]]';
  return `מתחת לשורש כתוב [[b^2 - 4ac]], וכאן [[a = ${it.p}]] וגם [[c = ${it.c}]]`;
}
export const check1 = (it, vals) => slotBoxes([it.F], vals, ([v]) => [msg1(it, v)]);
export const solved1 = (it) => `מתחת לשורש יוצא [[k^2 - ${it.F}]]`;

/* step 2: in any order; a wrong k is answered by what IT gives */
export const D = (it, k) => k * k - it.F;
const says = (it, k) => (D(it, k) < 0 ? 'אין פתרון' : 'יש שני פתרונות');
const gives = (it, k) => `כאשר [[k = ${num(k)}]] מתחת לשורש יוצא [[${num(D(it, k))}]], ולכן ${says(it, k)}`;
export const check2 = (it, vals) => noStop(pairBoxes([it.B, -it.B], vals, (i, v) => (!Number.isInteger(v) ? TEXT.whole : Math.abs(v) === it.B ? TEXT.twice : gives(it, v)), ['ערך הראשון', 'ערך השני']));
export const solved2 = (it) => `כאשר [[k = ${it.B}]] או [[k = -${it.B}]] מתחת לשורש יוצא [[0]]`;

/* step 3 */
export const ask3 = ({ ks }) => `כמה פתרונות יש כאשר [[k = ${num(ks[0])}]], וכמה כאשר [[k = ${num(ks[1])}]]?`;
const WORD = { N: TEXT.none, T: TEXT.two };
export const opts3 = ({ ks }) => COMBOS.map((key) => ({ key, text: ks.map((k, i) => `[[k = ${num(k)}]]: ${WORD[key[i]]}`).join('\n') }));
export const why3 = (it) => `בין [[-${it.B}]] ל-[[${it.B}]] יוצא מתחת לשורש מספר שלילי, ולכן אין פתרון. מחוץ לשני המספרים האלה יש שני פתרונות`;
export const wrong3 = (it) => it.ks.map((k) => gives(it, k)).join('. ');
