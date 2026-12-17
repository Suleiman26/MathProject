/* "השלימו כך שייצא 1" (qtypes pr-3-5-b), tab "תרגול נוסף" of chapter "3. פרמטרי" (unit "ה. חזקה אפס").
   An expression of powers of one letter, drawn as the chapter draws division (a fraction, board #122), with one
   exponent missing (□) and "= 1". The student types the exponent that makes the total exponent 0 (x^0 = 1).
   Pure logic, no React. Tests: node --test src/topics/powers-roots/make-one.test.mjs
     P1  x^a · x^□ / x^c      □ = c − a
     P2  (x^a)^□ / x^c        □ = c ÷ a
     P3  x^a / (x^□ · x^b)    □ = a − b
     P4  x^a · x^b / x^□      □ = a + b
     P5  (x^□)^b / x^c        □ = c ÷ b
   Numbers: the answer 2–12 (P2/P5: 2–6), every shown exponent 2–30; the answer is never one of the shown numbers
   (so "copy a number from the card" never works). */

export const LETTERS = ['x', 'y', 'a', 'm', 'n', 't'];
export const KINDS = ['P1', 'P2', 'P3', 'P4', 'P5'];
const NB = ' ';
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const ex = (e) => (String(e).length > 1 ? `{${e}}` : String(e));
export const pw = (v, e) => (e === 1 ? v : `${v}^${ex(e)}`);
const sp = (s) => String(s).replace(/ /g, NB);

function buildItems() {
  const out = [];
  const ok = (it, shown) => !shown.includes(it.ans) && shown.every((n) => n >= 2 && n <= 30);
  for (let a = 2; a <= 18; a++) for (let ans = 2; ans <= 12; ans++) {
    const p1 = { kind: 'P1', a, c: a + ans, ans }; if (ok(p1, [a, p1.c])) out.push(p1);
    const p4 = { kind: 'P4', a, b: ans, ans: a + ans };
    if (p4.ans <= 12 && a !== ans && ok(p4, [a, ans])) out.push(p4);
    const p3 = { kind: 'P3', a: a + ans, b: a, ans }; if (ok(p3, [p3.a, a])) out.push(p3);
  }
  for (let a = 2; a <= 6; a++) for (let ans = 2; ans <= 6; ans++) {
    if (a === ans) continue;
    const p2 = { kind: 'P2', a, c: a * ans, ans }; if (ok(p2, [a, p2.c])) out.push(p2);
    const p5 = { kind: 'P5', b: a, c: a * ans, ans }; if (ok(p5, [a, p5.c])) out.push(p5);
  }
  return out;
}
export const ITEMS = buildItems();

/** the fraction: numerator and denominator as parts { m: math } | { box: base } | { open: true } | { close: exp } */
export function parts(it, v) {
  switch (it.kind) {
    case 'P1': return { num: [{ m: pw(v, it.a) }, { m: '·' }, { box: v }], den: [{ m: pw(v, it.c) }] };
    case 'P2': return { num: [{ box: `(${pw(v, it.a)})` }], den: [{ m: pw(v, it.c) }] };
    case 'P3': return { num: [{ m: pw(v, it.a) }], den: [{ box: v }, { m: '·' }, { m: pw(v, it.b) }] };
    case 'P4': return { num: [{ m: pw(v, it.a) }, { m: '·' }, { m: pw(v, it.b) }], den: [{ box: v }] };
    default: return { num: [{ open: true }, { box: v }, { close: it.b }], den: [{ m: pw(v, it.c) }] };
  }
}

/** the expression as one math string with k in the box (k = '?' gives the question) */
export function filled(it, v, k) {
  const b = (base) => `${base}^${ex(k)}`;
  switch (it.kind) {
    case 'P1': return `{${pw(v, it.a)} · ${b(v)}|${pw(v, it.c)}}`;
    case 'P2': return `{${b(`(${pw(v, it.a)})`)}|${pw(v, it.c)}}`;
    case 'P3': return `{${pw(v, it.a)}|${b(v)} · ${pw(v, it.b)}}`;
    case 'P4': return `{${pw(v, it.a)} · ${pw(v, it.b)}|${b(v)}}`;
    default: return `{(${b(v)})^${ex(it.b)}|${pw(v, it.c)}}`;
  }
}

/** the total exponent with k in the box: [the sum as text, its value] */
export function total(it, k) {
  const kk = k < 0 ? `(${k})` : `${k}`;
  switch (it.kind) {
    case 'P1': return [`${it.a} + ${kk} - ${it.c}`, it.a + k - it.c];
    case 'P2': return [`${it.a} · ${kk} - ${it.c}`, it.a * k - it.c];
    case 'P3': return [`${it.a} - ${kk} - ${it.b}`, it.a - k - it.b];
    case 'P4': return [`${it.a} + ${it.b} - ${kk}`, it.a + it.b - k];
    default: return [`${kk} · ${it.b} - ${it.c}`, k * it.b - it.c];
  }
}

export function readInt(s) {
  const t = String(s == null ? '' : s).replace(/[−–]/g, '-').trim();
  if (!t) return '';
  return /^-?\d{1,3}$/.test(t) ? parseInt(t, 10) : NaN;
}

/** { empty } | { note } (not counted) | { ok } | { msg } (counted) */
export function check(it, v, s) {
  const k = readInt(s);
  if (k === '') return { empty: true };
  if (Number.isNaN(k)) return { note: 'כתבו מספר שלם: המעריך החסר.' };
  if (k === it.ans) return { ok: true };
  const [sum, t] = total(it, k);
  const res = t === 1 ? v : `${v}^${ex(t < 0 ? `-${-t}` : t)}`;
  const dir = t > 0 ? 'גדול מ-0' : 'קטן מ-0';
  return { msg: `עם [[${k}]] המעריך הכולל של [[${v}]] הוא [[${sp(`${sum} = ${t}`)}]], כלומר יוצא [[${res}]] ולא 1. המעריך הכולל ${dir}, וצריך שיהיה 0.` };
}

/** the solved line: (x^7 · x^3)/x^10 = x^(7+3−10) = x^0 = 1 */
export function solvedLine(it, v) {
  const [sum] = total(it, it.ans);
  return `${filled(it, v, it.ans)} = ${v}^{${sum}} = ${v}^0 = 1`;
}

export const lesson = (v) => `[[${v}^0 = 1]]: הביטוי שווה 1 בדיוק כשהמעריך הכולל של [[${v}]] הוא 0. מחברים את המעריכים שבמונה ומחסרים את אלה שבמכנה.`;
export const aria = (it, v) => `השלימו את המעריך החסר כך ש-${filled(it, v, '?')} שווה 1`;

export function makeDeck(r = Math.random) {
  const seen = [];
  let lastV = null;
  let lastK = null;
  return () => {
    let it;
    do {
      let kind;
      do kind = KINDS[ri(r, 0, KINDS.length - 1)]; while (kind === lastK);
      const pool = ITEMS.filter((x) => x.kind === kind);
      it = pool[ri(r, 0, pool.length - 1)];
    } while (seen.includes(it));
    lastK = it.kind;
    seen.push(it);
    if (seen.length > 10) seen.shift();
    let v;
    do v = LETTERS[ri(r, 0, LETTERS.length - 1)]; while (v === lastV);
    lastV = v;
    return { key: `${it.kind},${it.a},${it.b},${it.c},${v},${r()}`, it, v };
  };
}

export const TEXT = {
  title: 'השלימו כך שייצא 1',
  intro: 'איזה מעריך חסר כדי שכל הביטוי יהיה שווה 1? רמז: [[x^0 = 1]].',
  label: 'מצאו את המעריך החסר',
  check: 'בדיקה',
  show: 'הצגת התשובה',
  win: 'כל הכבוד!',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
  box: 'המעריך החסר',
};
export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);
