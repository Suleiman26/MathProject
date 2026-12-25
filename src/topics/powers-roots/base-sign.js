/* "מי הבסיס? סוגריים ומינוס" (qtypes pr-1-1-b), tab "תרגול נוסף" of chapter "1. הבנת חזקות".
   Two expressions that look almost the same; for each the student types the base and the result (the word "תוצאה", never "ערך": it looks like "מעריך", board #196).
   Pure logic, no React. Tests: node --test src/topics/powers-roots/base-sign.test.mjs

   Israeli school convention: a power binds tighter than a minus sign in front of it.
     −3²   = −(3²) = −9   base 3   (kind 'neg')
     (−3)² = 9            base −3  (kind 'par')
     (−3²) = −9           base 3   (kind 'wrap': the brackets wrap the minus, the power still binds to 3)
   Text convention: math inside Hebrew is [[…]] (drawn by Rich, src/topics/new/rich.jsx):
   "-" is drawn as a real minus, "^n" as a raised exponent, "*"/"·" as a dot. */

/* ── Numbers ───────────────────────────────────────────────────────────────
   Allowed a per exponent n: always a ≠ n and a·n ≠ aⁿ (so the "a·n" and "base = exponent"
   mistakes can always be told apart), and every |value| ≤ 1000. 2² is left out (2·2 = 2²). */
export const ALLOWED = {
  2: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  3: [2, 4, 5, 6, 10],
  4: [2, 3, 5],
  5: [2, 3],
  6: [2],
};
export const FAMILY_N = { E: [2, 4, 6], O: [3, 5], B: [2, 3] };

const pow = (a, n) => { let r = 1; for (let i = 0; i < n; i++) r *= a; return r; };

/** One expression. kind: 'par' = (−a)ⁿ, 'neg' = −aⁿ, 'wrap' = (−aⁿ). */
export function makeExpr(kind, a, n) {
  const base = kind === 'par' ? -a : a;
  const value = kind === 'par' ? pow(-a, n) : -pow(a, n);
  const s = kind === 'par' ? `(-${a})^${n}` : kind === 'neg' ? `-${a}^${n}` : `(-${a}^${n})`;
  return { kind, a, n, base, value, s, aria: ariaOf(kind, a, n) };
}

/* what a screen reader reads: the characters as written (never the base) */
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = (n) => String(n).split('').map((d) => SUP[d]).join('');
function ariaOf(kind, a, n) {
  if (kind === 'par') return `(−${a})${sup(n)}`;
  if (kind === 'neg') return `−${a}${sup(n)}`;
  return `(−${a}${sup(n)})`;
}

/** One exercise: family E (even n), O (odd n) or B (brackets around the minus too). */
export function makePair(fam, a, n, swap) {
  const kinds = fam === 'B' ? ['wrap', 'par'] : ['par', 'neg'];
  const items = kinds.map((k) => makeExpr(k, a, n));
  return { fam, a, n, swap: !!swap, items: swap ? [items[1], items[0]] : items };
}

/* ── The deck ──────────────────────────────────────────────────────────────
   Pairs 1–4: family E with n = 2. Pair 5: family O. Then E 45% / O 35% / B 20%,
   with B only from pair 7 on (pair 6 picks E or O in the same 45 : 35 ratio).
   Never the same (a, n) twice in a row. Each pair's on-screen order is random. */
export function pickFamily(k, rand) {
  if (k < 4) return 'E';
  if (k === 4) return 'O';
  const r = rand();
  if (k < 6) return r < 45 / 80 ? 'E' : 'O';
  return r < 0.45 ? 'E' : r < 0.8 ? 'O' : 'B';
}
export function baseDeck(rand = Math.random) {
  let k = 0;
  let last = null;
  const one = (list) => list[Math.floor(rand() * list.length) % list.length];
  return () => {
    const fam = pickFamily(k, rand);
    const ns = k < 4 ? [2] : FAMILY_N[fam];
    let a, n, guard = 0;
    do {
      n = one(ns);
      a = one(ALLOWED[n]);
      guard++;
    } while (last && last.a === a && last.n === n && guard < 50);
    k++;
    last = { a, n };
    return makePair(fam, a, n, rand() < 0.5);
  };
}

/* ── Reading a typed number ────────────────────────────────────────────────
   Accepts "-9", "−9", "–9", spaces and direction marks, one outer pair of brackets "(−9)",
   a leading "+", and "1,000". → { v } or { err: 'empty' | 'num' | 'calc' | 'trail' } */
export const READ_MSG = {
  num: 'כתבו רק מספר אחד, למשל 25',
  calc: 'כתבו רק את המספר שיוצא, בלי פעולות חשבון',
  trail: 'את המינוס כותבים לפני המספר.',
};
export function readNum(src) {
  let s = String(src == null ? '' : src)
    .replace(/[‎‏‪-‮⁦-⁩]/g, '')
    .replace(/[−–—‒﹣－]/g, '-')
    .replace(/\s+/g, '')
    .replace(/(\d),(?=\d{3}(\D|$))/g, '$1');
  if (!s) return { err: 'empty' };
  const m = /^\((.*)\)$/.exec(s);
  if (m && !/[()]/.test(m[1])) s = m[1];
  if (/^[-+]?\d+(\.\d+)?$/.test(s)) { const v = parseFloat(s); return { v: v === 0 ? 0 : v }; }
  if (/^\+?\d+(\.\d+)?-$/.test(s)) return { err: 'trail' };
  if (/^[-+(]*[\d.]+[)]*([-+*/×÷:·^()xX][-+(]*[\d.]*[)]*)+$/.test(s)) return { err: 'calc' };
  return { err: 'num' };
}

/* ── Checking ──────────────────────────────────────────────────────────── */
const fill = (t, e) => t.replace(/\{a\}/g, e.a).replace(/\{n\}/g, e.n);

export const BASE_MSG = {
  neg: 'בלי סוגריים, החזקה חלה רק על המספר שצמוד אליה. המינוס לא שייך לבסיס.',
  par: 'כאן המינוס בתוך הסוגריים, והחזקה חלה על כל מה שבסוגריים.',
  wrap: 'הסוגריים עוטפים גם את המינוס, אבל בתוכם החזקה עדיין חלה רק על המספר שצמוד אליה.',
  exp: 'הבסיס הוא המספר שכופלים. המעריך, המספר הקטן למעלה, אומר כמה פעמים כופלים.',
  other: 'מה בדיוק מועלה בחזקה? בדקו שוב.',
};
/** base check: { ok } or { ok: false, msg, trap } */
export function checkBase(e, v) {
  if (v === e.base) return { ok: true };
  if (e.kind === 'neg' && v === -e.a) return { ok: false, trap: 'neg', msg: BASE_MSG.neg };
  if (e.kind === 'par' && v === e.a) return { ok: false, trap: 'par', msg: BASE_MSG.par };
  if (e.kind === 'wrap' && v === -e.a) return { ok: false, trap: 'wrap', msg: BASE_MSG.wrap };
  if (Math.abs(v) === e.n) return { ok: false, trap: 'exp', msg: BASE_MSG.exp };
  return { ok: false, trap: 'other', msg: BASE_MSG.other };
}

/** "3 · 3" (n factors) for n ≤ 3; never used for n ≥ 4 */
const factors = (f, n) => Array.from({ length: n }, () => f).join(' · ');
export function timesMsg(e) {
  if (e.kind === 'par') {
    return e.n >= 4
      ? fill('[[(-{a})^{n}]] זה [[-{a}]] כפול עצמו [[{n}]] פעמים, ולא [[(-{a}) · {n}]]', e)
      : fill(`[[(-{a})^{n}]] זה [[${factors('(-{a})', e.n)}]], ולא [[(-{a}) · {n}]]`, e);
  }
  return e.n >= 4
    ? fill('[[{a}^{n}]] זה [[{a}]] כפול עצמו [[{n}]] פעמים, ולא [[{a} · {n}]]', e)
    : fill(`[[{a}^{n}]] זה [[${factors('{a}', e.n)}]], ולא [[{a} · {n}]]`, e);
}
export const VALUE_MSG = {
  order: 'קודם מחשבים את החזקה, ורק אחר כך שמים לפניה את המינוס.',
  even: '[[(-{a})^{n}]] היא מכפלה של [[{n}]] גורמים, כל אחד [[-{a}]]. כשמספר הגורמים השליליים זוגי, התוצאה חיובית.',
  odd: '[[(-{a})^{n}]] היא מכפלה של [[{n}]] גורמים, כל אחד [[-{a}]]. כשמספר הגורמים השליליים אי-זוגי, התוצאה שלילית.',
  other: 'בדקו שוב את החישוב.',
};
/** value check: { ok } or { ok: false, msg, trap } */
export function checkValue(e, v) {
  if (v === e.value) return { ok: true };
  const an = pow(e.a, e.n);
  if (Math.abs(v) === e.a * e.n) return { ok: false, trap: 'times', msg: timesMsg(e) };
  if ((e.kind === 'neg' || e.kind === 'wrap') && v === an) return { ok: false, trap: 'order', msg: VALUE_MSG.order };
  if (e.kind === 'par' && e.n % 2 === 0 && v === -an) return { ok: false, trap: 'even', msg: fill(VALUE_MSG.even, e) };
  if (e.kind === 'par' && e.n % 2 === 1 && v === an) return { ok: false, trap: 'odd', msg: fill(VALUE_MSG.odd, e) };
  return { ok: false, trap: 'other', msg: VALUE_MSG.other };
}

/** One press of "בדיקה" on a card: both boxes at once.
    → { empty } (a box is empty: say nothing, the page points at it)
    | { format: msg } (not a number: a gentle note, not a try)
    | { ok, baseOk, valueOk, msg } (msg = about the first wrong box, base first) */
export function checkCard(e, baseSrc, valueSrc) {
  const b = readNum(baseSrc), v = readNum(valueSrc);
  if (b.err === 'empty' || v.err === 'empty') return { empty: true };
  if (b.err) return { format: READ_MSG[b.err], box: 'base' };
  if (v.err) return { format: READ_MSG[v.err], box: 'value' };
  const rb = checkBase(e, b.v), rv = checkValue(e, v.v);
  return { ok: rb.ok && rv.ok, baseOk: rb.ok, valueOk: rv.ok, msg: !rb.ok ? rb.msg : !rv.ok ? rv.msg : null };
}

/* ── After a right answer ─────────────────────────────────────────────────
   The expansion line under the expression: (−3) · (−3) = 9, −(3 · 3) = −9; for n ≥ 4 the
   short form (−2)⁴ = 16 / −2⁴ = −16. */
export function expansion(e) {
  if (e.n >= 4) return `[[${e.s} = ${e.value}]]`;
  if (e.kind === 'par') return `[[${factors(`(-${e.a})`, e.n)} = ${e.value}]]`;
  return `[[-(${factors(String(e.a), e.n)}) = ${e.value}]]`;
}

/** The closing line of a solved pair (in the banner). */
export function lesson(p) {
  const { a, n } = p;
  const v = pow(a, n);
  if (p.fam === 'E') return `[[(-${a})^${n} = ${v}]] אבל [[-${a}^${n} = -${v}]]. בלי סוגריים, המינוס לא שייך לבסיס.`;
  if (p.fam === 'O') return `לשני הביטויים אותה תוצאה, [[-${v}]], אבל הבסיס שונה: ב-[[(-${a})^${n}]] הבסיס הוא [[-${a}]], וב-[[-${a}^${n}]] הבסיס הוא [[${a}]]`;
  return `ב-[[(-${a}^${n})]] הסוגריים עוטפים את המינוס ואת החזקה יחד, ובכל זאת החזקה חלה רק על [[${a}]]`;
}

export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);
