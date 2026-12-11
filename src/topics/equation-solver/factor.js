/* "הוציאו גורם משותף" (qtypes es-3-2-a) in tab "תרגול נוסף" of chapter "3. חוק הפילוג".
   An expression is shown ("6x + 15 ="); the student completes ?(?x + ?): the largest common factor before
   the brackets and the two numbers inside them. Three typed boxes, no ready-made choices.
   Pure logic, no React. Tests: node --test src/topics/equation-solver/factor.test.mjs
   Component: ./FactorTab.jsx.

   Families (brief es-3-2-a, proved in scratchpad/build/proof/es-3-2-a.mjs; ported 1:1):
     G1  k 2/3/5/7, inner numbers both 2–9            6x + 15 = 3(2x + 5)
     G2  lone letter: m = 1                          5y - 20 = 5(y - 4)
     G3  plus one: n = 1                             9y + 3 = 3(3y + 1)
     G4  the number first                            35 + 20y = 5(7 + 4y)
     G5  k 4/6/8/9/10 (smaller factors divide too)   12x + 18 = 6(2x + 3)
   Always gcd(m, n) = 1, so k is THE largest common factor. The factor is positive, the sign inside the
   brackets is printed, so every box holds a plain whole number.
   Text convention as in the chapter engine: math inside Hebrew text is [[…]]; division is written ":". */
import { makeR, term, gcd } from '../new/core.js';

export const FAMS = ['G1', 'G2', 'G3', 'G4', 'G5'];
const PRIMES = [2, 3, 5, 7], COMP = [4, 6, 8, 9, 10];
const sg = (s) => (s < 0 ? '-' : '+');

export const ASK = 'הוציאו גורם משותף: לפני הסוגריים כותבים את המספר הגדול ביותר שמחלק את שני האיברים. השלימו את התיבות.';
/** the note when only the box before the letter is empty and the student checks from it (advisor fix 1) */
export const emptyLetter = (L) => `התיבה שלפני [[${L}]] ריקה. כש-[[${L}]] נשאר לבד בסוגריים, כותבים לפניו [[1]].`;

/* ── items ─────────────────────────────────────────────────────────────── */
export function make(fam, R = makeR()) {
  for (let t = 0; t < 10000; t++) {
    const u = R.rand(); const L = u < 0.6 ? 'x' : u < 0.8 ? 'a' : 'y';
    const s = R.bool(0.4) ? -1 : 1;
    let k, m, n, first = 'L';
    if (fam === 'G1') { k = R.pick(PRIMES); m = R.int(2, 9); n = R.int(2, 9); }
    else if (fam === 'G2') { k = R.pick(PRIMES); m = 1; n = R.int(2, 9); }
    else if (fam === 'G3') { k = R.pick(PRIMES); m = R.int(2, 9); n = 1; }
    else if (fam === 'G4') { k = R.pick(PRIMES); m = R.int(2, 9); n = R.int(2, 9); first = 'N'; }
    else { k = R.pick(COMP); m = R.int(2, 7); n = R.int(2, 7); }
    if (gcd(m, n) !== 1) continue;
    return build(fam, { L, s, k, m, n, first });
  }
  throw new Error('no item ' + fam);
}
export function build(fam, { L, s, k, m, n, first }) {
  const A = k * m, Bn = k * n;                     // the letter term's coefficient, the number term without its sign
  const tL = term(A, L), tN = String(Bn);
  const expr = first === 'L' ? `${tL} ${sg(s)} ${tN}` : `${tN} ${sg(s)} ${tL}`;
  const inner = first === 'L' ? `${term(m, L)} ${sg(s)} ${n}` : `${n} ${sg(s)} ${term(m, L)}`;
  const it = { fam, L, s, k, m, n, first, A, Bn, expr, answer: `${k}(${inner})` };
  it.steps = steps(it);
  return it;
}
/** the boxes in screen (and DOM) order: K, then the inside from left to right */
export const order = (it) => (it.first === 'L' ? ['K', 'X', 'N'] : ['K', 'N', 'X']);

// the two numbers in screen order (the number first when the expression starts with it)
const both = (it) => (it.first === 'L' ? `גם את [[${it.A}]] וגם את [[${it.Bn}]]` : `גם את [[${it.Bn}]] וגם את [[${it.A}]]`);

export function steps(it) {
  const { L, s, k, m, n, first, A, Bn, expr, answer } = it;
  const dL = `[[${term(A, L)} : ${k} = ${term(m, L)}]]`;
  const dN = `[[${s < 0 && first === 'L' ? '-' : ''}${Bn} : ${k} = ${s < 0 && first === 'L' ? '-' : ''}${n}]]`;
  const dL2 = first === 'N' && s < 0 ? `[[${term(-A, L)} : ${k} = ${term(-m, L)}]]` : dL;
  const div = first === 'L' ? `${dL} וגם ${dN}` : `${dN} וגם ${dL2}`;
  return [
    `המספר הגדול ביותר שמחלק ${both(it)} הוא [[${k}]].`,
    `מחלקים כל איבר ב-[[${k}]]: ${div}`,
    `התשובה: [[${expr} = ${answer}]]`,
    `בדיקה: פותחים סוגריים ומקבלים שוב [[${expr}]].`,
  ];
}

/* ── deck: the idea's 6x + 15 first, then shuffled bags ────────────────── */
export const BAG = ['G1', 'G1', 'G2', 'G3', 'G4', 'G5', 'G5'];
export function factorDeck(rand = Math.random) {
  const R = makeR(rand); const bag = []; let i = 0, prev = null;
  return () => {
    let it;
    if (i === 0) it = build('G1', { L: 'x', s: 1, k: 3, m: 2, n: 5, first: 'L' });
    else {
      if (!bag.length) bag.push(...R.shuffle(BAG));
      const fam = bag.shift();
      for (let t = 0; t < 200; t++) { it = make(fam, R); if (!prev || it.expr !== prev.expr) break; }
    }
    i++; prev = it;
    return { ...it, n0: i };
  };
}

/* ── reader ─────────────────────────────────────────────────────────────── */
export function read(raw) {
  const s = String(raw == null ? '' : raw).replace(/[‎‏‪-‮⁦-⁩]/g, '').replace(/[−–—‒﹣－]/g, '-').replace(/＋/g, '+').trim();
  if (!s) return { empty: true };
  if (/^\+?\d+$/.test(s)) return { value: parseInt(s.replace('+', ''), 10) };
  if (/[a-zA-Z]/.test(s)) return { bad: 'letter' };
  if (/^-/.test(s)) return { bad: 'sign' };
  return { bad: 'format' };
}
export const W = {
  letter: (L) => `בתיבות כותבים רק מספרים: ה-[[${L}]] כבר כתוב.`,
  sign: 'הסימן כבר כתוב בתרגיל: בתיבות כותבים מספרים בלי סימן.',
  format: 'בכל תיבה כותבים מספר שלם אחד.',
};

/** Which check the button / ✓ / Enter may run now (advisor fix 1).
    'all': every box holds something. 'letter': only the box before the letter is empty and it is the box the
    student was in last (a check there gives the emptyLetter note). null: wait (the button stays disabled). */
export function ready(vals, last) {
  const empty = ['K', 'X', 'N'].filter((b) => !String(vals[b] == null ? '' : vals[b]).trim());
  if (!empty.length) return 'all';
  if (empty.length === 1 && empty[0] === 'X' && last === 'X') return 'letter';
  return null;
}

/* ── check ──────────────────────────────────────────────────────────────
   vals = { K, X, N } (strings). → { kind: 'partial' } | { kind: 'warn', why, msg, at } | { kind: 'ok' }
   | { kind: 'err', why, msg, lock: { K, X, N } }. Right is checked before any trap. */
export function check(vals, it) {
  const r = { K: read(vals.K), X: read(vals.X), N: read(vals.N) };
  const ord = order(it);
  if (ord.some((b) => r[b].empty)) return { kind: 'partial' };
  for (const why of ['letter', 'sign', 'format']) {
    const at = ord.find((b) => r[b].bad === why);
    if (at) return { kind: 'warn', why, msg: why === 'letter' ? W.letter(it.L) : W[why], at };
  }
  const K = r.K.value, X = r.X.value, N = r.N.value;
  const { k, m, n, A, Bn, L } = it;
  if (K === k && X === m && N === n) return { kind: 'ok' };
  if (K * X === A && K * N === Bn) {
    if (K === 1) return { kind: 'warn', why: 'one', msg: `[[1]] מחלק כל מספר, ולכן הוא לא עוזר כאן. לפני הסוגריים כותבים את המספר הגדול ביותר שמחלק ${both(it)}.`, at: 'K' };
    const a = term(X, L), b = String(N);
    const [p, q] = it.first === 'L' ? [a, b] : [b, a];
    return { kind: 'warn', why: 'smallEq', msg: `פתיחת הסוגריים נותנת שוב [[${it.expr}]], אבל את [[${p}]] ואת [[${q}]] שבסוגריים עוד אפשר לחלק באותו מספר. הוציאו גורם משותף גדול יותר.`, at: 'K' };
  }
  const lock = { K: K === k, X: X === m, N: N === n };
  const err = (why, msg) => ({ kind: 'err', why, msg, lock });
  if (K === 0) return err('zero', `כפל ב-[[0]] נותן [[0]]. לפני הסוגריים כותבים את המספר הגדול ביותר שמחלק ${both(it)}.`);
  if (K === 1) return err('one', `[[1]] מחלק כל מספר, ולכן הוא לא עוזר כאן. לפני הסוגריים כותבים את המספר הגדול ביותר שמחלק ${both(it)}.`);
  const dA = A % K === 0, dB = Bn % K === 0;
  if (!dA || !dB) {
    const head = !dA && !dB ? `[[${K}]] לא מחלק את [[${A}]] ולא את [[${Bn}]].`
      : !dA ? `[[${K}]] לא מחלק את [[${A}]]: [[${A} : ${K}]] אינו מספר שלם.`
      : `[[${K}]] לא מחלק את [[${Bn}]]: [[${Bn} : ${K}]] אינו מספר שלם.`;
    return err('div', `${head} לפני הסוגריים כותבים מספר שמחלק ${both(it)}.`);
  }
  if (K < k) return err('small', `[[${K}]] מחלק ${both(it)}, אבל יש מספר גדול יותר שמחלק את שניהם.`);
  // K === k (a divisor of both is a divisor of their gcd k)
  if (X === n && N === m && m !== n) {
    const [p, q] = it.first === 'L' ? [term(A, L), String(Bn)] : [String(Bn), term(A, L)];
    return err('swap', `המספרים שבסוגריים התחלפו: בדקו איזה מהם בא מ-[[${p}]] ואיזה מ-[[${q}]].`);
  }
  const roles = it.first === 'L' ? ['X', 'N'] : ['N', 'X'];
  for (const b of roles) {
    if (b === 'X' && X !== m) {
      if (X === A) return err('notX', `[[${k}]] כופל את שני האיברים שבסוגריים, ולכן גם את [[${term(A, L)}]] מחלקים ב-[[${k}]].`);
      if (X === A * k) return err('mulX', `את [[${term(A, L)}]] מחלקים ב-[[${k}]], לא כופלים.`);
      if (X === 0 && m === 1) return err('zeroX', `[[${term(A, L)} : ${k} = ${L}]], כלומר [[1${L}]]: לפני [[${L}]] כותבים [[1]], ולא [[0]].`);
      return err('genX', `בדקו את האיבר עם [[${L}]]: [[${k}]] כפול איזה מספר נותן [[${A}]]?`);
    }
    if (b === 'N' && N !== n) {
      if (N === Bn) return err('notN', `[[${k}]] כופל את שני האיברים שבסוגריים, ולכן גם את [[${Bn}]] מחלקים ב-[[${k}]].`);
      if (N === Bn * k) return err('mulN', `את [[${Bn}]] מחלקים ב-[[${k}]], לא כופלים.`);
      if (N === 0 && n === 1) return err('zeroN', `[[${k} : ${k} = 1]]: מספר שמחלקים בעצמו נותן [[1]], ולא [[0]].`);
      return err('genN', `בדקו את המספר החופשי: [[${k}]] כפול איזה מספר נותן [[${Bn}]]?`);
    }
  }
  throw new Error('unreachable');
}
