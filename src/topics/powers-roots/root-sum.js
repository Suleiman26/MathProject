/* "שורש של סכום" (qtypes pr-4-3-a), tab "תרגול נוסף" of chapter "4. שורשים" (unit "ג. פעולות עם שורשים").
   Two equalities, one after the other: the root of a product (always true) and the root of a sum or of a
   difference (false). For each: type the value of both sides, then choose נכון / לא נכון.
   Pure logic, no React. Tests: node --test src/topics/powers-roots/root-sum.test.mjs
   Math inside Hebrew is [[…]] (drawn by M, src/topics/new/rich.jsx: "√(9 · 16)" = the shared <Root>,
   bar over the whole "9 · 16"; "-" is drawn as a minus, "!=" as ≠).

     PROD  √(p² · q²) = √p² · √q²   true   p · q ≤ 15 (the inside ≤ 225, so it can be worked out directly)
     SUM   √(p² + q²) = √p² + √q²   false  p² + q² a square
     DIFF  √(p² − q²) = √p² − √q²   false  p² − q² a square
   A card: one PROD and one SUM / DIFF, order 50-50. PROD uses the false row's p, q when p · q ≤ 15
   (the idea's 9 and 16), else its own pair. The choice opens only after both sides are right (or shown). */
import { readInt } from './hidden-base.js';

const NB = ' ';
const sp = (s) => String(s).replace(/ /g, NB);
export const SUM_PAIRS = [[3, 4], [6, 8], [5, 12], [9, 12]]; // (8, 15) left out: 289 is past 15²
export const DIFF_PAIRS = [[5, 3], [5, 4], [10, 6], [10, 8], [13, 5], [13, 12], [15, 9], [15, 12]];
export const PROD_PAIRS = [[2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [3, 4], [3, 5], [4, 3], [5, 2], [3, 2]];
const OP = { PROD: '·', SUM: '+', DIFF: '-' };
export const LABEL = { PROD: 'שורש של מכפלה', SUM: 'שורש של סכום', DIFF: 'שורש של הפרש' }; // step names in the stats
const VERB = { PROD: 'כופלים', SUM: 'מחברים', DIFF: 'מחסרים' };

/** one row: { kind, p, q, P, Q (the squares), inner, left, right, truth, lhs, rhs (written sides) } */
export function row(kind, p, q) {
  const P = p * p, Q = q * q;
  const inner = kind === 'PROD' ? P * Q : kind === 'SUM' ? P + Q : P - Q;
  const left = Math.round(Math.sqrt(inner));
  const right = kind === 'PROD' ? p * q : kind === 'SUM' ? p + q : p - q;
  const o = OP[kind];
  return { kind, p, q, P, Q, inner, left, right, truth: left === right, lhs: `√(${P} ${o} ${Q})`, rhs: `√${P} ${o} √${Q}` };
}
export const shown = (r) => sp(`${r.lhs} = ${r.rhs}`);

let serial = 0;
/** cards; `idea` = the idea's own card first (√(9 · 16) and √(9 + 16)) */
export function makeDeck(r = Math.random, { idea = false } = {}) {
  const falses = [...SUM_PAIRS.map((x) => ['SUM', ...x]), ...DIFF_PAIRS.map((x) => ['DIFF', ...x])];
  const seen = [];
  let first = idea;
  return () => {
    let f, flip;
    if (first) { first = false; f = ['SUM', 3, 4]; flip = false; }
    else {
      const pool = falses.filter((x) => !seen.includes(x.join()));
      f = pool[Math.floor(r() * pool.length)];
      // SUM pairs read in either order (√(16 + 9) too)
      if (f[0] === 'SUM' && r() < 0.5) f = ['SUM', f[2], f[1]];
      flip = r() < 0.5;
    }
    seen.push([f[0], Math.max(f[1], f[2]), Math.min(f[1], f[2])].join());
    if (f[0] === 'SUM') seen.push(['SUM', Math.min(f[1], f[2]), Math.max(f[1], f[2])].join());
    while (seen.length > 12) seen.shift();
    const bad = row(f[0], f[1], f[2]);
    let pp = [f[1], f[2]];
    if (f[1] * f[2] > 15) pp = PROD_PAIRS[Math.floor(r() * PROD_PAIRS.length)];
    const good = row('PROD', pp[0], pp[1]);
    serial += 1;
    return { rows: flip ? [bad, good] : [good, bad], key: `s${serial}` };
  };
}

export const TEXT = {
  title: 'שורש של סכום',
  intro: 'שני שוויונות. בכל אחד חשבו את שני האגפים, ואז החליטו אם השוויון נכון.',
  leftCap: 'אגף שמאל',
  rightCap: 'אגף ימין',
  check: 'בדיקה',
  show: 'הצגת התשובה',
  both: 'חשבו את שני האגפים וכתבו כל תוצאה בתיבה שמתחתיו.',
  whole: 'כתבו בכל תיבה מספר שלם אחד.',
  yes: 'נכון',
  no: 'לא נכון',
  judge: 'האם השוויון נכון?',
  win: 'כל הכבוד!',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
};
export const countLine = (k) => (k === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${k} תרגילים`);

const innerLine = (r) => sp(`${r.P} ${OP[r.kind]} ${r.Q} = ${r.inner}`);
const partLine = (r) => `[[${sp(`√${r.P} = ${r.p}`)}]] ו-[[${sp(`√${r.Q} = ${r.q}`)}]]`;

/** typing both sides: {empty} | {note} | {ok} | {msg} */
export function checkSides(r, lSrc, rSrc) {
  const L = readInt(lSrc);
  const R = readInt(rSrc);
  if (L.empty && R.empty) return { empty: true };
  if (L.empty || R.empty) return { note: TEXT.both };
  if (L.format || R.format) return { note: TEXT.whole };
  const l = Number(L.v);
  const rv = Number(R.v);
  if (l === r.left && rv === r.right) return { ok: true };
  if (l !== r.left) {
    if (r.kind !== 'PROD' && l === r.right) {
      return { msg: `זה הערך של אגף ימין. באגף שמאל קודם ${VERB[r.kind]} בתוך השורש: [[${innerLine(r)}]], ורק אז מוציאים שורש.` };
    }
    if (l === r.inner) return { msg: `[[${r.inner}]] הוא המספר שבתוך השורש. צריך את השורש שלו: איזה מספר בריבוע נותן [[${r.inner}]]?` };
    const head = l >= 0 && l <= 9999 ? `[[${sp(`${l}^2 = ${l * l}`)}]], ולא [[${r.inner}]]. ` : '';
    return { msg: `${head}קודם מחשבים את מה שבתוך השורש: [[${innerLine(r)}]], ואז מוציאים שורש.` };
  }
  if (rv === r.left && !r.truth) {
    return { msg: `אל תניחו שהאגפים שווים. באגף ימין מחשבים כל שורש לבד: ${partLine(r)}, ואז ${VERB[r.kind]}.` };
  }
  return { msg: `באגף ימין מחשבים כל שורש לבד: ${partLine(r)}, ואז ${VERB[r.kind]}.` };
}
/** both sides found: the ok line */
export const sidesLine = (r) => `${TEXT.leftCap}: [[${r.left}]], ${TEXT.rightCap}: [[${r.right}]].`;
/** the choice: right line / wrong message */
export const judgeLine = (r) => (r.truth ? `[[${sp(`${r.left} = ${r.right}`)}]]: השוויון נכון.` : `[[${sp(`${r.left} != ${r.right}`)}]]: השוויון לא נכון.`);
export const judgeWrong = (r) => (r.truth ? `בשני האגפים יצא [[${r.left}]], ולכן השוויון נכון.` : `[[${r.left}]] ו-[[${r.right}]] שונים, ולכן השוויון לא נכון.`);

export function lesson(card) {
  const g = card.rows.find((x) => x.truth);
  const b = card.rows.find((x) => !x.truth);
  const o = OP[b.kind];
  const word = b.kind === 'SUM' ? 'בחיבור' : 'בחיסור';
  return `שורש של מכפלה שווה למכפלת השורשים: [[${sp(`${g.lhs} = ${g.rhs}`)}]]. ${word} זה לא כך: [[${sp(`√(${b.P} ${o} ${b.Q}) != √${b.P} ${o} √${b.Q}`)}]].`;
}
