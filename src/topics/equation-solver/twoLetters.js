/* "שתי אותיות" in tab "תרגול נוסף" of chapter "2. כינוס איברים דומים" (qtypes es-2-2-a).
   An expression with two different letters (and numbers): collect each letter apart and the free
   numbers apart, and type the whole short expression in one box ("3a + 2b − a + 5b − 4" → "2a + 7b − 4").
   Pure logic, no React. Tests: node --test src/topics/equation-solver/twoLetters.test.mjs

   Its own small reader (no eval): a sum of terms, each a whole number, a whole number with ONE
   letter, or a letter alone. It never touches words.js or the EqBox parsers.
   Kinds: 'L' = the first letter, 'M' = the second letter, 'N' = the free numbers.
   Text convention as in the chapter engine: math inside Hebrew text is [[…]]. */
import { makeR, sum, term, num } from '../new/core.js';

export const PAIRS = [['x', 'y'], ['a', 'b'], ['m', 'n']];

/* ── The families ─────────────────────────────────────────────────────────
   T1: 2 L + 2 M, no number · T2: 2 L + 2 M + a number, exactly one letter term is bare (±L / ±M)
   T3: 2 L + 2 M + 2 numbers · T4: L-terms p and −p (L vanishes), 2 M, a number · T5: 3 L + 2 M + a number */
export const FAMS = ['T1', 'T2', 'T3', 'T4', 'T5'];
const SHAPE = { T1: [2, 2, 0], T2: [2, 2, 1], T3: [2, 2, 2], T4: [2, 2, 1], T5: [3, 2, 1] };
/** about 40% of the answers have a negative letter coefficient (advisor: aim 40%, test band 30–50%) */
export const NEG_AIM = 0.4;

/** the kinds of terms in the order they are typed: [[coef, sym]] → 'L' | 'M' | 'N' */
const kindOf = (sym, L, M) => (sym === L ? 'L' : sym === M ? 'M' : 'N');
const sumOf = (terms, sym) => terms.reduce((s, [c, v]) => s + (v === sym ? c : 0), 0);

/** every kind sits together (all L terms next to each other, all M terms, all numbers) */
export function grouped(terms) {
  const seen = new Set();
  let last = null;
  for (const [, v] of terms) {
    if (v !== last) { if (seen.has(v)) return false; seen.add(v); last = v; }
  }
  return true;
}
/** some letter's terms are not next to each other (the brief's "never already grouped") */
export function letterApart(terms) {
  for (const sym of new Set(terms.map(([, v]) => v).filter(Boolean))) {
    const at = terms.map(([, v], i) => (v === sym ? i : -1)).filter((i) => i >= 0);
    if (at[at.length - 1] - at[0] !== at.length - 1) return true;
  }
  return false;
}

/** One exercise of family fam. R = makeR(rand); notPair = the letter pair used last (never twice in a row). */
export function makeTwo(fam, R = makeR(), notPair = null) {
  const pairs = PAIRS.filter((p) => !notPair || p.join('') !== notPair);
  const [L, M] = R.pick(pairs);
  const [nl, nm, nn] = SHAPE[fam];
  const wantNeg = R.bool(NEG_AIM);
  const c = () => R.sign() * R.int(1, 9);
  const c2 = () => R.sign() * R.int(2, 9);
  for (let k = 0; k < 5000; k++) {
    let lt, mt;
    if (fam === 'T4') {
      const p = R.int(1, 9);
      lt = [p, -p];
      mt = [c(), c()];
    } else if (fam === 'T2') {
      // exactly one of the four letter terms is bare (coefficient ±1), the others 2–9
      const bare = R.int(0, 3);
      const all = [0, 1, 2, 3].map((i) => (i === bare ? R.sign() : c2()));
      lt = all.slice(0, 2); mt = all.slice(2);
    } else {
      lt = Array.from({ length: nl }, c);
      mt = Array.from({ length: nm }, c);
    }
    const nt = Array.from({ length: nn }, () => R.sign() * R.int(1, 12));
    const A = lt.reduce((s, v) => s + v, 0), B = mt.reduce((s, v) => s + v, 0), C = nt.reduce((s, v) => s + v, 0);
    if (B === 0 || (fam !== 'T4' && A === 0) || A === B) continue;
    if (Math.abs(A) > 15 || Math.abs(B) > 15) continue;
    if (nn && C === 0) continue;
    if ((A < 0 || B < 0) !== wantNeg) continue;
    const terms = R.shuffle([...lt.map((v) => [v, L]), ...mt.map((v) => [v, M]), ...nt.map((v) => [v, ''])]);
    if (terms[0][0] < 0) continue;                       // the first term is positive
    if (!terms.some(([v]) => v < 0)) continue;           // at least one minus
    if (!letterApart(terms)) continue;                   // never already grouped
    return build(fam, L, M, terms, A, B, C, nn > 0);
  }
  throw new Error(`no exercise for ${fam}`);
}

function build(fam, L, M, terms, A, B, C, hasNum) {
  const answer = [[A, L], [B, M], [C, '']].filter(([v]) => v !== 0);
  const part = (sym) => terms.filter(([, v]) => v === sym);
  const nums = part('');
  const steps = [L, M].map((sym, i) => {
    const s = i === 0 ? A : B, ts = part(sym);
    return s === 0
      ? `האיברים עם [[${sym}]]: [[${sum(ts)} = 0]], ולכן [[${sym}]] לא נשאר בביטוי.`
      : `האיברים עם [[${sym}]]: [[${sum(ts)} = ${term(s, sym)}]]`;
  });
  if (hasNum) steps.push(`המספרים החופשיים: [[${nums.length > 1 ? `${sum(nums)} = ${num(C)}` : num(C)}]]`);
  steps.push(`התשובה: [[${sum(answer)}]]`);
  return {
    fam, L, M, pair: L + M, terms, A, B, C, hasNum,
    question: sum(terms),
    answer: sum(answer),
    text: hasNum
      ? 'כנסו איברים דומים: כל אות לחוד, והמספרים לחוד. כתבו את הביטוי בצורה הקצרה ביותר.'
      : 'כנסו איברים דומים: כל אות לחוד. כתבו את הביטוי בצורה הקצרה ביותר.',
    steps,
  };
}

/** The order of the exercises: T1, T2, T2, then bags of [T2, T3, T3, T5, T4, T2, T3, T5] shuffled;
    T4 never twice within 4 exercises; the letter pair never twice in a row. */
export const BAG = ['T2', 'T3', 'T3', 'T5', 'T4', 'T2', 'T3', 'T5'];
/** adds one shuffled bag to the order, with its T4 at least 4 places after the previous T4 */
function addBag(out, R) {
  const prev = out.lastIndexOf('T4');
  let bag = R.shuffle(BAG);
  for (let k = 0; k < 200 && prev >= 0 && out.length + bag.indexOf('T4') - prev < 4; k++) bag = R.shuffle(BAG);
  out.push(...bag);
}
export function famOrder(R, n) {
  const out = ['T1', 'T2', 'T2'];
  while (out.length < n) addBag(out, R);
  return out.slice(0, n);
}
export function twoDeck(rand = Math.random) {
  const R = makeR(rand);
  const order = ['T1', 'T2', 'T2'];
  let i = 0, lastPair = null;
  return () => {
    if (i >= order.length) addBag(order, R);
    const ex = makeTwo(order[i++], R, lastPair);
    lastPair = ex.pair;
    return ex;
  };
}

/* ── The reader ──────────────────────────────────────────────────────────
   read(input, ex) → { terms: [[coef, sym]] } in typed order, or { warn: text } for a format problem
   (a format problem is never a try). */
export function normalise(s) {
  return String(s == null ? '' : s)
    .replace(/[‎‏‪-‮⁦-⁩]/g, '')
    .replace(/[−–—‒﹣－]/g, '-')
    .replace(/[×·⋅∙*✕]/g, '*')
    .replace(/[＋]/g, '+')
    .replace(/\s+/g, '')
    .toLowerCase();
}

export const W = {
  empty: 'כתבו כאן את הביטוי הקצר',
  equals: 'כותבים רק את הביטוי, בלי הסימן =',
  letters: (L, M) => `בביטוי הזה יש רק את האותיות [[${L}]] ו-[[${M}]]`,
  product: 'כל איבר כאן הוא מספר, או מספר עם אות אחת. אין כפל בין אותיות ואין חזקות.',
  after: (d, v) => `את המספר כותבים לפני האות: [[${d}${v}]] ולא [[${v}${d}]]`,
  frac: 'כאן כותבים בלי סוגריים ובלי שברים, ורק מספרים שלמים: כל איבר פעם אחת.',
  double: (L, M) => `יש כאן שני סימנים צמודים. כתבו למשל [[2${L} - 3${M}]] ולא [[2${L}+-3${M}]]`,
  glued: 'חסר סימן + או − בין האיברים.',
  syntax: 'הביטוי לא כתוב נכון. בדקו שלא חסר מספר או אות ליד סימן.',
};

export function read(input, ex) {
  const { L, M } = ex;
  const s = normalise(input);
  if (!s) return { warn: W.empty };
  if (s.includes('=')) return { warn: W.equals };
  if (/[()[\]{}\/÷:.,]/.test(s)) return { warn: W.frac };
  if (/[\^²³√]/.test(s)) return { warn: W.product };
  const other = s.match(/[a-z]/g);
  if (other && other.some((v) => v !== L && v !== M)) return { warn: W.letters(L, M) };
  if (/[^0-9a-z+\-*]/.test(s)) return { warn: W.syntax };
  const terms = [];
  let i = 0;
  while (i < s.length) {
    // the sign: none only on the first term
    let sign = 1, signs = 0;
    while (s[i] === '+' || s[i] === '-') { if (s[i] === '-') sign = -sign; signs++; i++; }
    if (signs > 1) return { warn: W.double(L, M) };
    if (!signs && terms.length) return { warn: W.glued };
    let j = i;
    while (j < s.length && /\d/.test(s[j])) j++;
    const digits = s.slice(i, j);
    i = j;
    let star = false;
    if (s[i] === '*') {
      if (!digits) return { warn: W.syntax };
      star = true; i++;
    }
    let sym = '';
    if (/[a-z]/.test(s[i] || '')) { sym = s[i]; i++; }
    if (star && !sym) return { warn: /\d/.test(s[i] || '') ? W.syntax : /[a-z]/.test(s[i] || '') ? W.product : W.syntax };
    if (!digits && !sym) return { warn: W.syntax };   // a sign with nothing after it
    if (sym) {
      // right after the letter: another letter (ab), a times sign (a*b, a*3) or a digit (a3)
      if (/[a-z]/.test(s[i] || '')) return { warn: W.product };
      if (s[i] === '*') return { warn: /[a-z]/.test(s[i + 1] || '') ? W.product : W.syntax };
      if (/\d/.test(s[i] || '')) {
        let k = i; while (/\d/.test(s[k] || '')) k++;
        // "2a7b" (or "2a 7b"): a new term without its sign; "a3": the number after the letter
        return { warn: /[a-z*]/.test(s[k] || '') ? W.glued : W.after(s.slice(i, k), sym) };
      }
    } else if (s[i] === '*') return { warn: W.syntax };
    terms.push([sign * (digits ? parseInt(digits, 10) : 1), sym]);
  }
  return { terms };
}

/* ── The check ───────────────────────────────────────────────────────────
   check(input, ex) → { ok: true } | { format: true, msg } (a warning, not a try) | { ok: false, msg } (a try) */
const zeroShow = (sym) => (sym ? `0${sym}` : '0');
const sameBag = (a, b) => {
  const k = (ts) => ts.map(([c, v]) => `${c}${v}`).sort().join(',');
  return k(a) === k(b);
};

/** what is right, named only from kinds that are in the answer */
function rightText(ex, kinds) {
  const { L, M } = ex;
  const has = (k) => kinds.includes(k);
  const letters = [has('L') && L, has('M') && M].filter(Boolean);
  if (!letters.length) return has('N') ? 'המספרים החופשיים נכונים.' : '';
  const lt = letters.length === 2 ? `האיברים עם [[${letters[0]}]] ועם [[${letters[1]}]]` : `האיברים עם [[${letters[0]}]]`;
  return `${lt}${has('N') ? ' והמספרים החופשיים' : ''} נכונים.`;
}

export const T = {
  question: (ex) => (ex.hasNum
    ? `זה עדיין הביטוי מהשאלה. חברו את האיברים עם [[${ex.L}]], את האיברים עם [[${ex.M}]] ואת המספרים החופשיים.`
    : `זה עדיין הביטוי מהשאלה. חברו את האיברים עם [[${ex.L}]] ואת האיברים עם [[${ex.M}]].`),
  zero: (sym) => `את [[${zeroShow(sym)}]] לא כותבים: זה אפס.`,
  shorter: (ex) => (ex.hasNum
    ? 'הביטוי שווה, אבל אפשר לקצר אותו עוד: כל אות פעם אחת, ומספר חופשי אחד.'
    : 'הביטוי שווה, אבל אפשר לקצר אותו עוד: כל אות פעם אחת.'),
  swap: 'התחלפו האותיות: בדקו לאיזו אות שייך כל מקדם.',
  merged: (ex) => `[[${ex.L}]] ו-[[${ex.M}]] אינם איברים דומים: מכנסים כל אות לחוד.`,
  sign: (ex, v, right) => `${right} בדקו שוב את האיברים עם [[${v}]]: הסימן שלפני כל איבר שייך לאיבר.`,
  bare: (v, c) => `בדקו שוב את האיברים עם [[${v}]]: [[${term(c, v)}]] הוא [[${c < 0 ? '-' : ''}1${v}]], גם לו יש מקדם.`,
  left: (ex, v) => `בדקו שוב את האיברים עם [[${v}]]: [[${sum(ex.terms.filter(([, s]) => s === v))}]] זה 0.`,
  noNum: 'שכחתם את המספרים החופשיים: גם הם נכנסים לביטוי הקצר.',
  numSign: 'בדקו את הסימן של המספר החופשי.',
  numNone: 'בביטוי הזה אין מספר חופשי.',
  numOther: (right) => `${right} בדקו שוב את המספרים החופשיים.`,
  letter: (v, right) => `${right} בדקו שוב את האיברים עם [[${v}]].`,
  many: (ex) => (ex.hasNum
    ? `בדקו כל חלק לחוד: קודם האיברים עם [[${ex.L}]], אחר כך עם [[${ex.M}]], ובסוף המספרים החופשיים.`
    : `בדקו כל חלק לחוד: קודם האיברים עם [[${ex.L}]], אחר כך עם [[${ex.M}]].`),
};

/** the bare letter term of the question for letter v (coefficient ±1), if there is exactly one kind of it */
const bareOf = (ex, v) => {
  const b = ex.terms.find(([c, s]) => s === v && Math.abs(c) === 1);
  return b ? b[0] : 0;
};
const sizes = (ex, v) => ex.terms.reduce((s, [c, sym]) => s + (sym === v ? Math.abs(c) : 0), 0);

export function check(input, ex) {
  const r = read(input, ex);
  if (r.warn) return { format: true, msg: r.warn };
  const ts = r.terms;
  const z = ts.find(([c]) => c === 0);
  if (z) return { format: true, msg: T.zero(z[1]) };
  const { L, M, A, B, C } = ex;
  const got = { L: sumOf(ts, L), M: sumOf(ts, M), N: sumOf(ts, '') };
  const want = { L: A, M: B, N: C };
  const same = got.L === A && got.M === B && got.N === C;
  if (same) {
    const counts = [L, M, ''].map((v) => ts.filter(([, s]) => s === v).length);
    if (counts.every((n) => n <= 1)) return { ok: true };
    if (sameBag(ts, ex.terms)) return { format: true, msg: T.question(ex) };
    return { format: true, msg: T.shorter(ex) };
  }
  // 1. the coefficients of the two letters swapped
  if (got.L === B && got.M === A && got.N === C) return { ok: false, msg: T.swap, why: 'swap' };
  // 2. the two letters collected together: one letter with A+B, the other missing (only when both letters
  //    stay in the answer: in T4 that form is the right letters, or the swap)
  if (A !== 0 && B !== 0 && A + B !== 0 && ((got.L === A + B && got.M === 0) || (got.M === A + B && got.L === 0))) return { ok: false, msg: T.merged(ex), why: 'merged' };
  const wrong = ['L', 'M', 'N'].filter((k) => got[k] !== want[k]);
  if (wrong.length === 1) {
    const k = wrong[0];
    const right = rightText(ex, ['L', 'M', 'N'].filter((x) => x !== k && want[x] !== 0));
    if (k === 'N') {
      if (!ex.hasNum) return { ok: false, msg: T.numNone, why: 'numNone' };
      if (got.N === 0) return { ok: false, msg: T.noNum, why: 'noNum' };
      if (got.N === -C) return { ok: false, msg: T.numSign, why: 'numSign' };
      return { ok: false, msg: T.numOther(right), why: 'numOther' };
    }
    const v = k === 'L' ? L : M, w = want[k], g = got[k];
    if (w === 0) return { ok: false, msg: T.left(ex, v), why: 'left' };          // T4: the letter that vanishes
    if (g === sizes(ex, v)) return { ok: false, msg: T.sign(ex, v, right), why: 'sign' };
    const bare = bareOf(ex, v);
    if (bare && g === w - bare) return { ok: false, msg: T.bare(v, bare), why: 'bare' };
    return { ok: false, msg: T.letter(v, right), why: 'letter' };
  }
  return { ok: false, msg: T.many(ex), why: 'many' };
}

/** the usual mistakes as typed answers (for the tests), in the checker's order; a trap equal to the
    answer or to an earlier trap is dropped */
export function traps(ex) {
  const { L, M, A, B, C } = ex;
  const t = (a, b, n) => sum([[a, L], [b, M], [n, '']]);
  const both = A !== 0 && B !== 0 && A + B !== 0;
  const list = [
    ['swap', t(B, A, C)],
    ['merged', both ? t(A + B, 0, C) : null],
    ['merged', both ? t(0, A + B, C) : null],
  ];
  for (const [k, v] of [['L', L], ['M', M]]) {
    const w = k === 'L' ? A : B;
    const put = (g) => (k === 'L' ? t(g, B, C) : t(A, g, C));
    if (w === 0) { list.push(['left', put(sizes(ex, v))]); continue; }
    list.push(['sign', put(sizes(ex, v))]);
    const bare = bareOf(ex, v);
    if (bare) list.push(['bare', put(w - bare)]);
  }
  if (ex.hasNum) { list.push(['noNum', t(A, B, 0)]); list.push(['numSign', t(A, B, -C)]); }
  const seen = new Set([ex.answer]);
  return list.filter(([, s]) => {
    if (s == null || s === '0' || seen.has(s)) return false;
    seen.add(s);
    return true;
  });
}
