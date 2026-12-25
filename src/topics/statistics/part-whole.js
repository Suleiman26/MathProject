/* "מהחלק לשלם" (qtypes st-1-1-g), tab "תרגול נוסף" of chapter "1. שכיחות ושכיחות יחסית" (no sub-units).
   A survey: k people chose answer A and they are p% of everyone. Type how many took part (N = k : p × 100) and the
   percent of the m people who chose answer B (m : N × 100). The chapter only goes whole → part; this goes back.
   Pure logic, no React. Tests: node --test src/topics/statistics/part-whole.test.mjs
   Data: p ∈ {5, 10, 15, 20, 25, 30, 40, 60, 75} (no 50); N 16–80 so that k = N·p/100 is whole (2 ≤ k ≤ N − 4);
   m ≠ k, m ≥ 2, k + m ≤ N − 2 (others answered too, so "N = k + m" is wrong); B's percent is a whole number or
   ends in .5, is not p and at most 60. Exact: k·100 = p·N and pct·N = 100·m are checked in whole numbers. */
import { checkMixed, same, th } from './num-check.js';
import { SURVEYS } from '../new/chapters/data/frequency.js';
import { reduce } from '../new/core.js';
import { hasX, evalAst } from '../equation-solver/words.js';
import { parseEquation } from '../new/work.js';

const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, a) => a[Math.floor(r() * a.length)];
function shuffle(r, a) {
  const x = a.slice();
  for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
  return x;
}
const fr = (n, d) => `{${n}|${d}}`;
const pc = (v) => `${th(v)}%`;

// every story reads with "הם" / "בחרו" (masculine plural): the family stories stay out
export const CTXS = SURVEYS.filter((c) => c.who !== 'משפחות');
export const PCTS = [5, 10, 15, 20, 25, 30, 40, 60, 75];
export const TEXT = {
  title: 'מהחלק לשלם',
  label: 'כמה השתתפו, ומה האחוז?',
};

export function make(r = Math.random, key = 'p1') {
  for (;;) {
    const ctx = pick(r, CTXS);
    const p = pick(r, PCTS);
    const [a, b] = reduce(p, 100);
    const lo = Math.ceil(16 / b), hi = Math.floor(80 / b);
    if (lo > hi) continue;
    const N = b * ri(r, lo, hi);
    const k = (N * a) / b;
    if (k < 2 || k > N - 4) continue;
    const ms = [];
    for (let m = 2; m <= N - k - 2; m++) if (m !== k && (200 * m) % N === 0 && 100 * m !== p * N && 100 * m <= 60 * N) ms.push(m);
    if (!ms.length) continue;
    const m = pick(r, ms);
    const [A, B] = shuffle(r, ctx.cats);
    const pct = (100 * m) / N;
    // the traps must not hit the right answers
    // the traps never hit the right answers nor each other, so every wrong value has ONE message
    // ("k × p" is no trap when p = 10: k × 10 IS the way)
    const t0 = [N, k, k + m, 100, ...(k * p !== N ? [k * p] : [])], t1 = [pct, m, (100 * m) / k, m / N];
    if (new Set(t0).size !== t0.length || t1.some((x, i) => t1.some((y, j) => j > i && same(x, y)))) continue;
    return { key, ctx, who: ctx.who, A, B, p, a, b, N, k, m, pct };
  }
}

export function makeDeck(r = Math.random) {
  let n = 0, last = null;
  return () => {
    let it;
    for (let t = 0; t < 20; t++) { it = make(r, `p${n + 1}`); if (it.ctx !== last) break; }
    last = it.ctx; n += 1;
    return it;
  };
}

export const story = (it) => `${it.ctx.ask}. [[${it.k}]] ${it.who} בחרו ב${it.A}, והם [[${it.p}%]] מכל המשתתפים בסקר. [[${it.m}]] ${it.who} בחרו ב${it.B}, ושאר המשתתפים בחרו בתשובות אחרות.`;
export const question = (it) => `כמה ${it.who} השתתפו בסקר? ומה האחוז של ה${it.who} שבחרו ב${it.B}?`;
export const rows = (it) => [{ name: 'השתתפו', unit: '' }, { name: it.B, unit: '%' }];
const names = (it) => ['מספר המשתתפים', `האחוז של ${it.B}`];

/** the message for a wrong value v in box i (0 = how many took part, 1 = B's percent); all = both boxes read */
export function msgFor(it, i, v, all = []) {
  const { who, A, B, p, a, b, N, k, m } = it;
  if (i === 0) {
    if (same(v, k)) return `[[${k}]] הם רק ה${who} שבחרו ב${A}, כלומר [[${p}%]] מהמשתתפים. כל המשתתפים הם [[100%]]`;
    if (same(v, k + m)) return `בסקר יש גם ${who} שבחרו בתשובות אחרות. [[${k}]] ${who} הם [[${p}%]] מכל המשתתפים: חשבו כמה הם [[100%]]`;
    if (k * p !== N && same(v, k * p)) return `לא כופלים ב-[[${p}]]. [[${k}]] ${who} הם רק [[${p}%]], חלק קטן מכל המשתתפים.`;
    if (same(v, 100)) return `[[100%]] הם כל המשתתפים, אבל השאלה היא כמה ${who} הם.`;
    return `[[${p}% = ${fr(a, b)}]], כלומר [[${k}]] ${who} הם [[${fr(a, b)}]] מכל המשתתפים. כמה הם כל המשתתפים?`;
  }
  if (same(v, m)) return `[[${m}]] הוא מספר ה${who} שבחרו ב${B}. השאלה היא איזה אחוז הם מכל המשתתפים.`;
  if (same(v, (100 * m) / k)) return `חילקתם ב-[[${k}]], מספר ה${who} שבחרו ב${A}. מחלקים במספר כל המשתתפים.`;
  if (same(v, m / N)) return 'זו השכיחות היחסית כמספר עשרוני. כדי לקבל אחוזים כופלים ב-[[100]]';
  const n0 = all[0];
  if (typeof n0 === 'number' && n0 > 0 && !same(n0, N) && same(v, (100 * m) / n0)) return `חישבתם נכון לפי [[${th(n0)}]] משתתפים, אבל מספר המשתתפים לא נכון. תקנו אותו קודם.`;
  return `האחוז של ${B}: [[${m}]] מתוך כל המשתתפים, כפול [[100]]`;
}

/* "מוסיפים משוואה" (board #211): x = how many took part. Any right form is taken, judged by meaning. */
export const askEq = (it) => `כתבו משוואה: [[x]] הוא מספר כל המשתתפים, ו-[[${it.p}%]] מהם הם [[${it.k}]] ${it.who}`;
export const standardEq = (it) => `${it.p}x = ${100 * it.k}`;
export const eqLine = (it) => `ובעזרת משוואה: [[x]] הוא מספר המשתתפים, [[${fr(it.p, 100)} * x = ${it.k}]], ולכן [[x = ${it.k} * 100 : ${it.p} = ${it.N}]]`;
const bareX = (n) => n.t === 'x' || (n.t === 'grp' && bareX(n.a));
/** → { ok, eq } | { ok: false, format?, msg } (format: a yellow note, not a mistake) */
export function checkEq(it, src) {
  const s = String(src == null ? '' : src), r = parseEquation(s.replace(/(\d+(?:\.\d+)?)\s*%/g, '($1/100)'));
  if (!r.ok) return { ok: false, format: true, msg: r.msg };
  const { L, R } = r, { p, k, m, N, who, B } = it;
  if (!hasX(L) && !hasX(R)) return { ok: false, format: true, msg: 'במשוואה צריך להופיע הנעלם [[x]]: מספר כל המשתתפים' };
  const zero = (x) => { const v = evalAst(L, x) - evalAst(R, x); return Number.isFinite(v) && Math.abs(v) <= 1e-7 * Math.max(1, Math.abs(evalAst(L, x))); };
  if ([1.37, 5.11, 23.7].every(zero)) return { ok: false, msg: 'המשוואה נכונה לכל [[x]], ולכן אי אפשר למצוא ממנה את [[x]]' };
  if (!zero(N)) {
    const bare = bareX(L) || bareX(R);
    if (zero((p * k) / 100) && (bare || p !== 10)) return { ok: false, msg: `כך חישבתם [[${p}%]] מתוך [[${k}]]. אבל [[${k}]] הם כבר ה-[[${p}%]], ו-[[x]] הוא כל המשתתפים` };
    if (zero(k / p) && p !== 10) return { ok: false, msg: `[[${p}%]] הם [[${fr(p, 100)}]], ולא [[${p}]]` };
    if (zero((100 * m) / p)) return { ok: false, msg: `[[${m}]] הם ה${who} שבחרו ב${B}. [[${p}%]] הם ה${who} שבחרו ב${it.A}` };
    if (zero(k + m)) return { ok: false, msg: 'בסקר יש גם משתתפים שבחרו בתשובות אחרות. היעזרו באחוזים' };
  }
  if ((bareX(L) && !hasX(R)) || (bareX(R) && !hasX(L))) return { ok: false, format: true, msg: 'זו כבר התוצאה. כתבו קודם את המשוואה שיוצאת מהסיפור' };
  if (zero(N)) return { ok: true, eq: s.replace(/[Xх]/g, 'x') };
  return { ok: false, msg: `[[${p}%]] ממספר כל המשתתפים הם [[${k}]] ${who}. כתבו זאת בעזרת [[x]]` };
}

const noPct = (s) => String(s == null ? '' : s).replace(/%/g, '');
/** vals = the two typed texts → { empty } | { missing, note } | { ok, msgs } */
export function check(it, vals) {
  return checkMixed([it.N, it.pct], [vals[0], noPct(vals[1])], (i, v, all) => msgFor(it, i, v, all), names(it));
}

export function solvedLines(it) {
  const { who, B, p, a, b, N, k, m, pct } = it;
  const l1 = `[[${p}% = ${fr(a, b)}]], כלומר [[${k}]] ${who} הם [[${fr(a, b)}]] מכל המשתתפים.`;
  const l2 = a === 1
    ? `לכן כל המשתתפים: [[${k} * ${b} = ${N}]]`
    : `[[${fr(1, b)}]] מהמשתתפים: [[${k} : ${a} = ${N / b}]], ולכן כולם: [[${N / b} * ${b} = ${N}]]`;
  const l3 = `${B}: [[${fr(m, N)} * 100% = ${pc(pct)}]]`;
  return [l1, l2, l3];
}
export const lesson = (it) => `השלם הוא [[100%]]: אם [[${it.k}]] ${it.who} הם [[${it.p}%]], כל המשתתפים הם [[${it.N}]]`;
