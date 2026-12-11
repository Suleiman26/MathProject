/* "איזו שיטה מתאימה?" (qtypes sy-1-1-c): before solving, look at the system and choose the method.
   Step 1: two systems ("מערכת א", "מערכת ב"); for each the student taps הצבה or השוואת מקדמים (one tap).
   Step 2: one of the two systems is solved (x and y), with the method that fits it.
   Pure logic (no React), tested by ./method-pick.test.mjs. Screen: ./MethodPick.jsx.

   Families (solution x0, y0 whole numbers in [−5, 7] without 0; math proved in the brief's proof script):
     FS (substitution)  one equation "V = mW + b" (V = y 70%, else x), the other "ax + by = d".
                        Written in standard form, no variable has equal or opposite coefficients in the two
                        equations, so elimination would need rearranging AND multiplying.
     FE (elimination)   "a1x + b1y = c1", "a2x + b2y = c2": exactly ONE variable (E) has equal or opposite
                        coefficients; no coefficient ±1 and no equation can be divided down to one, so
                        isolating any variable gives fractions.
   The rule a student can apply: a letter already alone on one side → הצבה; otherwise equal or opposite
   coefficients → השוואת מקדמים.
   Rich text: Hebrew with [[math]] inside (src/topics/new/rich.jsx). */
import { makeR, sum, term, num } from '../new/core.js';

export const S = 'S', E = 'E';
export const METHOD = { S: 'הצבה', E: 'השוואת מקדמים' };
export const SYS_NAME = ['מערכת א', 'מערכת ב'];
export const NUM_MSG = 'כתבו כאן מספר שלם, עם מינוס אם צריך.';

/* the chapter's own helpers (src/topics/new/chapters/equations/systems.js:6-11; not exported there) */
const eqStr = (a, b, c) => `${sum([[a, 'x'], [b, 'y']])} = ${num(c)}`;
const par = (v) => (v < 0 ? `(${num(v)})` : num(v));
const times = (m, v) => (m === 1 ? num(v) : m === -1 ? `-${par(v)}` : `${num(m)} * ${par(v)}`);
const holds = ([a, b, c], x, y) => a * x + b * y === c;
const ORD = ['הראשונה', 'השנייה'];

/* ── The two families ────────────────────────────────────────────────────── */
/** FS: one variable is already isolated. */
export function makeFS(R) {
  for (let k = 0; k < 5000; k++) {
    const V = R.bool(0.7) ? 'y' : 'x';
    const sV = R.nz(-5, 7), sW = R.nz(-5, 7);
    const m = R.nz(-4, 4); const b = sV - m * sW;
    if (b === 0 || Math.abs(b) > 12) continue;
    const a = R.nz(-5, 5), c = R.nz(-5, 5);           // a: the coefficient of W, c: of V (other equation)
    if (Math.abs(c) < 2 || Math.abs(a) === Math.abs(m) || a + m * c === 0) continue;
    const d = a * sW + c * sV; if (Math.abs(d) > 40 || d === 0) continue;
    if ((V === 'y' ? a : c) < 0) continue;            // the other equation starts with a positive x-term
    const W = V === 'y' ? 'x' : 'y';
    const other = V === 'y' ? [a, c, d] : [c, a, d];
    const iso = V === 'y' ? [-m, 1, b] : [1, -m, b];  // the isolated equation in standard form
    const isoFirst = R.bool();
    const x0 = V === 'x' ? sV : sW, y0 = V === 'y' ? sV : sW;
    return {
      type: S, V, W, m, b, a, c, d, isoFirst, x0, y0, tries: k,
      eqs: isoFirst ? [iso, other] : [other, iso],     // standard form, in the order shown
      isoAt: isoFirst ? 0 : 1,
    };
  }
  throw new Error('FS: no system found');
}

/** FE: one variable has equal or opposite coefficients. */
export function makeFE(R) {
  for (let k = 0; k < 5000; k++) {
    const El = R.bool() ? 'y' : 'x';
    const e = R.int(2, 5); const s1 = R.sign(), s2 = R.sign();
    const k1 = R.nz(-6, 6), k2 = R.nz(-6, 6);
    if (Math.abs(k1) < 2 || Math.abs(k2) < 2 || Math.abs(k1) === Math.abs(k2)) continue;
    const x0 = R.nz(-5, 7), y0 = R.nz(-5, 7);
    const eq = (kc, ec) => (El === 'y' ? [kc, ec] : [ec, kc]);
    const [a1, b1] = eq(k1, s1 * e), [a2, b2] = eq(k2, s2 * e);
    const c1 = a1 * x0 + b1 * y0, c2 = a2 * x0 + b2 * y0;
    if (Math.abs(c1) > 40 || Math.abs(c2) > 40 || c1 === 0 || c2 === 0) continue;
    if (a1 < 0) continue;                              // the first equation starts with a positive x-term
    const unit = (p, q, r) => (q % p === 0 && r % p === 0) || (p % q === 0 && r % q === 0);
    if (unit(a1, b1, c1) || unit(a2, b2, c2)) continue; // dividing an equation would leave a ±1 coefficient
    return {
      type: E, E: El, K: El === 'y' ? 'x' : 'y', add: s1 !== s2, x0, y0, tries: k,
      eqs: [[a1, b1, c1], [a2, b2, c2]],
    };
  }
  throw new Error('FE: no system found');
}

/* ── How a system is drawn ───────────────────────────────────────────────── */
/** The isolated equation as text: "y = 2x - 5". */
export const isoStr = (s) => `${s.V} = ${exprOf(s)}`;
/** Its right side: "2x - 5". */
export const exprOf = (s) => sum([[s.m, s.W], [s.b, '']]);
/** Equation i as text, as shown. */
export function lineStr(s, i) {
  if (s.type === S && i === s.isoAt) return isoStr(s);
  return eqStr(...s.eqs[i]);
}
/**
 * Equation i as terms, each with its sign, so a term can light up: [{ s: 'math', hl: bool }].
 * The light (after a pick) marks the reason for the method: FS "V =", FE the two E-terms.
 */
export function lineTerms(s, i) {
  if (s.type === S && i === s.isoAt) {
    return [{ s: s.V, hl: true }, { s: '=', hl: true }, { s: term(s.m, s.W) }, { s: (s.b < 0 ? '- ' : '+ ') + num(Math.abs(s.b)) }];
  }
  const [a, b, c] = s.eqs[i];
  const hx = s.type === E && s.E === 'x', hy = s.type === E && s.E === 'y';
  return [
    { s: term(a, 'x'), hl: hx },
    { s: (b < 0 ? '- ' : '+ ') + term(Math.abs(b), 'y'), hl: hy },
    { s: '=' },
    { s: num(c) },
  ];
}

/* ── Step 1: the pick ────────────────────────────────────────────────────── */
/** The E-coefficients of an FE system, in order. */
const eCoefs = (s) => { const j = s.E === 'x' ? 0 : 1; return [s.eqs[0][j], s.eqs[1][j]]; };
/** Why the method fits (the light text, also after a right pick). */
export function why(s) {
  if (s.type === S) return `[[${s.V}]] כבר מבודד במשוואה ${ORD[s.isoAt]}, אז מציבים.`;
  const [p, q] = eCoefs(s);
  return s.add
    ? `המקדמים של [[${s.E}]] הם [[${num(p)}]] ו-[[${num(q)}]], מספרים נגדיים: מחברים את המשוואות ו-[[${s.E}]] נעלם.`
    : `המקדמים של [[${s.E}]] שווים ([[${num(p)}]] ו-[[${num(q)}]]): מחסרים משוואה ממשוואה ו-[[${s.E}]] נעלם.`;
}
/** The student tapped method `m` (S | E) for system s → { ok, right, text } (text: the line under the buttons). */
export function checkPick(s, m) {
  const ok = m === s.type;
  if (ok) return { ok, right: s.type, text: why(s) };
  const text = s.type === S
    ? `כאן [[${s.V}]] כבר מבודד במשוואה ${ORD[s.isoAt]}: [[${isoStr(s)}]]. מציבים את [[${exprOf(s)}]] במקום [[${s.V}]] במשוואה ${ORD[1 - s.isoAt]}, בלי לסדר ובלי לכפול.`
    : `כאן אף נעלם לא מבודד, ובידוד ייתן שברים. אבל ${why(s)}`;
  return { ok, right: s.type, text };
}

/* ── Step 2: solving ─────────────────────────────────────────────────────── */
/** A typed number: trims spaces and direction marks, real minus signs. Not a number → null. */
export function readNum(v) {
  let t = String(v == null ? '' : v)
    .replace(/[‎‏‪-‮⁦-⁩]/g, '')
    .replace(/[−–—]/g, '-')
    .replace(/\s+/g, '')
    .replace(',', '.');
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(t)) return null;
  const n = Number(t);
  return Number.isFinite(n) ? (Object.is(n, -0) ? 0 : n) : null;
}

/** For FE: the one-variable equation after adding / subtracting, with the coefficient of K kept positive
 *  when subtracting (systems.js:107-109). → { coef, rhs, flip } (flip: the first is subtracted from the second). */
export function reduced(s) {
  const kj = s.K === 'x' ? 0 : 1;
  const [e1, e2] = s.eqs;
  if (s.add) return { coef: e1[kj] + e2[kj], rhs: e1[2] + e2[2], flip: false, p: e1[kj], q: e2[kj] };
  const flip = e1[kj] - e2[kj] < 0;
  const [A, B] = flip ? [e2, e1] : [e1, e2];
  return { coef: A[kj] - B[kj], rhs: A[2] - B[2], flip, p: A[kj], q: B[kj] };
}

/** The hint after a wrong pair that is no trap: about the method of this system. */
function methodHint(s) {
  if (s.type === S) return `בדקו את ההצבה: כתבו את [[${exprOf(s)}]] במקום [[${s.V}]] במשוואה ${ORD[1 - s.isoAt]}, בתוך סוגריים.`;
  if (s.add) { const [p, q] = eCoefs(s); return `בדקו את החיבור: [[${term(p, s.E)}]] ו-[[${term(q, s.E)}]] מתבטלים, ונשארת משוואה עם [[${s.K}]] בלבד.`; }
  const r = reduced(s);
  const q = r.q < 0 ? `(${term(r.q, s.K)})` : term(r.q, s.K);
  return `בדקו את החיסור: מחסרים איבר מאיבר, וגם את המספרים שמימין. שימו לב לסימנים: [[${term(r.p, s.K)} - ${q} = ${term(r.coef, s.K)}]].`;
}

/**
 * Check what the student typed. xv, yv = the two boxes (a locked right x / y keeps its value).
 * → { empty: true }                               both empty (no message; an old red message is cleared)
 * → { warn: true, at: 'x' | 'y', msg }            one empty, or not a whole number (not a try)
 * → { ok: true }
 * → { ok: false, kind, msg, lock }                a wrong try; lock = 'x' | 'y' when that one is right
 * Right is checked before any trap.
 */
export function checkSolve(s, xv, yv) {
  const xe = !String(xv == null ? '' : xv).trim(), ye = !String(yv == null ? '' : yv).trim();
  if (xe && ye) return { empty: true };
  if (xe || ye) { const at = xe ? 'x' : 'y'; return { warn: true, at, msg: `כתבו גם את [[${at}]].` }; }
  const x = readNum(xv), y = readNum(yv);
  if (x === null || !Number.isInteger(x)) return { warn: true, at: 'x', msg: NUM_MSG };
  if (y === null || !Number.isInteger(y)) return { warn: true, at: 'y', msg: NUM_MSG };
  const { x0, y0 } = s;
  if (x === x0 && y === y0) return { ok: true };
  if (x0 !== y0 && x === y0 && y === x0) {
    return { ok: false, kind: 'swap', lock: null, msg: 'המספרים נכונים, אבל התחלפו ביניהם: איזה מהם הוא [[x]] ואיזה [[y]]?' };
  }
  if (x === x0) return { ok: false, kind: 'x', lock: 'x', msg: `[[x]] נכון. הציבו [[x = ${num(x0)}]] באחת המשוואות ומצאו את [[y]].` };
  if (y === y0) return { ok: false, kind: 'y', lock: 'y', msg: `[[y]] נכון. הציבו [[y = ${num(y0)}]] באחת המשוואות ומצאו את [[x]].` };
  const fits = s.eqs.map((e) => holds(e, x, y));
  if (fits[0] !== fits[1]) {
    return { ok: false, kind: 'one', lock: null, msg: `הזוג שכתבתם מקיים רק את המשוואה ${ORD[fits[0] ? 0 : 1]}. פתרון של מערכת מקיים את שתיהן.` };
  }
  return { ok: false, kind: 'gen', lock: null, msg: methodHint(s) };
}

/** The worked solution, in the chapter's own words (systems.js:69-74, :111-124). Ends with the solution. */
export function steps(s) {
  const end = `הפתרון: [[x = ${num(s.x0)}]], [[y = ${num(s.y0)}]]`;
  if (s.type === S) {
    const { V, W, m, b, a, c, d } = s;
    const v0 = V === 'x' ? s.x0 : s.y0, w0 = V === 'x' ? s.y0 : s.x0;
    const ex = exprOf(s);
    // the other equation with the expression in brackets, x-term first as written
    const into = V === 'y'
      ? `${term(a, 'x')} ${c < 0 ? '-' : '+'} ${Math.abs(c)}(${ex}) = ${num(d)}`
      : `${num(c)}(${ex}) ${a < 0 ? '-' : '+'} ${term(Math.abs(a), 'y')} = ${num(d)}`;
    const K = a + c * m, cb = c * b;
    return [
      `מציבים את הביטוי של [[${V}]] במשוואה ${ORD[1 - s.isoAt]}: [[${into}]]`,
      `פותחים סוגריים ומכנסים: [[${sum([[K, W], [cb, '']])} = ${num(d)}]]`,
      K === 1 ? `מכאן [[${W} = ${num(w0)}]]` : `[[${term(K, W)} = ${num(d - cb)}]], ולכן [[${W} = ${num(w0)}]]`,
      `מציבים בחזרה: [[${V} = ${times(m, w0)} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${num(v0)}]]`,
      end,
    ];
  }
  const { K, E: El } = s;
  const kv = K === 'x' ? s.x0 : s.y0, ev = K === 'x' ? s.y0 : s.x0;
  const r = reduced(s);
  const how = s.add
    ? `המקדמים של [[${El}]] הם מספרים נגדיים, לכן מחברים את שתי המשוואות`
    : `המקדמים של [[${El}]] שווים, לכן מחסרים ${r.flip ? 'את המשוואה הראשונה מהשנייה' : 'את המשוואה השנייה מהראשונה'}`;
  const [a1, b1, c1] = s.eqs[0];
  const ks = K === 'x' ? a1 : b1, es = K === 'x' ? b1 : a1;
  const kPart = K === 'x'
    ? `${num(ks * kv)} ${es < 0 ? '-' : '+'} ${term(Math.abs(es), 'y')}`
    : sum([[es, 'x'], [ks * kv, '']]);
  return [
    r.coef === 1 ? `${how}: [[${K} = ${num(kv)}]]` : `${how}: [[${term(r.coef, K)} = ${num(r.rhs)}]], ולכן [[${K} = ${num(kv)}]]`,
    `מציבים [[${K} = ${num(kv)}]] במשוואה הראשונה: [[${kPart} = ${num(c1)}]]`,
    `[[${term(es, El)} = ${num(c1 - ks * kv)}]], ולכן [[${El} = ${num(ev)}]]`,
    end,
  ];
}

/** The line under step 2's label. */
export const solveAsk = (card) => `פתרו את ${SYS_NAME[card.solve]} בשיטת ${card.systems[card.solve].type === S ? 'ההצבה' : 'השוואת המקדמים'}.`;

/* ── The deck ────────────────────────────────────────────────────────────── */
export const PATTERNS = ['SE', 'ES', 'SS', 'EE'];
/**
 * Cards: two systems each. Per 4 cards the patterns SE, ES, SS, EE in a shuffled order, never the same
 * pattern twice in a row. The system solved in step 2 alternates its method S, E, S, E… when the card
 * has both; an SS / EE card solves system א or ב 50/50.
 */
export function makeDeck(rand = Math.random) {
  const R = makeR(rand);
  let queue = [], last = null, lastMethod = E, n = 0;
  return function next() {
    if (!queue.length) {
      queue = R.shuffle(PATTERNS);
      if (queue[0] === last) { const [p] = queue.splice(0, 1); queue.splice(1 + R.int(0, 2), 0, p); }
    }
    const pattern = queue.shift();
    last = pattern;
    const systems = [...pattern].map((t) => (t === S ? makeFS(R) : makeFE(R)));
    const want = lastMethod === S ? E : S;
    let solve = systems.findIndex((x) => x.type === want);
    if (solve < 0 || pattern[0] === pattern[1]) solve = pattern[0] === pattern[1] ? (R.bool() ? 0 : 1) : solve;
    lastMethod = systems[solve].type;
    n += 1;
    return { key: `c${n}-${pattern}-${systems.map((x) => x.eqs.flat().join(',')).join('|')}`, pattern, systems, solve };
  };
}
