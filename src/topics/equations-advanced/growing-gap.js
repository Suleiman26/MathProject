/* "הפרש שגדל" (qtypes ea-6-5-e "ההפרש שגדל בקצב קבוע"), chapter "6 — הכל יחד", group "ריבועים" (slider plan 2026-12-21 + Fable).
   Two squares, (x + p)^2 with (x + q)^2 cut out of its corner: the coloured part is the difference. The slider only shows facts, at
   four places. Step 1 (typed): by how much the difference grows when x grows by 1. Step 2 (typed): at which x it is D, 6 to 12
   places past the end of the slider. Changed: his 40 stands on the slider (x = 4), so D is further away (first card: 104).
   Cards: p, q = ±1..±6, p - q = 3..10, p + q not 0 (else D : step is the answer at once); the small side starts at 1 or 2.
   The slider and the picture stay the same all through (a longer slider would redraw the square smaller); step 2's table ends with
   "? | 104", and the ? becomes the answer when the exercise is over. Pure logic. Tests: node --test …/growing-gap.test.mjs */
import { poly } from '../new/core.js';
import { ri, pick, plus, lin, noStop } from './more-kit.js';
import { checkBoxes } from '../statistics/num-check.js';
import { valuesOf } from '../../components/slide/slide-core.js';
import { firstDeck, seenOf, WHOLE } from './sl2-kit.js';

export const TEXT = {
  title: 'הפרש שגדל', slider: 'המספר ⁦x⁩', table: 'ההפרש בכל מקום שעברתם', names: ['x', 'הפרש'], label1: '1. בכמה גדל?', label2: '2. באיזה ⁦x⁩?',
  ask1: 'כש-[[x]] גדל ב-[[1]], בכמה גדל ההפרש?',
};
const PLACES = 4;
export const PAIRS = [];
for (let p = -6; p <= 6; p++) for (let q = -6; q <= 6; q++) if (p && q && p + q && p - q >= 3 && p - q <= 10) PAIRS.push([p, q]);
export const gapAt = (it, x) => (x + it.p) ** 2 - (x + it.q) ** 2;
export function card(p, q, x0, target, key) {
  const it = { key, p, q, x0, target, g: 2 * (p - q), sig: `${p},${q},${x0},${target}` };
  return { ...it, d0: gapAt(it, x0), D: gapAt(it, target) };
}
export function make(r = Math.random, key = 'g1') {
  const [p, q] = pick(r, PAIRS), x0 = Math.max(1, 1 - q) + ri(r, 0, 1);
  return card(p, q, x0, x0 + PLACES - 1 + ri(r, 6, 12), key);
}
export const FIRST = card(3, -1, 2, 12, 'first');
export const makeDeck = (r = Math.random) => firstDeck(FIRST, make, r, 'g');

export const slider = (it) => ({ label: TEXT.slider, min: it.x0, max: it.x0 + PLACES - 1, start: it.x0 });
/** the places passed; goal = step 2: the asked difference at the end, over it "?" and, when open (exercise over), the answer */
export function trail(it, { far, goal, open }) {
  const got = seenOf(slider(it), far);
  const cols = valuesOf(slider(it)).map((x) => (got.includes(x) ? { x, y: gapAt(it, x) } : { x }));
  return goal ? [...cols, { gap: true }, { x: open ? it.target : '?', y: it.D, axis: true }] : cols;
}
/** the live line: 5^2 - 1^2 = 24 */
export const line = (it, x) => ({ a: `${x + it.p}^2 - ${x + it.q}^2 =`, hot: `${gapAt(it, x)}` });
export const head = (it) => `הצלעות של שני הריבועים הן [[${lin(it.p)}]] ו-[[${lin(it.q)}]], וההפרש בין השטחים צבוע. הזיזו את [[x]] ועקבו אחרי ההפרש`;

export const rows1 = [{ name: 'גדל ב-' }];
/** got = the places the student has seen */
export function msg1(it, v, got) {
  if (got.length < 2) return 'הזיזו קודם את המחוון צעד אחד, והשוו בין שני ההפרשים';
  const at = got.find((x) => gapAt(it, x) === v), k = v / it.g;
  if (at) return `[[${v}]] הוא ההפרש ב-[[x = ${at}]], לא הגידול. השוו אותו להפרש שלידו`;
  if (v === it.p - it.q) return `[[${v}]] הוא ההפרש בין הצלעות. כאן שואלים על ההפרש בין השטחים`;
  if ((k === 2 || k === 3) && got.length > k) return `[[${v}]] הוא הגידול אחרי [[${k}]] צעדים. כאן שואלים על צעד אחד`;
  return v < 0 ? 'ההפרש גדל, ולכן המספר חיובי' : 'השוו בטבלה שני הפרשים סמוכים: כמה מוסיפים לראשון כדי להגיע לשני?';
}
export const check1 = (it, vals, got) => noStop(checkBoxes([it.g], plus(vals), (i, v) => msg1(it, v, got), ['תשובה']));
export const solved1 = (it) => `בכל צעד ההפרש גדל ב-[[${it.g}]]`;

export const ask2 = (it) => `ההפרש ממשיך לגדול באותו קצב. באיזה [[x]] הוא יהיה [[${it.D}]]?`;
export const rows2 = [{ name: 'x =' }];
export function msg2(it, v) {
  if (!Number.isInteger(v)) return WHOLE;
  if (v + it.q <= 0) return `ב-[[x = ${v}]] אין ריבוע קטן: הצלע שלו [[${lin(it.q)}]] צריכה להיות גדולה מ-[[0]]`;
  if (v === it.target - it.x0) return `[[${v}]] הוא מספר הצעדים, אבל התחלתם מ-[[x = ${it.x0}]]`;
  const now = `ב-[[x = ${v}]] ההפרש הוא [[${gapAt(it, v)}]], ולא [[${it.D}]]`;
  return v * it.g === it.D ? `${now} (שימו לב: הוא לא מתחיל מ-[[0]], כבר ב-[[x = ${it.x0}]] הוא [[${it.d0}]])` : now;
}
export const check2 = (it, vals) => noStop(checkBoxes([it.target], plus(vals), (i, v) => msg2(it, v), ['מספר']));
export function solved2(it) {
  const miss = it.D - it.d0, n = miss / it.g;
  return [`מ-[[${it.d0}]] עד [[${it.D}]] חסרים [[${miss}]], ואלה [[{${miss}|${it.g}} = ${n}]] צעדים`, `ולכן [[x = ${it.x0} + ${n} = ${it.target}]]`];
}
/** (x + 3)^2 - (x - 1)^2 = 8x + 8 */
export const lesson = (it) => `ההפרש הוא [[${poly([it.g, it.p * it.p - it.q * it.q])}]], כי ה-[[x^2]] מתבטל. לכן הוא גדל בכל צעד באותו מספר`;
export const facts = (it) => (x) => [{ q: `gap at ${x}`, value: gapAt(it, x) }];
export const asks = (it) => [{ q: 'growth', value: it.g }, { q: `gap at ${it.target}`, value: it.D }];
