/* "מי גדול יותר?" (qtypes pr-3-6-h), tab "תרגול נוסף" of chapter "3. פרמטרי" (unit "ו. חזקה שלילית").
   A fact about x (x > 1, or 0 < x < 1) and two powers of x, at least one with a negative exponent.
   Step 1: pick the bigger one. Step 2: check by substitution (x = 2, 3, ½ or ⅓): type each power's value
   (a whole number, or the denominator of 1/□). Pure logic, no React.
   Tests: node --test src/topics/powers-roots/who-bigger.test.mjs
   Pairs: both negative (70%, −1…−5) or one negative and one positive (30%, +1…+3); |exponent| ≤ 3 with 3 or ⅓.
   With x > 1 the larger exponent wins; with 0 < x < 1 the order turns over. x > 1 on half the cards, so
   "pick the larger exponent" (or "the one closer to 0") wins about half the time. */

export const LETTERS = ['x', 'y', 'a', 'm', 'n', 't'];
export const MIX_SHARE = 0.3;
const NB = ' ';
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const ex = (e) => (String(e).length > 1 ? `{${e}}` : String(e));
export const pw = (v, e) => (e === 1 ? v : `${v}^${ex(e)}`);
const sp = (s) => String(s).replace(/ /g, NB);

function buildItems() {
  const out = [];
  for (const big of [true, false]) for (const t of [2, 3]) {
    const lim = t === 3 ? 3 : 5;
    for (let p = -lim; p <= Math.min(3, lim); p++) for (let q = p + 1; q <= Math.min(3, lim); q++) {
      if (p === 0 || q === 0 || (p > 0 && q > 0)) continue;
      const mix = p < 0 && q > 0;
      out.push({ big, t, lo: p, hi: q, mix }); // lo < hi
    }
  }
  return out;
}
export const ITEMS = buildItems();

/** the bigger exponent of the card */
export const winner = (it) => (it.big ? it.hi : it.lo);

/** the value of x^e at the sample: { frac: true/false, n } (frac: 1/n) */
export function valueAt(it, e) {
  const n = it.t ** Math.abs(e);
  return it.big ? { frac: e < 0, n } : { frac: e > 0, n };
}
export const sample = (it) => (it.big ? String(it.t) : `{1|${it.t}}`);
export const fact = (it, v) => (it.big ? `${v} > 1` : `0 < ${v} < 1`);

export function readInt(s) {
  const t = String(s == null ? '' : s).replace(/[−–]/g, '-').trim();
  if (!t) return '';
  return /^-?\d{1,3}$/.test(t) ? parseInt(t, 10) : NaN;
}

/** step 1, a wrong pick */
export function pickHint(it, v) {
  if (it.big) return `לא. כש-[[${fact(it, v)}]] המעריך הגדול יותר נותן חזקה גדולה יותר, וגם במעריכים שליליים: [[${sp(`${it.hi} > ${it.lo}`)}]]. בשלב הבא בודקים במספר.`;
  return `לא. כש-[[${fact(it, v)}]] הסדר מתהפך: המעריך הקטן יותר נותן חזקה גדולה יותר. בשלב הבא בודקים במספר.`;
}

/** step 2: { empty } | { note } | { ok } | { msg }. vals = [value box of `order[0]`, of `order[1]`] */
export function check(it, v, order, vals) {
  const got = vals.map(readInt);
  if (got.some((g) => g === '')) return { empty: true };
  if (got.some((g) => Number.isNaN(g))) return { note: 'כתבו בכל תיבה מספר שלם.' };
  const bad = order.findIndex((e, i) => got[i] !== valueAt(it, e).n);
  if (bad < 0) return { ok: true };
  const e = order[bad];
  const s = sample(it), t = it.t, a = Math.abs(e);
  const base = it.big ? s : `(${s})`;
  const rep = Array.from({ length: a }, () => t).join(' · ');
  let how;
  if (it.big && e < 0) how = `[[${sp(`${t}^{${e}} = {1|${t}^${a}}`)}]], ו-[[${sp(`${t}^${a} = ${rep}`)}]].`;
  else if (it.big) how = `[[${sp(`${t}^${a} = ${rep}`)}]].`;
  else if (e < 0) how = `[[${sp(`(${s})^{${e}} = ${t}^${a}`)}]] (ההופכי של [[${s}]] הוא [[${t}]]), ו-[[${sp(`${t}^${a} = ${rep}`)}]].`;
  else how = `[[${sp(`(${s})^${a} = {1|${t}^${a}}`)}]], ו-[[${sp(`${t}^${a} = ${rep}`)}]].`;
  return { msg: `בדקו את [[${pw(v, e)}]] עם [[${sp(`${v} = ${s}`)}]]: ${how}`, bad, base };
}

const valS = (val) => (val.frac ? `{1|${val.n}}` : String(val.n));
/** after step 2: 1/4 > 1/8, so x^-2 > x^-3 */
export function compareLine(it, v) {
  const w = winner(it), l = w === it.hi ? it.lo : it.hi;
  return `[[${sp(`${valS(valueAt(it, w))} > ${valS(valueAt(it, l))}`)}]], ולכן [[${sp(`${pw(v, w)} > ${pw(v, l)}`)}]].`;
}

export const lesson = (v) => `כש-[[${v} > 1]] המעריך הגדול יותר נותן מספר גדול יותר (גם [[${sp('-2 > -3')}]]). כש-[[${sp(`0 < ${v} < 1`)}]] הסדר מתהפך.`;

/** a deck: x > 1 on half, mixed pairs ~30%, both sides shuffled, never the same card twice within 10 */
export function makeDeck(r = Math.random) {
  const seen = [];
  let lastV = null;
  return () => {
    let it;
    const big = r() < 0.5, mix = r() < MIX_SHARE;
    const pool = ITEMS.filter((x) => x.big === big && x.mix === mix); // ≥ 13 cards, so 10 "seen" never block it
    do it = pool[ri(r, 0, pool.length - 1)]; while (seen.includes(it));
    seen.push(it);
    if (seen.length > 10) seen.shift();
    let v;
    do v = LETTERS[ri(r, 0, LETTERS.length - 1)]; while (v === lastV);
    lastV = v;
    const order = r() < 0.5 ? [it.lo, it.hi] : [it.hi, it.lo];
    return { key: `${it.big},${it.t},${it.lo},${it.hi},${v},${r()}`, it, v, order };
  };
}

export const TEXT = {
  title: 'מי גדול יותר?',
  intro: 'נתון משהו על המספר. בחרו איזו חזקה גדולה יותר, ואחר כך בדקו בהצבה של מספר.',
  pick: 'מי גדול יותר?',
  sub: 'בודקים בהצבה',
  check: 'בדיקה',
  show: 'הצגת התשובה',
  win: 'כל הכבוד!',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
};
export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);
