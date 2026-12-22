/* "נקודה לפי תנאי" (qtypes lf-2-1-b), tab "תרגול נוסף" of chapter "2. סימון נקודות". Two steps on the shared graph step, any fitting point counts:
     1  a sign for x + a relation (y is bigger / smaller than x by d, or x + y = s)
     2  another point: the same relation and a sign for y. where 'both': x keeps its sign too; 'y': only y has one
   Pure logic, no React. Tests: node --test src/topics/linear-function/by-condition.test.mjs
   Cards (Fable MUST): the new sign must not follow from step 1, and after ANY step 1 answer at least 2 points of step 2 are left ≥ 1 unit inside the
   window ±5. That rules out most triples of conditions, so where 'both' has none, step 2 asks only for the sign of y. CARDS = all that pass. */
import { withFixed } from '../equations-advanced/more-kit.js';
import { inside, xy } from '../../components/graph/graph-core.js';
import { br, pick, makeDeck } from './more-kit.js';

export const TEXT = {
  title: 'נקודה לפי תנאי',
  head: 'יש כמה נקודות מתאימות, וכל אחת מהן מתקבלת',
  label1: 'נקודה ראשונה',
  label2: 'נקודה אחרת',
  lesson: 'בוחרים [[x]], מחשבים איזה [[y]] מתאים לו, ורק אז מסמנים. לתנאי אחד יכולות להתאים הרבה נקודות',
};
export const WIN = [[-5, 5], [-5, 5]];
const ALL = []; for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) ALL.push([x, y]);
const holds = (rel, [x, y]) => (rel.sum === undefined ? y - x === rel.d : x + y === rel.sum);
/** does the point fit { sx, sy, rel }? (a sign that is not asked is missing) */
export const fits = ({ sx, sy, rel }, p) => (!sx || Math.sign(p[0]) === sx) && (!sy || Math.sign(p[1]) === sy) && holds(rel, p);
const good = (c) => ALL.filter((p) => fits(c, p)), core = (c) => good(c).filter((p) => inside(WIN, p, 1));

export const card = (rel, sx, sy, where) => {
  const one = { sx, rel }, two = where === 'both' ? { sx, sy, rel } : { sy, rel };
  return { one, two, where, sig: `${rel.sum === undefined ? `d${rel.d}` : `s${rel.sum}`}|${sx}|${sy}|${where}` };
};
export const okCard = ({ one, two }) => core(one).length >= 2 && core(two).length >= 3 && good(one).some((p) => !fits(two, p));
const RELS = [1, 2, 3, 4].flatMap((d) => [{ d }, { d: -d }]).concat([1, 2, 3, 4].flatMap((sum) => [{ sum }, { sum: -sum }]));
export const CARDS = RELS.flatMap((rel) => [1, -1].flatMap((sx) => {
  const at = (where) => [1, -1].map((sy) => card(rel, sx, sy, where)).filter(okCard), both = at('both');
  return both.length ? both : at('y');
}));
export const make = (r = Math.random) => ({ ...pick(r, CARDS) });
export const FIXED = card({ d: 3 }, -1, 1, 'y');
export const deck = (r = Math.random) => withFixed(r, makeDeck(make, r), [(key) => ({ ...FIXED, key })]);

const signWord = (s) => (s > 0 ? 'חיובי' : 'שלילי');
const relText = (rel) => (rel.sum === undefined ? `[[y]] ${rel.d > 0 ? 'גדול' : 'קטן'} מ-[[x]] ב-[[${Math.abs(rel.d)}]]` : `הסכום של [[x]] ו-[[y]] הוא [[${rel.sum}]]`);
export function condText({ sx, sy, rel }) {
  const signs = [sx && `[[x]] ${signWord(sx)}`, sy && `[[y]] ${signWord(sy)}`].filter(Boolean).join(', ');
  return `${signs} ${rel.sum === undefined ? 'ו-' : 'ו'}${relText(rel)}`;
}
/** the first part of the condition that the point breaks */
export function msg(c, p) {
  const at = `ב-[[${xy(p)}]]`;
  for (const [s, v, l] of [[c.sx, p[0], 'x'], [c.sy, p[1], 'y']]) {
    if (!s || Math.sign(v) === s) continue;
    return v ? `${at} ה-[[${l}]] ${signWord(v)}, ולא ${signWord(s)}` : `${at} ה-[[${l}]] הוא [[0]], ואפס הוא לא חיובי ולא שלילי`;
  }
  if (c.rel.sum !== undefined) return `${at} הסכום של [[x]] ו-[[y]] הוא [[${p[0] + p[1]}]], ולא [[${c.rel.sum}]]`;
  const d = p[1] - p[0], want = c.rel.d;
  if (!d) return `${at} ה-[[x]] וה-[[y]] שווים, וצריך ש-${relText(c.rel)}`;
  const word = d > 0 ? 'גדול' : 'קטן';
  return d * want > 0 ? `${at} ה-[[y]] ${word} מ-[[x]] ב-[[${Math.abs(d)}]], ולא ב-[[${Math.abs(want)}]]` : `${at} ה-[[y]] ${word} מ-[[x]], וצריך ש-${relText(c.rel)}`;
}
const sumLine = (rel, [x, y]) => (rel.sum === undefined ? `[[${x} ${rel.d > 0 ? '+' : '-'} ${Math.abs(rel.d)} = ${y}]]` : `[[${x} + ${br(y)} = ${rel.sum}]]`);
/** k = 1 or 2; before = the point of step 1 (step 2 only) */
export function step(it, k, before) {
  const c = k === 1 ? it.one : it.two, answer = core(c).find((p) => !before || p[0] !== before[0] || p[1] !== before[1]);
  return {
    label: k === 1 ? TEXT.label1 : TEXT.label2, ask: `${k === 1 ? 'סמנו נקודה' : it.where === 'y' ? 'תנאי חדש: סמנו נקודה אחרת' : 'סמנו נקודה אחרת'} שבה ${condText(c)}`, win: WIN, n: 1,
    given: before ? [{ kind: 'point', at: before }] : [],
    check: ([p]) => (fits(c, p) ? { ok: true } : { msg: msg(c, p), bad: { p, i: 0 } }), answer: [answer],
    solved: ([p], shown) => `${shown ? 'למשל ' : ''}[[${xy(p)}]], כי ${sumLine(c.rel, p)}`,
  };
}
