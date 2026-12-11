/* "מצאו את המכפילים" (qtypes sy-1-2-e): a system where NO single multiplier works, so the student has to
   multiply BOTH equations. Step 1: a − ×n + stepper next to each equation and a switch מחברים / מחסרים; the
   multiplied rows and their sum (or difference, always first minus second) update at once; the step ends by
   itself when one unknown is gone. Step 2: solve (x and y boxes).
   Pure logic (no React), tested by ./find-multipliers.test.mjs. Screen: ./Multipliers.jsx.

   Systems (every rule proved in the brief's proof script, and again by the test):
     The coefficients of each unknown are a pair from POOL (magnitudes, random order); neither number of a
     pair divides the other, so no single multiplier ever works.
     Families (shuffled bag of 4: MIX, MIX, OPP, SAME):
       MIX   one unknown has opposite signs (removed by adding), the other equal signs (by subtracting)
       OPP   both unknowns opposite signs (both routes add)
       SAME  both unknowns equal signs (both routes subtract)
     The target multiplier pair (shuffled bag of 10: ×2&×3 four times, ×3&×4 three, ×2&×5 three; advisor fix 1)
     must be the main route's pair. Main route = the smallest m1 + m2, then adding, then removing y.
     Solution x0 ≠ y0 in [−5, 6] without 0; the first x-term positive; c ≠ 0, |c| ≤ 30; gcd(a, b, c) = 1;
     det ≠ 0; both unknowns removable inside ×1…×6, never with a ×1, never both at once; main route: |k| ≤ 25,
     every constant ≤ 120.
   Rich text: Hebrew with [[math]] inside (src/topics/new/rich.jsx). */
import { makeR, sum, term, num, gcd } from '../new/core.js';

export const MMAX = 6;                                     // the stepper: × 1 … × 6
export const POOL = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [4, 6]];
export const FAMS = ['MIX', 'MIX', 'OPP', 'SAME'];
export const PAIR_BAG = ['2&3', '2&3', '2&3', '2&3', '3&4', '3&4', '3&4', '2&5', '2&5', '2&5'];
export const NUM_MSG = 'כתבו כאן מספר שלם, עם מינוס אם צריך.';
export const ORD = ['הראשונה', 'השנייה'];
const KMAX = 25, CMAX = 120, CAP = 20000;

/* the chapter's own helpers (src/topics/new/chapters/equations/systems.js:6-11; not exported there) */
export const eqStr = (a, b, c) => `${sum([[a, 'x'], [b, 'y']])} = ${num(c)}`;
const holds = ([a, b, c], x, y) => a * x + b * y === c;
const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
const other = (v) => (v === 'x' ? 'y' : 'x');

/* ── Step 1: the bench ───────────────────────────────────────────────────── */
/** The line under the rule: m1·(1) + op·m2·(2), as [x, y, constant]. op: 1 = מחברים, −1 = מחסרים. */
export const combine = (s, m1, m2, op) => [0, 1, 2].map((j) => m1 * s.e1[j] + op * m2 * s.e2[j]);
/** Which unknown is gone: 'x' | 'y' | 'both' | null. */
export const gone = (l) => (l[0] === 0 && l[1] !== 0 ? 'x' : l[1] === 0 && l[0] !== 0 ? 'y' : l[0] === 0 && l[1] === 0 ? 'both' : null);
/** A setting → its route { m1, m2, op, g (the unknown gone), l (the line) }, or null when nothing is gone. */
export function route(s, m1, m2, op) {
  const l = combine(s, m1, m2, op), g = gone(l);
  return g ? { m1, m2, op, g, l } : null;
}
/** Every setting (×1…×6, ×1…×6, ±) that removes an unknown. */
export function settings(s) {
  const out = [];
  for (let m1 = 1; m1 <= MMAX; m1++) for (let m2 = 1; m2 <= MMAX; m2++) for (const op of [1, -1]) {
    const r = route(s, m1, m2, op);
    if (r) out.push(r);
  }
  return out;
}
/** The main route (hint, "הצגת המכפילים"): the smallest m1 + m2, then adding, then removing y. */
export function mainRoute(s) {
  const all = settings(s);
  all.sort((u, v) => (u.m1 + u.m2) - (v.m1 + v.m2) || (v.op - u.op) || (u.g === 'y' ? -1 : 1));
  return all[0];
}
export const pairKey = (r) => `${Math.min(r.m1, r.m2)}&${Math.max(r.m1, r.m2)}`;
/** The coefficient left in a route's line and its unknown. */
export const left = (r) => ({ v: other(r.g), k: r.g === 'x' ? r.l[1] : r.l[0], c: r.l[2] });
/** The line of a route as text: "19x = 57", "-x = 4". */
export const lineStr = (r) => { const { v, k, c } = left(r); return `${term(k, v)} = ${num(c)}`; };

/* ── The systems ─────────────────────────────────────────────────────────── */
/** One system of family fam whose main route uses the multiplier pair target ('2&3' | '3&4' | '2&5'). */
export function make(fam, target, R) {
  for (let k = 0; k < CAP; k++) {
    const [p1, p2] = R.shuffle(R.pick(POOL)), [q1, q2] = R.shuffle(R.pick(POOL));
    let oppX, oppY;
    if (fam === 'MIX') { oppX = R.bool(); oppY = !oppX; } else oppX = oppY = fam === 'OPP';
    const a1 = p1, a2 = oppX ? -p2 : p2;                 // the first equation starts with a positive x-term
    const sy = R.sign(); const b1 = sy * q1, b2 = oppY ? -sy * q2 : sy * q2;
    const x0 = R.nz(-5, 6), y0 = R.nz(-5, 6, [x0]);      // x0 ≠ y0: the swap trap is always readable
    const c1 = a1 * x0 + b1 * y0, c2 = a2 * x0 + b2 * y0;
    if (!c1 || !c2 || Math.abs(c1) > 30 || Math.abs(c2) > 30) continue;
    if (gcd(gcd(a1, b1), c1) !== 1 || gcd(gcd(a2, b2), c2) !== 1) continue; // no equation can be divided down
    if (a1 * b2 - a2 * b1 === 0) continue;
    const s = { fam, oppX, oppY, e1: [a1, b1, c1], e2: [a2, b2, c2], x0, y0 };
    const set = settings(s);
    if (!set.some((t) => t.g === 'x') || !set.some((t) => t.g === 'y')) continue;
    if (set.some((t) => t.m1 === 1 || t.m2 === 1 || t.g === 'both')) continue;
    const m = mainRoute(s);
    if (pairKey(m) !== target) continue;
    if (Math.abs(left(m).k) > KMAX || Math.abs(m.l[2]) > CMAX || Math.abs(m.m1 * c1) > CMAX || Math.abs(m.m2 * c2) > CMAX) continue;
    return { ...s, pair: target, main: m, tries: k };
  }
  throw new Error(`no system ${fam} ${target}`);
}

/**
 * The deck: families from a shuffled bag of 4 (MIX, MIX, OPP, SAME), the target multiplier pair from its own
 * shuffled bag of 10; never the same system twice within 20 cards.
 */
export function makeDeck(rand = Math.random) {
  const R = makeR(rand);
  let fams = [], pairs = [], n = 0;
  const recent = [];
  return function next() {
    if (!fams.length) fams = R.shuffle(FAMS);
    if (!pairs.length) pairs = R.shuffle(PAIR_BAG);
    const fam = fams.shift(), pair = pairs.shift();
    let s, sig;
    for (let k = 0; k < 100; k++) {
      s = make(fam, pair, R); sig = `${s.e1.join(',')}|${s.e2.join(',')}`;
      if (!recent.includes(sig)) break;
    }
    recent.push(sig); if (recent.length > 20) recent.shift();
    n += 1;
    return { ...s, key: `c${n}-${sig}` };
  };
}

/* ── How the bench is drawn ──────────────────────────────────────────────── */
/** A row's three terms as math text: x-term, y-term (with its sign), constant. lead: the y-term leads (x is gone). */
export function rowTexts([a, b, c], lead = false) {
  return {
    x: term(a, 'x'),
    y: lead ? term(b, 'y') : `${b < 0 ? '-' : '+'} ${term(Math.abs(b), 'y')}`,
    c: num(c),
  };
}
/** The result row: a zero shows as "0x" / "+ 0y" (faded on screen); when x is gone the y-term leads. */
export function resultTexts(l) {
  return {
    x: l[0] === 0 ? '0x' : term(l[0], 'x'),
    y: l[1] === 0 ? '+ 0y' : rowTexts(l, l[0] === 0).y,
    c: num(l[2]),
  };
}
/** Columns whose two multiplied coefficients have the same size: [x?, y?]. */
export function matches(s, m1, m2) {
  return [0, 1].map((j) => Math.abs(m1 * s.e1[j]) === Math.abs(m2 * s.e2[j]));
}

/* ── Live notes (plain text, never a feedback class) ─────────────────────── */
/**
 * The note under the bench for the current setting, or null.
 * st = { m1, m2, op, run: { row: 0 | 1, n } }: run = how many stepper changes in a row were on one row.
 *  - equal sizes, same sign, מחברים → try subtracting; equal sizes, opposite signs, מחסרים → try adding
 *    (the real signed coefficients, advisor fix 4)
 *  - one multiplier still 1 while the other row was changed 4 times in a row (and is not back at 1) → multiply
 *    the other one too
 */
export function notes(s, st) {
  const { m1, m2, op, run } = st;
  if (route(s, m1, m2, op)) return null;
  const mt = matches(s, m1, m2);
  for (const j of [0, 1]) {
    if (!mt[j]) continue;
    const v = j === 0 ? 'x' : 'y', p = m1 * s.e1[j], q = m2 * s.e2[j];
    if (p === q && op === 1) return `המקדמים של [[${v}]] שווים עכשיו ([[${num(p)}]] ו-[[${num(q)}]]). בחיבור הם לא מתבטלים: נסו לחסר.`;
    if (p === -q && op === -1) return `המקדמים של [[${v}]] נגדיים עכשיו ([[${num(p)}]] ו-[[${num(q)}]]). בחיסור הם לא מתבטלים: נסו לחבר.`;
  }
  if (run && run.n >= 4 && (run.row === 0 ? m2 : m1) === 1 && (run.row === 0 ? m1 : m2) > 1) {
    return `כפל של משוואה אחת לא מספיק כאן, כי אף מקדם אינו כפולה של המקדם שמעליו או מתחתיו. כפלו גם את המשוואה ${ORD[1 - run.row]}.`;
  }
  return null;
}
/** The quiet hint after 10 changes: about the main route's unknown, its two coefficients and their lcm. */
export function hint(s) {
  const m = s.main || mainRoute(s), j = m.g === 'x' ? 0 : 1;
  const p = s.e1[j], q = s.e2[j];
  return `רמז: הסתכלו על [[${m.g}]]. המקדמים שלו הם [[${num(p)}]] ו-[[${num(q)}]]. חפשו מספר שמתחלק גם ב-[[${Math.abs(p)}]] וגם ב-[[${Math.abs(q)}]], למשל [[${lcm(p, q)}]].`;
}
/** Why it worked (under the bench after success), with the real signed coefficients. */
export function why(s, r) {
  const j = r.g === 'x' ? 0 : 1, p = r.m1 * s.e1[j], q = r.m2 * s.e2[j];
  const main = r.op === 1
    ? `המקדמים של [[${r.g}]] הפכו ל-[[${num(p)}]] ול-[[${num(q)}]], מספרים נגדיים. בחיבור [[${r.g}]] נעלם ונשאר [[${lineStr(r)}]].`
    : `המקדמים של [[${r.g}]] הפכו ל-[[${num(p)}]] ול-[[${num(q)}]], מספרים שווים. בחיסור [[${r.g}]] נעלם ונשאר [[${lineStr(r)}]].`;
  const g = gcd(r.m1, r.m2);
  return g > 1 ? `${main} אפשר גם עם מכפילים קטנים יותר: [[${r.m1 / g}]] ו-[[${r.m2 / g}]].` : main;
}

/* ── Step 2: solving ─────────────────────────────────────────────────────── */
/** The line under step 2's label: the student's own result line. */
export function solveAsk(r) {
  const { v, k } = left(r);
  if (k === 1) return `[[${lineStr(r)}]] כבר נותן את [[${v}]]. מציבים אותו באחת המשוואות ומוצאים את [[${other(v)}]].`;
  return `מ-[[${lineStr(r)}]] מוצאים את [[${v}]], ואז מציבים באחת המשוואות ומוצאים את [[${other(v)}]].`;
}
/** A typed number: trims spaces and direction marks, real minus signs. Not a number → null. */
export function readNum(v) {
  const t = String(v == null ? '' : v)
    .replace(/[‎‏‪-‮⁦-⁩]/g, '')
    .replace(/[−–—]/g, '-')
    .replace(/\s+/g, '')
    .replace(',', '.');
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(t)) return null;
  const n = Number(t);
  return Number.isFinite(n) ? (Object.is(n, -0) ? 0 : n) : null;
}
/**
 * Check step 2. s = the system, r = the route the student found (or was shown); xv, yv = the two boxes.
 * → { empty: true }                         both empty (no message; an old red message is cleared)
 * → { warn: true, at: 'x' | 'y', msg }      one empty, or not a whole number (not a try)
 * → { ok: true }
 * → { ok: false, kind, msg, lock }          a wrong try; lock = 'x' | 'y' when that one is right
 * Right first, then: swap, one right (it locks), sign, not divided, one equation only, generic.
 */
export function checkSolve(s, r, xv, yv) {
  const xe = !String(xv == null ? '' : xv).trim(), ye = !String(yv == null ? '' : yv).trim();
  if (xe && ye) return { empty: true };
  if (xe || ye) { const at = xe ? 'x' : 'y'; return { warn: true, at, msg: `כתבו גם את [[${at}]].` }; }
  const x = readNum(xv), y = readNum(yv);
  if (x === null || !Number.isInteger(x)) return { warn: true, at: 'x', msg: NUM_MSG };
  if (y === null || !Number.isInteger(y)) return { warn: true, at: 'y', msg: NUM_MSG };
  const { x0, y0 } = s;
  if (x === x0 && y === y0) return { ok: true };
  if (x === y0 && y === x0) {
    return { ok: false, kind: 'swap', lock: null, msg: 'המספרים נכונים, אבל התחלפו ביניהם: איזה מהם הוא [[x]] ואיזה [[y]]?' };
  }
  if (x === x0) return { ok: false, kind: 'x', lock: 'x', msg: `[[x]] נכון. הציבו [[x = ${num(x0)}]] באחת המשוואות ומצאו את [[y]].` };
  if (y === y0) return { ok: false, kind: 'y', lock: 'y', msg: `[[y]] נכון. הציבו [[y = ${num(y0)}]] באחת המשוואות ומצאו את [[x]].` };
  const { v, k, c } = left(r);
  const typed = v === 'x' ? x : y, truth = v === 'x' ? x0 : y0;
  if (typed === -truth) return { ok: false, kind: 'sign', lock: null, msg: `המספר נכון, רק הסימן הפוך. בדקו שוב את [[${lineStr(r)}]].` };
  if (Math.abs(k) >= 2 && typed === c) {
    return {
      ok: false, kind: 'div', lock: null,
      msg: `[[${lineStr(r)}]] אומר ש-[[${num(k)}]] פעמים [[${v}]] הם [[${num(c)}]]. כדי למצוא את [[${v}]] מחלקים את שני האגפים ב-[[${num(k)}]].`,
    };
  }
  const fits = [holds(s.e1, x, y), holds(s.e2, x, y)];
  if (fits[0] !== fits[1]) {
    return { ok: false, kind: 'one', lock: null, msg: `הזוג שכתבתם מקיים רק את המשוואה ${ORD[fits[0] ? 0 : 1]}. פתרון של מערכת מקיים את שתיהן.` };
  }
  return {
    ok: false, kind: 'gen', lock: null,
    msg: k === 1
      ? `בדקו את החישוב: [[${lineStr(r)}]] כבר נותן את [[${v}]]. מציבים אותו באחת המשוואות ומוצאים את [[${other(v)}]].`
      : `בדקו את החישוב: מ-[[${lineStr(r)}]] מוצאים את [[${v}]]. אחר כך מציבים אותו באחת המשוואות ומוצאים את [[${other(v)}]].`,
  };
}

/** The worked solution along route r, in the chapter's words (systems.js:111-124). Ends with the solution. */
export function steps(s, r) {
  const [a1, b1, c1] = s.e1;
  const mul = (i, m) => {
    const [a, b, c] = i === 0 ? s.e1 : s.e2;
    return `כופלים את המשוואה ${ORD[i]} ב-[[${m}]]: [[${eqStr(m * a, m * b, m * c)}]]`;
  };
  const { v: K, k, c } = left(r);
  const El = r.g;
  const kv = K === 'x' ? s.x0 : s.y0, ev = K === 'x' ? s.y0 : s.x0;
  const how = r.op === 1
    ? `עכשיו המקדמים של [[${El}]] הם מספרים נגדיים, לכן מחברים את שתי המשוואות`
    : `עכשיו המקדמים של [[${El}]] שווים, לכן מחסרים את המשוואה השנייה מהראשונה`;
  const reach = k === 1 ? `${how}: [[${K} = ${num(kv)}]]` : `${how}: [[${term(k, K)} = ${num(c)}]], ולכן [[${K} = ${num(kv)}]]`;
  const ks = K === 'x' ? a1 : b1, es = K === 'x' ? b1 : a1;
  const kPart = K === 'x'
    ? `${num(ks * kv)} ${es < 0 ? '-' : '+'} ${term(Math.abs(es), 'y')}`
    : sum([[es, 'x'], [ks * kv, '']]);
  const rest = c1 - ks * kv;
  return [
    mul(0, r.m1),
    mul(1, r.m2),
    reach,
    `מציבים [[${K} = ${num(kv)}]] במשוואה הראשונה: [[${kPart} = ${num(c1)}]]`,
    es === 1 ? `מכאן [[${El} = ${num(ev)}]]` : `[[${term(es, El)} = ${num(rest)}]], ולכן [[${El} = ${num(ev)}]]`,
    `הפתרון: [[x = ${num(s.x0)}]], [[y = ${num(s.y0)}]]`,
  ];
}
