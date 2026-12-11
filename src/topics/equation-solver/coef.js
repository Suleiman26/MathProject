/* "מה המקדם?" (qtypes es-2-1-c) in tab "תרגול נוסף" of chapter "2. כינוס איברים דומים".
   An expression is shown; the student types the coefficient of one of its terms (with its sign).
   The core case is a bare letter (−x → −1, x → 1).
   Pure logic, no React. Tests: node --test src/topics/equation-solver/coef.test.mjs

   Families (brief es-2-1-c, proved in scratchpad/build/proof/es-2-1-c.mjs):
     C1  one letter term + 1 or 2 free numbers ("7 - x + 4"), asked: that letter
     C2  two letters (x,y / a,b) + a number half the time ("12 - 3b - a"), asked: one of them
     C3  c2·x² + c1·x + a number 60% of the time ("-x - 6 - 7x^2"), asked: x (60%) or x² (40%)
   Text convention as in the chapter engine: math inside Hebrew text is [[…]]. */
import { makeR, sum, term, num } from '../new/core.js';

export const FAMS = ['C1', 'C2', 'C3'];
const A = Math.abs;
const written = (R) => R.sign() * R.int(2, 9);
const bareOr = (R, p) => (R.bool(p) ? R.sign() : written(R));

/** C1. force: undefined (random: +1 20%, −1 20%, else written), 'w' (written), 1 or −1 */
export function makeC1(R = makeR(), force) {
  const L = R.pick(['x', 'a', 'y']);
  let c;
  if (force === 'w') c = written(R);
  else if (force === 1 || force === -1) c = force;
  else { const u = R.rand(); c = u < 0.2 ? 1 : u < 0.4 ? -1 : written(R); }
  for (let k = 0; k < 5000; k++) {
    const nn = R.bool() ? 1 : 2;
    const ns = Array.from({ length: nn }, () => R.sign() * R.int(2, 12));
    if (ns.some((n) => A(n) === A(c))) continue;
    let S = null;
    if (nn === 2) {
      S = ns[0] + ns[1];
      if (A(ns[0]) === A(ns[1]) || S === 0 || [A(c), A(ns[0]), A(ns[1])].includes(A(S))) continue;
    }
    const pos = R.int(0, nn);
    const terms = ns.map((n) => [n, '']);
    terms.splice(pos, 0, [c, L]);
    return build('C1', terms, L, null);
  }
  throw new Error('no C1 exercise');
}

export function makeC2(R = makeR()) {
  const [L, M] = R.pick([['x', 'y'], ['a', 'b']]);
  for (let k = 0; k < 5000; k++) {
    const c1 = bareOr(R, 0.3), c2 = bareOr(R, 0.3);
    if (A(c1) === A(c2)) continue;
    const ns = R.bool() ? [R.sign() * R.int(2, 12)] : [];
    if (ns.some((n) => [A(c1), A(c2)].includes(A(n)))) continue;
    const terms = R.shuffle([[c1, L], [c2, M], ...ns.map((n) => [n, ''])]);
    const asked = R.bool() ? L : M;
    return build('C2', terms, asked, asked === L ? M : L);
  }
  throw new Error('no C2 exercise');
}

export function makeC3(R = makeR()) {
  for (let k = 0; k < 5000; k++) {
    const c2 = bareOr(R, 0.3), c1 = bareOr(R, 0.3);
    if (A(c1) === A(c2)) continue;
    const ns = R.bool(0.6) ? [R.sign() * R.int(2, 12)] : [];
    if (ns.some((n) => [A(c1), A(c2)].includes(A(n)))) continue;
    const sq = R.bool(0.4);
    if (sq && [A(c1), A(c2), ...ns.map(A)].includes(2)) continue;
    const terms = R.shuffle([[c2, 'x^2'], [c1, 'x'], ...ns.map((n) => [n, ''])]);
    return build('C3', terms, sq ? 'x^2' : 'x', sq ? 'x' : 'x^2');
  }
  throw new Error('no C3 exercise');
}

const MAKE = { C1: makeC1, C2: makeC2, C3: makeC3 };
export const makeCoef = (fam, R = makeR(), force) => MAKE[fam](R, force);

/** one exercise from its terms in screen order, the asked symbol (x, a, y, b or x^2) and the other letter
    term's symbol (C2/C3). In C1 with two numbers, S = their sum. */
export function build(fam, terms, asked, otherSym = null) {
  const pos = terms.findIndex(([, s]) => s === asked);
  const coef = terms[pos][0];
  const ot = otherSym ? terms.find(([, s]) => s === otherSym) : null;
  const ns = terms.filter(([, s]) => !s).map(([c]) => c);
  const S = fam === 'C1' && ns.length === 2 ? ns[0] + ns[1] : null;
  const ex = {
    fam, terms, asked, pos, coef,
    letter: asked[0],                          // the plain letter (x for x^2)
    other: ot ? { c: ot[0], sym: otherSym } : null,
    ns, S,
    text: sum(terms),
  };
  ex.ask = `מה המקדם של [[${asked}]] בביטוי הזה?`;
  ex.steps = steps(ex);
  return ex;
}

/** the terms of the expression as shown, each with its own sign: "7", "- x", "+ 4" (for the split view) */
export function pieces(ex) {
  return ex.terms.map(([c, s], i) => ({
    s: i === 0 ? term(c, s) : `${c < 0 ? '-' : '+'} ${term(A(c), s)}`,
    asked: i === ex.pos,
  }));
}

/** the solution, step by step */
export function steps(ex) {
  const { asked, coef, pos, fam } = ex;
  const t = term(coef, asked);
  const name = fam === 'C3' && asked === 'x' ? '[[x]] (בלי חזקה)' : `[[${asked}]]`;
  const out = [];
  // a first term written without a sign has no "sign before it"
  out.push(coef > 0 ? (pos === 0 ? `האיבר עם ${name} הוא [[${t}]].` : `האיבר עם ${name} הוא [[${t}]], ולפניו פלוס.`) : `האיבר עם ${name} הוא [[${t}]], יחד עם הסימן שלפניו.`);
  if (A(coef) === 1) out.push(`כשלא כתוב מספר לפני [[${asked}]], הכוונה ל-1: [[${t}]] זה [[${coef < 0 ? '-' : ''}1${asked}]].`);
  out.push(`המקדם של [[${asked}]] הוא [[${num(coef)}]].`);
  return out;
}

/* ── The deck ────────────────────────────────────────────────────────────
   The first 3 cards are C1 with {a written coefficient, −1, +1} in random order; then shuffled bags of
   [C1, C1, C2, C3, C1, C2]. Never the same expression twice in a row, never the same answer 3 times in a row. */
export const BAG = ['C1', 'C1', 'C2', 'C3', 'C1', 'C2'];
export function coefDeck(rand = Math.random) {
  const R = makeR(rand);
  const first = R.shuffle(['w', -1, 1]);
  const order = [];
  let i = 0, prev = null, prev2 = null;
  return () => {
    let ex;
    if (i < 3) ex = makeC1(R, first[i]);
    else {
      if (!order.length) order.push(...R.shuffle(BAG));
      const fam = order.shift();
      for (let k = 0; k < 200; k++) {
        ex = makeCoef(fam, R);
        const same = prev && ex.text === prev.text;
        const third = prev && prev2 && prev.coef === ex.coef && prev2.coef === ex.coef;
        if (!same && !third) break;
      }
    }
    i++;
    prev2 = prev; prev = ex;
    return { ...ex, n: i };
  };
}

/* ── The reader ──────────────────────────────────────────────────────────
   read(input) → { empty } | { value } | { bad: 'letter' | 'sign' | 'format', letters } */
export function normalise(s) {
  return String(s == null ? '' : s)
    .replace(/[‎‏‪-‮⁦-⁩]/g, '')
    .replace(/[−–—‒﹣－]/g, '-')
    .replace(/＋/g, '+')
    .replace(/\s+/g, '');
}
export function read(input) {
  const s = normalise(input);
  if (!s) return { empty: true };
  const letters = s.match(/[a-z]/gi);
  if (letters) return { bad: 'letter', letters: letters.map((v) => v.toLowerCase()), power: /[\^²]/.test(s) };
  if (s === '-' || s === '+') return { bad: 'sign' };
  if (/^[+-]?\d+$/.test(s)) return { value: parseInt(s, 10) || 0 };   // "-0" → 0, "007" → 7
  return { bad: 'format' };
}

/* ── The texts ─────────────────────────────────────────────────────────── */
export const W = {
  letter: (v) => `כתבו רק מספר, בלי [[${v}]].`,
  letters: 'כתבו רק מספר, בלי אותיות.',
  sign: (v) => `סימן לבד אינו מספר. המקדם הוא מספר: כמה [[${v}]] יש כאן, ועם איזה סימן?`,
  format: 'כתבו כאן מספר שלם, עם מינוס אם צריך.',
};

/* ── The check ───────────────────────────────────────────────────────────
   check(input, ex) → { kind: 'empty' } | { kind: 'warn', msg } (not a try) | { kind: 'ok' }
   | { kind: 'err', msg, why } (a try). The right answer is checked before any trap. */
export function check(input, ex) {
  const r = read(input);
  if (r.empty) return { kind: 'empty' };
  const { asked, letter, coef, pos, terms, fam, other, ns, S } = ex;
  if (r.bad === 'letter') {
    const own = r.letters.every((v) => v === letter);
    return { kind: 'warn', why: 'letter', msg: own ? W.letter(asked === 'x^2' && r.power ? 'x^2' : letter) : W.letters };
  }
  if (r.bad === 'sign') return { kind: 'warn', why: 'sign', msg: W.sign(asked) };
  if (r.bad) return { kind: 'warn', why: 'format', msg: W.format };
  const v = r.value;
  if (v === coef) return { kind: 'ok' };
  const T = term(A(coef), asked);                 // the asked term as on screen, without its sign
  const bare = A(coef) === 1;
  const err = (why, msg) => ({ kind: 'err', why, msg });
  // 1. the sign
  if (v === -coef) {
    if (coef < 0) return err('sign', `לפני [[${T}]] כתוב מינוס, והוא שייך לאיבר: המקדם שלילי.`);
    if (pos === 0) return err('sign', `[[${T}]] הוא האיבר הראשון ואין לפניו מינוס, ולכן המקדם חיובי.`);
    const minus = terms.some(([c], i) => i !== pos && c < 0);
    return err('sign', `לפני [[${T}]] כתוב פלוס, ולכן המקדם חיובי.${minus ? ' המינוס שבביטוי שייך לאיבר אחר.' : ''}`);
  }
  // 2. a bare letter has a coefficient too
  if (bare && v === 0) {
    return err('bare0', `גם כשלא כתוב מספר לפני [[${asked}]], יש לו מקדם. כמה פעמים יש כאן [[${asked}]]${coef < 0 ? ', ועם איזה סימן' : ''}?`);
  }
  // 3. x²: the small 2 is the power
  if (asked === 'x^2' && A(v) === 2) {
    return err('expo', bare
      ? 'ה-[[2]] הקטן למעלה הוא החזקה, לא המקדם. כמה [[x^2]] יש כאן, ועם איזה סימן?'
      : 'ה-[[2]] הקטן למעלה הוא החזקה, לא המקדם. המקדם כתוב לפני [[x^2]], לא מעליו.');
  }
  // 4. the other letter term's coefficient
  if (other && A(v) === A(other.c)) {
    const o = other.sym;
    if (A(other.c) === 1) return err('other', `[[${term(other.c, o)}]] לבדו הוא [[${other.c < 0 ? '-' : ''}1${o}]], אבל שואלים על המקדם של [[${asked}]].`);
    if (fam === 'C3') return err('other', `המספר הזה שייך לאיבר עם [[${o}]]. [[${o}]] ו-[[${asked}]] אינם איברים דומים: שואלים על [[${asked}]].`);
    return err('other', `המספר הזה שייך לאיבר עם [[${o}]]. שואלים על המקדם של [[${asked}]].`);
  }
  // 5. a free number
  const n = ns.find((x) => A(x) === A(v));
  if (n != null) return err('free', `[[${num(n)}]] הוא מספר חופשי, בלי [[${asked}]]. המקדם שייך לאיבר עם [[${asked}]].`);
  // 6. the sum of the free numbers (C1)
  if (S != null && A(v) === A(S)) return err('sumfree', `[[${num(S)}]] הוא סכום המספרים החופשיים. שואלים על האיבר עם [[${asked}]].`);
  // 7. anything else
  return err('other7', bare
    ? `חפשו את האיבר עם [[${asked}]]. לא כתוב לפניו מספר: כמה [[${asked}]] יש כאן, ועם איזה סימן?`
    // (x²: without "יחד", so the message stays 3 lines at 320px, room above the site keypad)
    : `חפשו את האיבר עם [[${asked}]]: המקדם הוא המספר שלפני [[${asked}]], ${asked === 'x^2' ? '' : 'יחד '}עם הסימן שלפני האיבר.`);
}

/** the usual mistakes as typed values, in the checker's order (for the tests) */
export function traps(ex) {
  const { coef, asked, other, ns, S } = ex;
  const t = [['sign', [-coef]]];
  if (A(coef) === 1) t.push(['bare0', [0]]);
  if (asked === 'x^2') t.push(['expo', [2, -2]]);
  if (other) t.push(['other', [other.c, -other.c]]);
  t.push(['free', ns.flatMap((n) => [n, -n])]);
  if (S != null) t.push(['sumfree', [S, -S]]);
  return t;
}
