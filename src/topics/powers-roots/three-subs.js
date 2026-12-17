/* "מציבים שלושה מספרים" (qtypes pr-3-6-g), tab "תרגול נוסף" of chapter "3. פרמטרי", group "ו. חזקה שלילית".
   One expression v^{-n} and three numbers to put in: a whole number, a proper fraction and a negative number; the
   student types the three values (one box when the value is whole, numerator over denominator otherwise).
   n: 1 (20%), 2 (50%), 3 (30%). Whole 2–9 (2–5 when n = 3); fraction p/q coprime, p < q ≤ 5; negative −m, m 2–9
   (2–5 when n = 3), m ≠ the whole number. Values judged exactly (equal fractions ok, the minus in either box).
   Pure logic, no React. Screen: ./PowSteps.jsx (via ./ThreeSubs.jsx). Tests: node --test src/topics/powers-roots/three-subs.test.mjs */
import { ri, sp, readInt, weighted, BASE_TEXT, countLine } from './pow-typed.js';

export const LETTERS = ['x', 'y', 'a', 't'];
export const N_SHARE = [[1, 20], [2, 50], [3, 30]];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export const FRACS = [];
for (let q = 2; q <= 5; q++) for (let p = 1; p < q; p++) if (gcd(p, q) === 1) FRACS.push([p, q]);

/** a row: { kind: 'W' | 'F' | 'N', x: shown number (math), base: the base as shown in the power, num, den (value) } */
export function row(kind, n, k) {
  if (kind === 'W') return { kind, n, k, x: `${k}`, base: `${k}`, num: 1, den: k ** n };
  if (kind === 'F') { const [p, q] = k; return { kind, n, k, x: `{${p}|${q}}`, base: `({${p}|${q}})`, num: q ** n, den: p ** n }; }
  const s = n % 2 ? -1 : 1;
  return { kind, n, k, x: `-${k}`, base: `(-${k})`, num: s, den: k ** n };
}
export const power = (rw) => `${rw.base}^{-${rw.n}}`;
const fr = (x, y) => (y === 1 ? `${x}` : `{${x}|${y}}`);
export const valueText = (rw) => `${rw.num < 0 ? '-' : ''}${fr(Math.abs(rw.num), rw.den)}`;
export const whole = (rw) => rw.den === 1;
export function solvedLine(rw) {
  const { kind, n, k } = rw;
  const parts = [power(rw)];
  if (kind === 'W') { if (n > 1) parts.push(`{1|${k}^${n}}`); }
  else if (kind === 'N') parts.push(n > 1 ? `{1|(-${k})^${n}}` : `{1|-${k}}`);
  else { const [p, q] = k; parts.push(p === 1 ? (n === 1 ? `${q}` : `${q}^${n}`) : n === 1 ? `{${q}|${p}}` : `({${q}|${p}})^${n}`); if (p > 1 && n > 1) parts.push(`{${q}^${n}|${p}^${n}}`); }
  const v = valueText(rw);
  if (parts[parts.length - 1] !== v) parts.push(v);
  return parts.join(' = ');
}

export const NOTE = 'כתבו בכל תיבה מספר שלם (המינוס, אם יש, במונה).';

const same = (x, y, p, q) => x * q === p * y;
/** the message for one wrong row */
export function rowMsg(rw, v, x, y) {
  const { kind, n, k } = rw;
  const at = `בשורה של [[${sp(`${v} = ${rw.x}`)}]]: `;
  const flip = kind === 'F' ? 'הופכים את השבר: המונה יורד למכנה, והמכנה עולה למונה' : `[[${sp(`${power(rw)} = {1|${kind === 'N' ? (n > 1 ? `(-${k})^${n}` : `-${k}`) : n > 1 ? `${k}^${n}` : k}}`)}]]`;
  if (same(x, y, -rw.num, rw.den)) {
    if (kind === 'N') return { msg: `${at}${n % 2 ? 'מעריך אי-זוגי: המינוס שבבסיס נשאר.' : 'מעריך זוגי: מינוס כפול מינוס הוא פלוס.'}` };
    return { msg: `${at}מעריך שלילי לא הופך את המספר לשלילי. ${kind === 'F' ? 'הוא הופך את השבר' : `הוא הופך אותו: ${flip}`}.` };
  }
  if (same(Math.abs(x), Math.abs(y), rw.den, Math.abs(rw.num))) return { msg: `${at}המינוס במעריך הופך את המספר: ${flip}.` };
  if (n > 1) {
    const b = kind === 'F' ? k[1] : k;
    if (same(Math.abs(x), Math.abs(y), 1, b * n) || same(Math.abs(x), Math.abs(y), b * n, kind === 'F' ? k[0] * n : 1)) {
      return { msg: `${at}[[${sp(`${b}^${n}`)}]] הוא [[${sp(Array(n).fill(b).join(' · '))}]], לא [[${sp(`${b} · ${n}`)}]].` };
    }
  }
  return { msg: `${at}${kind === 'F' ? `${flip}, ואז מעלים בחזקה.` : `${flip}.`}` };
}

/** all rows → { empty } | { note } | { ok } | { msg } */
export function check(rows, v, vals) {
  let i = 0;
  const got = [];
  for (const rw of rows) {
    if (whole(rw)) { got.push([readInt(vals[i]), 1]); i += 1; } else { got.push([readInt(vals[i]), readInt(vals[i + 1])]); i += 2; }
  }
  const flat = got.flatMap((g, j) => (whole(rows[j]) ? [g[0]] : g));
  if (flat.some((x) => x === '')) return { empty: true };
  if (flat.some((x) => Number.isNaN(x))) return { note: NOTE };
  if (got.some(([, y]) => y === 0)) return { note: 'במכנה אי אפשר לכתוב 0.' };
  const bad = rows.findIndex((rw, j) => !same(got[j][0], got[j][1], rw.num, rw.den));
  if (bad < 0) return { ok: true };
  return rowMsg(rows[bad], v, got[bad][0], got[bad][1]);
}

export const lesson = (v, n) => `מעריך שלילי הופך את המספר: [[${sp(`${v}^{-${n}} = {1|${v}^${n}}`)}]]. התוצאה קטנה כשמציבים מספר גדול, וגדולה כשמציבים שבר. המינוס במעריך לא הופך אותה לשלילית${n % 2 ? ': רק בסיס שלילי במעריך אי-זוגי נותן תוצאה שלילית' : ''}.`;

export const TEXT = {
  ...BASE_TEXT,
  title: 'מציבים שלושה מספרים',
  intro: 'הציבו כל מספר בביטוי וחשבו. כתבו כל ערך כמספר שלם או כשבר.',
  label: 'הציבו וחשבו',
};
export { countLine };

export function makeDeck(r = Math.random) {
  let lastV = null;
  const seen = [];
  const shuffle = (arr) => { const o = arr.slice(); for (let i = o.length - 1; i > 0; i--) { const j = ri(r, 0, i); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  return () => {
    let n, w, f, m, sig, guard = 0;
    do {
      n = weighted(r, N_SHARE);
      const top = n === 3 ? 5 : 9;
      w = ri(r, 2, top);
      do m = ri(r, 2, top); while (m === w);
      const fs = FRACS.filter(([, q]) => q ** n <= 125);
      f = fs[ri(r, 0, fs.length - 1)];
      sig = `${n},${w},${f},${m}`;
    } while (seen.includes(sig) && ++guard < 50);
    seen.push(sig); if (seen.length > 10) seen.shift();
    let v;
    do v = LETTERS[ri(r, 0, LETTERS.length - 1)]; while (v === lastV);
    lastV = v;
    const rows = shuffle([row('W', n, w), row('F', n, f), row('N', n, m)]);
    const inRows = rows.map((rw) => (whole(rw)
      ? [{ t: 'm', s: `${power(rw)} =` }, { t: 'in', aria: `הערך עבור ${v} שווה ${rw.kind === 'N' ? 'מינוס ' : ''}${rw.kind === 'F' ? `${rw.k[0]} חלקי ${rw.k[1]}` : rw.k}`, wide: true, max: 5 }]
      : [{ t: 'm', s: `${power(rw)} =` }, { t: 'frac', aria: [`המונה, עבור ${v} שווה ${rw.kind === 'N' ? 'מינוס ' : ''}${rw.kind === 'F' ? `${rw.k[0]} חלקי ${rw.k[1]}` : rw.k}`, 'המכנה'], max: 5 }]));
    const list = rows.map((rw) => `[[${sp(`${v} = ${rw.x}`)}]]`);
    return {
      key: `ts,${sig},${v},${rows.map((x) => x.kind).join('')},${r()}`,
      n, v, rows,
      q: `${v}^{-${n}}`,
      qAria: `${v} בחזקת מינוס ${n}`,
      lesson: lesson(v, n),
      steps: [{
        label: TEXT.label,
        ask: `חשבו עבור ${list[0]}, עבור ${list[1]} ועבור ${list[2]}.`,
        rows: inRows,
        check: (vals) => check(rows, v, vals),
        solved: rows.map(solvedLine),
      }],
    };
  };
}
