/* "מי תלול יותר?" (qtypes lf-6-2-g), tab "תרגול נוסף" of chapter "6. משוואת y=mx+b" (unit "תרגול").
   Two line equations, no graph: which rises, which cuts the y axis higher, which is steeper.
   Pure logic, no React. Tests: node --test src/topics/linear-function/steeper.test.mjs
   Card: m₁, m₂ in ±1..±6, b in −8..8 with b₁ ≠ b₂; 25% of the lines with b ≠ 0 written with the free number first.
   |m₁| = |m₂| (opposite signs only) on 15%; otherwise |m₁| ≠ |m₂| with signs (+,−) / (−,+) 27.5% each and
   (+,+) / (−,−) 15% each of all cards (so over all cards: 35 / 35 / 15 / 15). On opposite-sign cards the negative
   line is the steeper one half the time, so "the steeper has the larger m" is right on ≈ 50% of unequal cards.
   The higher b goes with the larger m half the time. Lines א / ב in random order.
   Step 1 message names only the signs (Fable: reading both slopes aloud is half of step 3); step 2 talks only
   about b; step 3 about the size without the sign. */
import { ri, pick, lineStr } from './more-kit.js';

export const TEXT = {
  title: 'מי תלול יותר?',
  label1: 'עולה או יורד',
  ask1: 'איזה ישר עולה?',
  label2: 'החיתוך עם ציר y',
  ask2: 'איזה ישר חותך את ציר ה-[[y]] גבוה יותר?',
  label3: 'התלול יותר',
  ask3: 'איזה ישר תלול יותר?',
  lesson: 'השיפוע אומר אם הישר עולה (חיובי) או יורד (שלילי). כמה הוא תלול: גודל השיפוע בלי הסימן',
};
export const NAMES = ['ישר א', 'ישר ב'];
export const OPTS1 = [{ key: 'A', text: 'ישר א' }, { key: 'B', text: 'ישר ב' }, { key: 'both', text: 'שניהם' }, { key: 'none', text: 'אף אחד מהם' }];
export const OPTS2 = [{ key: 'A', text: 'ישר א' }, { key: 'B', text: 'ישר ב' }];
export const OPTS3 = [{ key: 'A', text: 'ישר א' }, { key: 'B', text: 'ישר ב' }, { key: 'eq', text: 'תלולים באותה מידה' }];

export function make(r = Math.random) {
  const u = r();
  const eq = u < 0.15;
  const signs = eq ? pick(r, [[1, -1], [-1, 1]])
    : u < 0.425 ? [1, -1] : u < 0.7 ? [-1, 1] : u < 0.85 ? [1, 1] : [-1, -1];
  let a1, a2;
  if (eq) { a1 = a2 = ri(r, 1, 6); } else {
    do { a1 = ri(r, 1, 6); a2 = ri(r, 1, 6); } while (a1 === a2);
    // opposite signs: the negative line is the steeper one half the time
    if (signs[0] !== signs[1]) {
      const negSteep = r() < 0.5;
      const big = Math.max(a1, a2), small = Math.min(a1, a2);
      const negIdx = signs[0] < 0 ? 0 : 1;
      [a1, a2] = negIdx === 0 ? (negSteep ? [big, small] : [small, big]) : (negSteep ? [small, big] : [big, small]);
    }
  }
  const ms = [a1 * signs[0], a2 * signs[1]];
  let b1, b2;
  do { b1 = ri(r, -8, 8); b2 = ri(r, -8, 8); } while (b1 === b2);
  // the higher b goes with the larger m half the time (on equal-m cards it is just random)
  const hiWithBig = r() < 0.5;
  const bigM = ms[0] > ms[1] ? 0 : 1;
  const hi = Math.max(b1, b2), lo = Math.min(b1, b2);
  const bs = (bigM === 0) === hiWithBig ? [hi, lo] : [lo, hi];
  const lines = [0, 1].map((i) => ({ m: ms[i], b: bs[i], flip: bs[i] !== 0 && r() < 0.25 }));
  const it = { lines, eq, sig: `${ms},${bs}` };
  lines.forEach((l) => { l.text = lineStr(l.m, l.b, l.flip); });
  const up = lines.map((l) => l.m > 0);
  it.right1 = up[0] && up[1] ? 'both' : up[0] ? 'A' : up[1] ? 'B' : 'none';
  it.right2 = bs[0] > bs[1] ? 'A' : 'B';
  it.right3 = eq ? 'eq' : Math.abs(ms[0]) > Math.abs(ms[1]) ? 'A' : 'B';
  return it;
}

export const headLines = (it) => it.lines.map((l, i) => `${NAMES[i]}: [[${l.text}]]`);

/* step 1: only the signs */
export function msg1(it) {
  const [p, q] = it.lines.map((l) => l.m > 0);
  const word = (pos) => (pos ? 'חיובי: הישר עולה' : 'שלילי: הישר יורד');
  return `בישר א המקדם של [[x]] ${word(p)}. בישר ב הוא ${word(q)}`;
}
/* step 2: only b */
export const msg2 = (it) => `ישר א חותך את ציר ה-[[y]] ב-[[(0, ${it.lines[0].b})]], וישר ב ב-[[(0, ${it.lines[1].b})]]`;
/* step 3: the size without the sign */
export function msg3(it, k) {
  const [a1, a2] = it.lines.map((l) => Math.abs(l.m));
  if (it.eq) return `בלי הסימן שני השיפועים [[${a1}]]: אחד עולה ואחד יורד, באותה תלילות`;
  if (k === 'eq') return `בלי הסימן השיפועים [[${a1}]] ו-[[${a2}]]: הם לא שווים`;
  return `התלילות נקבעת לפי גודל השיפוע בלי הסימן: [[${Math.max(a1, a2)}]] גדול מ-[[${Math.min(a1, a2)}]]`;
}
/** the right pick's line: the size rule (unequal) or the equal sentence */
export const why3 = (it) => msg3(it, 'A');
