/* qtype tri-2-1-c "כל האפשרויות": one angle of an isosceles triangle, without saying which → every value another angle can have.
   g on top → (180 − g) / 2; g at the base → g and 180 − 2g. From 90° up only the first case exists.
   60° is never dealt: such a triangle is equilateral, and whether that counts as isosceles is an open question. */
import { bag, deckOf, pick } from '../../equations-advanced/more-kit.js';
import { checkSet, readValue } from '../../../components/geo/steps-core.js';
import { deg, notAngle } from './iso.js';
import { r2, triFig } from './a2-kit.js';

export const TEXT = {
  title: 'כל האפשרויות', label: 'רושמים את כל הערכים',
  hint: 'רשמו כל ערך בנפרד, ובסוף לחצו על "בדיקה"',
  missing: 'נכון, ויש עוד אפשרות. בדקו פעם כשהזווית הנתונה היא זווית הראש, ופעם כשהיא זווית בסיס',
  missing2: 'נכון, ויש עוד אפשרויות. בדקו פעם כשהזווית הנתונה היא זווית הראש, ופעם כשהיא זווית בסיס',
  dup: 'אותו ערך רשום פעמיים. מספיק לרשום אותו פעם אחת',
  lesson: 'כשלא כתוב איזו זווית נתונה, בודקים שני מקרים: היא זווית הראש, או שהיא זווית בסיס',
};
const EVEN = Array.from({ length: 61 }, (_, i) => 20 + 2 * i);
/** three values: any even angle from 20 to 80 (not 60; 58 and 62 look like it) · one value: 90 to 140; no triangle is a sliver */
export const MANY = EVEN.filter((g) => g <= 80 && ![58, 60, 62].includes(g)), ONE = EVEN.filter((g) => g >= 90);
export const KINDS = ['many', 'one'], WEIGHTS = [2, 1];
export const valuesOf = (g) => [...new Set([(180 - g) / 2, ...(2 * g < 180 ? [g, 180 - 2 * g] : [])])].sort((x, y) => x - y);

/** what is on the screen: the chips and the number still in the box */
export const listOf = ({ chips, box }) => (readValue(box) ? [...chips, String(box).trim().replace(/°$/, '')] : chips);
/** one wrong value v next to the given g */
export function valueMsg(g, v) {
  const no = notAngle(v);
  if (no) return no;
  if (v === 180 - g) return `[[${deg(v)}]] הוא הסכום של שתי הזוויות האחרות יחד`;
  const t = r2(180 - g - v);
  if (t <= 0) return `[[${deg(g)}]] ו-[[${deg(r2(v))}]] הן יחד [[${deg(r2(g + v))}]], ולא נשאר לזווית השלישית`;
  return `עם [[${deg(g)}]] ו-[[${deg(r2(v))}]] הזווית השלישית היא [[${deg(t)}]], ואין שתי זוויות שוות`;
}
const num = (x) => { const q = readValue(x); return q ? q.n / q.d : null; };
/** which of the chips are right values that were already checked: they are green and stay */
export const greenOf = ({ chips, good = [] }) => chips.map((c, i) => good.includes(num(c)) && chips.findIndex((d) => num(d) === num(c)) === i);
/** after a check: what is right is kept (good), and a right value that was still in the box becomes a chip of its own */
function kept(value, right) {
  const list = listOf(value), inBox = list.length > value.chips.length ? num(list[list.length - 1]) : null, move = inBox !== null && right.includes(inBox) && !value.chips.some((c) => num(c) === inBox);
  const chips = move ? list : value.chips;
  return { chips, box: move ? '' : value.box, good: [...new Set(chips.map(num).filter((x) => right.includes(x)))] };
}
export function checkAll(g, value) {
  const list = listOf(value), right = valuesOf(g);
  if (!list.length) return { empty: true, note: String(value.box || '').trim() ? 'כתבו מספר' : 'רשמו לפחות ערך אחד' };
  const c = checkSet(list, right);
  if (c.ok) return { ok: true };
  const now = kept(value, right);
  if (c.extra.length) { const q = readValue(list[c.extra[0]]); return { ok: false, msg: valueMsg(g, q.n / q.d), bad: c.extra, value: now }; }
  if (c.dup.length && !c.missed) return { empty: true, note: TEXT.dup };          // nothing wrong, only written twice: not a try
  return { empty: true, part: true, note: c.missed > 1 ? TEXT.missing2 : TEXT.missing, value: now };          // all of it is right, only not everything (#240): never red, never a mistake
}
/** the same values in another order are the same try */
export const keyOf = (value) => listOf(value).map((x) => { const q = readValue(x); return q ? q.n / q.d : x; }).sort((x, y) => x - y).join('|');

const fig = (g, top) => {                                    // g on top, or at the base
  const names = ['A', 'B', 'C'], b = top ? (180 - g) / 2 : g, a = 180 - 2 * b;
  return triFig({ names, angs: { A: a, B: b, C: b }, turn: 180 + b + (a < 34 ? 90 : 0), equal: ['AB', 'AC'], show: names });
};
export function makeCard(r, kind, key) {
  const g = pick(r, kind === 'one' ? ONE : MANY), right = valuesOf(g), G = `[[${deg(g)}]]`;
  const cases = [{ id: 'top', cap: `${G} היא זווית הראש`, fig: fig(g, true) }, ...(g < 90 ? [{ id: 'base', cap: `${G} היא זווית בסיס`, fig: fig(g, false) }] : [])];
  return {
    key, kind, g, right, cases,
    text: `במשולש שווה שוקיים יש זווית של ${G}, ולא כתוב אם היא זווית הראש. מה יכולה להיות זווית אחרת במשולש?`, ask: 'רשמו את כל הערכים האפשריים',
    corner: [{ d: g, text: `הזווית הנתונה: ${G}` }], cornerLabel: `זווית של ${g} מעלות`,
    check: (value) => checkAll(g, value), answer: { chips: right.map(String), box: '' },
    solved: g >= 90 ? `${G} לא יכולה להיות זווית בסיס: שתיים כאלה הן כבר [[${deg(2 * g)}]]` : `${G} יכולה להיות זווית הראש וגם זווית בסיס`,
    sig: String(g),
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS, WEIGHTS), makeCard, 'av');
