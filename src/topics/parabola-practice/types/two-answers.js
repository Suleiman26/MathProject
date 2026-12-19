/* "שתי תשובות" (qtypes pp-2-2-c), chapter "2. הזזות של פרבולה", group "הזזה אופקית" (plan-parabola-practice-4.md +
   Fable plan review: head "מחפשים p כך ש…", a = −1 on 50%, lesson, negative typed p in brackets, y0 = 0 never −0).
   y = a(x − p)^2 (a = ±1) and a point (x0, y0), x0 ∈ ±{1…6}. Kinds: two 50% (y0 = a·d^2, d ∈ 2…5: p = x0 ∓ d),
   one 25% (y0 = 0: p = x0), none 25% (y0 = −a·d^2). Step 1 (choice): how many values of p? Step 2 (two cards only):
   type both values, any order. One / none cards end after step 1 (StepRun reads the step count per card).
   Chapter 2 never says "קודקוד" (board #140). Pure logic, no React. Tests: ./two-answers.test.mjs */
import { ltr, deckOf, readRows } from './pp-kit.js';
import { withFixed } from '../../equations-advanced/more-kit.js';
import { same } from '../../statistics/num-check.js';
import { num } from '../../new/core.js';

export const TEXT = {
  title: 'שתי תשובות', label1: `כמה ערכים של ${ltr('p')}`, label2: `שני הערכים של ${ltr('p')}`,
  ask1: 'כמה ערכים של [[p]] מתאימים?', ask2: 'מהם שני הערכים של [[p]]?',
  lesson: 'לכל מספר חיובי יש שני מספרים שהריבוע שלהם שווה לו: אחד חיובי ואחד שלילי. רק [[0]] בריבוע נותן [[0]], וריבוע אף פעם לא שלילי',
};
export const OPTS = [{ key: 'two', text: 'שני ערכים' }, { key: 'one', text: 'ערך אחד' }, { key: 'none', text: 'אין אף ערך' }];
export const rows = [{ name: ltr('p =') }, { name: `או ${ltr('p =')}` }];
const NAMES = ['הערך הראשון', 'הערך השני'];
const ri = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));

function card(key, a, x0, kind, d) {
  const y0 = kind === 'one' ? 0 : kind === 'two' ? a * d * d : -a * d * d;
  const ans = kind === 'two' ? [x0 - d, x0 + d] : kind === 'one' ? [x0] : [];
  return { key, a, x0, kind, d, y0, ans, sig: `${a}|${x0}|${y0}` };
}
export function make(r = Math.random, key = 't1') {
  const a = r() < 0.5 ? 1 : -1;
  const u = r();
  const kind = u < 0.5 ? 'two' : u < 0.75 ? 'one' : 'none';
  for (;;) {
    const x0 = (r() < 0.5 ? 1 : -1) * ri(r, 1, 6);
    const d = ri(r, 2, 5);
    if (kind === 'two' && (Math.abs(x0 - d) > 9 || Math.abs(x0 + d) > 9)) continue;
    return card(key, a, x0, kind, d);
  }
}
export const FIXED = [(key) => card(key, 1, 5, 'two', 2)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(make, r, 't'), FIXED);

const pf = (it) => (it.a === 1 ? '(x - p)^2' : '-(x - p)^2');
const sq = (it) => `(${num(it.x0)} - p)^2`;                 // (5 - p)^2, (-3 - p)^2
const msq = (it) => `${it.a === 1 ? '' : '-'}${sq(it)}`;
export const head = (it) => `מחפשים [[p]] כך שהפרבולה [[y = ${pf(it)}]] תעבור דרך הנקודה [[(${num(it.x0)}, ${num(it.y0)})]]`;
export const steps = (it) => (it.kind === 'two' ? 2 : 1);

/** step 1: the message after a wrong tap */
export function wrong1(it, said) {
  const D = num(it.d * it.d);
  if (it.kind === 'two') {
    return it.a === 1
      ? `[[${D}]] חיובי, ויש שני מספרים שהריבוע שלהם [[${D}]]: אחד חיובי ואחד שלילי`
      : `[[${msq(it)} = -${D}]] כאשר [[${sq(it)} = ${D}]], ויש שני מספרים שהריבוע שלהם [[${D}]]`;
  }
  if (it.kind === 'one') {
    return said === 'two' ? 'רק [[0]] בריבוע נותן [[0]]: הסוגריים חייבים להתאפס' : '[[0^2 = 0]]: יש ערך של [[p]] שמאפס את הסוגריים';
  }
  return it.a === 1
    ? `[[${sq(it)}]] הוא ריבוע, ולכן הוא אף פעם לא שלילי, ו-[[-${D}]] שלילי`
    : `[[${msq(it)}]] אף פעם לא חיובי, ו-[[${D}]] חיובי`;
}
export function why1(it) {
  if (it.kind === 'two') return `[[${sq(it)} = ${num(it.d * it.d)}]], ויש שני מספרים שהריבוע שלהם [[${num(it.d * it.d)}]]`;
  if (it.kind === 'one') return `הסוגריים חייבים להתאפס: רק [[p = ${num(it.x0)}]]`;
  return it.a === 1 ? 'ריבוע אף פעם לא שלילי' : `[[${msq(it)}]] אף פעם לא חיובי`;
}

/** step 2, line 1 for a typed t that is not an answer: the student's own p failing */
export function fail(it, t) {
  const tt = t < 0 ? `(${num(t)})` : num(t);
  const v = it.a * (it.x0 - t) ** 2;
  // the expression and its value in two math pieces: one long piece does not wrap and overflows the box at 320px
  return `עם [[p = ${num(t)}]] מקבלים [[${it.a === 1 ? '' : '-'}(${num(it.x0)} - ${tt})^2]], כלומר [[${num(v)}]], ולא [[${num(it.y0)}]]`;
}
const isAns = (it, t) => it.ans.some((v) => same(v, t));
export function check(it, vals) {
  const rd = readRows(vals, NAMES);
  if (!rd.nums) return rd;
  const [t1, t2] = rd.nums;
  const ok1 = isAns(it, t1);
  const dup = ok1 && same(t1, t2);
  const ok = [ok1, isAns(it, t2) && !dup];
  if (ok[0] && ok[1]) return { ok, msgs: [] };
  if (dup) return { ok, msgs: [`את [[${num(t1)}]] כבר כתבתם: יש עוד ערך`] };
  const bad = [t1, t2].filter((t, i) => !ok[i]);
  const msgs = [...new Set(bad.map((t) => fail(it, t)))];
  if (bad.length === 1 && (same(bad[0], it.x0 + it.d * it.d) || same(bad[0], it.x0 - it.d * it.d))) {
    msgs.push(`[[${num(it.d * it.d)}]] הוא הריבוע: חפשו מספר שהריבוע שלו [[${num(it.d * it.d)}]]`);
  }
  return { ok, msgs };
}
export const solved = (it) => `[[p = ${num(it.ans[0])}]] או [[p = ${num(it.ans[1])}]]: שתי פרבולות, אחת מכל צד של הנקודה`;
