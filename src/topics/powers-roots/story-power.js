/* "בניין של ארבעות" (qtypes pr-1-1-g), tab "תרגול נוסף" of chapter "1. הבנת חזקות".
   A story of containers inside containers: in the top one there are b things, in each of them b smaller
   things, and so on. The number of things d levels below one container is b · b · … · b = bᵈ.
   The student writes it as a power (base and exponent) without computing.
   Pure logic, no React. Tests: node --test src/topics/powers-roots/story-power.test.mjs

   Families:  S  straight: the question asks the deepest level told, counted from the top (d = L).
              D  middle:   the question starts or stops at a middle level (d = to − from < L).
              M  distractor: an outer line with m copies of the top first; the question is about one copy.
   Text convention: math inside Hebrew is [[…]] (drawn by Rich, src/topics/new/rich.jsx). */

/* ── Themes ────────────────────────────────────────────────────────────────
   top: how the top container is said. levels[0] is the first level inside the top (level index 1
   in from/to, where 0 = the top). prep: how "in each" is said for that level ('ב' → "בכל", 'על' → "על כל").
   All numbers are digits, so no number-gender agreement is needed. */
const lv = (sg, pl, g, prep = 'ב') => ({ sg, pl, g, prep, sgDef: defOf(sg), plDef: defOf(pl) });
function defOf(s) { return s.split(' ').map((w) => 'ה' + w).join(' '); } // "קוביות קטנות" → "הקוביות הקטנות"

export const THEMES = [
  {
    key: 'building',
    inTop: 'בבניין', eachTop: 'בכל בניין', oneTop: 'בבניין אחד', topDef: 'הבניין', oneNoun: 'בניין אחד',
    outer: 'בשכונה יש {m} בניינים זהים.',
    levels: [lv('קומה', 'קומות', 'f'), lv('דירה', 'דירות', 'f'), lv('חלון', 'חלונות', 'm')],
    b: [2, 6], name: ['גר', 'גרה'], nameLine: '{name} {v} בבניין חדש.',
  },
  {
    key: 'truck',
    inTop: 'במשאית', eachTop: 'בכל משאית', oneTop: 'במשאית אחת', topDef: 'המשאית', oneNoun: 'משאית אחת',
    outer: 'בחניון יש {m} משאיות זהות.',
    levels: [lv('ארגז', 'ארגזים', 'm'), lv('קופסה', 'קופסאות', 'f'), lv('שקית', 'שקיות', 'f'), lv('סוכרייה', 'סוכריות', 'f')],
    b: [2, 10], name: ['ראה', 'ראתה'], nameLine: '{name} {v} משאית של מפעל ממתקים.',
  },
  {
    key: 'library',
    inTop: 'בספרייה', eachTop: 'בכל ספרייה', oneTop: 'בספרייה אחת', topDef: 'הספרייה', oneNoun: 'ספרייה אחת',
    outer: 'בעיר יש {m} ספריות זהות.',
    levels: [lv('ארון', 'ארונות', 'm'), lv('מדף', 'מדפים', 'm', 'על'), lv('ספר', 'ספרים', 'm'), lv('פרק', 'פרקים', 'm')],
    b: [3, 9], name: ['מתנדב', 'מתנדבת'], nameLine: '{name} {v} בספרייה של העיר.',
  },
  {
    key: 'cube',
    inTop: 'בקובייה הגדולה', eachTop: 'בכל קובייה גדולה', oneTop: 'בקובייה גדולה אחת', topDef: 'הקובייה הגדולה', oneNoun: 'קובייה גדולה אחת',
    outer: 'בארגז יש {m} קוביות גדולות זהות.',
    levels: [lv('שכבה', 'שכבות', 'f'), lv('שורה', 'שורות', 'f'), lv('קובייה קטנה', 'קוביות קטנות', 'f')],
    b: [2, 10], name: ['בנה', 'בנתה'], nameLine: '{name} {v} קובייה גדולה מקוביות קטנות.',
  },
  {
    key: 'garden',
    inTop: 'בגינה', eachTop: 'בכל גינה', oneTop: 'בגינה אחת', topDef: 'הגינה', oneNoun: 'גינה אחת',
    outer: 'ברחוב יש {m} גינות זהות.',
    levels: [lv('ערוגה', 'ערוגות', 'f'), lv('שורה', 'שורות', 'f'), lv('שתיל', 'שתילים', 'm'), lv('פרח', 'פרחים', 'm')],
    b: [2, 9], name: ['שתל', 'שתלה'], nameLine: '{name} {v} גינה גדולה.',
  },
];
export const BOYS = ['עידו', 'נדב', 'רועי', 'איתי', 'יונתן'];
export const GIRLS = ['מאיה', 'נועה', 'שירה', 'תמר', 'יעל'];
export const HOW_LINE = 'כתבו כחזקה, בלי לחשב.';
export const MAX_L = 4;
const depthOf = (t) => Math.min(t.levels.length, MAX_L);
const theme = (key) => THEMES.find((t) => t.key === key);

/* ── Numbers ───────────────────────────────────────────────────────────────
   d ∈ {2,3,4}; b ≠ d; never {b, d} = {2, 4} (2⁴ = 4² = 16: the swap could not be told apart). */
export function baseOk(b, d) {
  if (b === d) return false;
  if ((b === 2 && d === 4) || (b === 4 && d === 2)) return false;
  return true;
}
/** m (the outer copies of family M): 2–9, never b, d − 1, d or d + 1. */
export const mOk = (m, b, d) => m >= 2 && m <= 9 && m !== b && Math.abs(m - d) > 1;

/* ── One exercise ──────────────────────────────────────────────────────────
   spec: { fam: 'S'|'D'|'M', theme: key, L, from, to, b, m?, rev?, name?: { n, girl } }
   → { ...spec, d, parts, question, text, clauses, where, ladder } */
export function makeStory(spec) {
  const t = theme(spec.theme);
  const { fam, L, b } = spec;
  const from = fam === 'D' ? spec.from : 0;
  const to = fam === 'D' ? spec.to : L;
  const d = to - from;
  const lev = (i) => t.levels[i - 1]; // level i (1-based; 0 is the top)

  /* clause for step i (level i−1 → level i): { lead, n, tail } with the number between; the connector
     "ו" and the punctuation are added by the order. */
  const steps = [];
  for (let i = 1; i <= L; i++) {
    let lead;
    if (i === 1) {
      const top = fam === 'M' ? t.eachTop : t.inTop;
      lead = spec.rev ? top : `${top} יש`; // reversed: "…, ובבניין 5 קומות." / "…, ובכל בניין 5 קומות."
    } else {
      const c = lev(i - 1);
      lead = `${c.prep === 'על' ? 'על כל' : 'בכל'} ${c.sg}`;
    }
    steps.push({ i, lead, n: b, tail: lev(i).pl, counted: i > from && i <= to });
  }
  const order = spec.rev ? steps.slice().reverse() : steps;

  const parts = [];
  const txt = (v) => { if (parts.length && parts[parts.length - 1].t === 'txt') parts[parts.length - 1].v += v; else parts.push({ t: 'txt', v }); };
  const num = (n, counted) => parts.push({ t: 'num', n, counted });
  if (spec.name && fam !== 'M') {
    txt(t.nameLine.replace('{name}', spec.name.n).replace('{v}', t.name[spec.name.girl ? 1 : 0]) + ' ');
  }
  if (fam === 'M') {
    const [a, z] = t.outer.split('{m}');
    txt(a); num(spec.m, false); txt(z + ' ');
  }
  /* the shown clause text of each step (exactly as on screen, without "ו" and the end mark), for the
     "גם השלב הראשון נספר" message */
  const clauses = {};
  const put = (s, conn, end) => {
    const lead = conn ? connect(s.lead) : s.lead;
    txt(lead + ' '); num(s.n, s.counted); txt(' ' + s.tail + end);
    clauses[s.i] = `${s.lead} ${s.n} ${s.tail}`;
  };
  if (!spec.rev) {
    // "{inTop} יש b {pl1}. בכל {sg1} b {pl2}, …, ובכל {sgK} b {plK+1}."  (two levels: one sentence)
    if (L === 2) { put(order[0], false, ', '); put(order[1], true, '.'); }
    else {
      put(order[0], false, '. ');
      for (let k = 1; k < L; k++) put(order[k], k === L - 1, k === L - 1 ? '.' : ', ');
    }
  } else {
    // "בכל דירה 5 חלונות, בכל קומה 5 דירות, ובבניין 5 קומות."
    for (let k = 0; k < L; k++) put(order[k], k === L - 1, k === L - 1 ? '.' : ', ');
  }

  const toLv = lev(to);
  let where;
  if (fam === 'M') where = t.oneTop;
  else if (from === 0) where = t.inTop;
  else { const f = lev(from); where = `ב${f.sg} ${f.g === 'f' ? 'אחת' : 'אחד'}`; }
  const question = `כמה ${toLv.pl} יש ${where}?`;

  const story = parts.map((p) => (p.t === 'txt' ? p.v : String(p.n))).join('');
  const fromDef = from === 0 ? t.topDef : lev(from).sgDef;
  // the ladder after a right answer: one row per counted level
  const ladder = [];
  for (let i = from + 1; i <= to; i++) {
    const k = i - from;
    const prod = Array.from({ length: k }, () => b).join(' · ');
    ladder.push({ label: lev(i).pl, math: k === d ? `${prod} = ${b}^${d}` : prod, last: k === d });
  }
  return {
    ...spec, from, to, d, parts, question, story,
    text: `${story} ${question} ${HOW_LINE}`,
    clauses, where, fromDef, plTo: toLv.pl, plDefTo: toLv.plDef, oneNoun: t.oneNoun, ladder,
  };
}
/* "ו" before a clause: "ובכל", "ועל כל", "ובבניין" */
const connect = (s) => 'ו' + s;

/* ── The deck ──────────────────────────────────────────────────────────────
   Exercises 1–3: S with d ∈ {2,3}. Then S 40% / D 35% / M 25%. Reversed order 25% from exercise 5
   (all families). Never the same theme or the same (b, d) twice in a row. The name line comes first
   in half of the S and D items, never in M. In the 4-level themes S/M take L = 4 half the time;
   D has to = L in half its items. */
export function pickFamily(k, rand) {
  if (k < 3) return 'S';
  const r = rand();
  return r < 0.40 ? 'S' : r < 0.75 ? 'D' : 'M';
}
/* the (from, to) pairs a D story may ask about, with L levels told */
export function dPairs(t, L) {
  const out = [];
  for (let from = 0; from < L; from++) {
    for (let to = from + 2; to <= L; to++) {
      if (from === 0 && to === L) continue;
      if (from > 0 && t.levels[from - 1].prep === 'על') continue; // "במדף אחד" is not said
      out.push({ from, to });
    }
  }
  return out;
}
export function storyDeck(rand = Math.random) {
  let k = 0;
  let last = null;
  const one = (list) => list[Math.floor(rand() * list.length) % list.length];
  const range = (a, z) => Array.from({ length: z - a + 1 }, (_, i) => a + i);
  return () => {
    const fam = pickFamily(k, rand);
    let spec, guard = 0;
    do {
      const t = one(last ? THEMES.filter((x) => x.key !== last.theme) : THEMES);
      const deep = depthOf(t);
      let L, from = 0, to;
      if (fam === 'D') {
        L = deep === 4 ? (rand() < 0.5 ? 4 : 3) : 3;
        const all = dPairs(t, L);
        const wantEnd = rand() < 0.5;
        const pool = all.filter((p) => (p.to === L) === wantEnd);
        // a 3-step span counts twice (else almost every D item would be d = 2)
        const weighted = (pool.length ? pool : all).flatMap((p) => (p.to - p.from === 3 ? [p, p] : [p]));
        ({ from, to } = one(weighted));
      } else if (k < 3) {
        L = one([2, 3]); to = L;
      } else {
        L = deep === 4 ? (rand() < 0.5 ? 4 : one([2, 3])) : one([2, 3]);
        to = L;
      }
      const d = to - from;
      const bs = range(t.b[0], t.b[1]).filter((b) => baseOk(b, d) && !(last && last.b === b && last.d === d));
      if (!bs.length) { guard++; continue; }
      const b = one(bs);
      spec = { fam, theme: t.key, L, from, to, b };
      if (fam === 'M') spec.m = one(range(2, 9).filter((m) => mOk(m, b, d)));
      spec.rev = k >= 4 && rand() < 0.25;
      if (fam !== 'M' && rand() < 0.5) {
        const girl = rand() < 0.5;
        spec.name = { n: one(girl ? GIRLS : BOYS), girl };
      }
      guard++;
    } while (!spec && guard < 50);
    k++;
    const ex = makeStory(spec);
    last = { theme: ex.theme, b: ex.b, d: ex.d };
    return ex;
  };
}

/* ── Reading a typed whole number ──────────────────────────────────────────
   Accepts spaces, direction marks, a leading "+", one outer pair of brackets.
   → { v } or { err: 'empty' | 'ops' | 'num' } */
export function readInt(src) {
  let s = String(src == null ? '' : src)
    .replace(/[‎‏‪-‮⁦-⁩]/g, '')
    .replace(/[−–—‒﹣－]/g, '-')
    .replace(/\s+/g, '');
  if (!s) return { err: 'empty' };
  const m = /^\((.*)\)$/.exec(s);
  if (m && !/[()]/.test(m[1])) s = m[1];
  if (/^[-+]?\d+$/.test(s)) { const v = parseInt(s, 10); return { v: v === 0 ? 0 : v }; }
  if (/[\^²³¹⁰⁴-⁹·*xX×]/.test(s)) return { err: 'ops' };
  return { err: 'num' };
}

/* ── Checking ──────────────────────────────────────────────────────────── */
export const NOTE = {
  ops: 'כתבו בכל תיבה מספר אחד: הבסיס בתיבה הגדולה, והמעריך בתיבה הקטנה.',
  num: 'כתבו מספר שלם, למשל [[4]].',
  same: 'זה אותו מספר, אבל לא החזקה שבסיפור. כתבו את המספר שחוזר בכל שלב ואת מספר השלבים.',
};
export const MSG = {
  swap: 'התחלפו התפקידים: הבסיס הוא המספר שחוזר בכל שלב, והמעריך סופר כמה פעמים הוא חוזר.',
  m: 'השאלה היא על {oneNoun} בלבד, ולכן ה-[[{m}]] לא נכנס לחשבון.',
  base: 'איזה מספר חוזר בכל שלב של הסיפור? הוא הבסיס.',
  range: 'ספרו רק את השלבים שבין {fromDef} ל{plTo}: בכל שלב כזה כופלים ב-[[{b}]].',
  first: 'גם השלב הראשון נספר: {clause}.',
  exp: 'ספרו שוב את השלבים: בכל שלב כופלים ב-[[{b}]] פעם אחת.',
};
const fill = (s, ex, more = {}) => s.replace(/\{(\w+)\}/g, (_, k) => String(k in more ? more[k] : ex[k]));
/* "ל" + the definite plural: its first "ה" drops ("הקוביות הקטנות" → "לקוביות הקטנות") */
const toOf = (ex) => ex.plDefTo.slice(1);
export const mMsg = (ex) => fill(MSG.m, ex);

/** bᵉ === b0ᵈ0, exactly (BigInt); false when the exponent is over 30 or negative */
export function sameValue(base, exp, b, d) {
  if (exp < 0 || exp > 30) return false;
  return BigInt(base) ** BigInt(exp) === BigInt(b) ** BigInt(d);
}

/** One press of "בדיקה". Right is checked first; a trap fires only on a wrong answer.
    → { empty, box: 'base'|'exp'|'both' }        (say nothing: point at the empty box)
    | { note, box }                              (a gentle note, not a try)
    | { ok: true }
    | { ok: false, baseOk, expOk, trap, msg }   */
export function checkPower(ex, baseSrc, expSrc) {
  const rb = readInt(baseSrc), re = readInt(expSrc);
  if (rb.err === 'empty' || re.err === 'empty') {
    return { empty: true, box: rb.err === 'empty' && re.err === 'empty' ? 'both' : rb.err === 'empty' ? 'base' : 'exp' };
  }
  if (rb.err) return { note: NOTE[rb.err], box: 'base' };
  if (re.err) return { note: NOTE[re.err], box: 'exp' };
  const B = rb.v, E = re.v, { b, d } = ex;
  const baseOk = B === b, expOk = E === d;
  if (baseOk && expOk) return { ok: true };
  const bad = (trap, msg, bo = baseOk, eo = expOk) => ({ ok: false, baseOk: bo, expOk: eo, trap, msg });
  if (B === d && E === b) return bad('swap', MSG.swap, false, false);
  if (ex.fam === 'M' && B === ex.m) return bad('m', mMsg(ex));
  if (!baseOk && B > 0 && sameValue(B, E, b, d)) return { note: NOTE.same, box: 'base', same: true };
  if (!baseOk) return bad('base', MSG.base);
  // the base is right: the exponent
  if (ex.fam === 'M' && (E === d + 1 || E === ex.m)) return bad('m', mMsg(ex));
  if (ex.fam === 'D' && (E === ex.L || E === ex.to || E === ex.L - ex.from)) {
    return bad('range', fill(MSG.range, ex, { plTo: toOf(ex) }));
  }
  if (E === d - 1) return bad('first', fill(MSG.first, ex, { clause: ex.clauses[ex.from + 1] }));
  return bad('exp', fill(MSG.exp, ex));
}

/* ── After a right answer ─────────────────────────────────────────────── */
export function lesson(ex) {
  let s = `המספר [[${ex.b}]] חוזר בכל שלב, ולכן הוא הבסיס. יש [[${ex.d}]] שלבים, ולכן המעריך הוא [[${ex.d}]].`;
  if (ex.fam === 'M') s += ` ה-[[${ex.m}]] לא נכנס לחשבון, כי השאלה היא על ${ex.oneNoun}.`;
  if (ex.fam === 'D') s += ` סופרים רק מ${ex.fromDef} עד ${ex.plDefTo}.`;
  return s;
}
/** the ladder's head: where the counting starts ("בבניין:", "בדירה אחת:") */
export const ladderHead = (ex) => `${ex.where}:`;

export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);
