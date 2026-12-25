/* Shared pure helpers of the equations-advanced "תרגול נוסף" types (qtypes ea-*; list: ./more.jsx).
   bag: a balanced deck of kinds (each kind exactly its weight per round, shuffled); deckOf: a card deck that never
   deals the same card twice in a row; polynomial helpers (coefficients highest power first). Pure, no React.
   Tests: node --test src/topics/equations-advanced/more-kit.test.mjs (and every type's own test). */
import { num, poly, factor, fracStr, reduce } from '../new/core.js';
import { checkBoxes, readNum } from '../statistics/num-check.js';

export const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
export const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
export function shuffle(r, arr) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** a whole number in [a, b], not 0 and not in `not` */
export function nz(r, a, b, not = []) { for (let k = 0; k < 400; k++) { const v = ri(r, a, b); if (v !== 0 && !not.includes(v)) return v; } return a || 1; }
/** weighted pick: items [[value, weight], …] */
export function wpick(r, items) {
  const tot = items.reduce((s, [, w]) => s + w, 0);
  let x = r() * tot;
  for (const [v, w] of items) { x -= w; if (x < 0) return v; }
  return items[items.length - 1][0];
}
export function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }

/** kinds: ['a','b',…], weights: [w, …] (whole numbers) → () => the next kind; every round of sum(w) draws holds
    each kind exactly w times, in a shuffled order */
export function bag(r, kinds, weights = kinds.map(() => 1)) {
  let deck = [];
  return () => {
    if (!deck.length) deck = shuffle(r, kinds.flatMap((k, i) => Array(weights[i]).fill(k)));
    return deck.pop();
  };
}
/** make(r, kind, key) → card with .sig; a deck that never deals the same sig twice in a row */
export function deckOf(r, nextKind, make, prefix) {
  let n = 0, last = '';
  return () => {
    const kind = nextKind();
    let it;
    for (let t = 0; t < 30; t++) { it = make(r, kind, `${prefix}${n + 1}`); if (it.sig !== last) break; }
    last = it.sig; n += 1;
    return it;
  };
}

/* ── polynomials: [c_n, …, c_0] ── */
export function mulPoly(p, q) { const out = Array(p.length + q.length - 1).fill(0); p.forEach((a, i) => q.forEach((b, j) => { out[i + j] += a * b; })); return out; }
export function addPoly(p, q, s = 1) {
  const n = Math.max(p.length, q.length), a = Array(n - p.length).fill(0).concat(p), b = Array(n - q.length).fill(0).concat(q);
  return a.map((v, i) => v + s * b[i]);
}
export const valAt = (coefs, x) => coefs.reduce((acc, c) => acc * x + c, 0);
export function eqPoly(p, q) { const d = addPoly(p, q, -1); return d.every((v) => v === 0); }
/** a number for the middle of a product: −3 → "(-3)" */
export const par = (v) => (v < 0 ? `(${num(v)})` : num(v));

/* ── batch 2 (qtypes ea-2-2-a, ea-2-2-c, ea-2-3-c, ea-6-1-g): order-free pairs, the trinomial message, fixed cards ── */
/** the chapter's typing line under a (x + ▢) template (factoring.js SIGNED) */
export const SIGNED = 'מספר שלילי כותבים עם מינוס, למשל [[-4]]';
/** under a template whose signs are printed (x^2 - ▢x + ▢): the boxes take numbers without a sign */
export const PRINTED = 'הסימנים כבר כתובים: בתיבות כותבים מספרים בלי סימן';
export const NOSIGN = 'הסימן כבר כתוב: כתבו מספר בלי מינוס';
/** "+5" typed = 5 (one leading plus) */
/** a note that ends with math gets no full stop after it (the rule: none right after math) */
export const noStop = (res) => (res && res.note ? { ...res, note: res.note.replace(/\]\]\.$/, ']]') } : res);
export const plus = (vals) => vals.map((v) => String(v ?? '').trim().replace(/^\+/, ''));

/**
 * Like checkBoxes (../statistics/num-check.js: same { empty } / { missing, note } / { ok, msgs }), but ORDER-FREE:
 * box i is right when its number equals an answer not used by an earlier box (3, −5 = −5, 3; 3, 3 → the second
 * box is wrong). msgFor(i, v, nums) gets every typed number; equal messages are shown once.
 */
export function pairBoxes(answers, vals, msgFor, names) {
  const vs = plus(vals);
  const base = checkBoxes(answers.map(() => 0), vs, () => '', names);
  if (base.empty || base.missing) return base;
  const nums = vs.map(readNum);
  const left = [...answers];
  const ok = nums.map((v) => { const k = left.findIndex((a) => Math.abs(a - v) < 1e-9); if (k < 0) return false; left.splice(k, 1); return true; });
  const msgs = [];
  ok.forEach((x, i) => { if (!x) { const m = msgFor(i, nums[i], nums); if (m && !msgs.includes(m)) msgs.push(m); } });
  return { ok, msgs };
}

/** the message for a wrong typed pair a, b of the trinomial x² + sx + c (the right pair is unique, so a wrong pair
    never has both the product and the sum right); always true for the pair typed */
export function pairMsg(c, s, a, b) {
  if (!Number.isInteger(a) || !Number.isInteger(b)) return 'מחפשים מספרים שלמים';
  const gen = `מחפשים שני מספרים: המכפלה [[${num(c)}]] והסכום [[${num(s)}]]`;
  if (a === 0 || b === 0) return gen;
  const P = a * b, S = a + b;
  if (P === c && S !== s) return `המכפלה נכונה, [[${par(a)} * ${par(b)} = ${num(P)}]], אבל הסכום [[${par(a)} + ${par(b)} = ${num(S)}]] ולא [[${num(s)}]]`;
  if (S === s && P !== c) return `הסכום נכון, [[${par(a)} + ${par(b)} = ${num(S)}]], אבל המכפלה [[${par(a)} * ${par(b)} = ${num(P)}]] ולא [[${num(c)}]]`;
  return gen;
}

/** a deck that deals each of Sulaiman's own cards once, at a random place among the first 8, then only `deck`.
    A deck card is redrawn while it equals the card before it or a fixed card not dealt yet (never the same exercise
    twice in a row, Fable 2026-12-19); a fixed card equal to the card before it waits one draw. */
export function withFixed(r, deck, fixed) {
  const at = shuffle(r, [0, 1, 2, 3, 4, 5, 6, 7]).slice(0, fixed.length);
  const sigs = fixed.map((f) => f('probe').sig);
  let n = 0, last = '';
  const due = [];
  return () => {
    const k = at.indexOf(n);
    if (k >= 0) due.push(k);
    let it = null;
    if (due.length && sigs[due[0]] !== last) it = fixed[due.shift()](`fixed-${n + 1}`); // own key prefix: never equal to a deck card's key (React keeps a step's state by key)
    if (!it) {
      const ahead = at.map((p, i) => (p > n || due.includes(i) ? sigs[i] : null)).filter(Boolean);
      it = deck();
      for (let t = 0; t < 30 && (it.sig === last || ahead.includes(it.sig)); t++) it = deck();
    }
    n += 1; last = it.sig;
    return it;
  };
}

/* ── batch 3 (qtypes ea-6-3-g, ea-6-3-c, ea-6-3-b, ea-3-1-c, ea-3-1-b, ea-3-1-a): squares, the minus before brackets ── */
/** (x + p)^2 as math text: 3 → "(x + 3)^2", −3 → "(x - 3)^2" */
export const sqStr = (p) => `${factor(p)}^2`;
/** the coefficients of (x + p)^2: [1, 2p, p²] */
export const sqCoefs = (p) => [1, 2 * p, p * p];
/** (x + b)(x - b) as math text */
export const dsqStr = (b) => `(x + ${b})(x - ${b})`;
/** a whole number > 0 is wanted (a box whose sign is printed) */
export const POS_WHOLE = 'כתבו מספר שלם, גדול מ-[[0]]';
/** the message for a wrong box of a printed square expansion (x ± |p|)^2 = x^2 ± ▢x + ▢ (signs printed, numbers
    without a sign). role 'mid' | 'const'. No number of the answer is named (Fable 2026-12-19: no full stop after math). */
export function sqMsg(p, role, v) {
  if (!Number.isInteger(v) || v === 0) return POS_WHOLE;
  if (v < 0) return NOSIGN;
  if (role === 'mid') {
    if (v === Math.abs(p)) return `זו המכפלה של [[x]] ו-[[${Math.abs(p)}]], ובאיבר האמצעי היא מופיעה פעמיים`;
    return 'האיבר האמצעי הוא פעמיים המכפלה של שני האיברים שבסוגריים';
  }
  return 'המספר החופשי הוא המספר שבסוגריים בריבוע';
}
/** the minus before brackets, on the card's own bracket (coefficients, highest power first): never "+ -" */
export const minusLine = (coefs) => `[[-(${poly(coefs)}) = ${poly(coefs.map((c) => -c))}]]`;
export const minusAll = (coefs) => `המינוס לפני הסוגריים חל על כל האיברים: ${minusLine(coefs)}`;
/** an exact value as math text: 2, {4|3}, -{1|2} */
export const ratStr = (n, d) => fracStr(n, d);

/* ── batch 4 (qtypes ea-7-2-a, ea-7-2-b, ea-6-4-b, ea-6-4-a, ea-6-5-g, ea-6-5-h; chapter 6 "הכל יחד") ── */
export const MOVE_SIGN = 'מעבירים איבר לאגף השני: הסימן שלו מתהפך';
export const SQ_NEVER_NEG = 'ריבוע של מספר אף פעם לא שלילי';
/** minusAll for a narrow card: the two sides as two math pieces joined by Hebrew, so the line can wrap at 320px
    (one piece "-(x^2 - 10x + 25) = -x^2 + 10x - 25" was 347px wide inside the feedback) */
export const minusSplit = (coefs) => `המינוס לפני הסוגריים חל על כל האיברים, ולכן [[-(${poly(coefs)})]] שווה [[${poly(coefs.map((c) => -c))}]]`;
/** a value as math text: a number, or [n, d] (an exact fraction) */
const valStr = (g) => (Array.isArray(g) ? ratStr(g[0], g[1]) : num(g));
/** "בהצבה של x = 3 אגף שמאל שווה 6, לא 0" (no full stop; the caller makes sure got ≠ want) */
export const subMsg = (v, got, want, what = 'אגף שמאל') => `בהצבה של [[x = ${num(v)}]] ${what} שווה [[${valStr(got)}]], לא [[${valStr(want)}]]`;
/**
 * Order-free "x =" rows (pairBoxes): per wrong v, in order: not whole → מחפשים מספרים שלמים; a right root typed in two
 * boxes → את אותו ערך כתבתם פעמיים; extra(i, v, nums) (optional, the type's own message, or null); else
 * subMsg(v, valueAt(v), want). valueAt = the card's own left side (from its numbers). names: without ה.
 */
export function rootBoxes(roots, vals, valueAt, want, names, extra = null) {
  return noStop(pairBoxes(roots, vals, (i, v, nums) => {
    if (!Number.isInteger(v)) return 'מחפשים מספרים שלמים';
    if (roots.includes(v) && nums.filter((x) => x === v).length > 1) return 'את אותו ערך כתבתם פעמיים';
    const e = extra && extra(i, v, nums);
    if (e) return e;
    return subMsg(v, valueAt(v), want);
  }, names));
}

/* ── batch 5 (qtypes ea-4-1-b, ea-4-1-c, ea-4-3-a, ea-5-1-a, ea-5-2-g, ea-5-2-b, ea-5-3-c; chapters 4 and 5) ── */
export const lcm = (a, b) => (a * b) / gcd(a, b);
export const LCD_TYPES = ['DIV', 'COP', 'SHARE'];
/** pairs of denominators a < b (2..12) with L = lcm ≤ maxL and their type: DIV (a divides b, L = b), COP (L = a·b),
    SHARE (the rest). A deck draws the TYPE first (1 : 1 : 1), so "take the product" / "take the bigger one" are rare. */
export function lcdPairs(maxL = 40) {
  const out = [];
  for (let a = 2; a <= 12; a++) for (let b = a + 1; b <= 12; b++) {
    const L = lcm(a, b);
    if (L <= maxL) out.push({ a, b, L, type: b % a === 0 ? 'DIV' : L === a * b ? 'COP' : 'SHARE' });
  }
  return out;
}
/** "10 is not divisible by 4": the first denominator that fails; null when v is a common multiple */
export function notMult(v, dens) { const d = dens.find((k) => v % k !== 0); return d ? `[[${num(v)}]] לא מתחלק ב-[[${d}]]` : null; }
/** exact sum of fractions [[n, d], …] (d ≠ 0) → [n, d] reduced, d > 0; valStr / subMsg draw it as a number or {5|3} */
export function sumQ(list) {
  const [n, d] = list.reduce(([p, q], [r, s]) => [p * s + r * q, q * s], [0, 1]);
  return reduce(n, d);
}
export const ONE_X = 'כשנשאר רק [[x]], המספר בתיבה הוא [[1]]';
/** the hint under {x|a} ± {x|b} = c times L: the signs are printed, and 1 is typed for a lone x */
export const PRINTED_ONE = `${PRINTED}. ${ONE_X}`;
/** wrong boxes of {x|a} ± {x|b} (+ or =) c, times L: אx ± בx … ג. Right: L/a, L/b, c·L. No right value is printed.
    top = the first fraction's numerator (batch 7: 'x + 1' for {x + 1|a} ± {x + q|b}) */
export function mulMsgs({ a, b, L, c, top = 'x' }, [va, vb, vc]) {
  const A = L / a, B = L / b, C = c * L, out = [];
  const add = (t) => { if (!out.includes(t)) out.push(t); };
  if ((va !== A && va < 0) || (vb !== B && vb < 0) || (vc !== C && vc < 0)) add('הסימנים כבר כתובים: כל המספרים בתיבות חיוביים');
  if (va === B && vb === A && va !== A) add(`השבר הראשון הוא [[{${top}|${a}}]], ולכן מחלקים את [[${L}]] ב-[[${a}]]`);
  else if ((va !== A && va >= 0) || (vb !== B && vb >= 0)) {
    add((va === L && va !== A) || (vb === L && vb !== B) ? `כופלים ב-[[${L}]] וגם מצמצמים במכנה` : `כל מונה כופלים ב-[[${L}]], ומצמצמים במכנה שלו`);
  }
  if (vc !== C && vc >= 0) add(vc === c ? `גם את [[${c}]] כופלים ב-[[${L}]]` : `בתיבה ג מחשבים [[${c} * ${L}]]`);
  return out;
}
/** lettered boxes: right numbers, typed texts, msgs(nums) → texts (never empty for a wrong box). names: without ה */
export function slotBoxes(answers, vals, msgs, names = ['תיבה א', 'תיבה ב', 'תיבה ג']) {
  const vs = plus(vals);
  const res = checkBoxes(answers, vs, () => '', names.slice(0, answers.length));
  if (!res.ok) return noStop(res);
  if (res.ok.every(Boolean)) return res;
  return { ok: res.ok, msgs: msgs(vs.map(readNum)) };
}
/** one "x =" row; msg(v) → the text for a wrong v */
export function oneX(answer, vals, msg, name = 'פתרון') {
  return noStop(checkBoxes([answer], plus(vals), (i, v) => msg(v), [name]));
}
/** a fraction whose numerator may be negative, first in a line: "{6|x}" / "-{6|x}"; later: "+ {6|x}" / "- {6|x}" */
export const fracTerm = (n, den, first = false) => `${first ? (n < 0 ? '-' : '') : n < 0 ? '- ' : '+ '}{${Math.abs(n)}|${den}}`;
/** x + p as a denominator (no brackets): "x + 3", "x - 2" */
export const lin = (p) => poly([1, p]);
/** the value message for the arranged quadratic: says WHICH left side (the original equation has another one) */
export const quadMsg = (v, got) => subMsg(v, got, 0, 'אגף שמאל של המשוואה הריבועית');
export const NOT_ZERO_DEN = 'ואף אחד מהם לא מאפס את המכנה';

/* ── batch 6 (qtypes ea-7-1-c, ea-7-3-b, ea-6-4-c, ea-6-5-b, ea-7-1-a; chapter 6 "הכל יחד") ── */
export const WHOLES = 'מחפשים מספרים שלמים';
/** the smallest common multiple of `dens` is L; v ≠ L typed */
export function lcdMsg(v, dens) {
  if (!Number.isInteger(v) || v < 1) return POS_WHOLE;
  return notMult(v, dens) || `[[${v}]] מתחלק בשני המכנים, אבל יש מספר קטן יותר שמתאים`;
}
/** "x = 4: left 1, right 5" for an equation with x on both sides (the caller makes sure they differ) */
export const sidesMsg = (v, l, r) => `בהצבה של [[x = ${num(v)}]] אגף שמאל שווה [[${valStr(l)}]] ואגף ימין שווה [[${valStr(r)}]]`;
/** a story whose equation has two solutions, one fits and one is rejected: two NAMED rows, in this order */
export const FIT_ROWS = [{ name: 'מתאים לסיפור' }, { name: 'נפסל' }];
export const SIDE_POS = 'אורך של צלע גדול מ-[[0]]';
export const NOT_OUT = 'הפתרון הזה לא נפסל. בדקו אותו בסיפור';
/** fit, out = the two solutions; swapped = why `out` does not fit the story; valueMsg(v) for a number that is no solution */
export function fitBoxes(fit, out, vals, swapped, valueMsg) {
  const vs = plus(vals);
  const res = checkBoxes([fit, out], vs, () => '', ['פתרון שמתאים לסיפור', 'פתרון שנפסל']);
  if (!res.ok) return noStop(res);
  if (res.ok.every(Boolean)) return res;
  const nums = vs.map(readNum), msgs = [];
  const add = (t) => { if (!msgs.includes(t)) msgs.push(t); };
  nums.forEach((v, i) => {
    if (res.ok[i]) return;
    if (!Number.isInteger(v)) add(WHOLES);
    else if (i === 0 && v === out) add(swapped);
    else if (i === 0 && v <= 0) add(SIDE_POS);
    else if (i === 1 && v === fit) { if (nums[0] !== out) add(NOT_OUT); } // both swapped: the line of the first box says it all
    else add(valueMsg(v));
  });
  return { ok: res.ok, msgs };
}

/* ── batch 7 (qtypes ea-4-2-d, ea-4-1-a, ea-4-2-b, ea-4-3-c, ea-5-3-b, ea-5-2-c; chapters 4 and 5) ── */
export const ONE_X_SIGNED = `${ONE_X}, ומספר שלילי כותבים עם מינוס`;
/** x + p in the string EqBox reads: "(x+3)", "(x-2)" */
export const boxLin = (p) => `(x${p < 0 ? '-' : '+'}${Math.abs(p)})`;
/** k(x + p) as math text, never "1(x + 3)": 1 → "(x + 3)"; bare = the brackets may go when k = 1 (alone on a side) */
export const kLin = (k, p, bare = false) => (k === 1 ? (bare ? lin(p) : factor(p)) : `${num(k)}${factor(p)}`);
/** draw again when the answer is the common denominator the student has on the screen (kept on ~a third of such draws) */
export const tooPlain = (r, x, L) => x === L && r() < 0.7;

/* ── batch T1 (2026-12-22): "tap the line with the mistake" (qtypes qs-4-1-c, pp-5-1-b, ix-2-1-c, ea-4-2-a) ──
   A student's solution with ONE wrong line; every later line follows from the one before. The step is the StepRun choice
   step with `lines: true` (../statistics/more-run.jsx). Tests: chainOk in ./more-testkit.mjs. */
export const LINE_TEXT = {
  head: 'לפניכם פתרון של תלמיד. בדיוק באחת השורות יש טעות, והשורות שאחריה ממשיכות ממנה',
  label: '1. איפה הטעות?', ask: 'בדקו כל שורה מול הנתונים ומול השורה שמעליה, ולחצו על השורה שבה הטעות', label2: '2. התשובה הנכונה',
  early: 'השורה הזאת נכונה. הטעות מופיעה אחר כך',
  late: 'השורה הזאת ממשיכה נכון מהשורה שלפניה. הטעות מופיעה קודם',
  same: 'זו התוצאה של הפתרון עם הטעות',
};
/** the lines, in solution order, as options with keys '1', '2', … (a line without [[ ]] is one math piece) */
export const lineOpts = (lines) => lines.map((t, i) => ({ key: String(i + 1), text: t.includes('[[') ? t : `[[${t}]]` }));
/** bad = the number of the wrong line (from 1) → (tapped key) → the message */
export const lineWrong = (bad) => (k) => (Number(k) < bad ? LINE_TEXT.early : LINE_TEXT.late);
/** it = { lines, bad, why }: why = the one mistake in a sentence, without the corrected number (step 2 asks for it) */
export const lineStep = (it) => ({
  kind: 'choice', lines: true, label: LINE_TEXT.label, ask: LINE_TEXT.ask,
  opts: lineOpts(it.lines), right: String(it.bad), why: it.why, wrong: lineWrong(it.bad),
});
/**
 * The deck of such cards (boards #188, #205: "the mistake is always in the same place"): the place of the mistake is
 * drawn evenly for every card, the first one too, and is never the same three times running.
 * lines = { 1: { KIND: weight, … }, 2: … } (the kinds of every line; within a line each kind gets exactly its weight);
 * make(r, kind, key) → card with .sig and .bad; own = { line, card: (key) => card }: Sulaiman's own example, dealt as the
 * first card whose mistake is in that line (so it does not decide where the first mistake is). A card does not come
 * back within 5 cards.
 */
export function lineDeck(r, lines, make, prefix, own = null) {
  const nos = Object.keys(lines).map(Number);
  const kinds = Object.fromEntries(nos.map((k) => [k, bag(r, Object.keys(lines[k]), Object.values(lines[k]))]));
  let mine = own, ahead = own ? own.card('probe').sig : null, n = 0;
  const places = [], sigs = [];
  return () => {
    let line;
    do line = pick(r, nos); while (places.length === 2 && places.every((x) => x === line));
    n += 1;
    let it;
    if (mine && mine.line === line) { it = mine.card(`${prefix}${n}`); mine = null; ahead = null; } else {
      const kind = kinds[line]();
      for (let t = 0; t < 60; t++) { it = make(r, kind, `${prefix}${n}`); if (it.sig !== ahead && !sigs.includes(it.sig)) break; }
    }
    places.push(line); if (places.length > 2) places.shift();
    sigs.push(it.sig); if (sigs.length > 5) sigs.shift();
    return it;
  };
}
/** one deck while the page is open: leaving the tab and coming back goes on with it (the places stay even) */
export const oneDeck = (makeDeck) => { let d = null; return () => d || (d = makeDeck()); };
