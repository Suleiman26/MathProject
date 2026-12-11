/* "ממיינים ומכנסים" (qtypes es-2-2-d) in tab "תרגול נוסף" of chapter "2. כינוס איברים דומים".
   Mixed term cards (x², x and free numbers, each with its own sign) go into three boxes; each box shows
   its live sum; then the student types the collected expression.
   Pure logic, no React. Tests: node --test src/topics/equation-solver/sortCollect.test.mjs

   Families (brief es-2-2-d, proved in scratchpad/build/proof/es-2-2-d.mjs):
     D1  6 cards 2/2/2, only the first exercise: the idea's own 3x, −2, 5x², x, 7, −x² → 4x^2 + 4x + 5
     D2  7 cards (one kind 3), a bare card, one number in two kinds (5x, −5x², 5)
     D3  7 cards (one kind 3), exactly one kind sums to 0 → a two-term answer
     D4  6 cards 3/3, one kind has no cards (its box stays empty) → a two-term answer
     D5  8 cards 3/3/2, two minus cards or more and a negative box sum
   Kinds: Q = L^2, X = L, N = free number. Text convention as in the chapter engine: math inside Hebrew
   text is [[…]]. */
import { makeR, sum, term } from '../new/core.js';

export const KINDS = ['Q', 'X', 'N'];
export const FAMS = ['D1', 'D2', 'D3', 'D4', 'D5'];
export const symOf = (k, L) => (k === 'Q' ? `${L}^2` : k === 'X' ? L : '');
const letterOf = (R) => { const u = R.rand(); return u < 0.6 ? 'x' : u < 0.8 ? 'a' : 'y'; };
const letterCoef = (R) => (R.bool(0.25) ? R.sign() : (R.bool(0.35) ? -1 : 1) * R.int(2, 9));
const numCoef = (R) => (R.bool(0.35) ? -1 : 1) * R.int(2, 12);
const coefOf = (k, R) => (k === 'N' ? numCoef(R) : letterCoef(R));
const SHAPES = {
  D1: () => ({ Q: 2, X: 2, N: 2 }),
  D2: (R) => { const big = R.pick(KINDS); return { Q: 2, X: 2, N: 2, [big]: 3 }; },
  D3: (R) => { const big = R.pick(KINDS); return { Q: 2, X: 2, N: 2, [big]: 3 }; },
  D4: (R) => { const gone = R.rand() < 0.5 ? 'Q' : R.bool() ? 'X' : 'N'; const rest = KINDS.filter((k) => k !== gone); return { [gone]: 0, [rest[0]]: 3, [rest[1]]: 3 }; },
  D5: (R) => { const small = R.pick(KINDS); return { Q: 3, X: 3, N: 3, [small]: 2 }; },
};
/** "never already grouped": some kind's cards are not next to each other */
export function apart(cards) {
  for (const k of KINDS) {
    const at = cards.map((c, i) => (c.k === k ? i : -1)).filter((i) => i >= 0);
    if (at.length > 1 && at[at.length - 1] - at[0] !== at.length - 1) return true;
  }
  return false;
}
/** the card as math text: "3x", "-x^2", "7" */
export const cardText = (c) => term(c.c, c.sym);

/* ── The texts ─────────────────────────────────────────────────────────── */
export const ASK = 'מיינו את הכרטיסים: לחצו על כרטיס, ואחר כך על הקופסה שלו.';
export const TRAY_EMPTY = 'כל הכרטיסים בקופסאות. לחצו על בדיקה.';
export const SORT_OK = 'המיון נכון: בכל קופסה יש רק איברים דומים.';
export const SORT_SHOWN = 'כך ממיינים: כל כרטיס בקופסה של האיברים הדומים לו.';
export const STEP2 = 'עכשיו כתבו את הביטוי המכונס: מה שיצא בכל קופסה הוא איבר אחד בביטוי.';
export const WIN = 'כל הכבוד! מיינתם וכינסתם נכון.';
export const FIN = 'הביטוי נכון.';
/** a box's title: "איברים עם [[x^2]]" / "איברים עם [[x]]" / "מספרים חופשיים" */
export const boxTitle = (k, L) => (k === 'N' ? 'מספרים חופשיים' : `איברים עם [[${symOf(k, L)}]]`);
/** the polite live line after a card moves */
export const saidIn = (c, k, L) => `[[${cardText(c)}]] בקופסה של ${k === 'N' ? 'המספרים החופשיים' : `האיברים עם [[${symOf(k, L)}]]`}.`;
export const saidBack = (c) => `[[${cardText(c)}]] חזר לכרטיסים.`;
/** what a screen reader says for a card: "מינוס 3 x", "x בריבוע", "7" */
export function cardSpeech(c) {
  const a = Math.abs(c.c), minus = c.c < 0 ? 'מינוס ' : '';
  if (!c.sym) return `${minus}${a}`;
  const L = c.sym[0], body = c.sym.endsWith('^2') ? `${L} בריבוע` : L;
  return `${minus}${a === 1 ? '' : a + ' '}${body}`;
}

/* ── Exercises ─────────────────────────────────────────────────────────── */
export function makeSort(fam, R = makeR(), forced) {
  for (let t = 0; t < 20000; t++) {
    const L = forced ? 'x' : letterOf(R);
    const shape = SHAPES[fam](R);
    const zeroKind = fam === 'D3' ? (() => { const u = R.rand(); return u < 0.4 ? 'Q' : u < 0.8 ? 'X' : 'N'; })() : null;
    let cards = [];
    for (const k of KINDS) {
      const n = shape[k];
      const cs = Array.from({ length: n }, () => coefOf(k, R));
      if (k === zeroKind) cs[n - 1] = -cs.slice(0, n - 1).reduce((s, v) => s + v, 0);
      cards.push(...cs.map((c) => ({ k, c, sym: symOf(k, L) })));
    }
    if (forced) cards = forced.map(([c, k]) => ({ k, c, sym: symOf(k, 'x') }));
    if (cards.some((c) => c.c === 0)) continue;
    if (cards.some((c) => (c.k === 'N' ? Math.abs(c.c) > 12 || Math.abs(c.c) < 2 : Math.abs(c.c) > 9))) continue;
    const texts = cards.map(cardText);
    if (new Set(texts).size !== texts.length) continue;                 // no two identical cards
    const S = {};
    for (const k of KINDS) S[k] = cards.filter((c) => c.k === k).reduce((s, c) => s + c.c, 0);
    const present = KINDS.filter((k) => cards.some((c) => c.k === k));
    if (KINDS.some((k) => Math.abs(S[k]) > 15)) continue;
    if (fam !== 'D3' && present.some((k) => S[k] === 0)) continue;
    if (fam === 'D3' && present.filter((k) => S[k] === 0).length !== 1) continue;
    if (!cards.some((c) => c.c < 0)) continue;                           // at least one minus
    if ((fam === 'D1' || fam === 'D2') && !forced && !cards.some((c) => c.k !== 'N' && Math.abs(c.c) === 1)) continue;
    if (fam === 'D2') {                                                  // look-alike: one number in two kinds
      const by = {};
      cards.forEach((c) => { const a = Math.abs(c.c); (by[a] = by[a] || new Set()).add(c.k); });
      if (!Object.values(by).some((s) => s.size >= 2)) continue;
    }
    if (fam === 'D5' && !present.some((k) => S[k] < 0)) continue;
    if (fam === 'D5' && cards.filter((c) => c.c < 0).length < 2) continue;
    let tray = forced ? cards : null;
    if (!tray) { for (let s = 0; s < 200; s++) { const o = R.shuffle(cards); if (apart(o)) { tray = o; break; } } }
    if (!tray) continue;
    const answer = sum([[S.Q, symOf('Q', L)], [S.X, L], [S.N, '']]);
    const ex = {
      fam, L, cards: tray.map((c, i) => ({ ...c, id: i })), S, present, answer,
      zeroKind: fam === 'D3' ? present.find((k) => S[k] === 0) : null,
      gone: KINDS.find((k) => !present.includes(k)) || null,
    };
    ex.steps = steps(ex);
    return ex;
  }
  throw new Error('no ' + fam);
}

export const FIRST = [[3, 'X'], [-2, 'N'], [5, 'Q'], [1, 'X'], [7, 'N'], [-1, 'Q']];   // the idea's own example
const BAG = ['D2', 'D3', 'D4', 'D5', 'D2', 'D5'];
/** D1 first, then shuffled bags; never one family twice in a row (also across bags) */
export function sortDeck(rand = Math.random) {
  const R = makeR(rand);
  const order = ['D1'];
  let i = 0;
  const add = () => {
    for (let k = 0; k < 500; k++) {
      const b = R.shuffle(BAG);
      if (b[0] !== order[order.length - 1] && b.every((f, j) => j === 0 || f !== b[j - 1])) { order.push(...b); return; }
    }
    throw new Error('bag');
  };
  return () => {
    if (i >= order.length) add();
    const f = order[i];
    const ex = i === 0 ? makeSort('D1', R, FIRST) : makeSort(f, R);
    i++;
    return { ...ex, n: i };
  };
}

/* ── A box: its live sum ───────────────────────────────────────────────── */
/** cards placed in one box (placed order) → the result: term of the sum (2+ like cards), '?' (mixed),
    or null (0–1 card) */
export function boxResult(cards) {
  if (cards.length < 2) return null;
  if (!cards.every((c) => c.sym === cards[0].sym)) return '?';
  const tot = cards.reduce((s, c) => s + c.c, 0);
  return tot === 0 ? '0' : term(tot, cards[0].sym);
}
/** the box as one line of math: "5x^2 - x^2 = 4x^2" (null when 0–1 card) */
export function boxLine(cards) {
  const res = boxResult(cards);
  const expr = sum(cards.map((c) => [c.c, c.sym]));
  return { text: cards.length ? expr : '', res };
}

/** step 2's recap: what came out in box k ('0' for a zero box, null for an empty box) */
export function recapOf(ex, k) {
  if (!ex.present.includes(k)) return null;
  return ex.S[k] === 0 ? '0' : term(ex.S[k], symOf(k, ex.L));
}
/** the recap for a screen reader: "התוצאות מהקופסאות: איברים עם x בריבוע: 4 x בריבוע; …" */
export function recapSpeech(ex) {
  const name = (k) => (k === 'N' ? 'מספרים חופשיים' : `איברים עם ${k === 'Q' ? `${ex.L} בריבוע` : ex.L}`);
  const said = (k) => { const r = recapOf(ex, k); return r == null ? 'ריקה' : r === '0' ? '0' : cardSpeech({ c: ex.S[k], sym: symOf(k, ex.L) }); };
  return `התוצאות מהקופסאות: ${KINDS.map((k) => `${name(k)}: ${said(k)}`).join('; ')}`;
}

/* ── Step 1: the sort ──────────────────────────────────────────────────── */
const BOXNAME = (b, L) => `איברים עם [[${b === 'Q' ? `${L}^2` : L}]]`;   // only after ל (never the number box)
export function whyNotHere(card, box, L) {
  const t = cardText(card);
  if (card.k === 'N') return `[[${t}]] הוא מספר חופשי, בלי [[${box === 'Q' ? `${L}^2` : L}]], ולכן הוא לא שייך ל${BOXNAME(box, L)}.`;
  if (box === 'N') return `ב-[[${t}]] יש [[${card.sym}]], ולכן הוא לא מספר חופשי.`;
  if (card.k === 'X') return `[[${t}]] הוא איבר עם [[${L}]], בלי חזקה, ולכן הוא לא שייך ל${BOXNAME('Q', L)}: [[${L}^2]] ו-[[${L}]] אינם איברים דומים.`;
  return `[[${t}]] הוא איבר עם [[${L}^2]], ולכן הוא לא שייך ל${BOXNAME('X', L)}: [[${L}^2]] ו-[[${L}]] אינם איברים דומים.`;
}
/** place[i] = the box of card i ('Q' | 'X' | 'N') or null (in the tray); order[b] = card ids in placed
    order per box (optional: the first wrong card is looked for box by box, in placed order) */
export function checkSort(ex, place, order) {
  const out = place.filter((p) => p == null).length;
  if (out) return { warn: true, msg: out === 1 ? 'נשאר כרטיס אחד בחוץ: שימו אותו בקופסה שלו.' : `נשארו ${out} כרטיסים בחוץ: שימו כל כרטיס בקופסה שלו.` };
  const wrong = [];
  for (const b of KINDS) {
    const ids = order && order[b] ? order[b] : ex.cards.map((c, i) => i).filter((i) => place[i] === b);
    for (const i of ids) if (place[i] === b && ex.cards[i].k !== b) wrong.push(i);
  }
  if (!wrong.length) return { ok: true, msg: SORT_OK };
  const first = wrong[0], more = wrong.length - 1;
  const tail = more === 0 ? '' : more === 1 ? ' יש עוד כרטיס אחד שלא במקומו.' : ` יש עוד ${more} כרטיסים שלא במקומם.`;
  return { ok: false, mark: first, msg: whyNotHere(ex.cards[first], place[first], ex.L) + tail };
}

/* ── Step 2: the reader ────────────────────────────────────────────────── */
// marks, dashes and times signs made plain; spaces and ² are kept here (a space or ² can tell a missing sign)
const clean = (s) => String(s ?? '').replace(/[‎‏‪-‮⁦-⁩]/g, '').replace(/[−–—‒﹣－]/g, '-').replace(/＋/g, '+')
  .replace(/[×·⋅∙*✕]/g, '*').toLowerCase();
export const W = {
  equals: 'כותבים רק את הביטוי, בלי הסימן =',
  letters: (L) => `בביטוי הזה יש רק את האות [[${L}]]`,
  frac: 'כאן כותבים בלי סוגריים ובלי שברים, ורק מספרים שלמים: כל איבר פעם אחת.',
  power: (L) => `כאן יש רק [[${L}^2]], [[${L}]] ומספרים חופשיים, בלי חזקות אחרות.`,
  product: (L) => `אין כאן כפל בין אותיות: [[${L}^2]] כותבים [[${L}]] ואחריו ² או ^2.`,
  after: (d, L) => `אחרי האות לא כותבים מספר: [[${d}${L}]] ולא [[${L}${d}]]. את [[${L}^2]] כותבים [[${L}]] ואחריו ² או ^2.`,
  double: (L) => `יש כאן שני סימנים צמודים. כתבו למשל [[2${L} - 3]] ולא [[2${L}+-3]]`,
  glued: 'חסר סימן + או − בין האיברים.',
  syntax: 'הביטוי לא כתוב נכון. בדקו שלא חסר מספר או אות ליד סימן.',
  zero: (sym) => `את [[${sym ? '0' + sym : '0'}]] לא כותבים: זה אפס.`,
};
/** read(input, L) → { empty } | { zero } (a lone 0) | { warn: text } (a format problem, never a try)
    | { terms: [[coef, sym]] } in typed order */
export function read(input, L) {
  const raw = clean(input).trim();
  if (!raw) return { empty: true };
  if (raw.includes('=')) return { warn: W.equals };
  if (/[()[\]{}\/÷:.,]/.test(raw)) return { warn: W.frac };
  const other = raw.match(/[a-z]/g);
  if (other && other.some((v) => v !== L)) return { warn: W.letters(L) };
  // a space between two terms' pieces ("4x² 4x", "4x 5", "2 2x"): a sign is missing. A digit and then the
  // letter ("4 x") is one term written with a space.
  const gap = /([\da-z²])\s+([\da-z²])/g;
  for (let m; (m = gap.exec(raw));) {
    if (!(/\d/.test(m[1]) && /[a-z]/.test(m[2]))) return { warn: W.glued };
    gap.lastIndex = m.index + 1;
  }
  let s = raw.replace(/\s+/g, '');
  // after the square a new term starts with no sign ("4x²4x", "x^25")
  if (/(²|\^2)(?=[\da-z])/.test(s)) return { warn: W.glued };
  s = s.replace(/²/g, '^2');
  // any power but the letter's ² ("x^3", "5^2", "x²²")
  if (/\^(?!2(?!\d))/.test(s) || new RegExp(`(^|[^${L}])\\^`).test(s) || /\^2\^/.test(s)) return { warn: W.power(L) };
  if (/[^0-9a-z+\-*^]/.test(s)) return { warn: W.syntax };
  if (/^[+-]?0+$/.test(s)) return { zero: true };
  const terms = [];
  let i = 0;
  while (i < s.length) {
    let sign = 1, signs = 0;
    while (s[i] === '+' || s[i] === '-') { if (s[i] === '-') sign = -sign; signs++; i++; }
    if (signs > 1) return { warn: W.double(L) };
    if (!signs && terms.length) return { warn: W.glued };
    let j = i;
    while (j < s.length && /\d/.test(s[j])) j++;
    const digits = s.slice(i, j);
    i = j;
    if (s[i] === '*') { if (!digits) return { warn: W.syntax }; i++; if (s[i] !== L) return { warn: W.syntax }; }
    let sym = '';
    if (s[i] === L) { sym = L; i++; if (s[i] === '^') { sym = `${L}^2`; i += 2; } }
    if (!digits && !sym) return { warn: W.syntax };
    if (sym) {
      if (s[i] === L || s[i] === '*') return { warn: W.product(L) };
      if (/\d/.test(s[i] || '')) {
        let k = i; while (/\d/.test(s[k] || '')) k++;
        return { warn: /[a-z]/.test(s[k] || '') ? W.glued : W.after(s.slice(i, k), L) };
      }
    }
    const c = sign * (digits ? parseInt(digits, 10) : 1);
    if (c === 0) return { warn: W.zero(sym) };
    terms.push([c, sym]);
  }
  return { terms };
}

/* ── Step 2: the check ─────────────────────────────────────────────────── */
const WITH = (k, L) => (k === 'Q' ? `האיבר עם [[${L}^2]]` : k === 'X' ? `האיבר עם [[${L}]]` : 'המספר החופשי');
const BOXOF = (k, L) => (k === 'N' ? 'בקופסה של המספרים החופשיים' : `בקופסה של האיברים עם [[${k === 'Q' ? L + '^2' : L}]]`);
function rightText(L, ks) {
  const parts = ks.map((k) => WITH(k, L));
  if (!parts.length) return '';
  return parts.length === 1 ? `${parts[0]} נכון.` : `${parts.slice(0, -1).join(', ')} ו${parts[parts.length - 1]} נכונים.`;
}
export const T = {
  cards: 'זה עדיין הביטוי מהכרטיסים. כתבו את מה שיצא בכל קופסה.',
  shorter: 'הביטוי שווה, אבל אפשר לקצר אותו עוד: כל סוג איבר פעם אחת.',
  mergeAll: (L) => `[[${L}^2]], [[${L}]] ומספר חופשי אינם איברים דומים: כל קופסה היא איבר נפרד בביטוי.`,
  mergeQX: (L) => `[[${L}^2]] ו-[[${L}]] אינם איברים דומים: הם שני איברים נפרדים בביטוי.`,
  mergeXN: (L) => `[[${L}]] ומספר חופשי אינם איברים דומים: הם שני איברים נפרדים בביטוי.`,
  swap: (L) => `התחלפו [[${L}^2]] ו-[[${L}]]: בדקו מה יצא בכל קופסה.`,
  none: (k, L, why) => `${BOXOF(k, L)} ${why === 'zero' ? 'יצא 0' : 'אין כרטיסים'}, ולכן אין ${k === 'N' ? 'מספר חופשי' : `[[${symOf(k, L)}]]`} בביטוי.`,
  missing: (k, L) => `חסר מה שיצא ${BOXOF(k, L)}.`,
  sign: (k, L) => `בדקו את הסימן של ${WITH(k, L)}: השוו לקופסה שלו.`,
  other: (k, L, right) => `${right ? right + ' ' : ''}השוו את ${WITH(k, L)} למה שיצא בקופסה שלו.`,
  many: 'בדקו כל קופסה לחוד: מה שיצא בה הוא איבר אחד בביטוי.',
};
/** check(input, ex) → { empty } | { format, msg, why? } (a warning, not a try) | { ok } | { ok: false, msg, why }.
    The right answer is checked before any trap. */
export function check(input, ex) {
  const L = ex.L;
  const r = read(input, L);
  if (r.empty) return { empty: true };
  if (r.zero) return { ok: false, msg: T.many, why: 'many' };          // the answer is never 0
  if (r.warn) return { format: true, msg: r.warn };
  const ts = r.terms, sym = { Q: `${L}^2`, X: L, N: '' };
  const got = {}, cnt = {};
  for (const k of KINDS) {
    const mine = ts.filter(([, s]) => s === sym[k]);
    got[k] = mine.reduce((a, [c]) => a + c, 0);
    cnt[k] = mine.length;
  }
  const want = ex.S;
  if (KINDS.every((k) => got[k] === want[k])) {
    if (KINDS.every((k) => cnt[k] <= 1)) return { ok: true };
    const key = (a) => a.map(([c, s]) => c + s).sort().join(',');
    if (key(ts) === key(ex.cards.map((c) => [c.c, c.sym]))) return { format: true, msg: T.cards, why: 'cards' };
    return { format: true, msg: T.shorter, why: 'shorter' };
  }
  const nz = KINDS.filter((k) => got[k] !== 0);
  const all = want.Q + want.X + want.N;
  if (all !== 0 && nz.length === 1 && got[nz[0]] === all && KINDS.filter((k) => want[k] !== 0).length === 3) return { ok: false, msg: T.mergeAll(L), why: 'mergeAll' };
  if (want.Q && want.X && want.Q + want.X !== 0 && got.N === want.N && ((got.Q === want.Q + want.X && got.X === 0) || (got.X === want.Q + want.X && got.Q === 0))) return { ok: false, msg: T.mergeQX(L), why: 'mergeQX' };
  if (want.X && want.N && want.X + want.N !== 0 && got.Q === want.Q && ((got.X === want.X + want.N && got.N === 0) || (got.N === want.X + want.N && got.X === 0))) return { ok: false, msg: T.mergeXN(L), why: 'mergeXN' };
  if (want.Q && want.X && want.Q !== want.X && got.Q === want.X && got.X === want.Q && got.N === want.N) return { ok: false, msg: T.swap(L), why: 'swap' };
  const wrong = KINDS.filter((k) => got[k] !== want[k]);
  if (wrong.length === 1) {
    const k = wrong[0];
    if (want[k] === 0) return { ok: false, msg: T.none(k, L, ex.zeroKind === k ? 'zero' : 'empty'), why: 'none' };
    if (got[k] === 0) return { ok: false, msg: T.missing(k, L), why: 'missing' };
    if (got[k] === -want[k]) return { ok: false, msg: T.sign(k, L), why: 'sign' };
    // the other kinds are called right only when each is typed once (advisor nit)
    return { ok: false, msg: T.other(k, L, rightText(L, KINDS.filter((x) => x !== k && want[x] !== 0 && cnt[x] === 1))), why: 'other' };
  }
  return { ok: false, msg: T.many, why: 'many' };
}

/** typed traps in the checker's order (for the tests); a trap equal to the answer or an earlier one is dropped */
export function traps(ex) {
  const { L, S } = ex;
  const t = (q, x, n) => sum([[q, `${L}^2`], [x, L], [n, '']]);
  const list = [];
  if (S.Q && S.X && S.N && S.Q + S.X + S.N) list.push(['mergeAll', term(S.Q + S.X + S.N, L)]);
  if (S.Q && S.X && S.Q + S.X) list.push(['mergeQX', t(S.Q + S.X, 0, S.N)], ['mergeQX', t(0, S.Q + S.X, S.N)]);
  if (S.X && S.N && S.X + S.N) list.push(['mergeXN', t(S.Q, S.X + S.N, 0)]);
  if (S.Q && S.X && S.Q !== S.X) list.push(['swap', t(S.X, S.Q, S.N)]);
  for (const k of KINDS) {
    const put = (v) => t(k === 'Q' ? v : S.Q, k === 'X' ? v : S.X, k === 'N' ? v : S.N);
    if (S[k] === 0) { list.push(['none', put(ex.cards.filter((c) => c.k === k).reduce((a, c) => a + Math.abs(c.c), 0) || 3)]); continue; }
    list.push(['missing', put(0)], ['sign', put(-S[k])]);
  }
  const seen = new Set([ex.answer]);
  return list.filter(([, s]) => { if (!s || s === '0' || seen.has(s)) return false; seen.add(s); return true; });
}

/* ── The worked solution ───────────────────────────────────────────────── */
const KINDLINE = (k, L) => (k === 'Q' ? `האיברים עם [[${L}^2]]` : k === 'X' ? `האיברים עם [[${L}]]` : 'המספרים החופשיים');
/** one line per present kind (in box order), then the answer */
export function steps(ex) {
  const { L, S } = ex;
  const out = [];
  for (const k of ex.present) {
    const cs = ex.cards.filter((c) => c.k === k);
    const line = `${sum(cs.map((c) => [c.c, c.sym]))} = ${S[k] === 0 ? '0' : term(S[k], symOf(k, L))}`;
    if (S[k] !== 0) out.push(`${KINDLINE(k, L)}: [[${line}]]`);
    else if (k === 'N') out.push(`${KINDLINE(k, L)}: [[${line}]], ולכן אין מספר חופשי בביטוי.`);
    else out.push(`${KINDLINE(k, L)}: [[${line}]], ולכן [[${symOf(k, L)}]] לא נשאר בביטוי.`);
  }
  out.push(`התשובה: [[${ex.answer}]]`);
  return out;
}
