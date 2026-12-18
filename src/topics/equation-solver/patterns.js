/* "גפרורים" in tab "תרגול נוסף" of chapter "1. ביטוי אלגברי" (qtypes es-1-2-c, "חוקיות בגפרורים").
   A row of shapes made of matchsticks grows stage by stage. The student sees stages 1–3 (no numbers),
   then: (a) how many sticks in stage 4, (b) in a far stage, (c) an expression in n for stage n.
   Pure logic, no React. Tests: node --test src/topics/equation-solver/patterns.test.mjs

   Every family builds its drawing from ONE list of sticks: sticks(n) = [[x1, y1, x2, y2], …] in
   stick units (every stick has length 1, y points up). Stage n+1 = stage n plus the new sticks,
   and the page draws exactly this list, so the count the student checks is the count they see.
   Text convention as in words.js: math inside Hebrew text is [[…]], here with the letter n. */
import { parse, check, evalAst, hasX } from './words.js';
import { readNumber, NUM_ERR } from './checkExpr.js';

export const V = 'n';
const H = Math.sqrt(3) / 2;

/* ── The families ─────────────────────────────────────────────────────────
   Each one: noun (plural, in the questions), one (singular), byStage (asked by stage only),
   k + c (the rule k·n + c), level (deck order), share / apart (what neighbours do with sticks),
   first (the sticks of stage 1) and next(i) (the new sticks of shape i, i = 1, 2, …). */
const FAMILIES_RAW = [
  {
    id: 'tri', noun: 'משולשים', one: 'משולש', k: 3, c: 0, level: 0,
    apart: 'המשולשים לא נוגעים זה בזה, ולכן לא חולקים גפרורים.',
    shape: (i) => { const o = 1.5 * i; return [[o, 0, o + 1, 0], [o, 0, o + 0.5, H], [o + 1, 0, o + 0.5, H]]; },
  },
  {
    id: 'corner', noun: 'ריבועים', one: 'ריבוע', k: 4, c: 0, level: 0,
    apart: 'הריבועים נוגעים זה בזה רק בפינה, ולכן לא חולקים גפרורים.',
    // a zigzag: each square touches the one before it only at a corner
    shape: (i) => { const y = i % 2; return [[i, y, i + 1, y], [i, y + 1, i + 1, y + 1], [i, y, i, y + 1], [i + 1, y, i + 1, y + 1]]; },
  },
  {
    id: 'row', noun: 'ריבועים', one: 'ריבוע', k: 3, c: 1, level: 1,
    share: 'ריבועים שכנים חולקים גפרור אחד.',
    first: [[0, 0, 0, 1]],
    shape: (i) => [[i, 0, i + 1, 0], [i, 1, i + 1, 1], [i + 1, 0, i + 1, 1]],
  },
  {
    id: 'strip', noun: 'משולשים', one: 'משולש', k: 2, c: 1, level: 1,
    share: 'משולשים שכנים חולקים גפרור אחד.',
    // up, down, up, … : each new triangle shares its left side with the one before it
    first: [[0, 0, 0.5, H]],
    shape: (i) => {
      const j = Math.floor(i / 2);
      return i % 2 === 0
        ? [[j, 0, j + 1, 0], [j + 1, 0, j + 0.5, H]]
        : [[j + 0.5, H, j + 1.5, H], [j + 1, 0, j + 1.5, H]];
    },
  },
  {
    id: 'house', noun: 'בתים', one: 'בית', k: 5, c: 1, level: 2,
    share: 'בתים שכנים חולקים את הקיר שביניהם, גפרור אחד.',
    // a square WITH its ceiling stick, and a roof of 2 sticks
    first: [[0, 0, 0, 1]],
    shape: (i) => [[i, 0, i + 1, 0], [i, 1, i + 1, 1], [i + 1, 0, i + 1, 1], [i, 1, i + 0.5, 1 + H], [i + 1, 1, i + 0.5, 1 + H]],
  },
  {
    id: 'hex', noun: 'משושים', one: 'משושה', k: 5, c: 1, level: 2,
    share: 'משושים שכנים חולקים גפרור אחד.',
    first: [[0, 0.5, 0, 1.5]],
    shape: (i) => {
      const L = 2 * H * i, M = L + H, R = L + 2 * H;
      return [[L, 1.5, M, 2], [M, 2, R, 1.5], [R, 1.5, R, 0.5], [R, 0.5, M, 0], [M, 0, L, 0.5]];
    },
  },
  {
    id: 'double', noun: 'ריבועים', one: 'טור', k: 5, c: 2, level: 2, byStage: true,
    share: 'כל טור חדש חולק 2 גפרורים עם הטור שלפניו.',
    // stage n = n columns of 2 squares (2n squares); asked by stage only
    first: [[0, 0, 0, 1], [0, 1, 0, 2]],
    shape: (i) => [[i, 0, i + 1, 0], [i, 1, i + 1, 1], [i, 2, i + 1, 2], [i + 1, 0, i + 1, 1], [i + 1, 1, i + 1, 2]],
  },
  {
    id: 'pent', noun: 'מחומשים', one: 'מחומש', k: 4, c: 1, level: 3,
    share: 'מחומשים שכנים חולקים גפרור אחד.',
    pent: true,
  },
];

/* Regular pentagons, side 1, up/down in turn: each one is the previous one turned half a circle
   around the middle of its right side, so the two share exactly that side. */
function pentagons(count) {
  const R = 1 / (2 * Math.sin(Math.PI / 5));
  let pts = [90, 18, -54, -126, 162].map((d) => [R * Math.cos((d * Math.PI) / 180), R * Math.sin((d * Math.PI) / 180)]);
  const edges = (p) => p.map((a, i) => [a[0], a[1], p[(i + 1) % 5][0], p[(i + 1) % 5][1]]);
  const out = [edges(pts)];
  for (let i = 1; i < count; i++) {
    const es = edges(pts);
    let best = es[0];
    for (const e of es) if (e[0] + e[2] > best[0] + best[2]) best = e;
    const mx = (best[0] + best[2]) / 2, my = (best[1] + best[3]) / 2;
    pts = pts.map(([x, y]) => [2 * mx - x, 2 * my - y]);
    const shared = (e) => (near(e[0], best[2]) && near(e[1], best[3]) && near(e[2], best[0]) && near(e[3], best[1])) ||
      (near(e[0], best[0]) && near(e[1], best[1]) && near(e[2], best[2]) && near(e[3], best[3]));
    out.push(edges(pts).filter((e) => !shared(e)));
  }
  return out;
}
const near = (a, b) => Math.abs(a - b) < 1e-9;

/** the raw sticks of stage n (not moved to 0,0 yet) */
function rawSticks(f, n) {
  if (f.pent) return pentagons(n).flat();
  const out = f.first ? f.first.map((s) => s.slice()) : [];
  for (let i = 0; i < n; i++) out.push(...f.shape(i));
  return out;
}

/** The box of the biggest stage we ever draw, so every stage shares one origin (shapes grow one way). */
const BOX_STAGE = 4;
function originOf(f) {
  const s = rawSticks(f, BOX_STAGE);
  let x0 = Infinity, y0 = Infinity;
  for (const [a, b, c, d] of s) { x0 = Math.min(x0, a, c); y0 = Math.min(y0, b, d); }
  return [x0, y0];
}

export const FAMILIES = FAMILIES_RAW.map((f) => {
  const [x0, y0] = originOf(f);
  const sticks = (n) => rawSticks(f, n).map(([a, b, c, d]) => [a - x0, b - y0, c - x0, d - y0]);
  return {
    ...f,
    sticks,
    f: (n) => f.k * n + f.c,
    /** width and height of stage n, in stick units */
    size(n) {
      let w = 0, h = 0;
      for (const [a, b, c, d] of sticks(n)) { w = Math.max(w, a, c); h = Math.max(h, b, d); }
      return { w, h };
    },
  };
});
export const family = (id) => FAMILIES.find((f) => f.id === id);
/** "the rule as an expression": 3n+1, 4n */
export const ruleOf = (f) => (f.c ? `${f.k}n+${f.c}` : `${f.k}n`);

/* ── Wording ─────────────────────────────────────────────────────────────── */
/** "בשביל 4 ריבועים" / "בשלב 4" (double row: by stage only) */
export const forN = (f, n) => (f.byStage ? `בשלב ${n}` : `בשביל ${n} ${f.noun}`);
/** a title: "4 ריבועים" / "שלב 4" */
export const titleN = (f, n) => (f.byStage ? `שלב ${n}` : `${n} ${f.noun}`);
/** "בשלב 3" for a number, never a noun (the drawings are labelled by stage) */
const atStage = (n) => `בשלב ${n}`;
export const askNext = (f) => `כמה גפרורים צריך ${forN(f, 4)}?`;
export const askFar = (f, m) => `כמה גפרורים צריך ${forN(f, m)}?`;
export const askRule = (f) => `כתבו ביטוי למספר הגפרורים ${forN(f, '[[n]]')}${f.byStage ? '' : '.'}`;
export const intro = (f) => (f.byStage
  ? 'בכל שלב מוסיפים עוד טור של 2 ריבועים. התבוננו בציורים וחפשו את החוקיות.'
  : `בכל שלב מוסיפים עוד ${f.one}. התבוננו בציורים וחפשו את החוקיות.`);
/** the filled-in fact line after step (a) */
export const factLine = (f) => `בכל שלב נוספו ${f.k} גפרורים`;

/* ── Wrong rules a student may use, as expressions in n ─────────────────── */
/** [expression, name] pairs; only the ones that are really different from the right rule */
export function wrongRules(f) {
  const f1 = f.f(1);
  const list = [
    [`${f.k}n`, 'noConst'],          // k·n without the start
    [`n+${f.k}`, 'plus'],             // n + k
    [`${f1}n`, 'alone'],              // every shape built alone
    [`${f.k}n+${f1}`, 'startTwice'],  // k·n + (stage 1), e.g. 4+3n
    [f.k === 2 ? 'n+1' : `${f.k - 1}n+1`, 'shared'], // as if neighbours shared a stick (the separate families)
    [`${f.k + 1}n`, 'kPlus1'],        // (k+1)·n (the same as 'alone' in most families)
  ];
  const right = must(ruleOf(f));
  const seen = [right];
  const out = [];
  for (const [e, name] of list) {
    const a = must(e);
    if (seen.some((b) => sameOn(a, b))) continue;
    seen.push(a);
    out.push([e, name]);
  }
  return out;
}
const must = (s) => { const r = parse(s, V); if (!r.ok) throw new Error('bad expression in a pattern: ' + s); return r.ast; };
const at = (s, n) => evalAst(must(s), n);
/** two rules are the same when they agree on stages 1–30 */
function sameOn(a, b) { for (let n = 1; n <= 30; n++) if (Math.abs(evalAst(a, n) - evalAst(b, n)) > 1e-9) return false; return true; }

/* ── One exercise ──────────────────────────────────────────────────────── */
export const FAR_MIN = 10, FAR_MAX = 25;
/** far stages where no wrong rule gives the right number by luck */
export function farChoices(f) {
  const wr = wrongRules(f);
  const out = [];
  for (let m = FAR_MIN; m <= FAR_MAX; m++) {
    const v = f.f(m);
    if (wr.some(([e]) => Math.abs(at(e, m) - v) < 1e-9)) continue;
    if (Math.abs(f.f(m - 1) - v) < 1e-9) continue;
    out.push(m);
  }
  return out;
}

/** one exercise of a family. notFar = a far stage not to use (the one just before). */
export function makePattern(which, r = Math.random, notFar = null) {
  const f = typeof which === 'number' ? FAMILIES[which] : family(which);
  let options = farChoices(f).filter((m) => m !== notFar);
  if (!options.length) options = farChoices(f);
  const far = options[Math.floor(r() * options.length)];
  return { fam: f, far, next: f.f(4), farVal: f.f(far), rule: ruleOf(f) };
}

/** Endless exercises: easy families first (3n, 4n), then 3n+1 and 2n+1, then 5n+1 and 5n+2,
    pentagons last; each level in a mixed order, then all again. Never the same far stage twice in a row. */
export function patternDeck(r = Math.random) {
  const levels = [...new Set(FAMILIES.map((f) => f.level))].sort((a, b) => a - b);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let queue = [], lastFar = null, lastId = null;
  return function next() {
    if (!queue.length) {
      queue = levels.flatMap((l) => shuffle(FAMILIES.filter((f) => f.level === l).map((f) => f.id)));
      if (queue[0] === lastId && queue.length > 1) { const [a] = queue.splice(0, 1); queue.splice(1, 0, a); }
    }
    const id = queue.shift();
    lastId = id;
    const ex = makePattern(id, r, lastFar);
    lastFar = ex.far;
    return ex;
  };
}

/* ── Checking ──────────────────────────────────────────────────────────── */
const same = (a, b) => Math.abs(a - b) < 1e-9;
/** what the stages 1–3 hold: the first hint of step (a) */
const counts = (f) => `ספרו את הגפרורים בציורים: בשלב 1 יש ${f.f(1)}, בשלב 2 יש ${f.f(2)}, ובשלב 3 יש ${f.f(3)}.`;

/** Step (a): stage 4. tries = wrong tries so far. → { ok } | { ok: false, format, msg } | { ok: false, msg } */
export function checkNext(input, ex, tries = 0) {
  const r = readNumber(input);
  if (r.err) return { ok: false, format: true, msg: NUM_ERR[r.err] };
  const f = ex.fam, v = r.v;
  if (same(v, ex.next)) return { ok: true };
  let why = '';
  if (same(v, f.f(3))) why = 'זה מספר הגפרורים בשלב 3. בשלב 4 יש עוד ' + (f.byStage ? 'טור.' : `${f.one}.`);
  else if (f.share && same(v, 4 * f.f(1))) why = `זה כאילו כל ${f.one} נבנה בנפרד. ${f.share}`;
  else if (f.apart && same(v, (f.k - 1) * 4 + 1)) why = f.apart;
  if (tries < 1) return { ok: false, msg: `${why ? why + ' ' : ''}${counts(f)} כמה גפרורים נוספים בכל שלב?` };
  return { ok: false, msg: `${why ? why + ' ' : ''}בכל שלב נוספים ${f.k} גפרורים, ובשלב 3 יש ${f.f(3)}. כמה יהיו בשלב 4?` };
}

/** Step (b): the far stage. */
export function checkFar(input, ex, tries = 0) {
  const r = readNumber(input);
  if (r.err) return { ok: false, format: true, msg: NUM_ERR[r.err] };
  const f = ex.fam, m = ex.far, v = r.v, f1 = f.f(1);
  if (same(v, ex.farVal)) return { ok: true };
  let why = '';
  if (same(v, f.f(m - 1))) why = `זה מספר הגפרורים ${forN(f, m - 1)}.`;
  else if (same(v, f.f(m + 1))) why = `זה מספר הגפרורים ${forN(f, m + 1)}.`;
  else if (f.c && same(v, f.k * m)) why = `כמעט. בכל שלב נוספים ${f.k} גפרורים, אבל כבר בשלב 1 יש ${f1} ולא ${f.k}. מה חסר?`;
  else if (f.share && same(v, f1 * m)) why = `זה כאילו כל ${f.one} נבנה בנפרד. ${f.share}`;
  else if (f.apart && same(v, (f.k - 1) * m + 1)) why = f.apart;
  else if (same(v, m + f.k)) why = `בכל שלב נוספים ${f.k} גפרורים, כלומר מוסיפים ${f.k} שוב ושוב, ולא רק פעם אחת.`;
  else if (f.c && same(v, f.k * m + f1)) why = `בדקו את ההתחלה: בשלב 1 יש ${f1} גפרורים, ומשם מוסיפים ${f.k} רק ${m - 1} פעמים.`;
  if (why) return { ok: false, msg: why };
  if (!f.c) { // the separate families (never asked by stage)
    if (tries < 2) return { ok: false, msg: `לכל ${f.one} יש ${f.k} גפרורים משלו. כמה גפרורים יש ב-${m} ${f.noun}?` };
    return { ok: false, msg: `${m} ${f.noun}, ולכל אחד ${f.k} גפרורים: [[${m}·${f.k}]]` };
  }
  const upTo = f.byStage ? `כדי להגיע לשלב ${m}` : `כדי להגיע ל-${m} ${f.noun}`;
  if (tries < 2) return { ok: false, msg: `בשלב 1 יש ${f1} גפרורים, ובכל שלב נוספים ${f.k}. כמה פעמים מוסיפים ${f.k} ${upTo}?` };
  return { ok: false, msg: `בשלב 1 יש ${f1} גפרורים. ${upTo} מוסיפים ${f.k} עוד ${m - 1} פעמים: [[${f1}+${f.k}·${m - 1}]]` };
}

/** The traps of step (c), each with its own message. */
export function ruleTraps(f) {
  const f1 = f.f(1);
  const msgs = {
    plus: `בכל שלב מוסיפים ${f.k} גפרורים. אחרי [[n]] שלבים זה [[${f.k}n]], לא [[n+${f.k}]]`,
    noConst: `כמעט. הציבו [[n]] שווה 1: יוצא ${f.k}, אבל בציור יש ${f1}. מה חסר?`,
    alone: `${f.share} ספרו שוב כמה גפרורים חדשים יש בכל ${f.one} שנוסף.`,
    startTwice: 'הציבו [[n]] שווה 1 ובדקו מול הציור של שלב 1.',
    shared: `${f.apart} ספרו שוב כמה גפרורים יש בכל ${f.one}.`,
  };
  return wrongRules(f).filter(([, name]) => msgs[name] && (name !== 'alone' || f.share) && (name !== 'shared' || f.apart))
    .map(([e, name]) => [e, msgs[name]]);
}
export const NO_N = 'כאן מבקשים ביטוי עם [[n]], שמתאים לכל שלב.';

/** Step (c): an expression in n, checked by value (any equivalent form). */
export function checkRule(input, ex) {
  const f = ex.fam;
  const p = parse(input, V);
  if (p.ok && !hasX(p.ast)) return { ok: false, msg: NO_N };
  const traps = ruleTraps(f);
  const res = check(input, { label: 'הביטוי', ans: ex.rule, traps }, [], V);
  if (res.ok || res.format) return res;
  if (traps.some(([, h]) => h === res.msg)) return res;
  // any other expression: put in the first stage where it goes wrong
  for (let j = 1; j <= 40; j++) {
    const v = evalAst(p.ast, j);
    if (!Number.isFinite(v)) break;
    if (!same(v, f.f(j))) {
      const t = Math.round(v * 100) / 100, shown = t >= 0 ? String(t) : `[[${t}]]`; // a minus is drawn left-to-right
      return { ok: false, msg: `הציבו [[n]] שווה ${j}: יוצא ${shown}, אבל ${atStage(j)} יש ${f.f(j)} גפרורים.` };
    }
  }
  return { ok: false, msg: 'בדקו שוב את הביטוי: כמה גפרורים יש בשלב 1, וכמה נוספים בכל שלב?' };
}
