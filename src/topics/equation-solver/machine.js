/* "מכונת הכלל" in tab "תרגול נוסף" of chapter "1. ביטוי אלגברי" (qtypes es-1-2-e, "מכונת הכלל הנסתר").
   A machine takes a whole number x (0–10) and gives a number by a secret rule. The student changes x,
   sees what comes out, and then: (1) by how much the output changes when x goes up by 1,
   (2) what comes out when x = 0, the starting value, also when it is 0 (board #178),
   (3) the rule as an expression in x, checked by value (any equivalent form).
   Pure logic, no React. Tests: node --test src/topics/equation-solver/machine.test.mjs

   The five rule families (rate = how much the output changes per +1 of x, c = the output at x = 0):
     R1  mx      m 2–9                          rate m    c 0
     R2  mx+b    m 2–9, b 1–12, b ≠ m           rate m    c b    (outputs 1–102)
     R3  mx−b    m 3–9, b 1…m−1                 rate m    c −b   (only x = 0 gives a negative)
     R4  x+b     b 2–15                         rate 1    c b
     R5  b−mx    m 2–3, b 10m+2 … 40            rate −m   c b    (smallest output 2, at x = 10)
   Text convention as in words.js: math inside Hebrew text is [[…]]. */
import { parse, check, evalAst, hasX, errText, sameValue } from './words.js';
import { readNumber, NUM_ERR, fmt } from './checkExpr.js';

export const X_MIN = 0, X_MAX = 10;
export const FAMILY_IDS = ['R1', 'R2', 'R3', 'R4', 'R5'];

const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));

/** the rule as the student would write it */
function ruleText(fam, m, b) {
  switch (fam) {
    case 'R1': return `${m}x`;
    case 'R2': return `${m}x+${b}`;
    case 'R3': return `${m}x-${b}`;
    case 'R4': return `x+${b}`;
    case 'R5': return `${b}-${m}x`;
  }
  throw new Error('unknown family ' + fam);
}

/** One machine with these numbers (tests and the deck). start = the x the machine shows first. */
export function machineOf(fam, m, b, start = 3) {
  const rate = fam === 'R4' ? 1 : fam === 'R5' ? -m : m;
  const c = fam === 'R1' ? 0 : fam === 'R3' ? -b : b;
  return { fam, m: fam === 'R4' ? 1 : m, b: fam === 'R1' ? 0 : b, rate, c, rule: ruleText(fam, m, b), start };
}

/** a random machine of one family (start x: 2–6, never 0, so the free number is not shown for free) */
export function makeMachine(fam, r = Math.random) {
  let m = 0, b = 0;
  if (fam === 'R1') { m = int(r, 2, 9); }
  else if (fam === 'R2') { m = int(r, 2, 9); do { b = int(r, 1, 12); } while (b === m); }
  else if (fam === 'R3') { m = int(r, 3, 9); b = int(r, 1, m - 1); }
  else if (fam === 'R4') { b = int(r, 2, 15); }
  else if (fam === 'R5') { m = int(r, 2, 3); b = int(r, 10 * m + 2, 40); }
  else throw new Error('unknown family ' + fam);
  return machineOf(fam, m, b, int(r, 2, 6));
}

/** what the machine gives for x */
export const outAt = (mc, x) => mc.rate * x + mc.c;

/** Endless machines: the 1st is R1, the 2nd R2, then a shuffled bag [R2, R2, R3, R4, R5, R1] again and
    again. Never the same rule twice in a row, never one family 3 times in a row, R5 never in the first 4. */
export function machineDeck(r = Math.random) {
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let n = 0, bag = [], fams = [], lastRule = null;
  const allowed = (f) => !(fams.length >= 2 && fams[fams.length - 1] === f && fams[fams.length - 2] === f) && !(f === 'R5' && n < 4);
  return function next() {
    let fam;
    if (n === 0) fam = 'R1';
    else if (n === 1) fam = 'R2';
    else {
      if (!bag.length) bag = shuffle(['R2', 'R2', 'R3', 'R4', 'R5', 'R1']);
      let at = bag.findIndex(allowed);
      if (at < 0) { bag = bag.concat(shuffle(['R2', 'R2', 'R3', 'R4', 'R5', 'R1'])); at = bag.findIndex(allowed); }
      [fam] = bag.splice(at, 1);
    }
    let mc = makeMachine(fam, r);
    for (let k = 0; k < 50 && mc.rule === lastRule; k++) mc = makeMachine(fam, r);
    n++; fams.push(fam); lastRule = mc.rule;
    return mc;
  };
}

/* ── Texts ─────────────────────────────────────────────────────────────── */
export const INTRO = 'המכונה מקבלת מספר [[x]] ומוציאה מספר לפי כלל סודי. שנו את [[x]] וגלו את הכלל.';
export const ASK_RULE = 'כתבו ביטוי לכלל של המכונה.';
export const NO_X = 'כאן מבקשים כלל עם [[x]], שמתאים לכל מספר שנכניס למכונה.';
const down = (mc) => mc.fam === 'R5';
/** step 1's question */
export const askRate = (mc) => (down(mc)
  ? 'בכל פעם ש-[[x]] גדל ב-1, בכמה קטן המספר שיוצא?'
  : 'בכל פעם ש-[[x]] גדל ב-1, בכמה גדל המספר שיוצא?');
/** the fact line under the machine once step 1 is right */
export const rateFact = (mc) => (down(mc) ? `בכל צעד המכונה מורידה ${mc.m}.` : `בכל צעד המכונה מוסיפה ${mc.m}.`);
/** step 2's question (board #178): the starting value */
export const ASK_START = 'שנו את [[x]] ל-0. איזה מספר המכונה מוציאה?';
/** the fact line under the machine once step 2 is right: the free number, or why there is none */
export const startFact = (mc) => (mc.c === 0
  ? 'כש-[[x=0]] יוצא 0, ולכן אין מספר חופשי.'
  : `כש-[[x=0]] יוצא [[${mc.c}]]. זה המספר החופשי.`);
/** the guiding line of step 3: the rule is made of the two things already found */
export const ruleTip = (mc) => `הכלל בנוי משני הדברים שגיליתם: כמה המכונה ${down(mc) ? 'מורידה' : 'מוסיפה'} בכל צעד, ומה יוצא כש-[[x=0]]`;
/** the general hint of step 3 (used only when no x in 0–10 shows the difference) */
export const ruleHint = (mc) => (down(mc)
  ? 'בדקו שוב: כמה המכונה מורידה בכל צעד, ומה היא מוציאה כש-[[x=0]]?'
  : 'בדקו שוב: כמה המכונה מוסיפה בכל צעד, ומה היא מוציאה כש-[[x=0]]?');

/** what the banner (and the shown answer) says about the rule */
export function explain(mc) {
  const { fam, m, c } = mc;
  const free = `המספר שבלי [[x]] (${fam === 'R3' ? fmt(c) : c}) נקרא המספר החופשי. זה מה שיוצא כש-[[x=0]]`;
  if (fam === 'R1') return `המספר שלפני [[x]] (${m}) הוא כמה המכונה מוסיפה בכל צעד. כש-[[x=0]] יוצא 0, ולכן אין מספר חופשי.`;
  if (fam === 'R4') return `לפני [[x]] לא כתוב מספר, כי המכונה מוסיפה 1 בכל צעד: [[1x]] כותבים [[x]]. ${free}`;
  if (fam === 'R5') return `המספר שלפני [[x]] (${m}), עם המינוס, הוא כמה המכונה מורידה בכל צעד. ${free}`;
  return `המספר שלפני [[x]] (${m}) הוא כמה המכונה מוסיפה בכל צעד. ${free}`;
}

/* ── Step 1: the rate ──────────────────────────────────────────────────── */
const same = (a, b) => Math.abs(a - b) < 1e-9;
/** input = what was typed, k = the x the machine shows now, log = the x values tried so far.
    → { ok } | { ok: false, format, msg } | { ok: false, msg } */
export function checkRate(input, mc, k, log = [k]) {
  const r = readNumber(String(input == null ? '' : input).trim().replace(/^\+\s*/, '')); // "+6" is 6
  if (r.err) return { ok: false, format: true, msg: r.err === 'calc' ? 'כתבו כאן רק מספר אחד, בלי פעולות חשבון.' : NUM_ERR[r.err] };
  const v = r.v;
  if (same(v, mc.m) || (down(mc) && same(v, -mc.m))) return { ok: true };
  const output = (j) => ({ ok: false, msg: `זה המספר שיוצא כש-[[x=${j}]]. כאן שואלים בכמה הוא משתנה: שנו את [[x]] ב-1 והשוו.` });
  // the number that comes out now
  if (same(v, outAt(mc, k))) return output(k);
  // the number at x = 0 (only when the student has seen it)
  if (mc.fam !== 'R1' && same(v, mc.c) && log.includes(0)) {
    return { ok: false, msg: 'זה מה שיוצא כש-[[x=0]]. שנו את [[x]] מ-0 ל-1: בכמה המספר השתנה?' };
  }
  // the number of another x already tried
  const seen = log.find((j) => j !== k && same(v, outAt(mc, j)));
  if (seen !== undefined) return output(seen);
  return { ok: false, msg: `שנו את [[x]] צעד אחד, עם הכפתור ${k >= X_MAX ? '−' : '+'}, ובדקו בכמה השתנה המספר שיוצא.` };
}

/* ── Step 2: what comes out when x = 0 ─────────────────────────────────── */
/** input = what was typed, k = the x the machine shows now. Same results as checkRate. */
export function checkStart(input, mc, k) {
  const r = readNumber(String(input == null ? '' : input).trim().replace(/^\+\s*/, ''));
  if (r.err) return { ok: false, format: true, msg: r.err === 'calc' ? 'כתבו כאן רק מספר אחד, בלי פעולות חשבון.' : NUM_ERR[r.err] };
  const v = r.v;
  if (same(v, mc.c)) return { ok: true };
  if (mc.c < 0 && same(v, -mc.c)) return { ok: false, msg: 'בדקו את הסימן: כש-[[x=0]] יוצא מספר שלילי.' };
  if (k !== 0 && same(v, outAt(mc, k))) return { ok: false, msg: `זה המספר שיוצא כש-[[x=${k}]]. שנו את [[x]] ל-0 ובדקו מה יוצא.` };
  if (same(v, mc.m)) return { ok: false, msg: `${mc.m} הוא כמה המכונה ${down(mc) ? 'מורידה' : 'מוסיפה'} בכל צעד. כאן שואלים מה יוצא כש-[[x=0]]` };
  return { ok: false, msg: k === 0 ? 'עכשיו [[x=0]]. הסתכלו במכונה: איזה מספר יוצא?' : 'הזיזו את [[x]] עד 0, והסתכלו איזה מספר יוצא מהמכונה.' };
}

/* ── Step 3: the rule ──────────────────────────────────────────────────── */
const ast = (s) => { const p = parse(s); if (!p.ok) throw new Error('bad expression: ' + s); return p.ast; };

/** The usual mistakes of each family, each with its own message. A trap equal (by value) to the
    answer or to an earlier trap is dropped. */
export function ruleTraps(mc) {
  const { fam, m, b, c } = mc;
  const rate = `המכונה לא מוסיפה ${m} רק פעם אחת. היא מוסיפה ${m} בכל פעם ש-[[x]] גדל ב-1.`;
  const zero = `הציבו [[x=0]] בביטוי שלכם: יוצא 0. אבל המכונה מוציאה ${fmt(c)} כש-[[x=0]]. מה חסר?`;
  const swap = 'התחלפו המספרים. המספר שלפני [[x]] הוא כמה המכונה מוסיפה בכל צעד, והמספר שבלי [[x]] (המספר החופשי) הוא מה שיוצא כש-[[x=0]]';
  const almost = 'כמעט. המספר שבלי [[x]] (המספר החופשי) הוא מה שיוצא כש-[[x=0]], ולא כש-[[x=1]]';
  let list = [];
  if (fam === 'R1') list = [
    [`x+${m}`, rate],
    [`${m}x+${m}`, 'כש-[[x=0]] המכונה מוציאה 0, ולכן לא מוסיפים מספר.'],
  ];
  else if (fam === 'R2') list = [
    [`${m}x`, zero],
    [`x+${m}`, rate],
    [`${b}x+${m}`, swap],
    [`${m}x+${m + b}`, almost],
  ];
  else if (fam === 'R3') list = [
    [`${m}x`, zero],
    [`${m}x+${b}`, `שנו את [[x]] ל-0: המכונה מוציאה מספר שלילי. לכן מורידים ${b}, לא מוסיפים.`],
    [`${b}x-${m}`, swap],
    [`${m}x+${m - b}`, almost],
    [`x+${m}`, rate],
  ];
  else if (fam === 'R4') list = [
    ['x', zero],
    [`${b}x`, `המכונה לא כופלת ב-${b}. בכל צעד היא מוסיפה רק 1.`],
    [`x+${b + 1}`, almost],
  ];
  else if (fam === 'R5') list = [
    [`${m}x+${b}`, 'המכונה מקטינה: כש-[[x]] גדל, המספר שיוצא קטן. לכן לפני [[x]] יש מינוס.'],
    [`${b}-x`, `המכונה מורידה ${m} בכל צעד, לא 1.`],
    [`${m}x-${b}`, `הציבו [[x=0]] בביטוי שלכם: יוצא ${fmt(-b)}. אבל המכונה מוציאה ${b} כש-[[x=0]]`],
    [`-${m}x`, zero],
    [`${b - m}-${m}x`, almost],
  ];
  const ans = ast(mc.rule), kept = [];
  for (const [e, msg] of list) {
    const a = ast(e);
    if (sameValue(a, ans) || kept.some(([k]) => sameValue(ast(k), a))) continue;
    kept.push([e, msg]);
  }
  return kept;
}

/** The nearest x (0–10) to k where the student's expression and the machine differ (k itself first,
    then k+1, k−1, k+2, …). null when they agree on every whole x from 0 to 10. */
export function differAt(node, mc, k) {
  for (let d = 0; d <= X_MAX - X_MIN; d++) {
    for (const j of d === 0 ? [k] : [k + d, k - d]) {
      if (j < X_MIN || j > X_MAX) continue;
      const v = evalAst(node, j);
      if (Number.isFinite(v) && !same(v, outAt(mc, j))) return j;
    }
  }
  return null;
}

/** Step 3: input = the typed rule, k = the x the machine shows now. */
export function checkRule(input, mc, k) {
  const p = parse(input);
  if (!p.ok) return { ok: false, format: true, msg: errText(p.err) };
  if (!hasX(p.ast)) return { ok: false, msg: NO_X };            // a number alone is a real (wrong) try
  const traps = ruleTraps(mc);
  const res = check(input, { label: 'הכלל', ans: mc.rule, traps, hint: ruleHint(mc) });
  if (res.ok || res.format) return res;
  if (traps.some(([, h]) => h === res.msg)) return res;
  // any other wrong rule: compare with the machine at the x it shows now, or the nearest x where it differs
  const j = differAt(p.ast, mc, k);
  if (j === null) return { ok: false, msg: ruleHint(mc) };
  const V = fmt(evalAst(p.ast, j)), W = fmt(outAt(mc, j));
  if (j === k) return { ok: false, msg: `כש-[[x=${k}]] הכלל שלכם נותן ${V}, והמכונה מוציאה ${W}.` };
  const vk = evalAst(p.ast, k);
  if (!Number.isFinite(vk)) return { ok: false, msg: `כש-[[x=${j}]] הכלל שלכם נותן ${V}, והמכונה מוציאה ${W}. שנו את [[x]] ובדקו.` };
  return { ok: false, msg: `כש-[[x=${k}]] זה מתאים, אבל כש-[[x=${j}]] הכלל שלכם נותן ${V}, והמכונה מוציאה ${W}. שנו את [[x]] ובדקו.` };
}
