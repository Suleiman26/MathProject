/* "כינוס נכון או לא?" in tab "תרגול נוסף" of chapter "2. כינוס איברים דומים" (qtypes es-2-1-b).
   A card of four finished collections ("3x + 2 = 5x"); for each row the student taps "נכון" or "לא נכון".
   Pure logic, no React. Tests: node --test src/topics/equation-solver/rightOrNot.test.mjs

   Every kind draws its LEFT side the same way for a true and a false row; only the right side differs,
   so no look of a statement tells the verdict (brief es-2-1-b + advisor rules S3 / S4 / S5).
   Kinds: S1p pL + qL · S1m pL − L · S1s −pL + qL / pL − qL · S2 two L-terms and a number ·
   S3 pL − qL + rL · S4 pa + qb ± ra · S5 px² + qx ± rx² · S6 pL + n (only false: nothing to collect).
   Text convention as in the chapter engine: math inside Hebrew text is [[…]]. */
import { makeR, sum, term, num } from '../new/core.js';

export const KINDS = ['S1p', 'S1m', 'S1s', 'S2', 'S3', 'S4', 'S5', 'S6'];
/** S6 (never true) is half as likely as the others */
export const WEIGHT = { S1p: 1, S1m: 1, S1s: 1, S2: 1, S3: 1, S4: 1, S5: 1, S6: 0.5 };
export const LETTERS = ['x', 'a', 'y'];
export const MAX = 18; // every right coefficient is non-zero and at most 18 in size

/** "4 - 1 + 3" from coefficients (the signs as they stand in the statement) */
const csum = (cs) => sum(cs.map((c) => [c, '']));

/* ── the kinds: each returns { L, left, right, good, mis } or null (draw again) ──
   good = the true right side; mis = the mistake a false right side shows (null when true). */
const B = {
  S1p(t, R, o) {
    const L = R.pick(LETTERS);
    const p = R.bool(0.3) ? 1 : R.int(2, 9), q = R.bool(0.3) ? 1 : R.int(2, 9), s = p + q;
    const left = [[p, L], [q, L]], good = [[s, L]];
    if (t) return { L, left, right: good, good, mis: null };
    const canTimes = p >= 2 && q >= 2 && p * q !== s && p * q <= MAX;
    if (o.mis !== 'power' && canTimes && R.bool(0.4)) return { L, left, right: [[p * q, L]], good, mis: 'times' };
    return { L, left, right: [[p === 1 && q === 1 ? 1 : s, `${L}^2`]], good, mis: 'power' };
  },
  S1m(t, R) {
    const L = R.pick(LETTERS), p = R.int(3, 9);
    const left = [[p, L], [-1, L]], good = [[p - 1, L]];
    if (t) return { L, left, right: good, good, mis: null };
    return R.bool() ? { L, left, right: [[p, '']], good, mis: 'cancel' } : { L, left, right: [[p, L]], good, mis: 'zero' };
  },
  S1s(t, R) {
    const L = R.pick(LETTERS);
    let p, q; do { p = R.int(2, 9); q = R.int(2, 9); } while (p === q);
    const left = R.bool() ? [[-p, L], [q, L]] : [[p, L], [-q, L]];
    const s = left[0][0] + left[1][0], good = [[s, L]];
    return { L, left, right: t ? good : [[-s, L]], good, mis: t ? null : 'sign' };
  },
  S2(t, R) {
    const L = R.pick(LETTERS), a1 = R.int(2, 9);
    const a2 = R.bool(0.3) ? -a1 : (R.bool(0.7) ? -1 : 1) * R.pick([1, ...[2, 3, 4, 5, 6, 7, 8, 9].filter((v) => v !== a1)]);
    const n = R.sign() * R.int(2, 9);
    const left = R.bool() ? [[a1, L], [a2, L], [n, '']] : [[a1, L], [n, ''], [a2, L]];
    const A = a1 + a2, good = A === 0 ? [[n, '']] : [[A, L], [n, '']];
    if (t) return { L, left, right: good, good, mis: null, a1, a2, n, A };
    if (a2 < 0 && R.bool(0.7)) return { L, left, right: [[a1 - a2, L], [n, '']], good, mis: 'sign', a1, a2, n, A };
    const s = a1 + a2 + n;
    if (s === 0 || s === A) return null;
    return { L, left, right: [[s, L]], good, mis: 'merge', a1, a2, n, A };
  },
  S3(t, R) {
    // advisor rule 1: p − q − r ≥ 1 for every S3 (true and false), so the right side is always positive
    const L = R.pick(LETTERS), p = R.int(4, 9), q = R.int(1, p - 1), r = R.int(1, 6);
    if (p - q - r < 1) return null;
    const left = [[p, L], [-q, L], [r, L]], good = [[p - q + r, L]];
    return { L, left, right: t ? good : [[p - q - r, L]], good, mis: t ? null : 'sign', p, q, r };
  },
  S4(t, R) {
    const [L, M] = R.pick([['a', 'b'], ['x', 'y']]);
    const p = R.int(2, 9), q = R.bool(0.3) ? 1 : R.int(2, 9), r = (R.bool(0.7) ? -1 : 1) * (R.bool(0.4) ? 1 : R.int(2, 9));
    // |r| ≠ p; advisor rule 2: a minus r stays smaller than p (the collected coefficient stays positive)
    if (Math.abs(r) === p || (r < 0 && -r >= p)) return null;
    const left = [[p, L], [q, M], [r, L]], good = [[p + r, L], [q, M]];
    if (t) return { L, M, left, right: good, good, mis: null, p, q, r };
    if (r < 0 && R.bool(0.7)) return { L, M, left, right: [[p - r, L], [q, M]], good, mis: 'sign', p, q, r };
    return { L, M, left, right: [[p + q + r, L + M]], good, mis: 'letters', p, q, r };
  },
  S5(t, R) {
    const L = 'x', X2 = 'x^2';
    const p = R.int(2, 9), q = R.sign() * (R.bool(0.3) ? 1 : R.int(2, 9)), r = (R.bool(0.7) ? -1 : 1) * (R.bool(0.4) ? 1 : R.int(2, 9));
    if (Math.abs(r) === p || (r < 0 && -r >= p)) return null;
    const left = [[p, X2], [q, L], [r, X2]], good = [[p + r, X2], [q, L]];
    if (t) return { L, left, right: good, good, mis: null, p, q, r };
    if (r < 0 && R.bool(0.7)) return { L, left, right: [[p - r, X2], [q, L]], good, mis: 'sign', p, q, r };
    const s = p + q + r;
    if (s === 0) return null;
    return { L, left, right: [[s, 'x^3']], good, mis: 'pow', p, q, r };
  },
  S6(t, R) {
    if (t) return null;
    const L = R.pick(LETTERS), p = R.int(2, 9), n = R.int(2, 9);
    const left = R.bool() ? [[p, L], [n, '']] : [[n, ''], [p, L]];
    return { L, left, right: [[p + n, L]], good: left, mis: 'merge2', p, n };
  },
};

/* ── the two lines a row can show ──
   why: under the row when the student was wrong (fb err); fix: a quiet line when a FALSE row was judged right */
function texts(kind, d) {
  const { L, left, good, mis } = d;
  const P = sum(good), Lt = sum(left);
  const cs = left.map(([c]) => c), tot = cs.reduce((s, c) => s + c, 0);
  const fix = kind === 'S6' ? `אי אפשר לכנס את [[${Lt}]]: אין בו איברים דומים.` : `הכינוס הנכון: [[${P}]]`;
  let why;
  switch (kind) {
    case 'S1p': {
      const [p, q] = cs, s = p + q;
      if (!mis) {
        why = p === 1 || q === 1
          ? `זה נכון: [[${L}]] לבדו הוא [[1${L}]], ו-[[${csum(cs)} = ${s}]].`
          : `זה נכון: מחברים את המקדמים, [[${csum(cs)} = ${s}]], והאות [[${L}]] נשארת.`;
      } else if (mis === 'times') {
        why = `זה לא נכון: בכינוס מחברים את המקדמים, לא כופלים אותם: [[${csum(cs)} = ${s}]], ולכן [[${term(s, L)}]].`;
      } else {
        why = p === 1 && q === 1
          ? `זה לא נכון: בחיבור לא נוצרת חזקה. [[${Lt}]] הם 2 פעמים [[${L}]], כלומר [[2${L}]]. [[${L}^2]] זה [[${L} * ${L}]].`
          : `זה לא נכון: בחיבור לא נוצרת חזקה. [[${Lt}]] הם ${s} פעמים [[${L}]], כלומר [[${term(s, L)}]].`;
      }
      break;
    }
    case 'S1m': {
      const p = cs[0];
      if (!mis) why = `זה נכון: [[${L}]] לבדו הוא [[1${L}]], ו-[[${p} - 1 = ${p - 1}]].`;
      else if (mis === 'cancel') why = `זה לא נכון: [[${L}]] לא נעלם. [[${L}]] לבדו הוא [[1${L}]], ולכן [[${Lt} = ${P}]].`;
      else why = `זה לא נכון: [[${L}]] לבדו הוא [[1${L}]], לא 0. לכן [[${Lt} = ${P}]].`;
      break;
    }
    case 'S1s':
      why = !mis
        ? `זה נכון: מחברים את המקדמים, [[${csum(cs)} = ${num(tot)}]], והאות [[${L}]] נשארת.`
        : `זה לא נכון: [[${csum(cs)} = ${num(tot)}]], ולכן התוצאה [[${P}]].`;
      break;
    case 'S2': {
      const { a1, a2, n, A } = d;
      if (!mis) {
        why = A === 0
          ? `זה נכון: [[${sum([[a1, L], [a2, L]])} = 0]], ולכן נשאר רק המספר החופשי [[${num(n)}]].`
          : `זה נכון: [[${sum([[a1, L], [a2, L]])} = ${term(A, L)}]], והמספר החופשי [[${num(n)}]] נשאר לבד.`;
      } else if (mis === 'sign') {
        why = `זה לא נכון: המינוס שלפני [[${term(-a2, L)}]] שייך לו. הכינוס הנכון: [[${P}]].`;
      } else {
        why = `זה לא נכון: [[${num(n)}]] הוא מספר חופשי, בלי [[${L}]], ולכן הוא לא מתחבר לאיברים עם [[${L}]]. הכינוס הנכון: [[${P}]].`;
      }
      break;
    }
    case 'S3':
      why = !mis
        ? `זה נכון: הסימן שלפני כל איבר שייך לו, [[${csum(cs)} = ${tot}]].`
        : `זה לא נכון: הסימן שלפני כל איבר שייך לו: [[${csum(cs)} = ${tot}]], ולכן התוצאה [[${P}]].`;
      break;
    case 'S4':
    case 'S5': {
      const { p, q, r } = d;
      const A = kind === 'S4' ? L : 'x^2', Bs = kind === 'S4' ? d.M : 'x';
      if (!mis) why = `זה נכון: [[${sum([[p, A], [r, A]])} = ${term(p + r, A)}]], ו-[[${term(q, Bs)}]] נשאר לבד, כי [[${A}]] ו-[[${Bs}]] אינם איברים דומים.`;
      else if (mis === 'sign') why = `זה לא נכון: המינוס שלפני [[${term(-r, A)}]] שייך לו. הכינוס הנכון: [[${P}]].`;
      else if (mis === 'letters') why = `זה לא נכון: [[${A}]] ו-[[${Bs}]] אינם איברים דומים, ולכן לא מחברים אותם. הכינוס הנכון: [[${P}]].`;
      else why = `זה לא נכון: [[x^2]] ו-[[x]] אינם איברים דומים (החזקה שונה), ולכן לא מחברים אותם. הכינוס הנכון: [[${P}]].`;
      break;
    }
    case 'S6':
      why = `זה לא נכון: [[${term(d.p, L)}]] ו-[[${d.n}]] אינם איברים דומים, ולכן אי אפשר לחבר אותם. הביטוי [[${Lt}]] נשאר כמו שהוא.`;
      break;
    default: why = '';
  }
  return { why, fix };
}

/** One row of kind `kind`, true or false. o.mis = 'power' forces S1p's power mistake (first card);
    o.not = statement texts that may not come back (this card and the last ones). */
export function makeRow(kind, truth, R = makeR(), o = {}) {
  const not = o.not || [];
  for (let k = 0; k < 2000; k++) {
    const d = B[kind](truth, R, o);
    if (!d) continue;
    if (!d.right.every(([c]) => c !== 0 && Math.abs(c) <= MAX)) continue;
    const text = `${sum(d.left)} = ${sum(d.right)}`;
    if (not.includes(text)) continue;
    return { kind, truth, mis: d.mis, L: d.L, left: d.left, right: d.right, good: d.good, text, ...texts(kind, d) };
  }
  throw new Error(`no row for ${kind} ${truth}`);
}

/** 4 different kinds, S6 half as likely */
function pickKinds(R) {
  const out = [];
  while (out.length < 4) {
    let u = R.rand() * KINDS.reduce((s, k) => s + (out.includes(k) ? 0 : WEIGHT[k]), 0);
    for (const k of KINDS) {
      if (out.includes(k)) continue;
      u -= WEIGHT[k];
      if (u <= 0) { out.push(k); break; }
    }
    if (u > 0) out.push(KINDS.filter((k) => !out.includes(k)).pop()); // float rounding at the very end
  }
  return out;
}

/** One card: 4 rows of 4 different kinds; 1 / 2 / 3 true rows (25 / 50 / 25%); S6 always false. */
export function makeCard(R = makeR(), recent = []) {
  const kinds = pickKinds(R);
  const u = R.rand();
  const canTrue = kinds.filter((x) => x !== 'S6');
  const k = Math.min(u < 0.25 ? 1 : u < 0.75 ? 2 : 3, canTrue.length);
  const trues = new Set(R.shuffle(canTrue).slice(0, k));
  const not = [...recent];
  return R.shuffle(kinds).map((kd) => { const row = makeRow(kd, trues.has(kd), R, { not }); not.push(row.text); return row; });
}

/** The first card holds the idea's three mistakes: S6 (false), S1m (true), S1p (false, a power), S3 (either). */
export function firstCard(R = makeR()) {
  const not = [];
  const plan = [['S6', false, {}], ['S1m', true, {}], ['S1p', false, { mis: 'power' }], ['S3', R.bool(), {}]];
  return R.shuffle(plan).map(([kd, t, o]) => { const row = makeRow(kd, t, R, { ...o, not }); not.push(row.text); return row; });
}

/** The cards in order: the first card, then random ones; no statement comes back within 3 cards. */
export function cardDeck(rand = Math.random) {
  const R = makeR(rand);
  const last = []; // the statements of the last 3 cards
  let n = 0;
  return () => {
    const card = n++ === 0 ? firstCard(R) : makeCard(R, last.flat());
    last.push(card.map((r) => r.text));
    if (last.length > 3) last.shift();
    return card;
  };
}

/** A long statement gets a smaller size (as CheckTab's note); + − = and the power marks count as width. */
export function sizeClass(text) {
  const w = text.replace(/\^\d/g, '').length;
  return w > 26 ? ' is-xlong' : w > 20 ? ' is-long' : '';
}

/** The line under a card that was not all right (k = rows judged right, 0–3). */
export function endText(k) {
  if (k === 0) return 'הפעם לא צדקתם באף שורה. קראו את ההסברים בשורות האדומות.';
  if (k === 3) return 'צדקתם ב-3 מתוך 4. קראו את ההסבר בשורה האדומה.';
  if (k === 1) return 'צדקתם בשורה אחת מתוך 4. קראו את ההסברים בשורות האדומות.';
  return `צדקתם ב-${k} מתוך 4. קראו את ההסברים בשורות האדומות.`;
}
export const WIN_TEXT = 'כל הכבוד! צדקתם בכל ארבע השורות.';
export const ASK = 'האם הכינוס נכון? בחרו בכל שורה.';
