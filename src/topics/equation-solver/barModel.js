/* "מודל פסים לסיפור" (qtypes es-5-2-d) in tab "תרגול נוסף" of chapter "5. שאלות מילוליות".
   A story of 2 or 3 people whose amounts are multiples of the smallest one, and their sum. Step 1: build each
   person's bar from equal pieces ("פס אחד" each). Step 2: put the total on the brace of all the bars.
   Step 3: type what one piece is worth.
   Pure logic, no React. Tests: node --test src/topics/equation-solver/barModel.test.mjs
   Component: ./BarModelTab.jsx. Brief: design/qtypes-build/_night-build/brief-es-5-2-d.md.

   The base person has 1 piece, the others k = 2…5 pieces (3 people: two different k). Each relation is told
   "ל-A פי k X מ-B" or "ל-B יש שליש ממספר ה-X של A" (half/third/quarter/fifth). One piece u = 3…25, the total
   = u × all pieces ≤ 200. Rows are shuffled. Math inside Hebrew is [[…]]. */
import { makeR, num } from '../new/core.js';

export const TAG = 'מודל פסים לסיפור';
export const ASK = 'קראו את הסיפור ובנו לו מודל פסים: כל פס שווה לאותה כמות. אחר כך מסמנים את הסכום ומוצאים כמה שווה פס אחד.';
export const LABELS = { 1: 'בונים את הפסים', 2: 'מסמנים את הסכום', 3: 'כמה שווה פס אחד?' };
export const MAXBARS = 6;

const BOYS = ['עומר', 'יוסי', 'איתי', 'רועי', 'אמיר', 'כרים', 'דניאל', 'תומר', 'סאמי', 'יונתן'];
const GIRLS = ['נועה', 'מאיה', 'תמר', 'שירה', 'לילא', 'יסמין', 'דנה', 'הילה', 'נור', 'יעל'];
const NOUNS = ['מדבקות', 'קלפים', 'גולות', 'ספרים', 'שקלים', 'נקודות', 'תמונות', 'בולים'];
const PART = { 2: 'חצי', 3: 'שליש', 4: 'רבע', 5: 'חמישית' };
const ALL = { 2: ['שתיהן', 'שניהם'], 3: ['שלושתן', 'שלושתם'] };

/* one relation sentence: the person with k pieces (A) against the base (B) */
const rel = (A, B, k, noun, frac) => (frac
  ? `ל${B.n} יש ${PART[k]} ממספר ה${noun} של ${A.n}`
  : `ל${A.n} יש פי ${k} ${noun} מ${B.n}`);

export function make(rand = Math.random, want = {}) {
  const r = makeR(rand);
  const three = want.three ?? r.bool(0.3);
  const girls = r.bool(0.5);
  const pool = r.shuffle(r.bool(0.7) ? (girls ? GIRLS : BOYS) : [...GIRLS, ...BOYS]);
  const n = three ? 3 : 2;
  const people = pool.slice(0, n).map((name) => ({ n: name, f: GIRLS.includes(name) }));
  const base = people[0];
  const ks = three ? r.shuffle([2, 3, 4, 5]).slice(0, 2) : [r.int(2, 5)];
  const N = 1 + ks.reduce((s, k) => s + k, 0);
  let u;
  for (let t = 0; t < 50; t++) { u = r.int(3, 25); if (u * N <= 200) break; }
  if (u * N > 200) u = Math.floor(200 / N);
  const total = u * N;
  const noun = r.pick(NOUNS);
  base.bars = 1;
  people.slice(1).forEach((p, i) => { p.bars = ks[i]; });
  const fracs = people.slice(1).map(() => (want.frac ?? r.bool(0.5)));
  const sents = people.slice(1).map((p, i) => rel(p, base, p.bars, noun, fracs[i]));
  const allF = people.every((p) => p.f);
  const both = ALL[n][allF ? 0 : 1];
  const story = `${sents.join(', ו')}. ל${both} יחד ${total} ${noun}.`;
  const rows = r.shuffle(people.map((p) => ({ ...p })));
  // the name told first in the story (for the anti-guessing test)
  const first = fracs[0] ? base.n : people[1].n;
  const eqL = ['x', ...people.slice(1).map((p) => `${p.bars}x`)].join(' + ');
  return {
    three, rows, N, u, total, noun, story, both, first,
    win: `כל הכבוד! ${N} פסים הם [[${total}]], ולכן פס אחד הוא [[{${total}|${N}} = ${u}]]`,
    each: rows.map((p) => `ל${p.n} ${p.bars === 1 ? 'פס אחד' : `${p.bars} פסים`}: ${p.bars === 1 ? `[[${u}]]` : `[[${p.bars} * ${u} = ${p.bars * u}]]`} ${noun}`),
    eq: `אם [[x]] הוא מה ששווה פס אחד, המשוואה היא [[${eqL} = ${total}]], כלומר [[${N}x = ${total}]]`,
    sumAsk: `על אילו פסים עובר הסכום [[${total}]]? גררו אותו לסוגר הנכון, או לחצו על הסוגר.`,
  };
}

export function deck(rand = Math.random) {
  let last = '', n = 0;
  return () => {
    let ex;
    for (let t = 0; t < 20; t++) { ex = make(rand); if (ex.story !== last) break; }
    last = ex.story; n += 1;
    return { ...ex, n };
  };
}

/* step 1: counts[i] = the pieces in row i */
export function checkBars(counts, ex) {
  const rows = ex.rows;
  const empty = counts.findIndex((c) => !c);
  if (empty >= 0) return { ok: false, format: true, at: empty, msg: `ל${rows[empty].n} עוד אין פסים: גררו פס אחד או יותר לשורה ${rows[empty].f ? 'שלה' : 'שלו'}` };
  if (counts.every((c, i) => c === rows[i].bars)) return { ok: true };
  const m = counts[0] / rows[0].bars;
  if (Number.isInteger(m) && m > 1 && counts.every((c, i) => c === m * rows[i].bars)) {
    const b = rows.find((p) => p.bars === 1);
    return { ok: false, format: true, msg: `היחס בין הפסים נכון, אבל אפשר בפחות פסים: ל${b.n} פס אחד` };
  }
  // name one relation that does not hold
  const bi = rows.findIndex((p) => p.bars === 1);
  const base = rows[bi];
  const bad = rows.map((p, i) => counts[i] !== p.bars);
  const wi = rows.findIndex((p, i) => i !== bi && counts[i] !== p.bars * counts[bi]);
  const w = rows[wi >= 0 ? wi : rows.findIndex((p, i) => i !== bi)];
  return { ok: false, bad, msg: `לפי הסיפור, ל${w.n} פי ${w.bars} ממה שיש ל${base.n}: בשורה של ${w.n} צריכים להיות פי ${w.bars} פסים מאשר בשורה של ${base.n}` };
}

/* step 2: where the total was put: a row index, or 'all' */
export function checkSum(target, ex) {
  if (target === 'all') return { ok: true };
  const p = ex.rows[target];
  return { ok: false, msg: `[[${ex.total}]] הוא מה שיש ל${ex.both} יחד, ולא רק ל${p.n}. הסכום עובר על כל הפסים` };
}

/* step 3: one piece */
export function checkUnit(src, ex) {
  const s = String(src == null ? '' : src).replace(/[‎‏‪-‮⁦-⁩\s]/g, '').replace(/[−–—]/g, '-').replace(/,/g, '.');
  if (!s) return { ok: false, format: true, msg: 'כתבו כאן מספר' };
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { ok: false, format: true, msg: 'כאן כותבים מספר אחד: כמה שווה פס אחד' };
  const v = Number(s);
  const { N, total, u } = ex;
  if (Math.abs(v - u) < 1e-9) return { ok: true };
  if (Math.abs(v - total) < 1e-9) return { ok: false, msg: `[[${total}]] הם כל ${N} הפסים יחד. כמה שווה פס אחד מהם?` };
  for (let m = 1; m <= 12; m++) {
    if (m !== N && Math.abs(v * m - total) < 1e-9) return { ok: false, msg: `ספרו שוב את הפסים: יש ${N} פסים בסך הכול, ולא ${m}` };
  }
  return { ok: false, msg: `${N} פסים של [[${num(v)}]] הם [[${N} * ${num(v)} = ${num(N * v)}]], ולא [[${total}]]` };
}
