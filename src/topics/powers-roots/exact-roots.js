/* "שורשים של שברים ועשרוניים" (qtypes pr-4-1-a), tab "תרגול נוסף" of chapter "4. שורשים" (unit "א. שורשים מדויקים").
   Exact roots of a fraction, a decimal, a round number and a product; the student types the root (a fraction in
   two boxes, numerator over denominator). Pure logic, no React. Screen: ./RootSteps.jsx (via ./ExactRoots.jsx).
   Tests: node --test src/topics/powers-roots/exact-roots.test.mjs
   Math is M syntax (src/topics/new/rich.jsx): "√({9|16})" = the shared <Root> over a real fraction.
     FR    √(a²/b²) = a/b     a/b in lowest terms, 1 ≤ a ≤ 12, 2 ≤ b ≤ 12, a ≠ b
     DEC   √(k²/100) = k/10   k 1–9, 11–16 (0.01 … 2.56): two digits after the point inside, one in the root
     ROUND √((10a)²) = 10a (a 2–12), √((100a)²) = 100a (a 2–5): every two zeros inside give one zero
     PROD  √(p² · q²) = p · q p ≠ q, 2–10, p · q ≥ 12
   Kinds by a bag of 4 (one quarter each); the same item never twice within 10 of its kind. */
import { sp, readInt, gcd, readDec, decText, bagOf, BASE_TEXT, countLine } from './root-typed.js';

const B = BigInt;
export const KINDS = ['FR', 'DEC', 'ROUND', 'PROD'];
export const LABEL = { // step names in the answer stats
  FR: 'שורש של שבר',
  DEC: 'שורש של מספר עשרוני',
  ROUND: 'שורש של מספר עגול',
  PROD: 'שורש של מכפלה',
};
export const HINT = {
  FR: 'שורש של שבר הוא שורש המונה חלקי שורש המכנה.',
  DEC: 'כשמעלים בריבוע מספר עם ספרה אחת אחרי הנקודה, מקבלים שתי ספרות אחרי הנקודה.',
  ROUND: 'כל שני אפסים בתוך השורש נותנים אפס אחד בתשובה.',
  PROD: 'אפשר להוציא שורש מכל גורם לחוד.',
};
export const TEXT = {
  ...BASE_TEXT,
  title: 'שורשים של שברים ועשרוניים',
  intro: 'חשבו את השורש וכתבו את התוצאה בתיבה.',
  both: 'השלימו את המונה ואת המכנה.',
  whole: 'כתבו בכל תיבה מספר שלם.',
  int: 'כתבו מספר שלם.',
  dec: 'כתבו מספר עשרוני, למשל 0.45',
  zero: 'המכנה לא יכול להיות 0.',
  reduce: 'נכון, ועכשיו צמצמו את השבר עד הסוף.',
  neg: 'שורש הוא אף פעם לא מספר שלילי.',
  pos: 'כתבו מונה ומכנה חיוביים.',
};
export { countLine };

export function items(kind) {
  const out = [];
  if (kind === 'FR') {
    for (let a = 1; a <= 12; a++) for (let b = 2; b <= 12; b++) if (a !== b && gcd(B(a), B(b)) === 1n) out.push({ kind, a, b });
  } else if (kind === 'DEC') {
    for (const k of [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16]) out.push({ kind, k, N: decText(k * k, 2), r: decText(k, 1) });
  } else if (kind === 'ROUND') {
    for (let a = 2; a <= 12; a++) out.push({ kind, r: 10 * a });
    for (let a = 2; a <= 5; a++) out.push({ kind, r: 100 * a });
    out.forEach((x) => { x.N = x.r * x.r; });
  } else {
    for (let p = 2; p <= 10; p++) for (let q = 2; q <= 10; q++) if (p !== q && p * q >= 12) out.push({ kind, p, q, r: p * q });
  }
  return out;
}

const fr = (n, d) => `{${n}|${d}}`;
/** what is under the root, as written */
export function inside(it) {
  if (it.kind === 'FR') return fr(it.a * it.a, it.b * it.b);
  if (it.kind === 'DEC' || it.kind === 'ROUND') return String(it.N);
  return `${it.p * it.p} · ${it.q * it.q}`;
}
export const question = (it) => (it.kind === 'FR' || it.kind === 'PROD' ? `√(${inside(it)})` : `√${inside(it)}`);
const sayQ = (it) => {
  if (it.kind === 'FR') return `השורש של ${it.a * it.a} חלקי ${it.b * it.b}`;
  if (it.kind === 'PROD') return `השורש של ${it.p * it.p} כפול ${it.q * it.q}`;
  return `השורש של ${it.N}`;
};

export function solvedLine(it) {
  if (it.kind === 'FR') return `${question(it)} = ${fr(`√${it.a * it.a}`, `√${it.b * it.b}`)} = ${fr(it.a, it.b)}`;
  if (it.kind === 'PROD') return `${question(it)} = √${it.p * it.p} · √${it.q * it.q} = ${it.p} · ${it.q} = ${it.r}`;
  return `${question(it)} = ${it.r}`;
}
export function lesson(it) {
  if (it.kind === 'FR') return `${HINT.FR} בדיקה: [[${sp(`(${fr(it.a, it.b)})^2 = ${fr(it.a * it.a, it.b * it.b)}`)}]]`;
  if (it.kind === 'DEC') return `[[${sp(`${it.r}^2 = ${it.N}`)}]], ולכן [[${sp(`√${it.N} = ${it.r}`)}]]. במספר שבתוך השורש יש שתי ספרות אחרי הנקודה, ובשורש ספרה אחת.`;
  if (it.kind === 'ROUND') return `[[${sp(`${it.r}^2 = ${it.N}`)}]], ולכן [[${sp(`√${it.N} = ${it.r}`)}]]. ${HINT.ROUND}`;
  return `שורש של מכפלה הוא מכפלת השורשים: [[${sp(solvedLine(it))}]]`;
}

const withHint = (it, msg, before) => (before >= 1 ? `${msg} ${HINT[it.kind]}` : msg);

/** FR: two boxes → { empty } | { note } | { ok } | { msg } */
export function checkFr(it, vals, before = 0) {
  const n = readInt(vals[0]);
  const d = readInt(vals[1]);
  if (n === '' && d === '') return { empty: true };
  if (n === '' || d === '') return { note: TEXT.both };
  if (Number.isNaN(n) || Number.isNaN(d)) return { note: TEXT.whole };
  if (d === 0) return { note: TEXT.zero };
  const { a, b } = it;
  if (n < 0 && d < 0) return { note: TEXT.pos }; // −2/−3 is positive: a writing note, not a mistake
  if (n < 0 || d < 0) return { msg: TEXT.neg };
  if (B(n) * B(b) === B(d) * B(a)) return n === a && d === b ? { ok: true } : { note: TEXT.reduce };
  let msg;
  if (n === a * a && d === b * b) msg = `[[${fr(n, d)}]] הוא המספר שבתוך השורש. מחפשים שבר שבריבוע נותן אותו.`;
  else if (n === 0) msg = `[[${sp(`0^2 = 0`)}]], ולא [[${fr(a * a, b * b)}]].`;
  else msg = `[[${sp(`(${fr(n, d)})^2 = ${fr(B(n) * B(n), B(d) * B(d))}`)}]], ולא [[${fr(a * a, b * b)}]].`;
  return { msg: withHint(it, msg, before) };
}
/** DEC: one box, a decimal */
export function checkDec(it, vals, before = 0) {
  const raw = String(vals[0] == null ? '' : vals[0]).trim();
  if (/^[-−–]/.test(raw)) return readDec(raw.slice(1)) instanceof Object ? { msg: TEXT.neg } : { note: TEXT.dec };
  const v = readDec(raw);
  if (v === '') return { empty: true };
  if (Number.isNaN(v)) return { note: TEXT.dec };
  if (v.n * 10n === B(it.k) * v.d) return { ok: true };
  const digits = v.d.toString().length - 1;
  const vt = decText(v.n, digits);
  return { msg: withHint(it, `[[${sp(`${vt}^2 = ${decText(v.n * v.n, 2 * digits)}`)}]], ולא [[${it.N}]].`, before) };
}
/** a whole number of up to 6 digits (the box takes 6: halving √40000 gives 20000) | '' | NaN */
function readInt6(s) {
  const t = String(s == null ? '' : s).replace(/[−–]/g, '-').trim();
  if (!t) return '';
  return /^-?\d{1,6}$/.test(t) ? parseInt(t, 10) : NaN;
}
/** ROUND / PROD: one box, a whole number */
export function checkInt(it, vals, before = 0) {
  const v = readInt6(vals[0]);
  if (v === '') return { empty: true };
  if (Number.isNaN(v)) return { note: TEXT.int };
  if (v < 0) return { msg: TEXT.neg };
  if (v === it.r) return { ok: true };
  const sq = (B(v) * B(v)).toString();
  const tail = it.kind === 'PROD' ? `${inside(it)} = ${it.r * it.r}` : `${it.N}`;
  return { msg: withHint(it, `[[${sp(`${v}^2 = ${sq}`)}]], ולא [[${sp(tail)}]].`, before) };
}

export function check(it, vals, before = 0) {
  if (it.kind === 'FR') return checkFr(it, vals, before);
  if (it.kind === 'DEC') return checkDec(it, vals, before);
  return checkInt(it, vals, before);
}

function row(it) {
  const q = sayQ(it);
  const head = { t: 'm', s: `${question(it)} =` };
  if (it.kind === 'FR') return [head, { t: 'frac', aria: [`${q}: המונה`, `${q}: המכנה`] }];
  return [head, { t: 'in', wide: true, dec: it.kind === 'DEC', aria: q }];
}

let serial = 0;
export function cardOf(it) {
  serial += 1;
  return {
    key: `er${serial}`,
    it,
    lesson: lesson(it),
    steps: [{ label: LABEL[it.kind], row: row(it), check: (vals, before) => check(it, vals, before), solved: solvedLine(it) }],
  };
}

export function makeDeck(r = Math.random) {
  const pools = Object.fromEntries(KINDS.map((k) => [k, items(k)]));
  const seen = Object.fromEntries(KINDS.map((k) => [k, []]));
  const nextKind = bagOf(KINDS, r);
  return () => {
    const kind = nextKind();
    const pool = pools[kind].filter((x) => !seen[kind].includes(x));
    const it = pool[Math.floor(r() * pool.length)];
    seen[kind].push(it);
    if (seen[kind].length > 10) seen[kind].shift();
    return cardOf(it);
  };
}
