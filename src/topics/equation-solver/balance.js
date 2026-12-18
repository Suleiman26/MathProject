/* "מאזניים חיים" (qtypes es-4-2-d) in tab "תרגול נוסף" of chapter "4. פתרון משוואות".
   ax + b = cx + d as a balance: a bags and b weights on the left pan, c bags and d weights on the right. A bag weighs
   x kg (2…7), a weight 1 kg. Step 1: take things off the pans until the bags are alone on one pan and the weights
   alone on the other, with the beam level. Step 2: type what one bag weighs.
   k = a − c is 2 or 3 (a lone bag would give x away before step 2), c 0…2, a ≤ 4, b 0…5, d = kx + b ≤ 12, at least 2 things to take off. The pan with more bags is
   the left one about half of the time. Math inside Hebrew is [[…]].
   Pure logic, no React. Tests: node --test src/topics/equation-solver/balance.test.mjs
   Component: ./BalanceTab.jsx. Brief: design/qtypes-build/_night-build/brief-es-4-2-d.md. */
import { makeR, num } from '../new/core.js';

export const TAG = 'מאזניים חיים';
export const ASK = 'כל השקיות באותו משקל, וכל משקולת שוקלת [[1]] ק״ג. כדי להוריד שקית או משקולת, לחצו עליה או גררו אותה.';
/** under the balance while working and level (the tipped hint takes its place) */
export const GOAL = 'המטרה: שקיות בכף אחת, משקולות בכף השנייה, והמאזניים מאוזנים';
export const LABELS = { 1: 'מורידים מהמאזניים', 2: 'כמה שוקלת שקית אחת?' };
export const MAXB = 4;
export const MAXW = 12;

/** one pan as math: "3x + 2", "2x", "6", "0" */
export function side(b, w) {
  const t = [];
  if (b) t.push(b === 1 ? 'x' : `${b}x`);
  if (w) t.push(String(w));
  return t.length ? t.join(' + ') : '0';
}
/** what came off one pan, as math */
const off = (b, w) => side(b, w);
/** a count in words: אף שקית / שקית אחת / שתי שקיות / [[n]] שקיות */
const many = (n, one, pl) => (n === 0 ? `אף ${one}` : n === 1 ? `${one} אחת` : n === 2 ? `שתי ${pl}` : `[[${n}]] ${pl}`);

/** the card: L / R = { b, w } at the start, x = a bag's weight */
export function make(rand = Math.random, want = {}) {
  const r = makeR(rand);
  for (let t = 0; t < 400; t++) {
    const x = want.x ?? r.int(2, 7);
    const k = want.k ?? r.pick([2, 2, 3]);
    const c = want.c ?? (r.bool(0.15) ? 0 : r.int(1, 2));
    const a = c + k;
    const b = want.b ?? (r.bool(0.1) ? 0 : r.int(1, 5));
    const d = k * x + b;
    if (a > MAXB || d > MAXW || c + b < 2) continue;
    const heavyLeft = want.left ?? r.bool(0.5);
    const H = { b: a, w: b }, S = { b: c, w: d };
    return card(heavyLeft ? H : S, heavyLeft ? S : H, x);
  }
  return card({ b: 3, w: 2 }, { b: 1, w: 8 }, 3);
}

function card(L, R, x) {
  const heavy = L.b > R.b ? 'L' : 'R';
  const H = heavy === 'L' ? L : R, S = heavy === 'L' ? R : L;
  const k = H.b - S.b, m = S.w - H.w;
  return {
    L: { ...L }, R: { ...R }, x, k, m, heavy,
    eq: `${side(L.b, L.w)} = ${side(R.b, R.w)}`,
    key: `${L.b},${L.w}|${R.b},${R.w}`,
  };
}

/** the idea's own example first, then random cards; no card twice within 10 */
export function deck(rand = Math.random) {
  const seen = [];
  let n = 0;
  return () => {
    let ex;
    if (n === 0) ex = card({ b: 3, w: 2 }, { b: 1, w: 8 }, 3);
    else for (let t = 0; t < 30; t++) { ex = make(rand); if (!seen.includes(ex.key)) break; }
    seen.push(ex.key); if (seen.length > 10) seen.shift();
    n += 1;
    return { ...ex, n };
  };
}

export const weight = (p, x) => p.b * x + p.w;
/** the beam: 0 = level, + = the left pan is heavier */
export const tilt = (L, R, x) => Math.sign(weight(L, x) - weight(R, x));

/** the live line under the balance (always a true statement) */
export function line(L, R, x) {
  return `${side(L.b, L.w)} ${tilt(L, R, x) === 0 ? '=' : '!='} ${side(R.b, R.w)}`;
}

/** step 1. now = what is on the pans; ex = the card (its L / R are the start) */
export function checkPans(now, ex) {
  const { L, R } = now;
  const gL = { b: ex.L.b - L.b, w: ex.L.w - L.w }, gR = { b: ex.R.b - R.b, w: ex.R.w - R.w };
  const nL = gL.b + gL.w, nR = gR.b + gR.w;
  if (tilt(L, R, ex.x) !== 0) {
    if (!nL || !nR) return { ok: false, slip: 'one', msg: 'הורדתם רק מכף אחת, ולכן המאזניים נוטים. מה שמורידים מכף אחת, מורידים גם מהכף השנייה' };
    if (gL.b !== gR.b && gL.w !== gR.w && nL === nR) {
      return { ok: false, slip: 'swap', msg: 'הורדתם אותו מספר של דברים, אבל לא את אותם דברים: שקית ומשקולת לא שוקלות אותו דבר. מורידים שקית מול שקית ומשקולת מול משקולת' };
    }
    if (gL.b !== gR.b) return { ok: false, slip: 'bags', msg: `מהכף השמאלית הורדתם ${many(gL.b, 'שקית', 'שקיות')}, ומהימנית ${many(gR.b, 'שקית', 'שקיות')}, ולכן המאזניים נוטים. מורידים אותו מספר שקיות משתי הכפות` };
    return { ok: false, slip: 'weights', msg: `מהכף השמאלית הורדתם ${many(gL.w, 'משקולת', 'משקולות')}, ומהימנית ${many(gR.w, 'משקולת', 'משקולות')}, ולכן המאזניים נוטים. מורידים אותו מספר משקולות משתי הכפות` };
  }
  if (!nL && !nR) return { ok: false, format: true, msg: 'עוד לא הורדתם כלום. לחצו על שקית או על משקולת כדי להוריד אותה מהכף' };
  if (!L.b && !R.b) return { ok: false, format: true, msg: 'לא נשארו שקיות, ולכן אי אפשר לדעת כמה שוקלת שקית. לחצו על ביטול והשאירו שקיות בכף אחת' };
  if (L.b && R.b) return { ok: false, format: true, msg: 'המאזניים מאוזנים, אבל יש שקיות בשתי הכפות. הורידו שקית מכל כף' };
  if (L.w && R.w) return { ok: false, format: true, msg: 'המאזניים מאוזנים, אבל יש משקולות בשתי הכפות. הורידו משקולת מכל כף' };
  const bagSide = L.b ? L : R, wSide = L.b ? R : L;
  const same = gL.b === gR.b && gL.w === gR.w;
  /* level by trial (say a bag swapped for weights) is not the method: a warning, not a try */
  if (!same) return { ok: false, format: true, slip: 'notSame', msg: 'המאזניים מאוזנים, אבל לא הורדתם אותו דבר משתי הכפות. לחצו על ביטול והורידו מכל כף בדיוק אותו דבר' };
  const res = L.b ? `${side(L.b, 0)} = ${R.w}` : `${L.w} = ${side(R.b, 0)}`;
  return {
    ok: true, k: bagSide.b, m: wSide.w,
    done: `הורדתם [[${off(gL.b, gL.w)}]] מכל כף: [[${res}]]`,
  };
}

/** step 2: what one bag weighs (k bags = m kg) */
export function checkBag(src, ex) {
  const s = String(src == null ? '' : src).replace(/[‎‏‪-‮⁦-⁩\s]/g, '').replace(/[−–—]/g, '-').replace(/,/g, '.');
  if (!s) return { ok: false, format: true, msg: 'כתבו כאן מספר' };
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { ok: false, format: true, msg: 'כאן כותבים מספר אחד: כמה ק״ג שוקלת שקית אחת' };
  const v = Number(s);
  const { k, m, x } = ex;
  if (Math.abs(v - x) < 1e-9) return { ok: true };
  const bags = k === 2 ? 'שתי השקיות' : `${k} השקיות`;
  if (v === m) return { ok: false, msg: `[[${m}]] ק״ג הם המשקל של ${bags} יחד. כמה שוקלת שקית אחת מהן?` };
  if (v === m - k) return { ok: false, msg: `לא מחסרים את מספר השקיות. ${bags} שוקלות יחד [[${m}]] ק״ג: מחלקים את [[${m}]] ק״ג ל-[[${k}]] שקיות שוות` };
  if (v === m + k) return { ok: false, msg: `לא מחברים את מספר השקיות. ${bags} שוקלות יחד [[${m}]] ק״ג: מחלקים את [[${m}]] ק״ג ל-[[${k}]] שקיות שוות` };
  if (v === m * k) return { ok: false, msg: `כפלתם. ${bags} שוקלות יחד רק [[${m}]] ק״ג, ולכן שקית אחת שוקלת פחות מ-[[${m}]] ק״ג` };
  return { ok: false, msg: `אם שקית שוקלת [[${num(v)}]] ק״ג, אז ${bags} שוקלות [[${k} * ${num(v)} = ${num(k * v)}]] ק״ג, ולא [[${m}]]` };
}

/** the solution card (after the win, or "הצגת הפתרון") */
export function solution(ex) {
  const H = ex.heavy === 'L' ? ex.L : ex.R, S = ex.heavy === 'L' ? ex.R : ex.L;
  const rest = `${side(ex.k, 0)} = ${ex.m}`;
  const lines = [`המשוואה של המאזניים: [[${ex.eq}]]`];
  const gone = off(S.b, H.w);
  lines.push(`מורידים [[${gone}]] משתי הכפות: [[${ex.heavy === 'L' ? rest : `${ex.m} = ${side(ex.k, 0)}`}]]`);
  lines.push(`מחלקים את שתי הכפות ל-[[${ex.k}]] חלקים שווים ומקבלים [[x = ${ex.x}]]`);
  return lines;
}
export const win = (ex) => `כל הכבוד! שקית אחת שוקלת [[${ex.x}]] ק״ג`;
