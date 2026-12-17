/* "כמה הטלות צריך?" (qtypes st-4-1-f), tab "תרגול נוסף" of chapter "4. הסתברות: מאורע משלים ודו-שלבי" (no sub-units).
   A fair die is thrown n times; P(at least once the face(s)) = 1 − q^n, q = the chance to miss in one throw (5/6 for
   one face, 2/3 for two faces). Step 1: a guess (not checked). Step 2: a slider 1..15 grows a bar chart, one column
   per number of throws; the student stops at the smallest n where the probability is above the target (1/2, 3/4,
   9/10). Every comparison is exact (BigInt: td·(6^n − (6−a)^n) > tn·6^n); the shown decimals come from BigInt
   rounding and never show a value equal to the target. Pure logic, no React.
   Tests: node --test src/topics/statistics/how-many.test.mjs */
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const N = 15;
export const TARGETS = [[1, 2], [3, 4], [9, 10]];
export const TEXT = {
  title: 'כמה הטלות צריך?', label1: 'הניחוש שלכם', label2: 'מצאו במחוון', mine: 'זה הניחוש שלי',
  guessName: 'הניחוש: מספר ההטלות',
};
const B = BigInt;

/** exact: P(n) = (6^n − (6−a)^n) / 6^n as BigInts */
export const prob = (a, n) => { const d = B(6) ** B(n); return { num: d - B(6 - a) ** B(n), den: d }; };
/** P(n) > tn/td, exactly */
export const above = (a, n, tn, td) => { const p = prob(a, n); return B(td) * p.num > B(tn) * p.den; };
export function answerOf(a, tn, td) { for (let n = 1; n <= 200; n++) if (above(a, n, tn, td)) return n; return null; }

/** "0.52": rounded with BigInt; more places when 2 would show 1 or a value equal to the target */
export function approx(a, n, tn, td) {
  const { num, den } = prob(a, n);
  for (let k = 2; k <= 6; k++) {
    const t = B(10) ** B(k);
    const v = (B(2) * num * t + den) / (B(2) * den);
    if (v >= t) continue;
    if (v * B(td) === B(tn) * t) continue;
    return `0.${String(v).padStart(k, '0')}`;
  }
  return '0.999999';
}
const fracText = (tn, td) => `{${tn}|${td}}`;
export const tText = (it) => fracText(it.tn, it.td);
export const tDec = (it) => String(it.tn / it.td);
/** the miss chance in one throw, reduced: 5/6 or 2/3 */
export const qText = (it) => (it.a === 1 ? '{5|6}' : '{2|3}');
export const pText = (it) => (it.a === 1 ? '{1|6}' : '{1|3}');

export function make(r = Math.random, key = 'h1') {
  const a = r() < 0.5 ? 1 : 2;
  let faces;
  if (a === 1) faces = [ri(r, 1, 6)];
  else { const x = ri(r, 1, 5); faces = [x, ri(r, x + 1, 6)]; }
  const [tn, td] = TARGETS[ri(r, 0, TARGETS.length - 1)];
  return { key, a, faces, tn, td, ans: answerOf(a, tn, td) };
}
export function makeDeck(r = Math.random) {
  let n = 0, last = '';
  return () => {
    let it;
    for (let t = 0; t < 20; t++) { it = make(r, `h${n + 1}`); if (sig(it) !== last) break; }
    last = sig(it); n += 1;
    return it;
  };
}
const sig = (it) => `${it.a}|${it.tn}/${it.td}`;

export const faceText = (it) => (it.a === 1 ? `[[${it.faces[0]}]]` : `[[${it.faces[0]}]] או [[${it.faces[1]}]]`);
export const story = (it) => `מטילים קובייה הוגנת כמה פעמים זו אחר זו. מאיזה מספר הטלות ההסתברות לקבל ${faceText(it)} לפחות פעם אחת גדולה מ-[[${tText(it)}]]?`;
export const guessAsk = 'כמה הטלות צריך, לדעתכם? כתבו ניחוש, בלי לחשב.';
export const throwsIn = (n) => (n === 1 ? 'בהטלה אחת' : `ב-[[${n}]] הטלות`);
export const throwsN = (n) => (n === 1 ? 'הטלה אחת' : `[[${n}]] הטלות`);
/** a guess typed → a whole number 1..50, or null */
export function readGuess(s) {
  const t = String(s == null ? '' : s).trim();
  if (!/^\d{1,2}$/.test(t)) return null;
  const v = Number(t);
  return v >= 1 && v <= 50 ? v : null;
}
export const guessNote = 'כתבו מספר שלם של הטלות, בין [[1]] ל-[[50]]';
export const guessLine = (g) => `ניחשתם: ${throwsN(g)}`;
export const readout = (it, n) => `${throwsIn(n)}: ההסתברות בערך [[${approx(it.a, n, it.tn, it.td)}]]`;

/** step 2: the slider at n → { ok } or { ok: false, msg } */
export function checkN(it, n) {
  if (n === it.ans) return { ok: true };
  const x = approx(it.a, n, it.tn, it.td);
  if (!above(it.a, n, it.tn, it.td)) return { ok: false, msg: `${throwsIn(n)} ההסתברות היא רק בערך [[${x}]], והיא עוד לא גדולה מ-[[${tText(it)}]], ולכן צריך יותר הטלות.` };
  return { ok: false, msg: `${throwsIn(n)} ההסתברות כבר גדולה מ-[[${tText(it)}]], אבל זה לא המספר הקטן ביותר. נסו פחות הטלות.` };
}
export function solvedLines(it, guess) {
  const n = it.ans;
  const out = [`מ-${throwsN(n)}: [[1 - (${qText(it)})^${n} ≈ ${approx(it.a, n, it.tn, it.td)}]]`];
  if (n > 1) out.push(`${throwsIn(n - 1)} רק בערך [[${approx(it.a, n - 1, it.tn, it.td)}]]`);
  if (guess != null) {
    if (guess === n) out.push('הניחוש שלכם היה מדויק!');
    else out.push(`ניחשתם ${throwsN(guess)}, ${guess < n ? 'וצריך יותר' : 'ומספיק פחות'}`);
  }
  return out;
}
export const lesson = (it) => `המשלים של לפחות פעם אחת הוא אף פעם, ולכן ההסתברות היא [[1 - (${qText(it)})^n]]: היא גדלה מהר בהתחלה, אחר כך לאט, ולעולם לא מגיעה ל-[[1]], גם אחרי הרבה הטלות.`;
