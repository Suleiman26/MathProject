/* "בנו רשימה לפי מדדים" (qtypes st-2-5-c), tab "תרגול נוסף" of chapter "2. מדדים סטטיסטיים" (unit "טווח").
   The student types 5 numbers (any order) that have a given mode, median and range together; many lists are right.
   A card comes from a hidden sorted list of 5 whole numbers 1–30 with ONE mode (it appears twice) and a range of 6–20,
   in three kinds taken in turn: the mode below the median, above it, or equal to it. The checker is exact (any typed
   numbers, decimals and negatives too): sort by cross multiplication, median = the 3rd, range = max − min, mode = the
   one value that appears most (none when all appear once; "tie" when two or more share the top count).
   Pure logic, no React. Tests: node --test src/topics/statistics/build-list.test.mjs */
import { q, eqQ, readExact } from './exact.js';
import { th } from './num-check.js';

const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const N = (v) => `[[${v}]]`;
export const KINDS = ['lo', 'hi', 'mid'];

/** a hidden list of one kind → sorted 5 whole numbers, or null */
function listOf(r, kind) {
  if (kind === 'lo') { // M, M, Md, x, y
    const M = ri(r, 1, 14), Md = M + ri(r, 1, 6), x = Md + ri(r, 1, 5), y = x + ri(r, 1, 9);
    return [M, M, Md, x, y];
  }
  if (kind === 'hi') { // x, y, Md, M, M
    const x = ri(r, 1, 12), y = x + ri(r, 1, 6), Md = y + ri(r, 1, 5), M = Md + ri(r, 1, 7);
    return [x, y, Md, M, M];
  }
  const a = ri(r, 1, 12), Md = a + ri(r, 1, 7); // a, Md, Md, b, c
  const b = Md + ri(r, 1, 5), c = b + ri(r, 1, 7);
  return [a, Md, Md, b, c];
}

/* ── the exact checker ── */
const cmp = (a, b) => a.n * b.d - b.n * a.d;
const sub = (a, b) => q(a.n * b.d - b.n * a.d, a.d * b.d);
/** values ({ n, d }) → { sorted, median, range, mode: { kind: 'one', v } | { kind: 'none' } | { kind: 'tie', vs } } */
export function measures(vals) {
  const sorted = vals.slice().sort(cmp);
  const groups = [];
  for (const v of sorted) {
    const g = groups.find((x) => eqQ(x.v, v));
    if (g) g.c += 1; else groups.push({ v, c: 1 });
  }
  const top = Math.max(...groups.map((g) => g.c));
  const tops = groups.filter((g) => g.c === top).map((g) => g.v);
  const mode = top === 1 ? { kind: 'none' } : tops.length > 1 ? { kind: 'tie', vs: tops } : { kind: 'one', v: tops[0] };
  return { sorted, median: sorted[2], range: sub(sorted[4], sorted[0]), mode };
}
export const show = (x) => (x.d === 1 ? th(x.n) : th(x.n / x.d)); // typed numbers have finite decimals

/** one card: { key, kind, list (hidden, sorted), M, Md, R } */
export function make(r = Math.random, kind = KINDS[0], key = 'b1') {
  for (let t = 0; t < 5000; t++) {
    const list = listOf(r, kind);
    if (list[4] > 30) continue;
    const R = list[4] - list[0];
    if (R < 6 || R > 20) continue;
    const m = measures(list.map((v) => q(v)));
    if (m.mode.kind !== 'one') continue;
    return { key, kind, list, M: m.mode.v.n, Md: m.median.n, R };
  }
  throw new Error('no card');
}
export function makeDeck(r = Math.random) {
  let k = 0;
  const bag = [];
  return () => {
    if (!bag.length) bag.push(...KINDS.slice().sort(() => r() - 0.5));
    k += 1;
    return make(r, bag.shift(), `b${k}`);
  };
}

export const TEXT = {
  title: 'בנו רשימה לפי מדדים', label: 'חמישה מספרים', mode: 'שכיח', median: 'חציון', range: 'טווח',
  head: 'בנו רשימה של [[5]] מספרים שיש לה בדיוק את שלושת המדדים האלה. אפשר להקליד בכל סדר.',
  empty: 'השלימו את כל חמשת המספרים.', bad: 'בכל תיבה כתבו מספר בלבד.',
};

/**
 * typed texts → { empty } | { note } | { ok: bool, conds: [modeOk, medianOk, rangeOk], msgs, m }
 * (one counted check when it returns `ok`)
 */
export function check(it, texts) {
  if (texts.every((s) => !String(s || '').trim())) return { empty: true };
  if (texts.some((s) => !String(s || '').trim())) return { note: TEXT.empty };
  const vals = texts.map(readExact);
  if (vals.some((v) => v === null)) return { note: TEXT.bad };
  const m = measures(vals);
  const modeOk = m.mode.kind === 'one' && eqQ(m.mode.v, it.M);
  const medOk = eqQ(m.median, it.Md);
  const rangeOk = eqQ(m.range, it.R);
  const msgs = [];
  if (!modeOk) {
    if (m.mode.kind === 'none') msgs.push(`שכיח: אצלכם כל מספר מופיע פעם אחת, ולכן אין שכיח. המספר ${N(it.M)} צריך להופיע יותר מכל מספר אחר.`);
    else if (m.mode.kind === 'tie') msgs.push(`שכיח: אצלכם ${m.mode.vs.map((v) => N(show(v))).join(' ו-')} מופיעים אותו מספר פעמים, ולכן אין שכיח אחד. המספר ${N(it.M)} צריך להופיע יותר מכל מספר אחר.`);
    else msgs.push(`שכיח: אצלכם השכיח הוא ${N(show(m.mode.v))} ולא ${N(it.M)}`);
  }
  if (!medOk) msgs.push(`חציון: ברשימה מסודרת ${N(m.sorted.map(show).join(', '))} המספר האמצעי הוא ${N(show(m.median))} ולא ${N(it.Md)}`);
  if (!rangeOk) msgs.push(`טווח: הגדול פחות הקטן, ${N(`${show(m.sorted[4])} − ${show(m.sorted[0])} = ${show(m.range)}`)} ולא ${N(it.R)}`);
  return { ok: modeOk && medOk && rangeOk, conds: [modeOk, medOk, rangeOk], msgs, m };
}

/** the solved line for a list (sorted { n, d } values) */
export function solvedLine(sorted) {
  const s = sorted.map(show);
  return `ברשימה מסודרת ${N(s.join(', '))} החציון הוא המספר האמצעי, ${N(s[2])}, והטווח ${N(`${s[4]} − ${s[0]} = ${show(sub(sorted[4], sorted[0]))}`)}`;
}
export const shownLine = (it) => `למשל: ${N(it.list.join(', '))}`;
export const lesson = 'יש הרבה רשימות שונות עם אותם שכיח, חציון וטווח: המדדים מתארים את הרשימה, אבל לא קובעים אותה.';
