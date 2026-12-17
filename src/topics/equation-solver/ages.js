/* "גילים: עכשיו ובעוד כמה שנים" in tab "תרגול נוסף" of chapter "5. שאלות מילוליות" (qtypes es-5-2-b).
   An ages story where time passes. Step 1: a small table, each age now (given) and in x years / x years ago
   (typed). Step 2: the equation of the story. Step 3: x.
   Pure logic, no React. Tests: node --test src/topics/equation-solver/ages.test.mjs
   Brief: design/qtypes-build/_night-build/brief-es-5-2-b.md

   Kinds: fut  "בעוד כמה שנים O יהיה מבוגר פי k מ-Y?"   A + x = k(B + x)
          past "לפני כמה שנים O היה מבוגר פי k מ-Y?"     A − x = k(B − x)
          sum  "בעוד כמה שנים יהיה סכום הגילים שלהם N?"  (A + x) + (B + x) = N
   A = the older one's age now, B = the younger one's, x0 = the answer (whole, 1–12).
   Typed expressions and equations are checked by VALUE with the chapter's safe parser (./words.js,
   ../new/work.js; no eval), so any equivalent form is accepted. Math inside Hebrew text is [[…]]. */
import { check, hasX } from './words.js';
import { parseEquation, linearOf } from '../new/work.js';

export const TAG = 'גילים: עכשיו ובעוד כמה שנים';
export const LABELS = { 1: 'ממלאים את הטבלה', 2: 'כותבים משוואה', 3: 'פותרים את המשוואה' };
export const ASK = 'קראו את הסיפור. קודם ממלאים טבלה של הגילים, אחר כך כותבים משוואה ופותרים.';

const BOYS = ['עומר', 'יוסי', 'איתי', 'רועי', 'אמיר', 'כרים', 'דניאל', 'תומר', 'סאמי', 'יונתן'];
const GIRLS = ['נועה', 'מאיה', 'תמר', 'שירה', 'לילא', 'יסמין', 'דנה', 'הילה', 'נור', 'רנא'];

/* pairs: the older one, the word that ties the younger one to them, the difference of ages and the oldest age */
export const PAIRS = {
  parent: { w: 0.5, D: [22, 40], maxA: 55, ks: [2, 3, 4, 5], old: () => [{ n: 'אבא', f: false }, { n: 'אמא', f: true }],
    rel: (o, y) => (o.f ? (y.f ? 'בתה' : 'בנה') : (y.f ? 'בתו' : 'בנו')) },
  grand: { w: 0.2, D: [45, 65], maxA: 80, ks: [3, 4, 5, 6], old: () => [{ n: 'סבא', f: false }, { n: 'סבתא', f: true }],
    // "הנכד שלה", not "נכדה" (which also reads "granddaughter")
    rel: (o, y) => `${y.f ? 'הנכדה' : 'הנכד'} ${o.f ? 'שלה' : 'שלו'}` },
  sib: { w: 0.3, D: [2, 9], maxA: 18, ks: [2, 3], old: null,
    rel: (o, y) => (o.f ? (y.f ? 'אחותה' : 'אחיה') : (y.f ? 'אחותו' : 'אחיו')) },
};
export const KINDS = { fut: 0.45, past: 0.3, sum: 0.25 };

const int = (R, a, b) => a + Math.floor(R() * (b - a + 1));
const pick = (R, arr) => arr[Math.floor(R() * arr.length)];
function weighted(R, obj, key = (v) => v) {
  const ents = Object.entries(obj);
  let r = R() * ents.reduce((s, [, v]) => s + key(v), 0);
  for (const [k, v] of ents) { r -= key(v); if (r < 0) return k; }
  return ents[ents.length - 1][0];
}
const ben = (p) => (p.f ? 'בת' : 'בן');
const will = (p) => (p.f ? 'תהיה' : 'יהיה');
const was = (p) => (p.f ? 'הייתה' : 'היה');
const older = (p) => (p.f ? 'מבוגרת' : 'מבוגר');
const sgn = (v) => (v < 0 ? `(${v})` : String(v));
const close = (u, v) => Math.abs(u - v) < 1e-7 * Math.max(1, Math.abs(u), Math.abs(v));

/** the numbers of one story (null = draw again) */
function numbers(R, kind, P) {
  const k = pick(R, P.ks), x0 = int(R, 1, 12);
  let A, B;
  if (kind === 'fut') { B = int(R, 1, 20); A = k * (B + x0) - x0; }
  else if (kind === 'past') { B = int(R, x0 + 1, x0 + 20); A = k * (B - x0) + x0; }
  else { B = int(R, 2, 20); A = B + int(R, P.D[0], P.D[1]); }
  const D = A - B;
  if (B < 2 || D < P.D[0] || D > P.D[1] || A > P.maxA) return null;
  if (kind === 'sum' && x0 < 2) return null;
  const N = kind === 'sum' ? A + B + 2 * x0 : null;
  return { A, B, k: kind === 'sum' ? null : k, x0, N };
}

function people(R, P) {
  const y = R() < 0.5 ? { n: pick(R, BOYS), f: false } : { n: pick(R, GIRLS), f: true };
  if (P.old) return [pick(R, P.old()), y];
  let o;
  do { o = R() < 0.5 ? { n: pick(R, BOYS), f: false } : { n: pick(R, GIRLS), f: true }; } while (o.n === y.n);
  return [o, y];
}

/** one exercise */
export function makeAges(R = Math.random, avoid = []) {
  for (let guard = 0; guard < 2000; guard++) {
    const kind = weighted(R, KINDS);
    const pk = weighted(R, PAIRS, (p) => p.w);
    const P = PAIRS[pk];
    const nums = numbers(R, kind, P);
    if (!nums) continue;
    const { A, B, k, x0, N } = nums;
    const key = `${kind}:${A}:${B}:${k || N}`;
    if (avoid.includes(key)) continue;
    const [O, Y] = people(R, P);
    return build({ kind, pair: pk, O, Y, A, B, k, x0, N, key, rel: P.rel(O, Y) });
  }
  throw new Error('ages: no story');
}

function build(e) {
  const { kind, O, Y, A, B, k, x0, N, rel } = e;
  const past = kind === 'past';
  const op = past ? '-' : '+';
  const exO = `${A} ${op} x`, exY = `${B} ${op} x`;
  const story = [`${O.n} ${ben(O)} [[${A}]], ו${rel} ${Y.n} ${ben(Y)} [[${B}]].`];
  if (kind === 'fut') story.push(`בעוד כמה שנים ${will(O)} ${O.n} ${older(O)} פי [[${k}]] מ${Y.n}?`);
  else if (past) story.push(`לפני כמה שנים ${was(O)} ${O.n} ${older(O)} פי [[${k}]] מ${Y.n}?`);
  else story.push(`בעוד כמה שנים יהיה סכום הגילים שלהם [[${N}]]?`);

  const when = past ? 'לפני [[x]] שנים' : 'בעוד [[x]] שנים';
  const head = ['עכשיו', when];
  const ask1 = past ? 'השלימו בטבלה: מה היה הגיל של כל אחד לפני [[x]] שנים?' : 'השלימו בטבלה: מה יהיה הגיל של כל אחד בעוד [[x]] שנים?';
  const part = (p, a, ex) => ({
    label: `הגיל של ${p.n}`, ans: ex, name: p.n,
    traps: past ? [
      [`${a}+x`, `לפני [[x]] שנים כל אחד היה צעיר יותר: הגיל קטן, ולכן מחסירים [[x]] מהגיל של עכשיו.`],
      [`x-${a}`, 'מתחילים מהגיל של עכשיו ומחסירים ממנו את [[x]] השנים.'],
      [`${a}x`, `לא כופלים: [[${a}x]] הוא [[${a}]] כפול [[x]]. לפני [[x]] שנים מחסירים [[x]] מהגיל.`],
      ['x', '[[x]] הוא מספר השנים שעברו מאז, לא הגיל. הגיל אז הוא הגיל של עכשיו פחות [[x]].'],
    ] : [
      [`${a}-x`, 'בעוד [[x]] שנים כל אחד מתבגר: הגיל גדל, ולכן מוסיפים [[x]] לגיל של עכשיו.'],
      [`${a}x`, `לא כופלים: [[${a}x]] הוא [[${a}]] כפול [[x]]. בעוד [[x]] שנים מוסיפים [[x]] לגיל.`],
      ['x', '[[x]] הוא מספר השנים שעוברות, לא הגיל. הגיל אז הוא הגיל של עכשיו ועוד [[x]].'],
    ],
    hint: past ? 'לפני [[x]] שנים: הגיל של עכשיו פחות [[x]].' : 'בעוד [[x]] שנים: הגיל של עכשיו ועוד [[x]].',
  });
  const parts = [part(O, A, exO), part(Y, B, exY)];

  const eq = kind === 'sum' ? `(${exO}) + (${exY}) = ${N}` : `${exO} = ${k}(${exY})`;
  const ask2 = kind === 'sum'
    ? `כתבו משוואה מהביטויים שבטבלה: סכום שני הגילים יהיה [[${N}]].`
    : `כתבו משוואה מהביטויים שבטבלה: הגיל של ${O.n} ${past ? was(O) : will(O)} פי [[${k}]] מהגיל של ${Y.n}.`;
  const ask3 = 'פתרו את המשוואה. כמה זה [[x]]?';

  // the solution lines (every one true at x0; ages.test.mjs checks)
  const steps = [`הטבלה: [[${exO}]] ו-[[${exY}]]`, `המשוואה: [[${eq}]]`];
  if (kind === 'fut') {
    const kB = k * B, c = A - kB;   // A + x = kB + kx → A − kB = (k − 1)x
    steps.push(`פותחים סוגריים: [[${A} + x = ${kB} + ${k}x]]`);
    steps.push(`מחסירים [[${kB}]] ו-[[x]] משני האגפים: [[${c} = ${k - 1 === 1 ? '' : k - 1}x]]`);
  } else if (past) {
    const kB = k * B, c = kB - A;   // A − x = kB − kx → (k − 1)x = kB − A
    steps.push(`פותחים סוגריים: [[${A} - x = ${kB} - ${k}x]]`);
    steps.push(`מוסיפים [[${k}x]] ומחסירים [[${A}]] משני האגפים: [[${k - 1 === 1 ? '' : k - 1}x = ${c}]]`);
  } else {
    steps.push(`מכנסים איברים דומים: [[2x + ${A + B} = ${N}]]`);
    steps.push(`מחסירים [[${A + B}]] משני האגפים: [[2x = ${N - A - B}]]`);
  }
  if (kind === 'sum' || k > 2) steps.push(`מחלקים ב-[[${kind === 'sum' ? 2 : k - 1}]]: [[x = ${x0}]]`);
  else if (kind === 'fut') steps.push(`כלומר [[x = ${x0}]]`);

  const a1 = past ? A - x0 : A + x0, b1 = past ? B - x0 : B + x0;
  const tense = past ? was : will;
  const then = past ? `לפני [[${x0}]] שנים` : `בעוד [[${x0}]] שנים`;
  const proof = kind === 'sum' ? `[[${a1} + ${b1} = ${N}]]` : `[[${a1} = ${k} · ${b1}]]`;
  const win = `כל הכבוד! ${then} ${O.n} ${tense(O)} ${ben(O)} [[${a1}]] ו${Y.n} ${tense(Y)} ${ben(Y)} [[${b1}]], ו-${proof}.`;

  return { ...e, story, head, ask1, parts, eq, ask2, ask3, steps, win, ages: [a1, b1], exO, exY };
}

/** a deck: no same story within the last 10, the kind changes often */
export function deck(R = Math.random) {
  const seen = [];
  let n = 0;
  return () => {
    const ex = makeAges(R, seen.slice(-10));
    seen.push(ex.key);
    return { ...ex, n: ++n };
  };
}

/* ── checks ── */

/** step 1: both cells → { ok, cells: [true|false|null], msg, format } (null = not checked: format problem) */
export function checkTable(vals, ex) {
  const res = [0, 1].map((i) => {
    const s = String(vals[i] == null ? '' : vals[i]).trim();
    if (!s) return { ok: false, format: true, msg: `השלימו בטבלה גם את הגיל של ${ex.parts[i].name}.` };
    const r = check(s, ex.parts[i], ex.parts);
    return r.format ? { ...r, msg: `${ex.parts[i].name}: ${r.msg}` } : r;
  });
  const fmt = res.findIndex((r) => !r.ok && r.format);
  if (fmt >= 0) return { ok: false, format: true, at: fmt, msg: res[fmt].msg, cells: res.map((r) => (r.ok ? true : null)) };
  const bad = res.findIndex((r) => !r.ok);
  if (bad >= 0) return { ok: false, at: bad, msg: `${ex.parts[bad].name}: ${res[bad].msg}`, cells: res.map((r) => r.ok) };
  return { ok: true, cells: [true, true] };
}

const bareX = (n) => n.t === 'x' || (n.t === 'grp' && bareX(n.a));

/** step 2: the equation → { ok } | { ok: false, format?, msg } */
export function checkEq(src, ex) {
  const r = parseEquation(src);
  if (!r.ok) return { ok: false, format: true, msg: r.msg };
  const { L, R } = r;
  if (!hasX(L) && !hasX(R)) return { ok: false, format: true, msg: 'במשוואה צריך להופיע הנעלם [[x]]: מספר השנים שמחפשים.' };
  if ((bareX(L) && !hasX(R)) || (bareX(R) && !hasX(L))) {
    return { ok: false, format: true, msg: 'זו כבר התוצאה. כתבו קודם את המשוואה שיוצאת מהטבלה.' };
  }
  const lin = linearOf(L, R);
  if (!lin) return { ok: false, msg: 'זו לא משוואה כמו בסיפור. בנו אותה מהביטויים שבטבלה.' };
  const { A, B, k, x0, N, kind, O, Y } = ex;
  if (close(lin.a, 0)) {
    if (close(lin.b, 0)) return { ok: false, msg: 'המשוואה נכונה לכל [[x]], ולכן אי אפשר למצוא ממנה את [[x]]. בדקו שהשתמשתם בנתונים מהסיפור.' };
    if (kind === 'sum') return { ok: false, msg: 'ה-[[x]] נעלם מהמשוואה. בדקו שכתבתם את שני הגילים מהטבלה.' };
    return { ok: false, msg: `ה-[[x]] נעלם מהמשוואה. פי [[${k}]] מכל הגיל [[${ex.exY}]]: צריך סוגריים, [[${k}(${ex.exY})]].` };
  }
  const root = -lin.b / lin.a;
  if (close(root, x0)) return { ok: true };
  if (kind === 'sum') {
    if (close(root, 2 * x0)) return { ok: false, msg: `שניהם מתבגרים: כל אחד מקבל [[x]] שנים. חברו את שני הביטויים מהטבלה: [[${ex.exO}]] ו-[[${ex.exY}]].` };
    if (close(root, -x0)) return { ok: false, msg: 'בעוד [[x]] שנים הגילים גדלים: השתמשו בביטויים מהטבלה.' };
    return { ok: false, msg: `המשוואה עוד לא מתאימה לסיפור. סכום שני הביטויים מהטבלה צריך להיות [[${N}]].` };
  }
  const s = kind === 'past' ? -1 : 1;
  const rootOf = (a, b) => -b / a;   // a·x + b = 0
  // k(A ± x) = B ± x  → the older one and the younger one swapped
  if (close(root, rootOf(s * k - s, k * A - B))) return { ok: false, msg: `${O.n} ${older(O)} יותר, ולכן הגיל של ${O.n} הוא פי [[${k}]] מהגיל של ${Y.n}: [[${k}]] כופל את הגיל של ${Y.n}.` };
  // A ± x = kB  → the younger one did not age
  if (close(root, rootOf(s, A - k * B))) {
    const grew = kind === 'past' ? (Y.f ? 'הייתה צעירה יותר' : 'היה צעיר יותר') : (Y.f ? 'מתבגרת' : 'מתבגר');
    return { ok: false, msg: `גם ${Y.n} ${grew}: הגיל ${Y.f ? 'שלה' : 'שלו'} אז הוא [[${ex.exY}]]. כופלים פי [[${k}]] את כל הביטוי, בסוגריים.` };
  }
  // the time went the other way (+x in a past story, −x in a future one)
  if (close(root, -x0)) return { ok: false, msg: kind === 'past' ? 'לפני [[x]] שנים הגילים היו קטנים יותר: השתמשו בביטויים מהטבלה, עם מינוס.' : 'בעוד [[x]] שנים הגילים גדלים: השתמשו בביטויים מהטבלה, עם פלוס.' };
  return { ok: false, msg: `המשוואה עוד לא מתאימה לסיפור. בדקו: הגיל של ${O.n} ${kind === 'past' ? 'אז' : 'בעוד [[x]] שנים'} שווה ל-[[${k}]] כפול הגיל של ${Y.n} ${kind === 'past' ? 'אז' : 'באותו זמן'}.` };
}

/** step 3: x → { ok } | { ok: false, format?, msg } */
export function checkX(src, ex) {
  const s = String(src == null ? '' : src).replace(/[‎‏‪-‮⁦-⁩\s]/g, '').replace(/[−–—]/g, '-').replace(/^[xX]=/, '');
  if (!s) return { ok: false, format: true, msg: 'כתבו כאן מספר' };
  if (!/^-?\d+(\.\d+)?$/.test(s)) return { ok: false, format: true, msg: 'כאן כותבים מספר אחד: כמה זה [[x]].' };
  const v = Number(s);
  const { A, B, k, x0, N, kind, O, Y } = ex;
  if (close(v, x0)) return { ok: true };
  const past = kind === 'past';
  const [a1, b1] = ex.ages;
  if (close(v, a1) || close(v, b1)) {
    const who = close(v, a1) ? O : Y;
    return { ok: false, msg: past ? `[[${v}]] הוא הגיל של ${who.n} אז. [[x]] הוא מספר השנים שעברו מאז.` : `[[${v}]] הוא הגיל של ${who.n} באותו זמן. [[x]] הוא מספר השנים שעוברות עד אז.` };
  }
  const op = past ? '-' : '+';
  const lo = (a) => a + (past ? -v : v);
  if (kind === 'sum') {
    return { ok: false, msg: `נציב [[x = ${v}]]: [[(${A} + ${sgn(v)}) + (${B} + ${sgn(v)}) = ${lo(A) + lo(B)}]], ולא [[${N}]]. פתרו שוב את המשוואה.` };
  }
  return { ok: false, msg: `נציב [[x = ${v}]]: באגף אחד [[${A} ${op} ${sgn(v)} = ${lo(A)}]], ובשני [[${k}(${B} ${op} ${sgn(v)}) = ${k * lo(B)}]]. הם לא שווים: פתרו שוב את המשוואה.` };
}
