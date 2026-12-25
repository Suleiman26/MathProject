/* "חבילת הגלישה" (qtypes es-5-2-c) in tab "תרגול נוסף" of chapter "5. שאלות מילוליות".
   A phone data-plan story: the package (P GB), what is already used (U) or what is left now (S), the use per day (r).
   Step 1: the equation (typed, checked by VALUE with the chapter's safe parser: linear, its root = x0, and its numbers
   come from the story). Step 2: x. Pure logic, no React. Tests: node --test src/topics/equation-solver/dataPlan.test.mjs
   Component: ./DataTab.jsx. Brief: design/qtypes-build/_night-build/brief-es-5-2-c.md.

   Kinds (x0 = days, whole 3…30):
     left   "אחרי כמה ימים יישארו L?"             U + r·x = P − L   (L = P − U − r·x0)
     now    "נשארו לה עכשיו S … יישארו L?"        S − r·x = L       (S = P − U; fixes board #221: the other direction)
     out    "אחרי כמה ימים החבילה תיגמר?"         U + r·x = P
     total  "…תנצל בסך הכול T ג׳יגה?"             U + r·x = T       (T < P)
   Numbers (fixes board #221, "more varied"): 24 packages, 19 daily uses, no package / daily use / number of days again
   within the last cards; every amount is whole or a half, so the solving stays friendly. Math inside Hebrew is [[…]]. */
import { hasX, evalAst } from './words.js';
import { parseEquation, linearOf } from '../new/work.js';
import { makeR, num } from '../new/core.js';

export const TAG = 'חבילת הגלישה';
export const LABELS = { 1: 'שלב 1: כותבים משוואה', 2: 'שלב 2: פותרים את המשוואה' };
export const ASK = 'קראו את הסיפור, כתבו משוואה ופתרו אותה. נסמן ב-[[x]] את מספר הימים מעכשיו';
export const ASK2 = 'פתרו את המשוואה. אחרי כמה ימים?';

const GIRLS = ['נוי', 'מאיה', 'תמר', 'שירה', 'לילא', 'יסמין', 'דנה', 'נור', 'רנא', 'הילה'];
const BOYS = ['עומר', 'איתי', 'רועי', 'אמיר', 'כרים', 'דניאל', 'תומר', 'סאמי', 'יונתן', 'אדם'];
export const PS = [8, 10, 12, 15, 16, 18, 20, 24, 25, 30, 35, 36, 40, 45, 48, 50, 60, 64, 75, 80, 90, 100, 120, 150];
export const RS = [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.2, 1.4, 1.5, 1.6, 1.8, 2.2, 2.4, 2.5, 2.8, 3.2, 3.5, 4.5];
export const KINDS = { left: 0.3, now: 0.25, out: 0.2, total: 0.25 };

const close = (u, v) => Math.abs(u - v) < 1e-7 * Math.max(1, Math.abs(u), Math.abs(v));
const r1 = (v) => Math.round(v * 10) / 10;
const half = (v) => Number.isInteger(r1(v * 2));

function numbers(R, kind) {
  const P = R.pick(PS), r = R.pick(RS), x0 = R.int(3, 30);
  const used = r1(r * x0);
  if (!half(used) || used < P / 8 || used > P * 0.9) return null;     // the days must be seen on the meter
  let U, L = null, T = null;
  if (kind === 'out') U = r1(P - used);
  else {
    U = R.int(2, Math.floor(P * 0.6));
    if (kind === 'total') { T = r1(U + used); if (T > P - 1) return null; } else { L = r1(P - U - used); if (L < 2) return null; }
  }
  if (U < 2 || U > P * 0.7) return null;
  const S = r1(P - U);
  // every mistake that gets its own message has its own root, different from the answer
  const slips = kind === 'left' ? [(P - L) / r, (L - U) / r, L / r] : kind === 'now' ? [L / r, S / r, (P - L) / r, (L - S) / r] : [(kind === 'out' ? P : T) / r];
  if (slips.some((v, i) => close(v, x0) || slips.some((w, j) => j > i && close(v, w)))) return null;
  return { P, r, x0, U, L, T, S, W: r1(U + used) };
}

/** one exercise */
export function make(R = makeR(), kind = null) {
  let k = kind;
  if (!k) { let t = R.rand(); k = 'left'; for (const [kk, w] of Object.entries(KINDS)) { t -= w; if (t < 0) { k = kk; break; } } }
  for (let g = 0; g < 5000; g++) {
    const n = numbers(R, k);
    if (!n) continue;
    const girl = R.rand() < 0.5;
    return build({ kind: k, name: R.pick(girl ? GIRLS : BOYS), f: girl, ...n });
  }
  throw new Error('dataPlan: no story');
}

function build(e) {
  const { kind, name, f, P, r, x0, U, L, T, W, S } = e;
  const she = f ? 'היא' : 'הוא', her = f ? 'לה' : 'לו';
  const n = num, daily = `ומעכשיו ${f ? 'היא מנצלת' : 'הוא מנצל'} [[${n(r)}]] ג׳יגה ביום.`;
  const now = kind === 'now';
  const story = [now
    ? `בחבילת הגלישה של ${name} יש [[${P}]] ג׳יגה. נשארו ${her} [[${n(S)}]] ג׳יגה, ${daily}`
    : `בחבילת הגלישה של ${name} יש [[${P}]] ג׳יגה. ${she} כבר ${f ? 'ניצלה' : 'ניצל'} [[${n(U)}]] ג׳יגה, ${daily}`];
  if (now) story.push(`אחרי כמה ימים יישארו ${her} רק [[${n(L)}]] ג׳יגה?`);
  else if (kind === 'left') story.push(`אחרי כמה ימים יישארו ${her} [[${n(L)}]] ג׳יגה?`);
  else if (kind === 'out') story.push('אחרי כמה ימים החבילה תיגמר?');
  else story.push(`אחרי כמה ימים ${f ? 'היא תנצל' : 'הוא ינצל'} בסך הכול [[${n(T)}]] ג׳יגה מהחבילה?`);
  const target = kind === 'left' ? r1(P - L) : kind === 'out' ? P : now ? L : T;
  const ask1 = now ? 'כתבו משוואה: כמה ג׳יגה יישארו אחרי [[x]] ימים, וכמה זה צריך להיות?'
    : kind === 'left'
      ? 'כתבו משוואה: כמה ג׳יגה ינוצלו בסך הכול אחרי [[x]] ימים, וכמה זה צריך להיות כדי שיישאר מה שבשאלה?'
      : 'כתבו משוואה: כמה ג׳יגה ינוצלו בסך הכול אחרי [[x]] ימים, וכמה זה צריך להיות?';
  const eq = now ? `${n(S)} - ${n(r)}x = ${n(L)}` : `${n(U)} + ${n(r)}x = ${n(target)}`;
  const steps = [];
  if (kind === 'left') steps.push(`כדי שיישארו [[${n(L)}]] ג׳יגה, צריך לנצל בסך הכול [[${P} - ${n(L)} = ${n(target)}]] ג׳יגה`);
  if (kind === 'out') steps.push(`החבילה נגמרת כשמנצלים את כל [[${P}]] הג׳יגה`);
  if (now) {
    steps.push(`אחרי [[x]] ימים ינוצלו עוד [[${n(r)}x]] ג׳יגה ויישארו [[${n(S)} - ${n(r)}x]], ולכן המשוואה: [[${eq}]]`);
    steps.push(`מחסירים [[${n(S)}]] משני האגפים: [[-${n(r)}x = ${n(r1(L - S))}]]`);
    steps.push(`מחלקים ב-[[-${n(r)}]]: [[x = ${x0}]]`);
  } else {
    steps.push(`אחרי [[x]] ימים נוצלו [[${n(U)} + ${n(r)}x]] ג׳יגה, ולכן המשוואה: [[${eq}]]`);
    steps.push(`מחסירים [[${n(U)}]] משני האגפים: [[${n(r)}x = ${n(r1(target - U))}]]`);
    steps.push(`מחלקים ב-[[${n(r)}]]: [[x = ${x0}]]`);
  }
  const days = `אחרי [[${x0}]] ימים`;
  const after = `${days} ${name} ${f ? 'ניצלה' : 'ניצל'} [[${n(U)} + ${n(r)} * ${x0} = ${n(W)}]] ג׳יגה`;
  const win = now ? `כל הכבוד! ${days} נשארו ${her} [[${n(S)} - ${n(r)} * ${x0} = ${n(L)}]] ג׳יגה`
    : kind === 'left' ? `כל הכבוד! ${after}, ונשארו ${her} [[${P} - ${n(W)} = ${n(L)}]] ג׳יגה`
      : kind === 'out' ? `כל הכבוד! ${after}: כל החבילה` : `כל הכבוד! ${after}`;
  // the numbers in the story's equation, in each way of writing it: used so far, left so far, "package − used − …" (checkEq)
  const known = [[U, W], [S, r1(P - W)], [P, U, r1(P - W)]].map((l) => l.filter((v) => v > 0));
  return { ...e, story, ask1, eq, target, steps, win, known, key: `${kind}:${P}:${U}:${r}:${x0}` };
}

/** no package, daily use or number of days that was on one of the last cards, and three cards in a row are of three kinds */
export function deck(rand = Math.random) {
  const R = makeR(rand);
  const seen = [];
  let n = 0;
  const fresh = (t) => {
    const last = seen.slice(-5), kinds = seen.slice(-2);
    return last.every((o) => o.P !== t.P && o.r !== t.r && o.x0 !== t.x0 && o.name !== t.name) && kinds.every((o) => o.kind !== t.kind);
  };
  return () => {
    let ex = null;
    for (let g = 0; !ex && g < 200; g++) { const t = make(R); if (fresh(t)) ex = t; }
    if (!ex) ex = make(R);
    seen.push(ex);
    return { ...ex, n: ++n };
  };
}

const bareX = (n) => n.t === 'x' || (n.t === 'grp' && bareX(n.a));

/** step 1: the equation → { ok } | { ok: false, format?, msg } */
export function checkEq(src, ex) {
  const p = parseEquation(src);
  if (!p.ok) return { ok: false, format: true, msg: p.msg };
  const { L: A, R: B } = p;
  if (!hasX(A) && !hasX(B)) return { ok: false, format: true, msg: 'במשוואה צריך להופיע הנעלם [[x]]: מספר הימים' };
  if ((bareX(A) && !hasX(B)) || (bareX(B) && !hasX(A))) return { ok: false, format: true, msg: 'זו כבר התוצאה. כתבו קודם את המשוואה שיוצאת מהסיפור' };
  const lin = linearOf(A, B);
  if (!lin) return { ok: false, msg: 'זו לא משוואה כמו בסיפור. בכל יום מתווספים אותם [[' + num(ex.r) + ']] ג׳יגה' };
  if (close(lin.a, 0)) {
    if (close(lin.b, 0)) return { ok: false, msg: 'המשוואה נכונה לכל [[x]], ולכן אי אפשר למצוא ממנה את [[x]]. בדקו שהשתמשתם בנתונים מהסיפור' };
    return { ok: false, msg: `ה-[[x]] נעלם מהמשוואה. בכל יום מנצלים [[${num(ex.r)}]] ג׳יגה, כלומר אחרי [[x]] ימים [[${num(ex.r)}x]]` };
  }
  const res = judge(-lin.b / lin.a, ex, 'eq');
  if (res.ok && !fromStory(A, B, lin, ex)) {
    return { ok: false, format: true, msg: `המשוואה נותנת את הפתרון הנכון, אבל לא רואים בה את הסיפור. כתבו אותה עם המספרים מהסיפור: בכל יום מנצלים [[${num(ex.r)}]] ג׳יגה, כלומר אחרי [[x]] ימים [[${num(ex.r)}x]]` };
  }
  return res;
}

/* the root is right: is it the story's equation, or right by chance (x + 1 = 17)? The daily use r must be there (the coefficient of x
   is ± r), or the whole equation is the story's one multiplied by a number (110 + 15x = 350): then so is every number in it */
function fromStory(A, B, lin, ex) {
  const k = Math.abs(lin.a) / ex.r;
  if (close(k, 1)) return true;
  const parts = [];
  const go = (n) => {
    if (n.t === 'grp' || n.t === 'neg') return go(n.a);
    if (n.t === '+' || n.t === '-') { go(n.a); go(n.b); return undefined; }
    parts.push(Math.abs(evalAst(n, 0)));      // 2(20 + 3.5x) brings its 40, a plain 15x nothing
    return undefined;
  };
  go(A); go(B);
  const got = parts.filter((v) => v > 0).map((v) => v / k).sort((u, v) => u - v);
  return got.length > 1 && ex.known.some((l) => l.length === got.length && l.slice().sort((u, v) => u - v).every((w, i) => close(w, got[i])));
}

// what a wrong root (of an equation, or a typed x) most likely means
function judge(v, ex, where) {
  const { U, r, x0, L, P, S, W, kind, target, name, f } = ex;
  const n = num;
  if (close(v, x0)) return { ok: true };
  const bad = (msg) => ({ ok: false, msg });
  if (kind === 'now') {
    const left = `נשארו ${f ? 'לה' : 'לו'} [[${n(S)}]] ג׳יגה`;
    if (close(v, (L - S) / r)) return bad('בכל יום נשארות פחות ג׳יגה, ולכן מחסירים את מה שמנצלים');
    if (close(v, (P - L) / r)) return bad(`[[${P}]] ג׳יגה היו בחבילה בהתחלה. עכשיו ${left}`);
    if (close(v, S / r)) return bad(`אז לא יישאר כלום. בשאלה צריכות להישאר [[${n(L)}]] ג׳יגה`);
    if (close(v, L / r)) return bad(`[[${n(L)}]] ג׳יגה הן מה שיישאר, לא מה שמנצלים. עכשיו ${left}, ובכל יום יורדות [[${n(r)}]]`);
  } else {
    const used = `[[${n(U)}]] הג׳יגה ש${name} כבר ${f ? 'ניצלה' : 'ניצל'}`;
    if (close(v, target / r)) return bad(`לא לשכוח את ${used}: אחרי [[x]] ימים נוצלו בסך הכול [[${n(U)} + ${n(r)}x]] ג׳יגה`);
    if (kind === 'left' && (close(v, (L - U) / r) || close(v, L / r))) {
      return bad(`[[${n(L)}]] ג׳יגה הם מה שנשאר, לא מה שנוצל. כמה ג׳יגה נוצלו אז? [[${P} - ${n(L)} = ${n(target)}]]`);
    }
  }
  if (where === 'eq' && [target, W, L, U, S].some((t) => t != null && close(v, t))) return bad('[[x]] הוא מספר הימים, לא כמות הג׳יגה. כתבו את הג׳יגה בעזרת [[x]]');
  if (where === 'eq') {
    return bad(kind === 'now' ? 'המשוואה עוד לא מתאימה לסיפור. בדקו: כמה ג׳יגה יישארו אחרי [[x]] ימים, וכמה זה צריך להיות?'
      : 'המשוואה עוד לא מתאימה לסיפור. בדקו: כמה ג׳יגה נוצלו בסך הכול אחרי [[x]] ימים, וכמה זה צריך להיות?');
  }
  if (v < 0) return bad('מספר הימים לא יכול להיות שלילי. פתרו שוב את המשוואה.');
  const g = (x) => n(Math.round(x * 1000) / 1000), by = `פתרו שוב את המשוואה. נציב [[x = ${n(v)}]]:`;
  if (kind === 'now') return bad(`${by} [[${n(S)} - ${n(r)} * ${n(v)} = ${g(S - r * v)}]], ולא [[${n(L)}]]`);
  const w = U + r * v;
  const tail = kind === 'left' ? `ונשארים [[${P} - ${g(w)} = ${g(P - w)}]], לא [[${n(L)}]]` : `לא [[${n(target)}]]`;
  return bad(`${by} נוצלו [[${n(U)} + ${n(r)} * ${n(v)} = ${g(w)}]] ג׳יגה, ${tail}`);
}

/** step 2: x → { ok } | { ok: false, format?, msg } */
export function checkX(src, ex) {
  const s = String(src == null ? '' : src).replace(/[‎‏‪-‮⁦-⁩\s]/g, '').replace(/[−–—]/g, '-').replace(/^[xX]=/, '');
  if (!s) return { ok: false, format: true, msg: 'כתבו כאן מספר' };
  if (!/^-?\d+(\.\d+)?$/.test(s)) return { ok: false, format: true, msg: 'כאן כותבים מספר אחד: כמה זה [[x]]' };
  return judge(Number(s), ex, 'x');
}
