/* "כפל וחילוק באותו תרגיל" (qtypes pr-2-2-g), tab "תרגול נוסף" of chapter "2. חוקי חזקות" (unit "2. חילוק חזקות").
   One exercise with a multiplication AND a division of powers of one base, drawn as the chapter draws every
   division: a fraction, never "÷" (board #122). Two forms:
     F1  {a^p · a^q|a^r}   (the idea's: a product over one power)   e = p + q − r
     F3  {a^p|a^q · a^r}   (one power over a product)                e = p − q − r
   Step 1: the exponent e. Step 2: the number a^e, asked only by the chapter's rule (bigOk, hidden-base.js:
   at most 100,000, base 10 up to 10⁶); otherwise the chapter's "stays a power" line.
   An exponent 1 is written bare (3^1 → 3). Every exponent on screen is 1–10 (board #130).
   Pure logic, no React. Exact (BigInt), never a float. Tests: node --test src/topics/powers-roots/mul-div.test.mjs
   Math inside Hebrew is [[…]] (drawn by M, src/topics/new/rich.jsx); {A|B} = A over B. */
import { readInt, th, bigOk, trap3, msg3, NOTE } from './hidden-base.js';

const B = (x) => BigInt(x);
const ex = (e) => (String(e).length > 1 ? `{${e}}` : String(e));
/** on screen: 3^1 is written 3 */
export const pw = (a, e) => (e === 1 ? `${a}` : `${a}^${ex(e)}`);

export const BASES = [2, 3, 4, 5, 6, 7, 8, 9, 10];
export const ES = [2, 3, 4, 5, 6, 7, 8];
export const eOf = (f, p, q, r) => (f === 'F1' ? p + q - r : p - q - r);

/* every mistake as the values that show it (an item where one equals e is left out, so every mistake stays
   visible). bare: the bare a read as a^0. den: the denominator left out (F1) / one of its two powers left
   out or the second one added (F3). all: every exponent added. prod: the exponents of a product multiplied.
   divx: the exponents divided. */
export function trapVals(f, p, q, r) {
  const v = {};
  const e = eOf(f, p, q, r);
  if (f === 'F1' && (p === 1 || q === 1)) v.bare = [e - 1];
  if ((f === 'F1' && r === 1) || (f === 'F3' && (q === 1 || r === 1))) v.bare = [e + 1];
  v.den = f === 'F1' ? [p + q] : [...new Set([p - q, p - r, p - q + r, p - r + q])];
  v.all = [p + q + r];
  if (f === 'F1' && p >= 2 && q >= 2) v.prod = [p * q - r];
  if (f === 'F3' && q >= 2 && r >= 2) v.prod = [p - q * r];
  if (f === 'F1' && r >= 2 && (p + q) % r === 0) v.divx = [(p + q) / r];
  if (f === 'F3' && p % (q + r) === 0) v.divx = [p / (q + r)];
  return v;
}

function buildItems() {
  const out = [];
  for (const f of ['F1', 'F3']) for (let p = 1; p <= 10; p++) for (let q = 1; q <= 10; q++) for (let r = 1; r <= 10; r++) {
    const e = eOf(f, p, q, r);
    if (!ES.includes(e)) continue;
    if ([p, q, r].includes(e)) continue;                       // "copy an exponent you see" is never right
    const ones = [p, q, r].filter((x) => x === 1).length;
    if (ones > 1) continue;                                    // at most one bare factor
    if (Object.values(trapVals(f, p, q, r)).flat().includes(e)) continue;
    out.push(Object.freeze({ f, p, q, r, e, bare: ones === 1 }));
  }
  return out;
}
/** F1 243 plain + 82 bare, F3 15 plain + 36 bare */
export const ITEMS = buildItems();
const keyOf = (it) => `${it.f},${it.p},${it.q},${it.r}`;

/** the idea's own card: 3⁴ · 3⁵ over 3⁷ → 2, 9 */
export const IDEA = Object.freeze({ a: 3, f: 'F1', p: 4, q: 5, r: 7, e: 2, bare: false });

/** shuffled bags of 5 (F1, F1, F1, F3, BARE; BARE takes F1 with chance 0.6, else F3). The base first (never
    the one before), then e uniformly 2–8; a heavy number (a^e > 10,000, a ≠ 10) draws e once more (Lead
    ruling: by hand without a calculator); a form with no item for e draws again. No item again within 10
    cards. With `idea`, the first card is the idea's own. */
export function makeDeck(rand = Math.random, { idea = false } = {}) {
  const pick = (k) => Math.floor(rand() * k) % k;
  let bag = [];
  let lastA = null;
  let first = !!idea;
  const recent = [];
  return () => {
    if (first) {
      first = false;
      lastA = IDEA.a;
      recent.push(keyOf(IDEA));
      return { ...IDEA };
    }
    if (!bag.length) {
      bag = ['F1', 'F1', 'F1', 'F3', 'BARE'];
      for (let i = bag.length - 1; i > 0; i--) { const j = pick(i + 1); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    }
    const tag = bag.shift();
    const bare = tag === 'BARE';
    for (let g = 0; g < 500; g++) {
      let a;
      do { a = BASES[pick(BASES.length)]; } while (a === lastA);
      let e = ES[pick(ES.length)];
      if (a !== 10 && B(a) ** B(e) > 10000n) e = ES[pick(ES.length)];
      const f = bare ? (rand() < 0.6 ? 'F1' : 'F3') : tag;
      const pool = ITEMS.filter((i) => i.f === f && i.e === e && i.bare === bare && !recent.includes(keyOf(i)));
      if (!pool.length) continue;
      const it = pool[pick(pool.length)];
      lastA = a;
      recent.push(keyOf(it));
      if (recent.length > 10) recent.shift();
      return { ...it, a };
    }
    throw new Error('mul-div: deck stuck');
  };
}

/* ── What the screen shows ─────────────────────────────────────────────── */
export const numer = (it) => (it.f === 'F1' ? `${pw(it.a, it.p)} · ${pw(it.a, it.q)}` : pw(it.a, it.p));
export const denom = (it) => (it.f === 'F1' ? pw(it.a, it.r) : `${pw(it.a, it.q)} · ${pw(it.a, it.r)}`);
/** the fraction itself: {3^4 · 3^5|3^7} */
export const exercise = (it) => `{${numer(it)}|${denom(it)}}`;
/** the row of step 1 with "?" where the box stands (tests; the page builds the row in JSX) */
export const rowText = (it) => `${exercise(it)} = ${it.a}^?`;
/** for a screen reader */
export function rowAria(it) {
  const { a, p, q, r, f } = it;
  const say = (e) => (e === 1 ? `${a}` : `${a} בחזקת ${e}`);
  const nu = f === 'F1' ? `${say(p)} כפול ${say(q)}` : say(p);
  const de = f === 'F1' ? say(r) : `${say(q)} כפול ${say(r)}`;
  return `שבר: במונה ${nu}, במכנה ${de}. השבר שווה ${a} בחזקת מעריך חסר`;
}
const sumExpr = (it) => (it.f === 'F1' ? `${it.p}+${it.q}-${it.r}` : `${it.p}-${it.q}-${it.r}`);
/** solved / shown line of step 1: {3^4 · 3^5|3^7} = 3^{4+5-7} = 3^2 */
export const line1 = (it) => `${exercise(it)} = ${it.a}^{${sumExpr(it)}} = ${pw(it.a, it.e)}`;
export const asks = (it) => bigOk(it.a, it.e);
export const value = (it) => B(it.a) ** B(it.e);
/** the head of step 2's row and its solved line: 3^2 = 9 */
export const head2 = (it) => `${it.a}^${ex(it.e)}`;
export const line2 = (it) => `${head2(it)} = ${th(value(it))}`;
export const aria2 = (it) => `${it.a} בחזקת ${it.e} שווה`;

/** the closing line: one Hebrew lead and the whole chain (the number only when the chapter asks it) */
export function lesson(it) {
  const tail = asks(it) ? ` = ${th(value(it))}` : '';
  const chain = `[[${line1(it)}${tail}]]`;
  if (it.bare) return `[[${it.a}]] לבד הוא [[${it.a}^1]], ולכן מחשבים כך: ${chain}.`;
  return it.f === 'F1' ? `במונה מחברים את המעריכים, ואת המעריך שבמכנה מחסרים: ${chain}.`
    : `מהמעריך שבמונה מחסרים את שני המעריכים שבמכנה: ${chain}.`;
}

export const TEXT = {
  title: 'כפל וחילוק באותו תרגיל',
  intro: 'בתרגיל יש גם כפל וגם חילוק של חזקות עם אותו בסיס.',
  labels: { 1: 'שלב 1 — מצאו את המעריך', 2: 'שלב 2 — חשבו את התוצאה המספרית' },
  big: 'התוצאה היא מספר גדול מאוד, ולכן משאירים אותה בכתיב חזקה.',
  noteExp: NOTE.exp,
  noteVal: NOTE.value,
  ariaExp: 'המעריך',
  ariaVal: 'התוצאה',
  check: 'בדיקה',
  show: 'הצגת התשובה',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
};
export const countLine = (k) => (k === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${k} תרגילים`);

/* ── Checking ──────────────────────────────────────────────────────────── */
const bareBelow = (it) => (it.f === 'F1' ? it.r === 1 : it.q === 1 || it.r === 1);

/** step 1: which mistake x shows (first match wins). prod / divx only when x is not one of the card's own
    exponents (typing an exponent you see is not "multiplied" / "divided"; it falls to generic). */
export function trap1(it, x) {
  if (x === it.e) return 'right';
  const tv = trapVals(it.f, it.p, it.q, it.r);
  const own = [it.p, it.q, it.r].includes(x);
  for (const k of ['bare', 'den', 'all', 'prod', 'divx']) {
    if ((k === 'prod' || k === 'divx') && own) continue;
    if (k in tv && tv[k].includes(x)) return k;
  }
  return 'generic';
}
export function msg1(it, t, wrongBefore) {
  const { a, p, q, r, f } = it;
  const note = bareBelow(it) ? ` שימו לב: [[${a}]] לבד הוא [[${a}^1]].` : '';
  if (t === 'bare') return `[[${a}]] לבד הוא [[${a}^1]]: גם המעריך [[1]] נכנס לחשבון.`;
  if (t === 'den') return f === 'F1'
    ? `גם [[${pw(a, r)}]] שבמכנה נכנס לחשבון: מחלקים בו, ולכן מחסרים את המעריך שלו.`
    : `במכנה יש כפל: [[${pw(a, q)} · ${pw(a, r)} = ${a}^{${q}+${r}} = ${a}^${ex(q + r)}]]. מחלקים בכל המכנה, ולכן מחסרים את שני המעריכים.`;
  if (t === 'all') return f === 'F1'
    ? `[[${pw(a, r)}]] נמצא במכנה, ולכן מחסרים את המעריך [[${r}]], ולא מחברים אותו.${note}`
    : `[[${denom(it)}]] נמצא במכנה, ולכן מחסרים את שני המעריכים, ולא מחברים אותם.${note}`;
  if (t === 'prod') return 'בכפל חזקות עם אותו בסיס מחברים את המעריכים, ולא כופלים אותם.';
  if (t === 'divx') return 'בחילוק חזקות עם אותו בסיס מחסרים את המעריכים, ולא מחלקים אותם.';
  if (!wrongBefore) return 'בדקו שוב: מה עושים עם המעריכים בכפל חזקות, ומה בחילוק?';
  return f === 'F1' ? `במונה מחברים את המעריכים, ואת המעריך שבמכנה מחסרים: [[${p} + ${q} - ${r}]].`
    : `מהמעריך שבמונה מחסרים את שני המעריכים שבמכנה: [[${p} - ${q} - ${r}]].`;
}

/** one step's check. step 1: the exponent; step 2: the number (grouped "1,000" / "1 000" read too).
    {empty} | {note: text} | {ok} | {trap, msg}. wrongBefore = counted wrong tries of this step so far. */
export function check(it, step, src, wrongBefore = 0) {
  const rd = readInt(src, step === 2);
  if (rd.empty) return { empty: true };
  if (rd.format) return { note: step === 2 ? TEXT.noteVal : TEXT.noteExp };
  if (step === 1) {
    const x = Number(rd.v); // a 3-character box: a safe whole Number
    const t = trap1(it, x);
    return t === 'right' ? { ok: true } : { trap: t, msg: msg1(it, t, wrongBefore) };
  }
  const s = { a: it.a, s: it.e };
  const t = trap3(s, rd.v);
  return t === 'right' ? { ok: true } : { trap: t, msg: msg3(s, rd.v) };
}
