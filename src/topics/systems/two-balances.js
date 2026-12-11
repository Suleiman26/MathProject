/* "שני מאזניים" (qtypes sy-1-2-d): two balanced scales with two kinds of fruit. Pan ב holds both kinds; pan א holds
   everything that is on ב plus k more of ONE kind. The student takes what is on ב out of א (and the same weight
   off the other pan), so the picture IS "subtracting the equations": k fruits of one kind are left, and their
   weight is the difference of the two weights.
   Pure logic (no React), tested by ./two-balances.test.mjs. Screen: ./Balances.jsx.

   Cards (every rule proved in the brief's proof script, and again by the test):
     A pair of fruits (PAIRS); the pair's first fruit is x, the second y. Weights: multiples of 10 inside the
     fruit's range, never closer than 20 g. The fruit that is left (L) is first or second, 50/50; the other is O.
     Pan ב: bL ∈ 1…3 of L and bO ∈ 1…3 of O. Pan א = pan ב + k more of L; k from a shuffled bag of 10
     (1 ×5, 2 ×3, 3 ×2). Fruits on א ≤ 6, on ב ≤ 5; total of א ≤ 990 g (no thousands separator anywhere).
     Pairs in shuffled cycles of 3, never the same pair twice in a row; no identical card within 10.
   Rich text: Hebrew with [[math]] inside (src/topics/new/rich.jsx). */
import { makeR, sum, term, num } from '../new/core.js';

/* one: singular, many: plural, g: gender of the singular (אחד / אחת, שוקל / שוקלת); weights in grams, step 10 */
export const PAIRS = [
  { id: 'apple-banana', f: [
    { img: 'apple', one: 'תפוח', many: 'תפוחים', g: 'm', lo: 150, hi: 250 },
    { img: 'banana', one: 'בננה', many: 'בננות', g: 'f', lo: 110, hi: 200 }] },
  { id: 'orange-pear', f: [
    { img: 'orange', one: 'תפוז', many: 'תפוזים', g: 'm', lo: 160, hi: 260 },
    { img: 'pear', one: 'אגס', many: 'אגסים', g: 'm', lo: 140, hi: 220 }] },
  { id: 'peach-lemon', f: [
    { img: 'peach', one: 'אפרסק', many: 'אפרסקים', g: 'm', lo: 130, hi: 200 },
    { img: 'lemon', one: 'לימון', many: 'לימונים', g: 'm', lo: 80, hi: 130 }] },
];
export const KBAG = [1, 1, 1, 1, 1, 2, 2, 2, 3, 3];
export const W_MAX = 990;
export const VARS = ['x', 'y'];
export const NUM_MSG = 'כתבו כאן מספר שלם של גרמים.';
const CAP = 5000;

/* ── words ───────────────────────────────────────────────────────────────── */
/** "תפוח אחד", "בננה אחת", "2 בננות" */
export const cnt = (f, n) => (n === 1 ? `${f.one} ${f.g === 'f' ? 'אחת' : 'אחד'}` : `${n} ${f.many}`);
/** "and" in front of a word: "ובננה אחת", "ו-2 בננות" */
export const and = (w) => (/^\d/.test(w) ? `ו-${w}` : `ו${w}`);
/** שוקל / שוקלת / שוקלים / שוקלות */
export const weighs = (f, n) => (n === 1 ? (f.g === 'f' ? 'שוקלת' : 'שוקל') : (f.g === 'f' ? 'שוקלות' : 'שוקלים'));
/** נשאר / נשארה / נשארו */
export const stays = (f, n) => (n === 1 ? (f.g === 'f' ? 'נשארה' : 'נשאר') : 'נשארו');
/** The two kinds on a pan, in the pair's order: "תפוח אחד ובננה אחת", "2 תפוחים ו-2 בננות". */
export const both = (P, c) => `${cnt(P.f[0], c[0])} ${and(cnt(P.f[1], c[1]))}`;

/* ── the cards ───────────────────────────────────────────────────────────── */
export const pairOf = (c) => PAIRS.find((p) => p.id === c.pair);
/** The pan as an equation: "2x + y = 700". */
export const eqStr = (cntP, W) => `${sum([[cntP[0], 'x'], [cntP[1], 'y']])} = ${num(W)}`;
export const lhs = (cntP) => sum([[cntP[0], 'x'], [cntP[1], 'y']]);

/** One card. k = fruits left on א after taking ב out, li = which fruit is left (0 = x, 1 = y). */
export function make(pair, k, li, R) {
  const [F0, F1] = pair.f;
  for (let t = 0; t < CAP; t++) {
    const w = [R.int(F0.lo / 10, F0.hi / 10) * 10, R.int(F1.lo / 10, F1.hi / 10) * 10];
    if (Math.abs(w[0] - w[1]) < 20) continue;
    const bL = R.int(1, 3), bO = R.int(1, 3);
    const aL = bL + k, aO = bO;
    if (aL + aO > 6 || bL + bO > 5) continue;
    const L = li, O = 1 - li;
    const cntA = [0, 0], cntB = [0, 0];
    cntA[L] = aL; cntA[O] = aO; cntB[L] = bL; cntB[O] = bO;
    const WA = cntA[0] * w[0] + cntA[1] * w[1], WB = cntB[0] * w[0] + cntB[1] * w[1];
    if (WA > W_MAX) continue;
    return { pair: pair.id, k, L, O, w, cntA, cntB, WA, WB, left: WA - WB, key: `${pair.id}:${cntA}:${cntB}:${w}` };
  }
  throw new Error('two-balances: no card');
}

/** A deck: k from bags of 10, pairs in shuffled cycles of 3 (never the same twice in a row), no card twice in 10. */
export function makeDeck(rand = Math.random) {
  const R = makeR(rand);
  let kbag = [], pbag = [], lastPair = null;
  const recent = [];
  return function next() {
    if (!kbag.length) kbag = R.shuffle(KBAG);
    if (!pbag.length) {
      do { pbag = R.shuffle([0, 1, 2]); } while (pbag[pbag.length - 1] === lastPair);
    }
    const k = kbag.pop(), pi = pbag.pop();
    lastPair = pi;
    let c;
    for (let t = 0; t < 50; t++) {
      c = make(PAIRS[pi], k, R.int(0, 1), R);
      if (!recent.includes(c.key)) break;
    }
    recent.push(c.key); if (recent.length > 10) recent.shift();
    return c;
  };
}

/* ── step 1: taking out ──────────────────────────────────────────────────── */
export function doLine(c) {
  return `הוציאו ממאזניים א בדיוק את מה שיש במאזניים ב: ${both(pairOf(c), c.cntB)}. לוחצים על פרי, או גוררים אותו אל המגש.`;
}
export function weightLine(c) {
  return `מאזניים א נוטים: מכף הפירות הוצאנו את מה שיש במאזניים ב, וזה שוקל [[${c.WB}]] גרם. כדי לאזן, מוציאים [[${c.WB}]] גרם גם מהכף השנייה: לחצו על המשקולת של מאזניים א.`;
}
/** A fruit of kind j when the tray already holds all of that kind. */
export function fullMsg(c, j) {
  return `במאזניים ב יש רק ${cnt(pairOf(c).f[j], c.cntB[j])}. מוציאים בדיוק את מה שיש שם.`;
}
export const WHY = 'הוצאנו את אותו משקל משתי הכפות, ולכן המאזניים שוב מאוזנים. על המגש יש עכשיו בדיוק מה שיש במאזניים ב.';
/** The line under א's equation once the same weight is off both pans: "(2x + y) - (x + y) = 700 - 450". */
export const subLine = (c) => `(${lhs(c.cntA)}) - (${lhs(c.cntB)}) = ${c.WA} - ${c.WB}`;
/** What is left on א, as an equation: "x = 250", "3x = 510". */
export const leftEq = (c) => `${term(c.k, VARS[c.L])} = ${c.left}`;
/** The figure's description for a screen reader. */
export function ariaPan(name, P, cntP, W, level) {
  return `${name}: ${both(P, cntP)} בכף אחת, ומשקולת של ${W} גרם בכף השנייה. המאזניים ${level ? 'מאוזנים' : 'נוטים'}.`;
}
/** The legend: [[x]] … apple, [[y]] … banana (two parts, each shown with its fruit's picture). */
export function legend(c) {
  const P = pairOf(c);
  return [`[[x]] הוא המשקל של ${cnt(P.f[0], 1)},`, `ו-[[y]] הוא המשקל של ${cnt(P.f[1], 1)}, בגרמים.`];
}

/* ── reading a box ───────────────────────────────────────────────────────── */
export function readNum(v) {
  const t = String(v == null ? '' : v)
    .replace(/[‎‏‪-‮⁦-⁩]/g, '')
    .replace(/[−–—]/g, '-')
    .replace(/\s+/g, '')
    .replace(',', '.');
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(t)) return null;
  const n = Number(t);
  return Number.isFinite(n) ? (Object.is(n, -0) ? 0 : n) : null;
}
const whole = (n) => n !== null && Number.isInteger(n);

/* ── step 2: how much is left? ───────────────────────────────────────────── */
export function ask2(c) {
  const fL = pairOf(c).f[c.L];
  return `בכף אחת ${stays(fL, c.k)} ${cnt(fL, c.k)}, ובכף השנייה [[${c.WA} - ${c.WB}]] גרם. כמה גרם זה?`;
}
/**
 * → { empty: true } | { warn: true, msg } | { ok: true } | { ok: false, kind, msg }
 * Right first, then: added, the whole of א, the whole of ב, one fruit only (k ≥ 2), generic.
 */
export function check2(c, v) {
  if (!String(v == null ? '' : v).trim()) return { empty: true };
  const n = readNum(v);
  if (!whole(n)) return { warn: true, msg: NUM_MSG };
  if (n === c.left) return { ok: true };
  const fL = pairOf(c).f[c.L];
  if (n === c.WA + c.WB) return { ok: false, kind: 'added', msg: `הוצאנו מהמאזניים, ולכן גם את המשקל מורידים: [[${c.WA} - ${c.WB}]], ולא [[${c.WA} + ${c.WB}]].` };
  if (n === c.WA) return { ok: false, kind: 'whole-A', msg: `[[${c.WA}]] גרם היו בכף לפני שהוצאנו. כמה נשאר אחרי שמוציאים [[${c.WB}]] גרם?` };
  if (n === c.WB) return { ok: false, kind: 'whole-B', msg: `[[${c.WB}]] גרם הם מה שהוצאנו. כמה נשאר מתוך [[${c.WA}]] גרם?` };
  if (c.k >= 2 && n === c.w[c.L]) return { ok: false, kind: 'one-fruit', msg: `זה המשקל של ${cnt(fL, 1)}, אבל ${stays(fL, c.k)} ${cnt(fL, c.k)}. כמה גרם נשארו בכף השנייה?` };
  return { ok: false, kind: 'gen', msg: `בדקו את החיסור: [[${c.WA} - ${c.WB}]].` };
}

/* ── step 3: one of each ─────────────────────────────────────────────────── */
/** k = 1: the weight of the fruit that is left is the answer of step 2 (shown, locked). */
export const prefilled = (c) => c.k === 1;
/**
 * v = [x box, y box] as typed. → { empty } | { warn, at, msg } | { ok } | { ok: false, kind, msg, lock: [bool, bool] }
 * Right first, then: swap, left fruit right (it locks: other not divided / only one of L taken off / generic),
 * left fruit typed as the whole left weight, other fruit right (it locks), fits one balance only, generic.
 */
export function check3(c, v) {
  const P = pairOf(c), fL = P.f[c.L], fO = P.f[c.O];
  const raw = [0, 1].map((j) => String(v[j] == null ? '' : v[j]).trim());
  if (!raw[0] && !raw[1]) return { empty: true };
  const miss = raw.findIndex((s) => !s);
  // k = 1: the other box is filled in for them, so the only open box is not "also" (no "גם")
  if (miss >= 0) return { warn: true, at: miss, msg: `כתבו ${prefilled(c) ? '' : 'גם '}את המשקל של ${cnt(P.f[miss], 1)}.` };
  const n = raw.map(readNum);
  const bad = n.findIndex((x) => !whole(x));
  if (bad >= 0) return { warn: true, at: bad, msg: NUM_MSG };
  const [x0, y0] = c.w, wL = c.w[c.L], wO = c.w[c.O];
  const bL = c.cntB[c.L], bO = c.cntB[c.O];
  const lock = [false, false];
  if (n[0] === x0 && n[1] === y0) return { ok: true };
  if (n[0] === y0 && n[1] === x0) return { ok: false, kind: 'swap', lock, msg: `המשקלים נכונים, אבל התחלפו ביניהם: מה ${weighs(P.f[0], 1)} ${cnt(P.f[0], 1)} ומה ${weighs(P.f[1], 1)} ${cnt(P.f[1], 1)}?` };
  const vL = VARS[c.L], vO = VARS[c.O];
  if (n[c.L] === wL) {
    lock[c.L] = true;
    const known = `${cnt(fL, 1)} ${weighs(fL, 1)} [[${wL}]] גרם${prefilled(c) ? '.' : ', נכון.'}`;
    if (bO >= 2 && n[c.O] === bO * wO) return { ok: false, kind: 'O-not-divided', lock, msg: `${known} אבל [[${bO * wO}]] גרם הם המשקל של ${cnt(fO, bO)} יחד. כמה ${weighs(fO, 1)} ${cnt(fO, 1)}?` };
    if (bL >= 2 && n[c.O] * bO === c.WB - wL) return { ok: false, kind: 'O-one-L-only', lock, msg: `${known} במאזניים ב יש ${cnt(fL, bL)}, ולכן מורידים [[${bL} * ${wL} = ${bL * wL}]] גרם, ולא [[${wL}]].` };
    return { ok: false, kind: 'lock-L', lock, msg: `${known} עכשיו הציבו [[${vL} = ${wL}]] במשוואה של מאזניים ב, [[${eqStr(c.cntB, c.WB)}]], ומצאו את [[${vO}]].` };
  }
  if (c.k >= 2 && n[c.L] === c.left) {
    if (n[c.O] === wO) lock[c.O] = true;
    return { ok: false, kind: 'L-not-divided', lock, msg: `[[${c.left}]] גרם הם המשקל של ${cnt(fL, c.k)} יחד. כמה ${weighs(fL, 1)} ${cnt(fL, 1)}?` };
  }
  const found = c.k === 1 ? `${cnt(fL, 1)} ${weighs(fL, 1)} [[${c.left}]] גרם` : `${cnt(fL, c.k)} ${weighs(fL, c.k)} [[${c.left}]] גרם`;
  if (n[c.O] === wO) {
    lock[c.O] = true;
    return { ok: false, kind: 'lock-O', lock, msg: `${cnt(fO, 1)} ${weighs(fO, 1)} [[${wO}]] גרם, נכון. את המשקל של ${cnt(fL, 1)} מוצאים משלב 2: ${found}.` };
  }
  const fitsA = c.cntA[0] * n[0] + c.cntA[1] * n[1] === c.WA, fitsB = c.cntB[0] * n[0] + c.cntB[1] * n[1] === c.WB;
  if (fitsA !== fitsB) return { ok: false, kind: fitsA ? 'only-A' : 'only-B', lock, msg: `המשקלים שכתבתם מתאימים רק למאזניים ${fitsA ? 'א' : 'ב'}. המשקלים הנכונים מתאימים לשני המאזניים.` };
  const msg = c.k === 1
    ? `בדקו שוב: בשלב 2 מצאנו ש${found}. מציבים ${fL.g === 'f' ? 'אותה' : 'אותו'} במשוואה של מאזניים ב ומוצאים את המשקל של ${cnt(fO, 1)}.`
    : `בדקו שוב: בשלב 2 מצאנו ש-${found}. מזה מוצאים ${cnt(fL, 1)}, ואז מציבים במשוואה של מאזניים ב.`;
  return { ok: false, kind: 'gen', lock, msg };
}

/* ── the end ─────────────────────────────────────────────────────────────── */
export function answer(c) {
  const P = pairOf(c);
  return `${cnt(P.f[0], 1)} ${weighs(P.f[0], 1)} [[${c.w[0]}]] גרם, ${and(cnt(P.f[1], 1))} ${weighs(P.f[1], 1)} [[${c.w[1]}]] גרם.`;
}
export function link(c) {
  const vO = VARS[c.O], b = c.cntB[c.O];
  return `זו השוואת מקדמים: המקדמים של [[${vO}]] שווים ([[${b}]] ו-[[${b}]]), ולכן מחסרים משוואה ממשוואה: [[${subLine(c)}]], ונשאר [[${leftEq(c)}]].`;
}
export function steps(c) {
  const P = pairOf(c), vL = VARS[c.L], vO = VARS[c.O], wL = c.w[c.L], wO = c.w[c.O];
  const bL = c.cntB[c.L], bO = c.cntB[c.O];
  const s2 = c.k === 1
    ? `המקדמים של [[${vO}]] שווים, לכן מחסרים את המשוואות: [[${vL} = ${c.left}]]`
    : `המקדמים של [[${vO}]] שווים, לכן מחסרים את המשוואות: [[${leftEq(c)}]], ולכן [[${vL} = ${wL}]]`;
  const known = bL * wL, oTerm = term(bO, vO);
  const sub = c.L === 0 ? `${known} + ${oTerm} = ${c.WB}` : `${oTerm} + ${known} = ${c.WB}`;
  const s3 = bO === 1
    ? `מציבים במשוואה השנייה: [[${sub}]], ולכן [[${vO} = ${wO}]]`
    : `מציבים במשוואה השנייה: [[${sub}]], ולכן [[${oTerm} = ${bO * wO}]] ו-[[${vO} = ${wO}]]`;
  return [
    `נסמן: [[x]] הוא המשקל של ${cnt(P.f[0], 1)} ו-[[y]] הוא המשקל של ${cnt(P.f[1], 1)} (בגרמים). המערכת: [[${eqStr(c.cntA, c.WA)}]] וגם [[${eqStr(c.cntB, c.WB)}]]`,
    s2,
    s3,
    `תשובה: ${cnt(P.f[0], 1)} ${weighs(P.f[0], 1)} ${c.w[0]} גרם, ${and(cnt(P.f[1], 1))} ${weighs(P.f[1], 1)} ${c.w[1]} גרם.`,
  ];
}

/* ── the pile on a pan (drawing units, viewBox 300 wide) ─────────────────── */
/* each picture: [size factor, bottom of the fruit in the 192px picture, half its visible width / picture width] */
export const LOOK = {
  apple: [1, 0.938, 0.406], banana: [1.32, 0.729, 0.44], orange: [1, 0.938, 0.43],
  pear: [1, 0.938, 0.312], peach: [1, 0.927, 0.44], lemon: [1.06, 0.807, 0.44],
};
export const FRUIT = 39;          // a fruit picture: 39 units of 300
export const DISH = 56;           // fruit stay inside cx ± 56 (the rim is ± 60)
/**
 * Fruit on a pan: rows of 3 / 2 / 1 from the bottom, each row 25 units higher and half a fruit in.
 * imgs = the pictures in order (bottom row first). → [{ x, y }] (centre x, bottom y), every fruit inside the dish.
 */
export function pile(imgs, cx, base) {
  const rows = []; let n = imgs.length;
  for (const cap of [3, 2, 1]) { const t = Math.min(cap, n); if (t) rows.push(t); n -= t; }
  const out = []; let i = 0;
  rows.forEach((count, r) => {
    for (let j = 0; j < count; j++) {
      const L = LOOK[imgs[i]], hw = FRUIT * L[0] * L[2];
      let x = cx + (j - (count - 1) / 2) * FRUIT;
      x = Math.min(cx + DISH - hw, Math.max(cx - DISH + hw, x));
      out.push({ x, y: base - r * 25 });
      i++;
    }
  });
  return out;
}
