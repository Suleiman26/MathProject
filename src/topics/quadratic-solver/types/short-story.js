/* "סיפור קצר" (qtypes qs-3-1-c), chapter "3. בידוד x²"; UI ./ShortStory.jsx.
   A short story → an equation with x^2 only: step 1 x^2, step 2 how many numbers fit the story (choice), step 3 the
   answer(s). Kinds (bag 12):
     length, one answer: SHAPES 2 (k identical squares), POOL 1 (a square garden, a pool dug in it), PATH 1 (a square
     yard and a path), RECT 1 (the length is k times the width);
     a number: ANY 6 (both solutions count), POS 1 ("a positive number", one answer).
   Equations: MUL k·x^2 = N, SUB x^2 − c = N, ADD x^2 + c = N. t (the positive root) ∈ 2..9.
   Sulaiman's own card (3 rugs, 48) is dealt once among the first 8.
   Shortcuts: step 2 blind 50%; "a length → one answer" is the rule itself.
   Pure logic, no React. Tests: short-story.test.mjs */
import { num, bag, deckOf, withFixed, ri, pick, plus, noStop, checkBoxes, readNum, pairBoxes, slip, isFar, FAR, TWICE, NAMES2, MOVE_SIGN, X2 } from './qs-kit.js';

export const TEXT = {
  title: 'סיפור קצר', label1: '1. הריבוע', intro1: 'כתבו משוואה לפי הסיפור, ומצאו את [[x^2]]',
  label2: '2. כמה תשובות?', ask2: 'כמה מספרים מתאימים לסיפור?', label3: '3. התשובה',
  whole1: 'מחפשים מספר שלם',
};
export const OPTS2 = [{ key: 1, text: 'תשובה אחת' }, { key: 2, text: 'שתי תשובות' }];

const RUGS = { 2: 'שני שטיחים ריבועיים זהים', 3: 'שלושה שטיחים ריבועיים זהים', 4: 'ארבעה שטיחים ריבועיים זהים', 5: 'חמישה שטיחים ריבועיים זהים' };
const BEDS = { 2: 'שתי ערוגות ריבועיות זהות', 3: 'שלוש ערוגות ריבועיות זהות', 4: 'ארבע ערוגות ריבועיות זהות', 5: 'חמש ערוגות ריבועיות זהות' };
const M = 'מטרים', CM = 'ס״מ';

/* tale: text, mark; total: the message for the equation's right side typed as x^2; side: for t typed as x^2 */
function build(kind, op, t, n, theme, key) {
  const sq = t * t, N = op === 'MUL' ? n * sq : op === 'SUB' ? sq - n : sq + n;
  const eq = op === 'MUL' ? `${n}x^2 = ${N}` : `x^2 ${op === 'SUB' ? '-' : '+'} ${n} = ${N}`;
  const len = ['SHAPES', 'POOL', 'PATH', 'RECT'].includes(kind);
  const it = { key, kind, op, t, n, sq, N, eq, len, two: kind === 'ANY', sig: `${kind}|${theme}|${op}|${t}|${n}`, unit: '' };
  if (kind === 'SHAPES') {
    const bed = theme === 'BEDS';
    return { ...it, unit: M,
      text: `${(bed ? BEDS : RUGS)[n]} מכס${bed ? 'ות' : 'ים'} יחד [[${N}]] מ״ר. מה אורך הצלע של ${bed ? 'ערוגה אחת' : 'שטיח אחד'}?`,
      mark: `נסמן ב-[[x]] את אורך הצלע של ${bed ? 'ערוגה אחת' : 'שטיח אחד'}`,
      total: `זה השטח של כל ה${bed ? 'ערוגות' : 'שטיחים'} יחד`, side: `[[x^2]] הוא השטח של ${bed ? 'ערוגה אחת' : 'שטיח אחד'}, לא הצלע`, ans: 'אורך הצלע הוא' };
  }
  if (kind === 'POOL') return { ...it, unit: M,
    text: `בגינה ריבועית חפרו בריכה ששטחה [[${n}]] מ״ר, ונשאר דשא ששטחו [[${N}]] מ״ר. מה אורך הצלע של הגינה?`,
    mark: 'נסמן ב-[[x]] את אורך הצלע של הגינה', total: 'זה רק השטח של הדשא, בלי הבריכה', side: '[[x^2]] הוא השטח של הגינה, לא הצלע', ans: 'אורך הצלע הוא' };
  if (kind === 'PATH') return { ...it, unit: M,
    text: `לחצר ריבועית יש שביל כניסה ששטחו [[${n}]] מ״ר. השטח של החצר ושל השביל יחד הוא [[${N}]] מ״ר. מה אורך הצלע של החצר?`,
    mark: 'נסמן ב-[[x]] את אורך הצלע של החצר', total: 'זה השטח של החצר ושל השביל יחד', side: '[[x^2]] הוא השטח של החצר, לא הצלע', ans: 'אורך הצלע הוא' };
  if (kind === 'RECT') return { ...it, unit: CM,
    text: `האורך של מלבן גדול פי [[${n}]] מהרוחב שלו, ושטח המלבן הוא [[${N}]] סמ״ר. מה רוחב המלבן?`,
    mark: 'נסמן ב-[[x]] את רוחב המלבן', total: `זה שטח המלבן, כלומר [[${n}x^2]]`, side: '[[x^2]] הוא הריבוע של הרוחב, לא הרוחב', ans: 'רוחב המלבן הוא' };
  const what = op === 'MUL' ? `כופלים את הריבוע שלו ב-[[${n}]]` : op === 'SUB' ? `מחסרים [[${n}]] מהריבוע שלו` : `מוסיפים [[${n}]] לריבוע שלו`;
  return { ...it, text: `מחפשים ${kind === 'POS' ? 'מספר חיובי' : 'מספר'}: ${what} ומקבלים [[${N}]]`, mark: 'מה יכול להיות המספר? נסמן אותו ב-[[x]]',
    total: `זו התוצאה אחרי ה${op === 'MUL' ? 'כפל' : op === 'SUB' ? 'חיסור' : 'חיבור'}, לא הריבוע`, side: '[[x^2]] הוא הריבוע של המספר, לא המספר', ans: '' };
}
export function make(r = Math.random, kind = 'ANY', key = 's1') {
  for (let g = 0; g < 400; g++) {
    if (kind === 'SHAPES') { const theme = pick(r, ['RUGS', 'BEDS']); return build(kind, 'MUL', ri(r, 2, theme === 'RUGS' ? 5 : 9), ri(r, 2, 5), theme, key); }
    if (kind === 'RECT') return build(kind, 'MUL', ri(r, 2, 9), ri(r, 2, 5), '', key);
    if (kind === 'POOL') { const t = ri(r, 5, 9); return build(kind, 'SUB', t, ri(r, 5, Math.floor(t * t / 2)), '', key); }
    if (kind === 'PATH') return build(kind, 'ADD', ri(r, 4, 9), ri(r, 5, 20), '', key);
    const op = pick(r, ['MUL', 'MUL', 'SUB', 'ADD']), t = ri(r, 2, 9);
    if (op === 'MUL') return build(kind, op, t, ri(r, 2, 5), '', key);
    const n = ri(r, 2, 20);
    if (op === 'SUB' && n >= t * t) continue;
    return build(kind, op, t, n, '', key);
  }
  return FIXED[0](key);
}
export const FIXED = [(key) => build('SHAPES', 'MUL', 4, 3, 'RUGS', key)];
export function makeDeck(r = Math.random) {
  return withFixed(r, deckOf(r, bag(r, ['SHAPES', 'POOL', 'PATH', 'RECT', 'ANY', 'POS'], [2, 1, 1, 1, 6, 1]), make, 's'), FIXED);
}

/* step 1: x² */
export const rows1 = [{ name: 'x² =' }];
export function msg1(it, v) {
  const { op, n, N, sq, t } = it;
  return slip([
    [N, it.total], [t, it.side],
    ...(op === 'SUB' ? [[N - n, MOVE_SIGN]] : op === 'ADD' ? [[N + n, MOVE_SIGN]] : [[n * N, `הפעולה ההפוכה לכפל ב-[[${n}]] היא חילוק`]]),
  ].filter(([x]) => x !== sq), v, `המשוואה היא [[${it.eq}]]`);
}
export function check1(it, vals) {
  const vs = plus(vals), res = checkBoxes([it.sq], vs, () => '', ['תיבה']);
  if (!res.ok || res.ok[0]) return noStop(res);
  return { ok: res.ok, msgs: [msg1(it, readNum(vs[0]))] };
}
export const solved1 = (it) => `המשוואה [[${it.eq}]], ולכן [[x^2 = ${it.sq}]]`;

/* step 2 */
export const right2 = (it) => (it.two ? 2 : 1);
export function why2(it) {
  if (it.len) return 'אורך הוא מספר חיובי, ולכן הפתרון השלילי נפסל';
  return it.two ? 'גם לריבוע של מספר שלילי יש ערך חיובי, והשאלה לא מבקשת מספר חיובי' : 'השאלה מבקשת מספר חיובי, ולכן הפתרון השלילי נפסל';
}

/* step 3 */
export const rows3 = (it) => (it.two ? X2 : [{ name: 'x =', unit: it.unit }]);
export function msg3(it, v, nums) {
  if (it.two && Math.abs(v) === it.t && nums.filter((x) => x === v).length > 1) return TWICE;
  if (!it.two && v < 0) return it.len ? 'אורך הוא מספר חיובי' : 'השאלה מבקשת מספר חיובי';
  if (!Number.isInteger(v)) return TEXT.whole1;
  if (isFar(v)) return FAR;
  if (v === it.sq) return 'זה הריבוע, ומחפשים את המספר שבריבוע';
  return `הריבוע של [[${num(v)}]] הוא [[${v * v}]], לא [[${it.sq}]]`;
}
export function check3(it, vals) {
  if (it.two) return noStop(pairBoxes([it.t, -it.t], vals, (i, v, nums) => msg3(it, v, nums), NAMES2));
  const vs = plus(vals), res = checkBoxes([it.t], vs, () => '', ['תשובה']);
  if (!res.ok || res.ok[0]) return noStop(res);
  return { ok: res.ok, msgs: [msg3(it, readNum(vs[0]), [])] };
}
export const solved3 = (it) => (it.two ? `[[x = ${it.t}]] או [[x = -${it.t}]]` : it.len ? `${it.ans} [[${it.t}]] ${it.unit}` : `[[x = ${it.t}]]`);
export const lesson = (it) => (it.two
  ? `[[${it.t}^2 = ${it.sq}]] וגם [[(-${it.t})^2 = ${it.sq}]], ושני המספרים מתאימים לסיפור`
  : `למשוואה יש גם פתרון שלילי, [[-${it.t}]], והוא נפסל, כי ${it.len ? 'אורך הוא' : 'השאלה מבקשת'} מספר חיובי`);
