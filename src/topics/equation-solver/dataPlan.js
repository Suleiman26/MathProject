/* "חבילת הגלישה" (qtypes es-5-2-c) in tab "תרגול נוסף" of chapter "5. שאלות מילוליות".
   A phone data-plan story: the package (P GB), what is already used (U), the use per day from now (r, a decimal).
   Step 1: the equation (typed, checked by VALUE with the chapter's safe parser: linear, its root = x0).
   Step 2: x. Pure logic, no React. Tests: node --test src/topics/equation-solver/dataPlan.test.mjs
   Component: ./DataTab.jsx. Brief: design/qtypes-build/_night-build/brief-es-5-2-c.md.

   Kinds (x0 = days, whole 2…20):
     left  0.5   "אחרי כמה ימים יישארו L?"           U + r·x = P − L   (L = P − U − r·x0 ≥ 1)
     out   0.25  "אחרי כמה ימים החבילה תיגמר?"       U + r·x = P       (U = P − r·x0 whole)
     total 0.25  "…תנצל בסך הכול T ג׳יגה?"           U + r·x = T       (T = U + r·x0 < P)
   Numbers have at most one decimal. Math inside Hebrew text is [[…]]. */
import { hasX } from './words.js';
import { parseEquation, linearOf } from '../new/work.js';
import { makeR, num } from '../new/core.js';

export const TAG = 'חבילת הגלישה';
export const LABELS = { 1: 'שלב 1: כותבים משוואה', 2: 'שלב 2: פותרים את המשוואה' };
export const ASK = 'קראו את הסיפור, כתבו משוואה ופתרו אותה. נסמן ב-[[x]] את מספר הימים מעכשיו';
export const ASK2 = 'פתרו את המשוואה. אחרי כמה ימים?';

const GIRLS = ['נוי', 'מאיה', 'תמר', 'שירה', 'לילא', 'יסמין', 'דנה', 'נור', 'רנא', 'הילה'];
const BOYS = ['עומר', 'איתי', 'רועי', 'אמיר', 'כרים', 'דניאל', 'תומר', 'סאמי', 'יונתן', 'אדם'];
const PS = [10, 12, 15, 20, 25, 30, 40, 50];
const RS = [0.5, 1.5, 2.5, 0.4, 0.8, 1.2];
export const KINDS = { left: 0.5, out: 0.25, total: 0.25 };

const close = (u, v) => Math.abs(u - v) < 1e-7 * Math.max(1, Math.abs(u), Math.abs(v));
const r1 = (v) => Math.round(v * 10) / 10;

function numbers(R, kind) {
  const P = R.pick(PS), r = R.pick(RS), x0 = R.int(2, 20);
  const used = r1(r * x0);
  let U, L = null, T = null;
  if (kind === 'out') { U = r1(P - used); if (!Number.isInteger(U) || U < 1 || U > P / 2) return null; }
  else {
    U = R.int(1, Math.floor(P / 2));
    if (kind === 'left') {
      L = r1(P - U - used);
      if (L < 1) return null;
      // "what remains" written as "what was used" must not land on the same root
      if (close((L - U) / r, x0) || close(L / r, x0)) return null;
      if (close(P - L, L - U)) return null;   // two traps on one root: the message could not tell which
    }
    else { T = r1(U + used); if (T >= P || T < U + 2) return null; }
  }
  return { P, r, x0, U, L, T, W: r1(U + used) };
}

/** one exercise */
export function make(R = makeR(), kind = null) {
  let k = kind;
  if (!k) { let t = R.rand(); k = 'total'; for (const [kk, w] of Object.entries(KINDS)) { t -= w; if (t < 0) { k = kk; break; } } }
  for (let g = 0; g < 5000; g++) {
    const n = numbers(R, k);
    if (!n) continue;
    const girl = R.rand() < 0.5;
    return build({ kind: k, name: R.pick(girl ? GIRLS : BOYS), f: girl, ...n });
  }
  throw new Error('dataPlan: no story');
}

function build(e) {
  const { kind, name, f, P, r, x0, U, L, T, W } = e;
  const she = f ? 'היא' : 'הוא';
  const story = [
    `בחבילת הגלישה של ${name} יש [[${P}]] ג׳יגה. ${she} כבר ${f ? 'ניצלה' : 'ניצל'} [[${U}]] ג׳יגה, ומעכשיו ${f ? 'היא מנצלת' : 'הוא מנצל'} [[${num(r)}]] ג׳יגה ביום.`,
  ];
  if (kind === 'left') story.push(`אחרי כמה ימים יישארו ${f ? 'לה' : 'לו'} [[${num(L)}]] ג׳יגה?`);
  else if (kind === 'out') story.push('אחרי כמה ימים החבילה תיגמר?');
  else story.push(`אחרי כמה ימים ${f ? 'היא תנצל' : 'הוא ינצל'} בסך הכול [[${num(T)}]] ג׳יגה מהחבילה?`);
  const target = kind === 'left' ? r1(P - L) : kind === 'out' ? P : T;
  const ask1 = kind === 'left'
    ? 'כתבו משוואה: כמה ג׳יגה ינוצלו בסך הכול אחרי [[x]] ימים, וכמה זה צריך להיות כדי שיישאר מה שבשאלה?'
    : 'כתבו משוואה: כמה ג׳יגה ינוצלו בסך הכול אחרי [[x]] ימים, וכמה זה צריך להיות?';
  const eq = `${U} + ${num(r)}x = ${num(target)}`;
  const steps = [];
  if (kind === 'left') steps.push(`כדי שיישארו [[${num(L)}]] ג׳יגה, צריך לנצל בסך הכול [[${P} - ${num(L)} = ${num(target)}]] ג׳יגה`);
  if (kind === 'out') steps.push(`החבילה נגמרת כשמנצלים את כל [[${P}]] הג׳יגה`);
  steps.push(`אחרי [[x]] ימים נוצלו [[${U} + ${num(r)}x]] ג׳יגה, ולכן המשוואה: [[${eq}]]`);
  steps.push(`מחסירים [[${U}]] משני האגפים: [[${num(r)}x = ${num(r1(target - U))}]]`);
  steps.push(`מחלקים ב-[[${num(r)}]]: [[x = ${x0}]]`);
  const after = `אחרי [[${x0}]] ימים ${name} ${f ? 'ניצלה' : 'ניצל'} [[${U} + ${num(r)} * ${x0} = ${num(W)}]] ג׳יגה`;
  const win = kind === 'left' ? `כל הכבוד! ${after}, ונשארו ${f ? 'לה' : 'לו'} [[${P} - ${num(W)} = ${num(L)}]] ג׳יגה`
    : kind === 'out' ? `כל הכבוד! ${after}: כל החבילה` : `כל הכבוד! ${after}`;
  const key = `${kind}:${P}:${U}:${r}:${x0}`;
  return { ...e, story, ask1, eq, target, steps, win, key };
}

/** the idea's own example, first in every deck */
export const FIRST = () => build({ kind: 'left', name: 'נוי', f: true, P: 20, r: 1.5, x0: 6, U: 4, L: 7, T: null, W: 13 });

export function deck(rand = Math.random) {
  const R = makeR(rand);
  const seen = [];
  let n = 0;
  return () => {
    let ex = n === 0 ? FIRST() : null;
    for (let g = 0; !ex && g < 50; g++) { const t = make(R); if (!seen.slice(-10).includes(t.key)) ex = t; }
    if (!ex) ex = make(R);
    seen.push(ex.key);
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
  const root = -lin.b / lin.a;
  return judge(root, ex, 'eq');
}

// what a wrong root (of an equation, or a typed x) most likely means
function judge(v, ex, where) {
  const { U, r, x0, L, P, kind, target, name, f } = ex;
  if (close(v, x0)) return { ok: true };
  const used = `[[${U}]] הג׳יגה ש${name} כבר ${f ? 'ניצלה' : 'ניצל'}`;
  if (close(v, target / r)) return { ok: false, msg: `לא לשכוח את ${used}: אחרי [[x]] ימים נוצלו בסך הכול [[${U} + ${num(r)}x]] ג׳יגה` };
  if (kind === 'left' && (close(v, (L - U) / r) || close(v, L / r))) {
    return { ok: false, msg: `[[${num(L)}]] ג׳יגה הם מה שנשאר, לא מה שנוצל. כמה ג׳יגה נוצלו אז? [[${P} - ${num(L)} = ${num(target)}]]` };
  }
  if (where === 'eq' && [target, ex.W, L, U].some((t) => t != null && close(v, t))) {
    return { ok: false, msg: '[[x]] הוא מספר הימים, לא כמות הג׳יגה. כתבו את הג׳יגה שנוצלו בעזרת [[x]]' };
  }
  if (where === 'eq') return { ok: false, msg: 'המשוואה עוד לא מתאימה לסיפור. בדקו: כמה ג׳יגה נוצלו בסך הכול אחרי [[x]] ימים, וכמה זה צריך להיות?' };
  const w = r1(U + r * v);
  const tail = kind === 'left' ? `ונשארים [[${P} - ${num(w)} = ${num(r1(P - w))}]], לא [[${num(L)}]]` : `לא [[${num(target)}]]`;
  return { ok: false, msg: `פתרו שוב את המשוואה. נציב [[x = ${num(v)}]]: נוצלו [[${U} + ${num(r)} * ${num(v)} = ${num(w)}]] ג׳יגה, ${tail}` };
}

/** step 2: x → { ok } | { ok: false, format?, msg } */
export function checkX(src, ex) {
  const s = String(src == null ? '' : src).replace(/[‎‏‪-‮⁦-⁩\s]/g, '').replace(/[−–—]/g, '-').replace(/^[xX]=/, '');
  if (!s) return { ok: false, format: true, msg: 'כתבו כאן מספר' };
  if (!/^-?\d+(\.\d+)?$/.test(s)) return { ok: false, format: true, msg: 'כאן כותבים מספר אחד: כמה זה [[x]]' };
  return judge(Number(s), ex, 'x');
}
