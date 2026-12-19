/* "איזו רמפה תלולה יותר?" (qtypes lf-5-1-g), tab "תרגול נוסף" of chapter "5. חישוב שיפוע" (no sub-units).
   Two ramps (rise, horizontal length): step 1 both slopes (a decimal or a plain fraction like 3/12, read by value;
   the keypad shows "/" through data-kp-extras), step 2 which ramp is steeper.
   Pure logic, no React. Tests: node --test src/topics/linear-function/ramps.test.mjs
   Pairs: rise 1..9, run 3..30, rise/run × 100 whole and in 10..80 (slope 0.1..0.8). On every card the two rises
   differ and the two runs differ. Buckets: equal slopes 15%; the steeper ramp is higher but longer 35%, lower and
   shorter 40%, higher and shorter 10% (else the slopes differ by ≥ 0.03). So "the higher ramp" wins 45%, "the
   shorter one" 50%, "equal" 15%. A rise of 1 reads "מטר אחד". */
import { same } from '../statistics/num-check.js';
import { pick, shuffle, readNumOrFrac } from './more-kit.js';

export const PAIRS = [];
for (let rise = 1; rise <= 9; rise++) for (let run = 3; run <= 30; run++) {
  if ((rise * 100) % run === 0 && (rise * 100) / run >= 10 && (rise * 100) / run <= 80) PAIRS.push({ rise, run, s: (rise * 100) / run });
}
export const TEXT = {
  title: 'איזו רמפה תלולה יותר?',
  label1: 'השיפועים',
  intro1: 'כתבו את השיפוע של כל רמפה, כמספר עשרוני או כשבר',
  label2: 'התלולה יותר',
  ask2: 'איזו רמפה תלולה יותר?',
  eq: 'שתיהן תלולות באותה מידה',
  lesson: 'התלילות נקבעת לפי היחס בין העלייה לאורך האופקי, לא לפי הגובה לבד',
};
export const NAMES = ['רמפה א', 'רמפה ב'];
const BUCKETS = [['eq', 15], ['hl', 35], ['ls', 40], ['hs', 10]];
export const dec = (s100) => String(s100 / 100);

export function make(r = Math.random) {
  let u = r() * 100, bucket = 'ls';
  for (const [b, w] of BUCKETS) { if (u < w) { bucket = b; break; } u -= w; }
  for (;;) {
    const P = pick(r, PAIRS), Q = pick(r, PAIRS); // P = the steeper one (or equal)
    if (P.rise === Q.rise || P.run === Q.run) continue;
    if (bucket === 'eq') { if (P.s !== Q.s) continue; }
    else {
      if (P.s - Q.s < 3) continue;
      const hi = P.rise > Q.rise, lo = P.run > Q.run;
      if (bucket === 'hl' && !(hi && lo)) continue;
      if (bucket === 'ls' && !(!hi && !lo)) continue;
      if (bucket === 'hs' && !(hi && !lo)) continue;
    }
    const ramps = shuffle(r, [P, Q]);
    const steep = bucket === 'eq' ? 'eq' : ramps[0] === P ? 'A' : 'B';
    return { bucket, ramps, steep, sig: ramps.map((q) => `${q.rise}/${q.run}`).join(' ') };
  }
}

export function rampLine(it, i) {
  const { rise, run } = it.ramps[i];
  return `${NAMES[i]} עולה ${rise === 1 ? 'מטר אחד' : `[[${rise}]] מטרים`} לאורך אופקי של [[${run}]] מטרים`;
}

/* step 1 */
export const rows1 = () => NAMES.map((name) => ({ name, unit: '' }));
export function msg1(it, i, v) {
  const { rise, run } = it.ramps[i];
  const nm = NAMES[i];
  if (same(v, run / rise)) return `${nm}: הפכתם. השיפוע הוא העלייה חלקי האורך האופקי`;
  if (same(v, rise)) return `${nm}: [[${rise}]] הוא הגובה. השיפוע הוא העלייה חלקי האורך האופקי`;
  if (same(v, run)) return `${nm}: [[${run}]] הוא האורך האופקי. השיפוע הוא העלייה חלקי האורך האופקי`;
  return `${nm}: השיפוע הוא [[{${rise}|${run}}]]. חלקו את המונה במכנה`;
}
/** { empty } | { missing, note } | { ok, msgs } (both slopes, by value) */
export function check1(it, vals) {
  const blank = vals.map((v) => !String(v || '').trim());
  if (blank.every(Boolean)) return { empty: true };
  const read = vals.map(readNumOrFrac);
  const miss = read.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
  if (miss.length) {
    const what = miss.map((i) => NAMES[i]).join(' ו');
    return { missing: miss, note: miss.every((i) => blank[i]) ? `השלימו גם את ${what}.` : `בתיבה של ${what} כתבו מספר עשרוני או שבר.` };
  }
  const ok = read.map((v, i) => same(v, it.ramps[i].s / 100));
  return { ok, msgs: ok.map((x, i) => (x ? null : msg1(it, i, read[i]))).filter(Boolean) };
}
export const solved1 = (it) => it.ramps.map((q, i) => `${NAMES[i]}: [[{${q.rise}|${q.run}} = ${dec(q.s)}]]`);

/* step 2 */
export const opts2 = () => [{ key: 'A', text: NAMES[0] }, { key: 'B', text: NAMES[1] }, { key: 'eq', text: TEXT.eq }];
export function msg2(it, key) {
  const [a, b] = it.ramps.map((q) => dec(q.s));
  if (it.steep === 'eq') return `השיפועים שווים: [[${a}]] וגם [[${b}]]`;
  if (key === 'eq') return `השיפועים שונים: [[${a}]] ו-[[${b}]]`;
  const ci = key === 'A' ? 0 : 1, si = 1 - ci;
  if (it.bucket === 'ls') return `${NAMES[ci]} גבוהה יותר, אבל גם ארוכה יותר. משווים שיפועים: [[${dec(it.ramps[ci].s)} < ${dec(it.ramps[si].s)}]]`;
  return `משווים שיפועים: ${NAMES[0]} [[${a}]], ${NAMES[1]} [[${b}]]`;
}
export function why2(it) {
  if (it.steep === 'eq') return `לשתי הרמפות אותו שיפוע: [[${dec(it.ramps[0].s)}]]`;
  const si = it.steep === 'A' ? 0 : 1;
  return `השיפוע של ${NAMES[si]} גדול יותר: [[${dec(it.ramps[si].s)} > ${dec(it.ramps[1 - si].s)}]]`;
}
