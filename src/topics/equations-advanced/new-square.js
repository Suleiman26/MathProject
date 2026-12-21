/* "ריבוע חדש" (qtypes ea-6-4-c), chapter "6 — הכל יחד", tab "פתרון עם פירוק"; UI ./NewSquare.jsx.
   Each side x of a square changes by d and the area becomes k² times bigger / smaller. Step 1 the equation (choice of 4),
   step 2 the difference of squares (Slots, signs printed), step 3 the solutions in two named rows (fits / rejected).
   Kinds (bag 1 : 1), both solutions whole (17 + 17 cards, k 2..5, d ≤ 24), k drawn 2 (2) : 3 (2) : 4 or 5 (1):
     GROW   (x + d)^2 = k²x^2   → (d - (k-1)x)(d + (k+1)x) = 0 → d/(k-1), rejected -d/(k+1)  (his card d = 3, k² = 4)
     SHRINK k²(x - d)^2 = x^2   → ((k-1)x - kd)((k+1)x - kd) = 0 → kd/(k-1), rejected kd/(k+1): the new side is negative
   Options, balanced 2 × 2: the new area (x ± d)^2 or x^2 ± d² × the factor on the right or on the wrong square.
   SHRINK step 2: the two brackets in the other order are the same product, so they are right too.
   Shortcuts (test): step 1 blind 25%; "the answer is d" ~20%. Pure logic.
   Tests: node --test src/topics/equations-advanced/new-square.test.mjs */
import { num, term } from '../new/core.js';
import { ri, bag, deckOf, withFixed, shuffle, plus, slotBoxes, fitBoxes, subMsg, sqStr, NOSIGN, SIDE_POS } from './more-kit.js';

export const TEXT = {
  title: 'ריבוע חדש', label1: '1. המשוואה', ask1: '[[x]] הוא אורך הצלע המקורית בס״מ. איזו משוואה מתאימה?',
  label2: '2. מפרקים', line2: 'מעבירים אגף ומפרקים כהפרש ריבועים:', label3: '3. הפתרונות',
};
export const KINDS = ['GROW', 'SHRINK'];
export const CARDS = [2, 3, 4, 5].flatMap((k) => Array.from({ length: 23 }, (_, i) => i + 2)
  .filter((d) => d % (k - 1) === 0 && d % (k + 1) === 0).map((d) => ({ k, d })));

function build(kind, k, d, order, key) {
  const G = kind === 'GROW', K = k * k, p = G ? d : -d, N = sqStr(p), W = `x^2 ${G ? '+' : '-'} ${d * d}`;
  const o = G
    ? { RR: `${N} = ${K}x^2`, RW: `${K}${N} = x^2`, WR: `${W} = ${K}x^2`, WW: `${K}(${W}) = x^2` }
    : { RR: `${K}${N} = x^2`, RW: `${N} = ${K}x^2`, WR: `${K}(${W}) = x^2`, WW: `${W} = ${K}x^2` };
  const s = k - 1, t = k + 1;
  return {
    key, kind, k, d, K, p, sig: `${kind}|${k}|${d}`, eq: o.RR,
    x: G ? d / s : (k * d) / s, out: G ? -d / t : (k * d) / t,
    text: `${G ? 'מגדילים' : 'מקטינים'} כל צלע של ריבוע ב-[[${d}]] ס״מ, והשטח החדש ${G ? 'גדול' : 'קטן'} פי [[${K}]] מהשטח המקורי. מה היה אורך הצלע המקורית?`,
    opts: order.map((q) => ({ key: q, text: `[[${o[q]}]]` })),
    ans2: G ? [s, t] : [s, k * d, t],
    parts2: G ? [`(${d} - `, 'א', `x)(${d} + `, 'ב', 'x) = 0'] : ['(', 'א', 'x - ', 'ב', ')(', 'ג', 'x - ', 'ב', ') = 0'],
    fact: G ? `(${d} - ${term(s, 'x')})(${d} + ${term(t, 'x')})` : `(${term(s, 'x')} - ${k * d})(${term(t, 'x')} - ${k * d})`,
  };
}
const ORDER = ['RR', 'RW', 'WR', 'WW'];
export function make(r = Math.random, kind = 'GROW|2', key = 'q1') {
  const [kd, ks] = kind.split('|');
  const cs = CARDS.filter((c) => (ks === '45' ? c.k > 3 : c.k === Number(ks))), c = cs[ri(r, 0, cs.length - 1)];
  return build(kd, c.k, c.d, shuffle(r, ORDER), key);
}
export const FIXED = [(key) => build('GROW', 2, 3, ['WR', 'RW', 'RR', 'WW'], key)];
export function makeDeck(r = Math.random) {
  const nk = bag(r, KINDS), nf = bag(r, ['2', '3', '45'], [2, 2, 1]);
  return withFixed(r, deckOf(r, () => `${nk()}|${nf()}`, make, 'q'), FIXED);
}

/* step 1 */
const newSide = (it) => (it.kind === 'GROW' ? `x + ${it.d}` : `x - ${it.d}`);
export const why1 = (it) => `הצלע החדשה היא [[${newSide(it)}]], ולכן השטח החדש הוא הריבוע שלה`;
export function wrong1(it, said) {
  if (said[0] === 'W') return `השטח החדש הוא הריבוע של כל הצלע החדשה, [[${newSide(it)}]]`;
  return it.kind === 'GROW'
    ? `במשוואה הזו השטח המקורי גדול פי [[${it.K}]] מהשטח החדש`
    : `במשוואה הזו השטח החדש גדול פי [[${it.K}]] מהשטח המקורי`;
}
/* step 2: GROW (d - אx)(d + בx) = 0; SHRINK (אx - ב)(גx - ב) = 0 */
export function msgs2(it, vs) {
  const { kind, k, d, K } = it, s = k - 1, t = k + 1, out = [];
  const add = (x) => { if (!out.includes(x)) out.push(x); };
  if (kind === 'GROW') {
    const base = `[[${K}x^2]] הוא הריבוע של [[${k}x]]`, inner = `מכנסים גם את ה-[[x]] שבתוך [[x + ${d}]]`;
    const [va, vb] = vs;
    if (va === t && vb === s) return ['בסוגריים הראשונים מחסרים, בשניים מחברים'];
    if (va !== s) add(va < 0 ? NOSIGN : va === K ? base : va === k ? inner : `בסוגריים הראשונים: [[x + ${d}]] פחות [[${k}x]]`);
    if (vb !== t) add(vb < 0 ? NOSIGN : vb === K ? base : vb === k ? inner : `בסוגריים השניים: [[x + ${d}]] ועוד [[${k}x]]`);
    return out;
  }
  const two = `[[${k}(x - ${d})]]`, flip = vs[0] === t || vs[2] === s;
  const [w0, w2] = flip ? [t, s] : [s, t];
  [[vs[0], w0], [vs[2], w2]].forEach(([v, w]) => {
    if (v === w) return;
    add(v < 0 ? NOSIGN : v === K ? `[[${K}(x - ${d})^2]] הוא הריבוע של ${two}` : v === k ? `מכנסים גם את [[x]], הבסיס של הריבוע השני`
      : `בזוג סוגריים אחד מחסרים [[x]] מ-${two}, ובשני מחברים`);
  });
  const vb = vs[1];
  if (vb !== k * d) add(vb < 0 ? NOSIGN : vb === d ? `גם את [[${d}]] כופלים ב-[[${k}]]` : `המספר מתקבל מפתיחת ${two}`);
  return out;
}
export function check2(it, vals) {
  const res = slotBoxes(it.ans2, vals, (vs) => msgs2(it, vs));
  if (it.kind === 'GROW' || !res.ok || res.ok.every(Boolean)) return res;
  const [a, b, c] = it.ans2, alt = slotBoxes([c, b, a], vals, (vs) => msgs2(it, vs)); // the brackets in the other order
  return alt.ok[0] || alt.ok[2] ? alt : res;
}
export const solved2 = (it) => `[[${it.fact} = 0]]`;
/* step 3 */
export const productAt = (it, x) => (it.kind === 'GROW'
  ? (it.d - (it.k - 1) * x) * (it.d + (it.k + 1) * x)
  : ((it.k - 1) * x - it.k * it.d) * ((it.k + 1) * x - it.k * it.d));
export const swapped3 = (it) => (it.kind === 'GROW' ? SIDE_POS : `עם [[x = ${it.out}]] הצלע החדשה היא [[${it.out} - ${it.d} = ${num(it.out - it.d)}]]`);
export const check3 = (it, vals) => fitBoxes(it.x, it.out, vals, swapped3(it), (v) => subMsg(v, productAt(it, v), 0, 'מכפלת הסוגריים'));
export const solved3 = (it) => `[[x = ${it.x}]] מתאים, ו-[[x = ${num(it.out)}]] נפסל`;
export const lesson = (it) => `בודקים בסיפור: עם [[x = ${it.x}]] הצלע החדשה היא [[${it.x} ${it.kind === 'GROW' ? '+' : '-'} ${it.d} = ${it.x + it.p}]], ${
  it.kind === 'GROW' ? `ו-[[x = ${num(it.out)}]] נפסל כי ${SIDE_POS}` : `ועם [[x = ${it.out}]] היא יוצאת שלילית`}`;
