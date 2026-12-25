/* "הסתברות מטבלת סקר" (qtypes st-3-1-g), tab "תרגול נוסף" of chapter "3. הסתברות" (no sub-units).
   A class survey as a frequency table (3 or 4 answers, N = 20–36 people). Three questions, one at a time (fixes board #216):
   how many people took part (worked out from the table: the story does not say it), then one person is chosen at random:
   the probability that they chose answer A, and then that they chose B or C (fraction boxes, any equal fraction is right).
   The point: a probability here IS the relative frequency, the link between the two chapters.
   Pure logic, no React. Tests: node --test src/topics/statistics/survey-prob.test.mjs
   Data: counts all different, each ≥ 2; A, B, C three different answers; no trap (1/K, 2/K, A over the others,
   B alone, C alone) equals a right answer. Fractions are compared by cross multiplication of whole numbers. */
import { checkMixed, sameQ } from './num-check.js';
import { SURVEYS } from '../new/chapters/data/frequency.js';
import { frEq } from '../new/chapters/data/util.js';

const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, a) => a[Math.floor(r() * a.length)];
function shuffle(r, a) {
  const x = a.slice();
  for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
  return x;
}
const eqQ = (n1, d1, n2, d2) => n1 * d2 === n2 * d1;

export const CTXS = SURVEYS.filter((c) => c.who !== 'משפחות');
export const TEXT = { title: 'הסתברות מטבלת סקר', labels: ['סעיף א: כמה השתתפו?', 'סעיף ב: תשובה אחת', 'סעיף ג: אחת משתי תשובות'] };

export function make(r = Math.random, key = 's1') {
  for (;;) {
    const ctx = pick(r, CTXS);
    const K = r() < 0.6 ? 4 : 3;
    const N = ri(r, 20, 36);
    const counts = [];
    let left = N;
    for (let i = 0; i < K - 1; i++) { const c = ri(r, 2, Math.min(14, left - 2 * (K - 1 - i))); counts.push(c); left -= c; }
    counts.push(left);
    if (counts.some((c) => c < 2 || c > 16) || new Set(counts).size !== K) continue;
    const cats = ctx.cats.slice(0, K);
    const [ia, ib, ic] = shuffle(r, [...Array(K).keys()]);
    const cA = counts[ia], cB = counts[ib], cC = counts[ic], s = cB + cC;
    const traps1 = [[1, K], [cA, N - cA], [N, cA]], traps2 = [[cB, N], [cC, N], [2, K], [s, N - s]];
    // no trap is right, and no two traps of one box are equal (every wrong value has ONE message)
    const clash = (ts, n0, d0) => ts.some(([n, d], i) => eqQ(n, d, n0, d0) || ts.some(([n2, d2], j) => j > i && eqQ(n, d, n2, d2)));
    if (clash(traps1, cA, N) || clash(traps2, s, N)) continue;
    return { key, ctx, who: ctx.who, K, N, cats, counts, A: cats[ia], B: cats[ib], C: cats[ic], cA, cB, cC };
  }
}
export function makeDeck(r = Math.random) {
  let n = 0, last = null;
  return () => {
    let it;
    for (let t = 0; t < 20; t++) { it = make(r, `s${n + 1}`); if (it.ctx !== last) break; }
    last = it.ctx; n += 1;
    return it;
  };
}

export const story = (it) => `${it.ctx.ask}. אלה התוצאות:`;
export const table = (it) => ({ type: 'table', head: [it.ctx.head, `מספר ה${it.who}`], rows: it.cats.map((c, i) => [c, `[[${it.counts[i]}]]`]) });
/* three questions, one at a time (fixes board #216): the total is worked out from the table first */
export const asks = (it) => [
  `כמה ${it.who} השתתפו בסקר? חשבו לפי הטבלה.`,
  `בוחרים באקראי אחד מה${it.who} שהשתתפו בסקר. מה ההסתברות שהוא בחר ב${it.A}?`,
  `ומה ההסתברות שהוא בחר ב${it.B} או ב${it.C}?`,
];
export const rowsOf = (it, step) => (step === 0 ? [{ name: `מספר ה${it.who}` }] : [{ name: 'ההסתברות', frac: true }]);
export const answers = (it) => [it.N, [it.cA, it.N], [it.cB + it.cC, it.N]];

/** step 1: the message for a wrong total v */
export function msgTotal(it, v) {
  const { who, K, counts, cats } = it;
  const i = counts.indexOf(v);
  if (i >= 0 && v !== K) return `[[${v}]] הוא רק מספר ה${who} שבחרו ב${cats[i]}. בסקר השתתפו גם כל האחרים.`;
  if (i < 0 && v === K) return `[[${K}]] הוא מספר התשובות האפשריות בסקר. שואלים כמה ${who} ענו.`;
  return `כל אחד מה${who} נספר בטבלה פעם אחת. חברו את כל המספרים בעמודה ״מספר ה${who}״.`;
}

/** the message for a wrong fraction f = { n, d } in box i (0 = A, 1 = B or C) */
export function msgFor(it, i, f) {
  const { who, K, N, A, B, C, cA, cB, cC } = it;
  const all = `מספר כל ה${who} ([[${N}]])`;
  if (i === 0) {
    if (sameQ(f, 1, K)) return `יש [[${K}]] תשובות, אבל לא בחרו בהן אותו מספר של ${who}. מחלקים את מספר ה${who} שבחרו ב${A} במספר כל ה${who}.`;
    if (sameQ(f, cA, N - cA)) return `מחלקים ב${all}, לא רק במספר אלה שלא בחרו ב${A}.`;
    if (sameQ(f, N, cA)) return `הפכתם את השבר: הסתברות היא מספר בין [[0]] ל-[[1]]. במונה: מספר ה${who} שבחרו ב${A}.`;
    if (f.n === cA) return `המונה נכון. המכנה הוא ${all}.`;
    return `ההסתברות כאן היא השכיחות היחסית: מספר ה${who} שבחרו ב${A}, חלקי ${all}.`;
  }
  const s = cB + cC;
  if (sameQ(f, cB, N) || sameQ(f, cC, N)) return `מי שבחר ב${B} או ב${C}: סופרים את שתי הקבוצות יחד.`;
  if (sameQ(f, 2, K)) return `[[2]] מתוך [[${K}]] תשובות, אבל לתשובות אין אותו סיכוי. סופרים את ה${who}.`;
  if (sameQ(f, cB * cC, N * N)) return `לא כופלים. מי שבחר ב${B} או ב${C}: מחברים את שתי הקבוצות.`;
  if (sameQ(f, s, N - s)) return `מחלקים ב${all}, לא רק במספר אלה שבחרו בתשובות האחרות.`;
  if (f.n === s) return `המונה נכון. המכנה הוא ${all}.`;
  return `סופרים את ה${who} שבחרו ב${B} ואת אלה שבחרו ב${C}, ומחלקים ב${all}.`;
}
export function check(it, step, vals) {
  if (step === 0) return checkMixed([it.N], vals, (i, v) => msgTotal(it, v), [`מספר ה${it.who}`]);
  return checkMixed([answers(it)[step]], vals, (i, f) => msgFor(it, step - 1, f), ['ההסתברות']);
}
export function solvedLines(it) {
  const { N, who, A, B, C, cA, cB, cC, counts } = it;
  return [
    [`[[${counts.join(' + ')} = ${N}]] ${who}. לכן במרחב המדגם יש [[${N}]] תוצאות אפשריות.`],
    [`${A}: [[${frEq(cA, N)}]]`],
    [`${B} או ${C}: [[${cB} + ${cC} = ${cB + cC}]], ולכן [[${frEq(cB + cC, N)}]]`],
  ];
}
export const lesson = () => 'ההסתברות לבחור באקראי מישהו שענה תשובה מסוימת היא השכיחות היחסית של התשובה בסקר.';
