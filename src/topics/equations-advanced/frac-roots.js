/* "תשובה בשבר" (qtypes ea-6-4-a "הפרש ריבועים עם מקדם"), chapter "6 — הכל יחד", tab "פתרון עם פירוק"; UI ./FracRoots.jsx.
   m²x² − n² = 0: step 1 factor (Slots (אx − ב)(אx + ב), signs printed), step 2 the two solutions as fractions
   (NumStep fraction rows, positive first; checked exactly by cross multiplication: {10|4} and 5 over −2 are accepted).
   Cards: m ∈ 2..5, n ∈ 1..12, gcd(m, n) = 1, so x = ±n/m is never whole (30 pairs).
   Kinds (bag ZERO 3 : SPLIT 1): ZERO "4x^2 - 25 = 0"; SPLIT "4x^2 = 25" (step 1 first moves 25 to the left).
   Sulaiman's own cards 4x^2 − 25 = 0 and 9x^2 − 4 = 0 are dealt once each among the first 8.
   Shortcut: x = ±ב/א from step 1 is the math itself. Rows are in a fixed order (positive first): no order trap.
   Pure logic, no React. Tests: node --test src/topics/equations-advanced/frac-roots.test.mjs */
import { ratStr } from './more-kit.js';
import { ri, bag, deckOf, withFixed, plus, noStop, gcd, NOSIGN, POS_WHOLE } from './more-kit.js';
import { checkBoxes, readNum, checkMixed } from '../statistics/num-check.js';

export const TEXT = {
  title: 'הפרש ריבועים עם מקדם', head: 'פתרו את המשוואה',
  label1: '1. מפרקים', line1Z: 'מפרקים בעזרת הפרש ריבועים:', line1S: (n2) => `מעבירים את [[${n2}]] לאגף שמאל ומפרקים בעזרת הפרש ריבועים:`,
  label2: '2. הפתרונות', hint2: 'כותבים שבר: מונה ומכנה. מינוס כותבים במונה',
  names2: ['הפתרון החיובי', 'הפתרון השלילי'],
};
export const PAIRS = (() => { const out = []; for (let m = 2; m <= 5; m++) for (let n = 1; n <= 12; n++) if (gcd(m, n) === 1) out.push([m, n]); return out; })();

function build(m, n, kind, key) {
  const M = m * m, N = n * n;
  return {
    key, m, n, M, N, kind, sig: `${m}|${n}|${kind}`,
    eq: kind === 'SPLIT' ? `${M}x^2 = ${N}` : `${M}x^2 - ${N} = 0`,
    left: `${M}x^2 - ${N}`,
    fact: `(${m}x - ${n})(${m}x + ${n})`,
  };
}
export function make(r = Math.random, kind = 'ZERO', key = 'f1') { const [m, n] = PAIRS[ri(r, 0, PAIRS.length - 1)]; return build(m, n, kind, key); }
export const FIXED = [(key) => build(2, 5, 'ZERO', key), (key) => build(3, 2, 'ZERO', key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, ['ZERO', 'SPLIT'], [3, 1]), make, 'f'), FIXED); }

/* step 1: M x^2 − N = (אx − ב)(אx + ב) */
export const PARTS1 = ['(', 'א', 'x - ', 'ב', ')(', 'א', 'x + ', 'ב', ')'];
export const line1 = (it) => (it.kind === 'SPLIT' ? TEXT.line1S(it.N) : TEXT.line1Z);
export function msgs1(it, va, vb) {
  const { m, n, M, N } = it;
  if (va !== m && vb !== n && va === n && vb === m) return [`המקדם של [[x]] בא מ-[[${M}x^2]], והמספר מ-[[${N}]]`];
  const out = [];
  const add = (t) => { if (!out.includes(t)) out.push(t); };
  const gen = 'בדקו בכפל: [[(ax - b)(ax + b)]] שווה [[a^2x^2 - b^2]]';
  [[va, m, M, 'א'], [vb, n, N, 'ב']].forEach(([v, want, sq, box]) => {
    if (v === want) return;
    if (!Number.isInteger(v) || v === 0) add(POS_WHOLE);
    else if (v < 0) add(NOSIGN);
    else if (v === sq) add(box === 'א' ? `בתיבה א כותבים מספר שהריבוע שלו [[${M}]], כי [[${M}x^2]] הוא ריבוע של ביטוי` : `בתיבה ב כותבים מספר שהריבוע שלו [[${N}]]`);
    else add(gen);
  });
  return out;
}
export function check1(it, vals) {
  const vs = plus(vals);
  const res = checkBoxes([it.m, it.n], vs, () => '', ['תיבה א', 'תיבה ב']);
  if (!res.ok) return noStop(res);
  if (res.ok.every(Boolean)) return res;
  const [va, vb] = vs.map(readNum);
  return { ok: res.ok, msgs: msgs1(it, va, vb) };
}
export const solved1 = (it) => `[[${it.left} = ${it.fact}]]`;

/* step 2: x = n/m and x = −n/m, as fractions */
export const rows2 = () => TEXT.names2.map((name) => ({ name, frac: true }));
export const answers2 = (it) => [[it.n, it.m], [-it.n, it.m]];
/** f = { n, d } (whole, d ≠ 0) equals p/q exactly */
const eqQ = (f, p, q) => f.n * q === p * f.d;
export function msg2(it, i, f) {
  const { m, n } = it, s = i ? -1 : 1;
  const abs = { n: Math.abs(f.n), d: Math.abs(f.d) };
  if (eqQ(abs, m, n)) return 'הפוך: את המספר מחלקים במקדם של [[x]]';
  if (eqQ(abs, n * n, m * m)) return 'זה הערך של [[x^2]], ומחפשים את [[x]]';
  if (eqQ(f, -s * n, m)) return `בתיבה הזו ${s > 0 ? 'הפתרון החיובי' : 'הפתרון השלילי'}`;
  return `מכפלה שווה [[0]] כשאחד הגורמים שווה [[0]], כלומר [[${m}x - ${n} = 0]] או [[${m}x + ${n} = 0]]`;
}
export const check2 = (it, vals) => noStop(checkMixed(answers2(it), vals, (i, f) => msg2(it, i, f), TEXT.names2));
export const solved2 = (it) => `[[x = ${ratStr(it.n, it.m)}]] או [[x = ${ratStr(-it.n, it.m)}]]`;

export const lesson = (it) => `[[${it.left} = ${it.fact}]], ולכן [[x = ${ratStr(it.n, it.m)}]] או [[x = ${ratStr(-it.n, it.m)}]]`;
