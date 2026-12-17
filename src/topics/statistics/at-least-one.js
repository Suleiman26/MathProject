/* "לפחות 6 אחד" (qtypes st-4-1-e), tab "תרגול נוסף" of chapter "4. הסתברות: מאורע משלים ודו-שלבי" (no sub-units).
   Two fair dice, the 36 outcomes as a 6 × 6 table (row = the first die, column = the second). Step 1: tap every cell
   of the event (a cell toggles; a row / column head marks the whole row / column). Step 2: the probability (one
   fraction box, any equal fraction is right). The point: the shared cell(s) are counted once (11, not 12).
   Kinds: ONE "[[k]] לפחות באחת הקוביות" (k = 1..6, 11 cells); GE "[[m]] או יותר לפחות באחת הקוביות" (m = 4 or 5,
   27 / 20 cells). Pure logic, no React. Tests: node --test src/topics/statistics/at-least-one.test.mjs */
import { checkMixed, sameQ } from './num-check.js';
import { frEq } from '../new/chapters/data/util.js';

const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const D = [1, 2, 3, 4, 5, 6];
export const GE_SHARE = 1 / 3;
export const TEXT = {
  title: 'לפחות 6 אחד', label1: 'סמנו את התאים', label2: 'ההסתברות', count: 'סימנתם',
  caption: 'השורה: הקובייה הראשונה. העמודה: הקובייה השנייה.',
};
export const cellKey = (i, j) => `${i},${j}`;

/** the event: does the outcome (i, j) belong to it */
export const inEvent = (it, i, j) => (it.kind === 'one' ? i === it.k || j === it.k : i >= it.m || j >= it.m);
/** the values of one die that count ("the rows / columns of the event") */
export const hits = (it) => (it.kind === 'one' ? [it.k] : D.filter((v) => v >= it.m));

export function make(r = Math.random, key = 'a1') {
  if (r() < GE_SHARE) {
    const m = r() < 0.5 ? 4 : 5;
    return finish({ key, kind: 'ge', m });
  }
  return finish({ key, kind: 'one', k: ri(r, 1, 6) });
}
function finish(it) {
  const h = hits(it).length;
  const target = [];
  for (const i of D) for (const j of D) if (inEvent(it, i, j)) target.push(cellKey(i, j));
  return { ...it, h, line: 6 * h, shared: h * h, count: target.length, target };
}
export function makeDeck(r = Math.random) {
  let n = 0, last = '';
  return () => {
    let it;
    for (let t = 0; t < 20; t++) { it = make(r, `a${n + 1}`); if (sig(it) !== last) break; }
    last = sig(it); n += 1;
    return it;
  };
}
const sig = (it) => (it.kind === 'one' ? `o${it.k}` : `g${it.m}`);

/** the card's title: the idea's name for its own card (k = 6), the same shape for the others */
export const titleOf = (it) => (it.kind === 'one' ? `לפחות ${it.k} אחד` : `לפחות קובייה אחת: ${it.m} או יותר`);
/** the event in words, after "יוצא" */
export const what = (it) => (it.kind === 'one' ? `[[${it.k}]]` : `[[${it.m}]] או יותר`);
export const story = (it) => `מטילים שתי קוביות משחק הוגנות. בטבלה כל [[36]] התוצאות. סמנו את כל התוצאות שבהן יוצא ${what(it)} לפחות באחת הקוביות.`;
const andList = (vs) => vs.map((v) => `[[${v}]]`).join(', ').replace(/, (\[\[\d\]\])$/, ' ו-$1');
const cells = (n) => (n === 1 ? 'תא אחד' : `[[${n}]] תאים`);
const sharedName = (it) => (it.kind === 'one' ? `התא [[${it.k},${it.k}]]` : `[[${it.shared}]] התאים שבהם בשתי הקוביות יוצא ${what(it)}`);

/** step 1: sel = the marked cell keys (a Set or an array) → { ok } or { ok: false, msg } */
export function checkCells(it, sel) {
  const s = new Set(sel);
  const want = new Set(it.target);
  const extra = [...s].filter((c) => !want.has(c)).length;
  const missing = it.target.filter((c) => !s.has(c));
  if (!extra && !missing.length) return { ok: true };
  const sharedOnly = missing.length && missing.every((c) => { const [i, j] = c.split(',').map(Number); return hits(it).includes(i) && hits(it).includes(j); });
  if (!extra && sharedOnly) {
    if (it.kind === 'one') return { ok: false, msg: `חסר התא [[${it.k},${it.k}]]: יש בו [[${it.k}]] בשתי הקוביות, ולכן הוא שייך גם לשורה וגם לעמודה. מסמנים אותו פעם אחת.` };
    return { ok: false, msg: `${missing.length === 1 ? 'חסר תא' : `חסרים ${cells(missing.length)}`} שבהם ${what(it)} יוצא בשתי הקוביות. הם שייכים גם לשורות וגם לעמודות, ומסמנים כל תא פעם אחת.` };
  }
  if (extra) {
    const a = `סימנתם ${extra === 1 ? 'תא אחד שאין בו' : `${cells(extra)} שאין בהם`} ${what(it)} באף קובייה.`;
    return { ok: false, msg: missing.length ? `${a} וחסרים עוד ${cells(missing.length)}.` : a };
  }
  const where = it.kind === 'one' ? `בשורה ובעמודה של [[${it.k}]]` : `בשורות ובעמודות של ${andList(hits(it))}`;
  return { ok: false, msg: `${missing.length === 1 ? 'חסר עוד תא אחד' : `חסרים עוד ${cells(missing.length)}`}. חפשו ${missing.length === 1 ? 'אותו' : 'אותם'} ${where} בטבלה.` };
}

/** "6 + 6 - 1 = 11" (one) / "12 + 12 - 4 = 20" (ge): a row band + a column band − the shared block */
export const incl = (it) => `${it.line} + ${it.line} - ${it.shared} = ${it.count}`;
export function solved1(it) {
  if (it.kind === 'one') return `[[${incl(it)}]] תאים: השורה של [[${it.k}]], העמודה של [[${it.k}]], והתא [[${it.k},${it.k}]] נספר פעם אחת`;
  return `[[${incl(it)}]] תאים: השורות, העמודות, ו-[[${it.shared}]] התאים המשותפים נספרים פעם אחת`;
}
export const ROWS = [{ name: 'ההסתברות', frac: true }];
export function msgFor(it, f) {
  const c = it.count;
  if (sameQ(f, it.line * 2, 36)) return `זה כמו [[{${it.h}|6} + {${it.h}|6}]]: ${sharedName(it)} ${it.kind === 'one' ? 'נספר' : 'נספרים'} פעמיים. בטבלה יש רק [[${c}]] תאים כאלה.`;
  if (sameQ(f, it.h, 6)) return `[[{${it.h}|6}]] היא ההסתברות לקובייה אחת בלבד. כאן יש שתי קוביות: ספרו את התאים שסימנתם.`;
  if (f.d === 36) return `סימנתם [[${c}]] תאים, ובטבלה יש [[36]] תאים בסך הכול.`;
  if (f.n === c) return 'בטבלה יש [[6 * 6 = 36]] תוצאות, וזה המכנה.';
  return 'ההסתברות היא מספר התאים שסימנתם חלקי [[36]], מספר כל התאים.';
}
export const check2 = (it, vals) => checkMixed([[it.count, 36]], vals, (i, f) => msgFor(it, f), ['ההסתברות']);
export const solved2 = (it) => `ההסתברות [[${frEq(it.count, 36)}]]`;
export function lesson(it) {
  const no = 6 - it.h;
  if (it.kind === 'one') return `דרך קצרה: מאורע משלים. בלי אף [[${it.k}]]: [[${no} * ${no} = ${no * no}]] תאים, ולכן נשארים [[36 - ${no * no} = ${it.count}]] תאים.`;
  return `דרך קצרה: מאורע משלים. כששתי הקוביות קטנות מ-[[${it.m}]]: [[${no} * ${no} = ${no * no}]] תאים, ולכן נשארים [[36 - ${no * no} = ${it.count}]] תאים.`;
}
