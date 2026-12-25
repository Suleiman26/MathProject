/* "כמה הטלות צריך?" (qtypes st-4-1-f), tab "תרגול נוסף" of chapter "4. הסתברות: מאורע משלים ודו-שלבי" (no sub-units).
   A fair die is thrown n times; P(at least once the face(s)) = 1 − q^n, q = the chance to miss in one throw (5/6 for
   one face, 2/3 for two faces). Step 1: a guess (not checked). Step 2: a slider 1..15 grows a bar chart, one column
   per number of throws; the student stops at the smallest n where the probability is above the target (1/2, 3/4,
   9/10). Steps 3 on (fixes board #220): the student gets there alone with a tree that grows: the two branches of one
   throw; "never" in two throws (q · q); its complement; then n throws: q again and again, 1 − q^n (a card whose answer
   is 2 throws is finished with the two-throw tree). "הראו לי את הדרך" is there in every tree step. Every comparison is exact (BigInt: td·(6^n − (6−a)^n) > tn·6^n); the shown decimals come from BigInt
   rounding and never show a value equal to the target. Pure logic, no React.
   Tests: node --test src/topics/statistics/how-many.test.mjs */
import { checkMixed, sameQ, readNum } from './num-check.js';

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
export const story = (it) => `מטילים קובייה הוגנת כמה פעמים. ככל שמטילים יותר פעמים, גדל הסיכוי לקבל ${faceText(it)} לפחות פעם אחת.`;
export const question = (it) => `מהו מספר ההטלות הקטן ביותר שבו ההסתברות לקבל ${faceText(it)} לפחות פעם אחת גדולה מ-[[${tText(it)}]]?`;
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
  const out = [`${throwsIn(n)} ההסתברות כבר גדולה מ-[[${tText(it)}]]: בערך [[${approx(it.a, n, it.tn, it.td)}]]`];
  if (n > 1) out.push(`${throwsIn(n - 1)} היא עוד לא גדולה מספיק: בערך [[${approx(it.a, n - 1, it.tn, it.td)}]]`);
  if (guess != null) {
    if (guess === n) out.push('הניחוש שלכם היה מדויק!');
    else out.push(`ניחשתם ${throwsN(guess)}, ${guess < n ? 'וצריך יותר' : 'ומספיק פחות'}`);
  }
  return out;
}
export const lesson = (it) => `המאורע המשלים של ״לפחות פעם אחת״ הוא ״אף פעם״. לכן ב-[[n]] הטלות ההסתברות היא [[1 - (${qText(it)})^n]], והיא גדלה עם כל הטלה, אבל לעולם לא מגיעה ל-[[1]]`;

/* ── steps 3 on: the same number with a tree, alone (fixes board #220) ── */
export const TREE = {
  one: 'הטלה אחת', two: 'שתי הטלות: אף פעם', some: 'שתי הטלות: לפחות פעם אחת', many: 'הרבה הטלות: אף פעם', end: 'הרבה הטלות: לפחות פעם אחת',
  way: 'הראו לי את הדרך', p: 'ההסתברות', times: 'מספר הפעמים', about: 'בערך',
};
/** "4 או 6" / "לא 4 ולא 6", plain text for box names and the legend */
export const yesName = (it) => `יצא ${it.faces.join(' או ')}`;
export const noName = (it) => (it.a === 1 ? `לא יצא ${it.faces[0]}` : `לא יצא ${it.faces[0]} ולא ${it.faces[1]}`);
const noText = (it) => (it.a === 1 ? `לא יצא [[${it.faces[0]}]]` : `לא יצא [[${it.faces[0]}]] ולא [[${it.faces[1]}]]`);
/** the steps of the tree part of this card */
export const treeSteps = (it) => (it.ans > 2 ? ['one', 'two', 'some', 'many', 'end'] : ['one', 'two', 'some']);
/** miss chance q = Q[0]/Q[1], hit chance p = P[0]/P[1] in one throw, reduced */
export const Q = (it) => (it.a === 1 ? [5, 6] : [2, 3]);
export const P = (it) => (it.a === 1 ? [1, 6] : [1, 3]);
const none2 = (it) => [Q(it)[0] ** 2, Q(it)[1] ** 2];
const some2 = (it) => [none2(it)[1] - none2(it)[0], none2(it)[1]];
const fT = ([n, d]) => `{${n}|${d}}`;
/** q^n, rounded to two digits: 1 − this = the shown probability (tested) */
export const missApprox = (it) => (Q(it)[0] ** it.ans / Q(it)[1] ** it.ans).toFixed(2);

export function treeAsk(it, k) {
  if (k === 'one') return `עכשיו בלי המחוון: ציירנו עץ, ובעזרתו תגיעו לתשובה לבד. מתחילים מהטלה אחת. מה ההסתברות של כל ענף?`;
  if (k === 'two') return `מטילים פעמיים. מה ההסתברות ש${noText(it)} באף אחת מההטלות? המסלול מסומן בעץ.`;
  if (k === 'some') return `מה ההסתברות שבשתי הטלות יצא ${faceText(it)} לפחות פעם אחת? המסלולים המתאימים מסומנים בעץ.`;
  if (k === 'many') return `עכשיו מטילים [[${it.ans}]] פעמים. כמה פעמים כופלים ב-[[${qText(it)}]] לאורך המסלול שבו אף פעם ${noText(it)}?`;
  return `לפי המחשבון [[(${qText(it)})^${it.ans} ≈ ${missApprox(it)}]], וזו ההסתברות של ״אף פעם״. מה ההסתברות, בערך, לקבל ${faceText(it)} לפחות פעם אחת ב-[[${it.ans}]] הטלות?`;
}
export function treeRows(it, k) {
  if (k === 'one') return [{ name: yesName(it), frac: true }, { name: noName(it), frac: true }];
  if (k === 'two' || k === 'some') return [{ name: TREE.p, frac: true }];
  return [{ name: k === 'many' ? TREE.times : TREE.about }];
}
function treeMsg(it, k, i, v) {
  const q = Q(it), p = P(it);
  if (k === 'one') {
    if (sameQ(v, ...(i ? p : q))) return `״${i ? noName(it) : yesName(it)}״: זו ההסתברות של הענף השני.`;
    return `״${i ? noName(it) : yesName(it)}״: בקובייה [[6]] מספרים, ולכולם אותו סיכוי. כמה מהם מתאימים לענף הזה?`;
  }
  if (k === 'two') {
    if (sameQ(v, ...q)) return 'זו ההסתברות של הטלה אחת. במסלול יש שני ענפים, וכופלים ביניהם.';
    if (sameQ(v, 2 * q[0], q[1])) return 'חיברתם את שני הענפים. לאורך מסלול כופלים.';
    if (v.n > v.d) return 'הסתברות לא יכולה להיות גדולה מ-[[1]]. לאורך מסלול כופלים.';
    return `לאורך המסלול יש שני ענפים, ובכל אחד [[${fT(q)}]]. כופלים ביניהם.`;
  }
  if (k === 'some') {
    if (sameQ(v, ...none2(it))) return `זו ההסתברות של ״אף פעם״. מחשבים ממנה את המאורע המשלים.`;
    if (sameQ(v, p[0] ** 2, p[1] ** 2)) return `זו ההסתברות שזה יקרה בשתי ההטלות. ״לפחות פעם אחת״ כולל גם פעם אחת בלבד.`;
    return `״לפחות פעם אחת״ הוא המאורע המשלים של ״אף פעם״: מחסירים מ-[[1]] את [[${fT(none2(it))}]]`;
  }
  if (k === 'many') return `בכל הטלה יש במסלול ענף אחד של [[${fT(q)}]]. כמה הטלות יש?`;
  if (v === Number(missApprox(it))) return 'זו ההסתברות של ״אף פעם״. שואלים על המאורע המשלים.';
  if (v > 1) return 'הסתברות היא מספר בין [[0]] ל-[[1]]';
  return `״לפחות פעם אחת״ הוא המאורע המשלים של ״אף פעם״: מחסירים מ-[[1]] את [[${missApprox(it)}]]`;
}
/** the last box: the exact probability rounded (or cut) to two digits or more, or 1 − the calculator's number */
export function nearEnough(it, v) {
  const x = 1 - (Q(it)[0] / Q(it)[1]) ** it.ans;
  if (Math.abs(v - (1 - Number(missApprox(it)))) < 1e-9) return true;
  for (let k = 2; k <= 7; k++) { const t = 10 ** k; if (Math.abs(v - Math.round(x * t) / t) < 1e-9 || (v > it.tn / it.td && Math.abs(v - Math.floor(x * t) / t) < 1e-9)) return true; }
  return false;
}
export function treeCheck(it, k, vals) {
  if (k === 'one') {
    const r = checkMixed([P(it), Q(it)], vals, (i, f) => treeMsg(it, k, i, f), [`״${yesName(it)}״`, `״${noName(it)}״`]);
    const both = r.msgs && r.msgs.filter((m) => m && m.includes('הענף השני')).length === 2;
    return both ? { ...r, msgs: ['החלפתם בין ההסתברויות של שני הענפים.'] } : r;
  }
  if (k === 'two' || k === 'some') return checkMixed([k === 'two' ? none2(it) : some2(it)], vals, (i, f) => treeMsg(it, k, i, f), [TREE.p]);
  if (k === 'many') return checkMixed([it.ans], vals, (i, v) => treeMsg(it, k, i, v), [TREE.times]);
  const v = readNum(String(vals[0] || '').replace('%', ''));
  if (v !== null && (/%/.test(vals[0]) || (v > 1 && nearEnough(it, v / 100)))) return { missing: [0], note: 'כתבו מספר בין [[0]] ל-[[1]], לא אחוזים.' };
  const r = checkMixed([0], vals, () => '', [TREE.p]);
  if (r.empty || r.note) return r;
  if (!nearEnough(it, v) && Math.abs(v - Math.round((1 - (Q(it)[0] / Q(it)[1]) ** it.ans) * 10) / 10) < 1e-9) return { missing: [0], note: 'עגלו לשתי ספרות אחרי הנקודה.' };
  return nearEnough(it, v) ? { ok: [true], msgs: [] } : { ok: [false], msgs: [treeMsg(it, k, 0, v)] };
}
export function treeSolved(it, k) {
  const q = Q(it), n = it.ans, big = `גדול מ-[[${tText(it)}]]`;
  if (k === 'one') return [`${yesName(it)}: [[${it.a === 1 ? fT(P(it)) : `{2|6} = ${fT(P(it))}`}]]`, `${noName(it)}: [[${it.a === 1 ? fT(q) : `{4|6} = ${fT(q)}`}]]`];
  if (k === 'two') return [`אף פעם ${noText(it)}: [[${fT(q)} * ${fT(q)} = ${fT(none2(it))}]]`];
  if (k === 'some') {
    const out = [`לפחות פעם אחת: [[1 - ${fT(none2(it))} = ${fT(some2(it))}]]`];
    if (n === 2) out.push(`זה ${big}, ובהטלה אחת ההסתברות היא רק [[${fT(P(it))}]], ולכן צריך [[2]] הטלות, כמו במחוון.`);
    return out;
  }
  if (k === 'many') return [`[[${n}]] פעמים, ענף אחד לכל הטלה. לכן ההסתברות שאף פעם ${noText(it)}: [[(${fT(q)})^${n}]]`];
  return [
    `לפחות פעם אחת: [[1 - (${fT(q)})^${n} ≈ ${approx(it.a, n, it.tn, it.td)}]], וזה ${big}`,
    `ב-[[${n - 1}]] הטלות: [[1 - (${fT(q)})^${n - 1} ≈ ${approx(it.a, n - 1, it.tn, it.td)}]], וזה עוד לא ${big}`,
    `לכן צריך [[${n}]] הטלות, כמו במחוון.`,
  ];
}
