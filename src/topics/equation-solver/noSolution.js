/* "אין פתרון או כל מספר" (qtypes es-4-2-a) in tab "תרגול נוסף" of chapter "4. פתרון משוואות".
   The student solves an equation in the shared EqBox. When x vanishes from both sides, the line left (a line of
   numbers, no x) is read in step 2: פתרון אחד / אין פתרון / כל מספר הוא פתרון (one pick). One third of the deck
   has one solution and ends as a normal solve (x = number), so "x will vanish" is never a safe bet.
   Pure logic, no React. Tests: node --test src/topics/equation-solver/noSolution.test.mjs
   Component: ./NoSolutionTab.jsx. Brief: design/qtypes-build/_night-build/brief-es-4-2-a.md.

   Families (V one solution, N no solution, A every number; x0 whole, −9…9, not 0):
     N1 ax + b = ax + d                      a 1–6, b, d −9…9, d ≠ b
     V1 ax + b = cx + d                      a 2–6, c 1…a−1, d = b + (a − c)·x0, |d| ≤ 30
     N2 / A2 / V2  ax + b ± cx = ex + d      a 2–7, c ±1…5, s = a + c in 1…9, b ≠ 0; N: e = s, d ≠ b; A: e = s, d = b;
                                             V: e 1–9, e ≠ s, d = b + (s − e)·x0, |d| ≤ 30
     N3 / A3 / V3  k(x + p) = mx + q         k 2–5, p ±1…6; N: m = k, q = kp ± 1…6, q ≠ 0; A: m = k, q = kp;
                                             V: m 1–9, m ≠ k, q = (k − m)·x0 + kp, q ≠ 0, |q| ≤ 40
   The right side is written x first or number first (50%). Text convention as in the chapter engine: math inside
   Hebrew is [[…]]; "*" is drawn "·", "-" is "−", {a|b} a stacked fraction. */
import { makeR, term, sum, num, signed } from '../new/core.js';

export const TAG = 'אין פתרון או כל מספר';
export const ASK = 'פתרו את המשוואה. אם ה-[[x]] נעלם משני האגפים, בדקו מה אומרת השורה שנשארה.';
export const RULE_T = 'כשה-[[x]] נעלם משני האגפים';
export const RULE = [
  'לפעמים ה-[[x]] נעלם, ונשארת שורה של מספרים בלי [[x]]. שורה כזאת לא תלויה ב-[[x]]:',
  'אם היא לא נכונה, למשל [[3 = 5]], היא לא נכונה לאף מספר. למשוואה אין פתרון.',
  'אם היא נכונה, למשל [[3 = 3]], היא נכונה לכל מספר. כל מספר הוא פתרון.',
];
export const RULE_BTN = 'מה עושים כשה-[[x]] נעלם?';
export const LABELS = { 1: 'שלב 1: פותרים את המשוואה', 2: 'שלב 2: מה אומרת השורה?' };
export const HINT = 'בצעו את אותה פעולה על שני אגפי המשוואה';
export const WIN = 'כל הכבוד! תשובה נכונה';
export const OPTS = [
  { id: 'one', label: 'פתרון אחד' },
  { id: 'none', label: 'אין פתרון' },
  { id: 'all', label: 'כל מספר הוא פתרון' },
];
export const q2 = (line) => `ה-[[x]] נעלם, ונשארה השורה [[${line}]]. מה זה אומר על המשוואה?`;

export const FAMS = ['N1', 'V1', 'N2', 'A2', 'V2', 'N3', 'A3', 'V3'];
export const BAG = ['V1', 'V2', 'V3', 'N1', 'N2', 'N3', 'A2', 'A3', 'A3'];

/* ── sides: a side is a list of parts [coef, 'x' | ''] or a bracket {k, p} ── */
const sideText = (side) => (side.br ? `${side.k}(x ${signed(side.p)})` : sum(side.t));
const sideVal = (side, v) => (side.br ? side.k * (v + side.p) : side.t.reduce((s, [c, x]) => s + c * (x ? v : 1), 0));
const coefOf = (side) => (side.br ? [side.k, side.k * side.p] : side.t.reduce(([a, b], [c, x]) => (x ? [a + c, b] : [a, b + c]), [0, 0]));
// the side with v in place of x, as math text: "3 * 2 - 9", "5(-8 + 5)", "-8 - 7", "-(-3)"
function sideSub(side, v) {
  const vs = v < 0 ? `(${num(v)})` : num(v);
  if (side.br) return `${side.k}(${num(v)} ${signed(side.p)})`;
  const ts = side.t.filter(([c]) => c !== 0);
  return ts.map(([c, x], i) => {
    const a = Math.abs(c);
    const body = x ? (a === 1 ? (i === 0 && c > 0 ? num(v) : vs) : `${a} * ${vs}`) : num(a);
    if (i === 0) return c < 0 ? `-${body}` : body;
    return `${c < 0 ? '-' : '+'} ${body}`;
  }).join(' ');
}
const lin = (a, b, xFirst = true) => ({ t: xFirst ? [[a, 'x'], [b, '']] : [[b, ''], [a, 'x']] });

/* ── items ── */
export function make(fam, R = makeR()) {
  const x0 = R.nz(-9, 9);
  const xFirst = R.bool();
  for (let t = 0; t < 2000; t++) {
    if (fam === 'N1') {
      const a = R.int(1, 6), b = R.int(-9, 9), d = R.int(-9, 9);
      if (d === b) continue;
      return build(fam, { t: [[a, 'x'], [b, '']] }, lin(a, d, xFirst));
    }
    if (fam === 'V1') {
      const a = R.int(2, 6), c = R.int(1, a - 1), b = R.int(-9, 9), d = b + (a - c) * x0;
      if (Math.abs(d) > 30) continue;
      return build(fam, { t: [[a, 'x'], [b, '']] }, lin(c, d, xFirst), x0);
    }
    if (fam[1] === '2') {
      const a = R.int(2, 7), c = R.nz(-5, 5), s = a + c, b = R.nz(-9, 9);
      if (s < 1 || s > 9) continue;
      const L = { t: [[a, 'x'], [b, ''], [c, 'x']] };
      if (fam === 'A2') return build(fam, L, lin(s, b, xFirst));
      if (fam === 'N2') { const d = R.int(-9, 9); if (d === b) continue; return build(fam, L, lin(s, d, xFirst)); }
      const e = R.int(1, 9), d = b + (s - e) * x0;
      if (e === s || Math.abs(d) > 30) continue;
      return build(fam, L, lin(e, d, xFirst), x0);
    }
    const k = R.int(2, 5), p = R.nz(-6, 6), L = { br: true, k, p };
    if (fam === 'A3') return build(fam, L, lin(k, k * p, xFirst));
    if (fam === 'N3') { const q = k * p + R.sign() * R.int(1, 6); if (q === 0) continue; return build(fam, L, lin(k, q, xFirst)); }
    const m = R.int(1, 9), q = (k - m) * x0 + k * p;
    if (m === k || q === 0 || Math.abs(q) > 40) continue;
    return build(fam, L, lin(m, q, xFirst), x0);
  }
  throw new Error('no item ' + fam);
}

export function build(fam, L, Rt, x0 = null) {
  const kind = fam[0] === 'V' ? 'one' : fam[0] === 'N' ? 'none' : 'all';
  const eq = `${sideText(L)} = ${sideText(Rt)}`;
  return { fam, kind, x0, L, R: Rt, eq, steps: steps(fam, L, Rt, x0) };
}

/** kind of an equation by evaluation (f(x) = left − right is linear) */
export function kindOf(it) {
  const f = (v) => sideVal(it.L, v) - sideVal(it.R, v);
  const s = f(1) - f(0);
  if (s === 0) return { kind: f(0) === 0 ? 'all' : 'none' };
  return { kind: 'one', x0: -f(0) / s };
}

/* ── the solution lines ("דרך הפתרון") ── */
export function steps(fam, L, Rt, x0) {
  const out = [];
  const [A, B] = coefOf(L), [C, D] = coefOf(Rt);
  const right = sideText(Rt);
  if (L.br) out.push(`פותחים סוגריים: [[${sideText(L)} = ${right}]], ומקבלים [[${sum([[A, 'x'], [B, '']])} = ${right}]]`);
  if (fam[1] === '2') {
    const [[a], , [c]] = L.t;
    out.push(`מכנסים: [[${sum([[a, 'x'], [c, 'x']])} = ${term(A, 'x')}]], ומקבלים [[${sum([[A, 'x'], [B, '']])} = ${right}]]`);
  }
  if (fam[0] !== 'V') {
    const ok = B === D;
    out.push(`מחסרים [[${term(A, 'x')}]] משני האגפים, ונשארת השורה [[${num(B)} = ${num(D)}]]`);
    out.push(`בשורה [[${num(B)} = ${num(D)}]] אין [[x]], והיא ${ok ? 'נכונה' : 'לא נכונה'}.`);
    out.push(`בדיקה עם מספר, למשל [[x = 2]]: באגף אחד [[${sideSub(L, 2)} = ${num(sideVal(L, 2))}]], ובאגף השני [[${sideSub(Rt, 2)} = ${num(sideVal(Rt, 2))}]].`);
    out.push(ok ? 'כל מספר מתאים: כל מספר הוא פתרון.' : 'אף מספר לא מתאים: למשוואה אין פתרון.');
    return out;
  }
  const K = A - C;
  out.push(`מחסרים [[${term(C, 'x')}]] משני האגפים ומכנסים: [[${sum([[K, 'x'], [B, '']])} = ${num(D)}]]`);
  if (B > 0) out.push(`מחסרים [[${num(B)}]] משני האגפים ומכנסים: [[${term(K, 'x')} = ${num(D - B)}]]`);
  if (B < 0) out.push(`מוסיפים [[${num(-B)}]] לשני האגפים ומכנסים: [[${term(K, 'x')} = ${num(D - B)}]]`);
  if (K !== 1) out.push(`מחלקים את שני האגפים ב-[[${num(K)}]]: [[x = ${num(x0)}]]`);
  out.push(`בדיקה: מציבים [[${num(x0)}]] במקום [[x]]. באגף אחד [[${sideSub(L, x0)} = ${num(sideVal(L, x0))}]], ובאגף השני [[${sideSub(Rt, x0)} = ${num(sideVal(Rt, x0))}]].`);
  out.push('יצא ערך אחד ל-[[x]]: למשוואה פתרון אחד.');
  return out;
}

/* ── the deck: the idea's own example first, then shuffled bags; never the same equation twice in a row ── */
export function deck(R = makeR()) {
  let bag = [], n = 0, last = null;
  return () => {
    let it;
    if (n === 0) it = build('N1', { t: [[2, 'x'], [3, '']] }, lin(2, 5, true));
    else {
      for (let t = 0; t < 50; t++) {
        if (!bag.length) bag = R.shuffle(BAG);
        it = make(bag.pop(), R);
        if (it.eq !== last) break;
      }
    }
    last = it.eq;
    return { ...it, n: ++n };
  };
}

/* ── the line without x, as EqBox writes it (eq-core eqText): "3 = 5", "−4 = −4", "3/2 = 5/2" ──
   → { line: '3 = 5' (rich math), kind: 'none' | 'all' } | null (the line still has a letter, or more than one
   number on a side). Exactly the moment EqBox stops and would ask (eq-core checkGoal kinds 'none' / 'all'). */
const NUM = '(−?\\d+(?:/\\d+)?)';
const LINE = new RegExp(`^${NUM} = ${NUM}$`);
const ratOf = (s) => { const [n, d = '1'] = s.replace('−', '-').split('/'); return [Number(n), Number(d)]; };
const richNum = (s) => { const neg = s.startsWith('−'); const b = neg ? s.slice(1) : s; const [n, d] = b.split('/'); return (neg ? '-' : '') + (d ? `{${n}|${d}}` : n); };
export function readLine(text) {
  const m = LINE.exec(String(text || '').trim());
  if (!m) return null;
  const [a, b] = [ratOf(m[1]), ratOf(m[2])];
  const kind = a[0] * b[1] === b[0] * a[1] ? 'all' : 'none';
  return { line: `${richNum(m[1])} = ${richNum(m[2])}`, kind };
}

/** one pick on the line without x → { ok, msg } */
export function pickCheck(id, line, kind) {
  if (id === kind) return { ok: true, msg: '' };
  if (kind === 'none') {
    if (id === 'all') return { ok: false, msg: `השורה [[${line}]] לא נכונה, ואין בה [[x]]: היא לא נכונה לאף מספר. לכן למשוואה אין פתרון.` };
    return { ok: false, msg: `בשורה [[${line}]] אין [[x]], ולכן היא לא נותנת ל-[[x]] ערך. היא לא נכונה לאף מספר: למשוואה אין פתרון.` };
  }
  if (id === 'none') return { ok: false, msg: `השורה [[${line}]] נכונה, ואין בה [[x]]: היא נכונה לכל מספר. לכן כל מספר הוא פתרון.` };
  return { ok: false, msg: `בשורה [[${line}]] אין [[x]], ולכן היא לא נותנת ל-[[x]] ערך. היא נכונה לכל מספר: כל מספר הוא פתרון.` };
}
