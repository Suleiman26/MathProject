/* "פסים" in tab "תרגול נוסף" of chapter "1. ביטוי אלגברי" (qtypes es-1-2-f, "פסים לסיפור").
   A comparison story about two people: A has the unknown x, B is compared to A. The student
   (1) builds B's bar from three pieces [x] [n] [−n] (tap to add, tap a placed piece to remove),
   (2) picks the expression that fits the bar, (3) puts a given x into it (the slider wakes up).
   Pure logic, no React. Tests: node --test src/topics/equation-solver/bars.test.mjs

   Text convention as in words.js: math inside Hebrew text is [[…]]; [[x=150]] is drawn as "x = 150".
   Pieces of a bar: 'x' (one bar of x), 'p' (+n), 'm' (−n, drawn as a hatched cut at the bar's end).
   n = the story's number: k, or m in the family "times" (the tray never changes shape, so it
   gives nothing away). */
import { parse, sameValue } from './words.js';
import { readNumber, NUM_ERR } from './checkExpr.js';

/* the chapter's names (checkExpr.js keeps its own copy, not exported) */
const BOYS = ['אבי', 'אורן', 'יוסי', 'דניאל', 'איתי', 'יונתן', 'רועי', 'עידו', 'תומר', 'אחמד', 'מוחמד', 'יוסף', 'כרים', 'סאמי', 'עלי', 'מחמוד', 'אמיר', 'ראמי', 'חאלד'];
const GIRLS = ['נועה', 'מאיה', 'תמר', 'שירה', 'יעל', 'הילה', 'מיכל', 'דנה', 'טליה', 'אביגיל', 'לילא', 'אלין', 'סלמא', 'יסמין', 'אמל', 'רנא', 'הדיל', 'ליאן', 'סיוון', 'נור'];
export const NAMES = { BOYS, GIRLS };

const g = (p, m, f) => (p.f ? f : m);
export const MAX_PIECES = 8;

/* ── Families and contexts ─────────────────────────────────────────────────
   m = how many bars of x, sign = +1 (add n), −1 (take n), 0 (nothing).
   Ranges (advisor, 2026-12-11): every B ≥ 2 at the slider's minimum, pieces readable at 320px. */
export const FAMILIES = {
  more: { m: [1, 1], sign: 1, ctx: ['height', 'age', 'money', 'pages'] },
  less: { m: [1, 1], sign: -1, ctx: ['height', 'age', 'money', 'pages'] },
  times: { m: [2, 4], sign: 0, ctx: ['money', 'pages', 'points'] },
  'times-plus': { m: [2, 3], sign: 1, ctx: ['money', 'points'] },
  'times-minus': { m: [2, 3], sign: -1, ctx: ['money', 'points'] },
};
export const FAMILY_IDS = Object.keys(FAMILIES);
const isTimes = (fam) => fam !== 'more' && fam !== 'less';

/** the slider's range of x and the range of k, by context and family */
export function ranges(ctx, fam) {
  if (isTimes(fam)) return { x: ctx === 'points' ? [8, 30] : [10, 30], k: [4, 10] };
  switch (ctx) {
    case 'height': return { x: [120, 170], k: [8, 20] };
    case 'age': return { x: [8, 18], k: fam === 'more' ? [3, 9] : [3, 6] };
    default: return { x: [20, 60], k: [5, 15] }; // money, pages
  }
}

export const UNITS = { height: 'ס״מ', age: 'שנים', money: 'שקלים', pages: 'עמודים', points: 'נקודות' };
const TAGS = { height: 'גובה', age: 'גיל', money: 'כסף', pages: 'קריאה', points: 'נקודות' };

/* ── Wording ─────────────────────────────────────────────────────────────── */
/** A's fact: "הגובה של יעל הוא [[x]] ס״מ." */
function factOf(ctx, A) {
  switch (ctx) {
    case 'height': return `הגובה של ${A.n} הוא [[x]] ס״מ.`;
    case 'age': return `${A.n} ${g(A, 'בן', 'בת')} [[x]].`;
    case 'money': return `ל${A.n} יש [[x]] שקלים.`;
    case 'pages': return `${A.n} ${g(A, 'קרא', 'קראה')} [[x]] עמודים.`;
    default: return `${A.n} ${g(A, 'צבר', 'צברה')} [[x]] נקודות.`;
  }
}
/** the comparison sentence */
function compareOf(ctx, fam, A, B, m, k) {
  const more = fam === 'more', tail = fam === 'times-plus' ? 'ועוד' : 'פחות';
  switch (ctx) {
    case 'height': return `${B.n} ${more ? g(B, 'גבוה', 'גבוהה') : g(B, 'נמוך', 'נמוכה')} מ${A.n} ב-${k} ס״מ.`;
    case 'age': return `${B.n} ${more ? g(B, 'מבוגר', 'מבוגרת') : g(B, 'צעיר', 'צעירה')} מ${A.n} ב-${k} שנים.`;
    case 'money':
      if (fam === 'more' || fam === 'less') return `ל${B.n} יש ${k} שקלים ${more ? 'יותר' : 'פחות'} מאשר ל${A.n}.`;
      if (fam === 'times') return `ל${B.n} יש פי ${m} כסף מאשר ל${A.n}.`;
      return `ל${B.n} יש פי ${m} כסף מאשר ל${A.n}, ${tail} ${k} שקלים.`;
    case 'pages':
      if (fam === 'times') return `${B.n} ${g(B, 'קרא', 'קראה')} פי ${m} עמודים מאשר ${A.n}.`;
      return `${B.n} ${g(B, 'קרא', 'קראה')} ${k} עמודים ${more ? 'יותר' : 'פחות'} מ${A.n}.`;
    default: // points
      if (fam === 'times') return `${B.n} ${g(B, 'צבר', 'צברה')} פי ${m} נקודות מאשר ${A.n}.`;
      return `${B.n} ${g(B, 'צבר', 'צברה')} פי ${m} נקודות מאשר ${A.n}, ${tail} ${k} נקודות.`;
  }
}
/** "דן גבוה מיעל" (more / less only) */
function comparativeOf(ctx, more, A, B) {
  switch (ctx) {
    case 'height': return `${B.n} ${more ? g(B, 'גבוה', 'גבוהה') : g(B, 'נמוך', 'נמוכה')} מ${A.n}`;
    case 'age': return `${B.n} ${more ? g(B, 'מבוגר', 'מבוגרת') : g(B, 'צעיר', 'צעירה')} מ${A.n}`;
    case 'money': return `ל${B.n} יש ${more ? 'יותר' : 'פחות'} כסף מאשר ל${A.n}`;
    default: return `${B.n} ${g(B, 'קרא', 'קראה')} ${more ? 'יותר' : 'פחות'} עמודים מ${A.n}`; // pages
  }
}
/** step 3: "אם הגובה של יעל הוא 150 ס״מ, מה הגובה של דן?" */
function askOf(ctx, A, B, v) {
  switch (ctx) {
    case 'height': return `אם הגובה של ${A.n} הוא ${v} ס״מ, מה הגובה של ${B.n}?`;
    case 'age': return `אם ${A.n} ${g(A, 'בן', 'בת')} ${v}, ${g(B, 'בן', 'בת')} כמה ${B.n}?`;
    case 'money': return `אם ל${A.n} יש ${v} שקלים, כמה שקלים יש ל${B.n}?`;
    case 'pages': return `אם ${A.n} ${g(A, 'קרא', 'קראה')} ${v} עמודים, כמה עמודים ${g(B, 'קרא', 'קראה')} ${B.n}?`;
    default: return `אם ${A.n} ${g(A, 'צבר', 'צברה')} ${v} נקודות, כמה נקודות ${g(B, 'צבר', 'צברה')} ${B.n}?`;
  }
}

/* ── One story ──────────────────────────────────────────────────────────── */
function tools(r) {
  const int = (a, b) => a + Math.floor(r() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(r() * arr.length)];
  return { int, pick };
}
/** the expression of B: "x+12", "3x", "2x-5" */
export function exprOf(fam, m, k) {
  const head = m === 1 ? 'x' : `${m}x`;
  const sign = FAMILIES[fam].sign;
  return sign > 0 ? `${head}+${k}` : sign < 0 ? `${head}-${k}` : head;
}

/**
 * One story. which = family id; ctx = a context of that family (random when left out).
 * → { fam, ctx, A, B, m, k, n, sign, expr, lo, hi, x0, x3, unit, tag, text, comp, longer, ask, opts, … }
 */
export function makeStory(fam, r = Math.random, ctx = null) {
  const F = FAMILIES[fam];
  const { int, pick } = tools(r);
  const c = ctx || pick(F.ctx);
  const R = ranges(c, fam);
  const m = int(F.m[0], F.m[1]);
  let k = F.sign ? int(R.k[0], R.k[1]) : 0;
  while (F.sign && isTimes(fam) && k === m) k = int(R.k[0], R.k[1]); // never k = m (the options would clash)
  const people = [];
  while (people.length < 2) {
    const f = r() < 0.5;
    const n = pick(f ? GIRLS : BOYS);
    if (!people.some((p) => p.n === n)) people.push({ n, f });
  }
  const [A, B] = people;
  const [lo, hi] = R.x;
  const x0 = Math.round((lo + hi) / 2);
  const val = (x) => m * x + F.sign * k;
  let x3 = int(lo, hi);
  while (x3 === x0 || val(x3) === x3) x3 = int(lo, hi); // step 3: never the start value, never a B equal to A (2x−10 at 10)
  const n = fam === 'times' ? m : k;                    // the tray's number
  const expr = exprOf(fam, m, k);
  const more = F.sign > 0;
  const s = {
    fam, ctx: c, A, B, m, k, n, sign: F.sign, expr, lo, hi, x0, x3,
    unit: UNITS[c], tag: TAGS[c],
    fact: factOf(c, A),
    compare: compareOf(c, fam, A, B, m, k),
    comp: fam === 'more' || fam === 'less' ? comparativeOf(c, more, A, B) : null,
    longer: F.sign >= 0,
    ask: askOf(c, A, B, x3),
  };
  s.text = `${s.fact} ${s.compare}`;
  s.val = val;
  s.ans = s.val(x3);
  s.opts = optionsOf(s, r);
  return s;
}

/** Endless stories: more, less, times first; then bags of all five in a mixed order.
    Never one family twice in a row; never one context three times in a row. */
export function barsDeck(r = Math.random) {
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let queue = ['more', 'less', 'times'];
  let lastFam = null;
  const ctxs = [];
  return function next() {
    if (!queue.length) {
      queue = shuffle(FAMILY_IDS.slice());
      if (queue[0] === lastFam) { const [a] = queue.splice(0, 1); queue.splice(1, 0, a); }
    }
    const fam = queue.shift();
    lastFam = fam;
    let pool = FAMILIES[fam].ctx;
    const [p1, p2] = ctxs.slice(-2);
    if (p1 && p1 === p2) pool = pool.filter((c) => c !== p1);
    const c = pool[Math.floor(r() * pool.length)];
    ctxs.push(c);
    return makeStory(fam, r, c);
  };
}

/* ── The bar ────────────────────────────────────────────────────────────── */
/** the tray: always the same three pieces, in the same order */
export const tray = (s) => [{ p: 'x' }, { p: 'p', n: s.n }, { p: 'm', n: s.n }];
/** the right pieces, in a plain order */
export const rightBar = (s) => [...Array(s.m).fill('x'), ...(s.sign > 0 ? ['p'] : s.sign < 0 ? ['m'] : [])];
const counts = (bar) => ({ nx: bar.filter((q) => q === 'x').length, np: bar.filter((q) => q === 'p').length, nm: bar.filter((q) => q === 'm').length });
/** the bar's value at x (what the solid part is long) */
export function valueOf(bar, s, x) { const c = counts(bar); return c.nx * x + (c.np - c.nm) * s.n; }
/** how long the drawn bar is at x (the pieces laid end to end; a cut lies over the end) */
export function extentOf(bar, s, x) { const c = counts(bar); return c.nx * x + c.np * s.n; }
/** the longest bar the drawing must hold: A or the right B (with its cut drawn), at the slider's maximum */
export const maxLen = (s) => Math.max(s.hi, s.m * s.hi + Math.max(s.sign, 0) * s.k);
/** pixels per unit for a track of the given width */
export const scaleOf = (s, track) => track / maxLen(s);

export const FULL = 'אין בפס מקום לחלק הזה';
export const NO_CUT = 'אי אפשר להוריד יותר ממה שיש בפס';
/** may this piece join the bar (x = the slider's value now)? → { ok } | { ok: false, msg } */
export function canAdd(s, bar, piece, x) {
  const next = [...bar, piece];
  if (next.length > MAX_PIECES || extentOf(next, s, x) > maxLen(s) + 1e-9) return { ok: false, msg: FULL };
  if (piece === 'm' && (valueOf(next, s, s.lo) <= 0 || valueOf(next, s, x) <= 0)) return { ok: false, msg: NO_CUT };
  return { ok: true };
}
/** remove piece i; a cut that no longer has anything to cut goes with it */
export function removeAt(s, bar, i) {
  const next = bar.filter((_, j) => j !== i);
  while (next.includes('m') && valueOf(next, s, s.lo) <= 0) next.splice(next.lastIndexOf('m'), 1);
  return next;
}
/** what a screen reader hears: "הפס של דן: x ועוד 12" */
export function sayBar(bar, s) {
  if (!bar.length) return `הפס של ${s.B.n} ריק`;
  const parts = bar.map((q, i) => (q === 'x' ? (i ? 'ועוד x' : 'x') : q === 'p' ? (i ? `ועוד ${s.n}` : String(s.n)) : `פחות ${s.n}`));
  return `הפס של ${s.B.n}: ${parts.join(' ')}`;
}

/* ── Step 1: the built bar ─────────────────────────────────────────────── */
/** → { ok } | { ok: false, warn: true, msg } (not a try) | { ok: false, msg } */
export function checkBar(bar, s) {
  const { nx, np, nm } = counts(bar);
  const n = s.n, A = s.A.n, B = s.B.n;
  if (!bar.length) return { ok: false, warn: true, msg: `לחצו על חלק כדי להוסיף אותו לפס של ${B}.` };
  if (np && nm) return { ok: false, warn: true, msg: `הוספתם ${n} וגם הורדתם ${n}: הם מבטלים זה את זה. הסירו את שניהם.` };
  if (nx === s.m && np - nm === s.sign) return { ok: true };
  if (!nx) return { ok: false, msg: `הפס של ${B} נבנה מהפס של ${A}: התחילו מ-[[x]].` };
  if (s.fam === 'times') {
    if (nx === 1 && np === 1 && !nm) return { ok: false, msg: `פי ${s.m} פירושו ${s.m} פסים של [[x]] אחד אחרי השני, ולא [[x]] ועוד ${s.m}.` };
    if (nx === s.m) return { ok: false, msg: `פי ${s.m} זה רק ${s.m} פסים של [[x]]. בסיפור לא מוסיפים ולא מורידים מספר.` };
  }
  if (np > 1 || nm > 1) return { ok: false, msg: `בסיפור המספר ${n} מופיע פעם אחת.` };
  if (nx !== s.m) return { ok: false, msg: 'ספרו את הפסים של [[x]] בפס שלכם, והשוו לסיפור.' };
  if (!np && !nm) return { ok: false, msg: 'מספר הפסים של [[x]] נכון. מה עוד יש בסיפור?' };
  // the right count of x, the number with the wrong sign
  if (s.comp) return { ok: false, msg: `${s.comp}, ולכן הפס של ${B} ${s.longer ? 'ארוך' : 'קצר'} יותר מהפס של ${A}.` };
  return { ok: false, msg: 'בדקו את המספר: לפי הסיפור מוסיפים אותו או מורידים?' };
}

/* ── Step 2: which expression fits the bar ─────────────────────────────── */
/** four options { e, ok, msg }, shuffled; pairwise different by value (k ≠ m) */
export function optionsOf(s, r = Math.random) {
  const { m, k, fam } = s, B = s.B.n;
  const addNot = `בפס של ${B} מוסיפים ${k}, לא מורידים.`;
  const takeNot = `בפס של ${B} מורידים ${k}, לא מוסיפים.`;
  let list;
  switch (fam) {
    case 'more': list = [
      [`x+${k}`, ''],
      [`x-${k}`, addNot],
      [`${k}x`, `[[${k}x]] זה ${k} פסים של [[x]]. בפס של ${B} יש [[x]] אחד ועוד ${k}.`],
      [`${k}-x`, `[[${k}-x]] פירושו להוריד את [[x]] מ-${k}. זה לא מה שיש בפס של ${B}.`],
    ]; break;
    case 'less': list = [
      [`x-${k}`, ''],
      [`x+${k}`, takeNot],
      [`${k}-x`, `[[${k}-x]] פירושו להוריד את [[x]] מ-${k}. זה לא מה שיש בפס של ${B}.`],
      [`${k}x`, `[[${k}x]] זה ${k} פסים של [[x]]. בפס של ${B} יש [[x]] אחד, שהורידו ממנו ${k}.`],
    ]; break;
    case 'times': list = [
      [`${m}x`, ''],
      [`x+${m}`, `פי ${m} זה כפל: בפס יש ${m} פסים של [[x]].`],
      [`x/${m}`, `[[x/${m}]] קטן מ-[[x]]. הפס של ${B} ארוך פי ${m}.`],
      [`x-${m}`, `בפס של ${B} לא מורידים כלום: יש בו רק ${m} פסים של [[x]].`],
    ]; break;
    case 'times-plus': list = [
      [`${m}x+${k}`, ''],
      [`${m}(x+${k})`, `בסוגריים גם ${k} מוכפל ב-${m}. בפס של ${B} יש ${k} אחד בלבד.`],
      [`${m}x-${k}`, addNot],
      [`${k}x+${m}`, 'התחלפו המספרים: ספרו כמה פסים של [[x]] יש בפס.'],
    ]; break;
    default: list = [ // times-minus
      [`${m}x-${k}`, ''],
      [`${m}(x-${k})`, `בסוגריים גם ${k} מוכפל ב-${m}. בפס של ${B} יש ${k} אחד בלבד.`],
      [`${m}x+${k}`, takeNot],
      [`${k}x-${m}`, 'התחלפו המספרים: ספרו כמה פסים של [[x]] יש בפס.'],
    ];
  }
  const out = list.map(([e, msg], i) => ({ e, ok: i === 0, msg }));
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
/** pick option i → { ok } | { ok: false, msg } */
export function checkOption(s, i) {
  const o = s.opts[i];
  return o.ok ? { ok: true } : { ok: false, msg: o.msg };
}

/* ── Step 3: one number ────────────────────────────────────────────────── */
/** → { ok } | { ok: false, format: true, msg } | { ok: false, msg } */
export function checkValue(input, s) {
  const r = readNumber(input);
  if (r.err) return { ok: false, format: true, msg: NUM_ERR[r.err] };
  const v = r.v, x = s.x3;
  if (Math.abs(v - s.ans) < 1e-9) return { ok: true };
  if (Math.abs(v - x) < 1e-9) return { ok: false, msg: `זה המספר של ${s.A.n}. חשבו את המספר של ${s.B.n} לפי הביטוי.` };
  if (s.comp && Math.abs(v - (x - s.sign * s.k)) < 1e-9) return { ok: false, msg: `${s.comp}, אז התשובה ${s.longer ? 'גדולה' : 'קטנה'} מ-${x}.` };
  return { ok: false, msg: `הציבו [[x=${x}]] בביטוי [[${s.expr}]] וחשבו.` };
}

/* used by the tests: the options really differ */
export function optionsDiffer(s) {
  const asts = s.opts.map((o) => parse(o.e).ast);
  for (let i = 0; i < asts.length; i++) for (let j = i + 1; j < asts.length; j++) if (sameValue(asts[i], asts[j])) return false;
  return asts.every((a, i) => (s.opts[i].ok ? sameValue(a, parse(s.expr).ast) : true));
}
