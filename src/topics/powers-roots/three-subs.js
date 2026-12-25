/* "מציבים שלושה מספרים" (qtypes pr-3-6-g), tab "תרגול נוסף" of chapter "3. פרמטרי", group "ו. חזקה שלילית".
   One expression v^{-n} and TWO numbers to put in, as the math partner's note on this idea asks ("מספיק לחשב עבור שני
   מספרים. חיובי ושלילי"): a positive whole number and a negative number. Every value is a fraction (1 or −1 over k^n),
   typed as numerator over denominator. n: 1 (20%), 2 (50%), 3 (30%). Positive k 2–9 (2–5 when n = 3); negative −m,
   m 2–9 (2–5 when n = 3), m ≠ k. Values judged exactly (equal fractions ok, the minus in either box). With n = 1 the
   messages say the rule in words (the equation x^{-1} = 1/x at the card's number IS the answer).
   Pure logic, no React. Screen: ./PowSteps.jsx (via ./ThreeSubs.jsx). Tests: node --test src/topics/powers-roots/three-subs.test.mjs */
import { ri, sp, readInt, weighted, BASE_TEXT, countLine } from './pow-typed.js';

export const LETTERS = ['x', 'y', 'a', 't'];
export const N_SHARE = [[1, 20], [2, 50], [3, 30]];

/** a row: { kind: 'W' (positive whole) | 'N' (negative), x: shown number (math), base: as shown in the power, num, den } */
export function row(kind, n, k) {
  if (kind === 'W') return { kind, n, k, x: `${k}`, base: `${k}`, num: 1, den: k ** n };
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
  else parts.push(n > 1 ? `{1|(-${k})^${n}}` : `{1|-${k}}`);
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
  // n = 1: the rule in words only; the equation at the card's number would be the answer itself
  const flip = n === 1 ? '[[1]] חלקי המספר' : `[[${sp(`${power(rw)} = {1|${kind === 'N' ? `(-${k})^${n}` : `${k}^${n}`}}`)}]]`;
  if (same(x, y, -rw.num, rw.den)) {
    if (kind === 'N') return { msg: `${at}${n % 2 ? 'מעריך אי-זוגי: המינוס שבבסיס נשאר.' : 'מעריך זוגי: מינוס כפול מינוס הוא פלוס.'}` };
    return { msg: `${at}מעריך שלילי לא הופך את המספר לשלילי. הוא הופך אותו: ${flip}` };
  }
  if (same(Math.abs(x), Math.abs(y), rw.den, Math.abs(rw.num))) return { msg: `${at}המינוס במעריך הופך את המספר: ${flip}` };
  if (n > 1 && (same(Math.abs(x), Math.abs(y), 1, k * n) || same(Math.abs(x), Math.abs(y), k * n, 1))) {
    return { msg: `${at}[[${sp(`${k}^${n}`)}]] הוא [[${sp(Array(n).fill(k).join(' · '))}]], לא [[${sp(`${k} · ${n}`)}]]` };
  }
  return { msg: n === 1 ? `${at}מעריך [[-1]] הופך את המספר: ${flip}` : `${at}${flip}` };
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

export const lesson = (v, n) => `מעריך שלילי הופך את המספר: [[${sp(`${v}^{-${n}} = {1|${n === 1 ? v : `${v}^${n}`}}`)}]]. המינוס במעריך לא הופך את התוצאה לשלילית${n % 2 ? ': רק בסיס שלילי במעריך אי-זוגי נותן תוצאה שלילית' : ''}.`;

export const TEXT = {
  ...BASE_TEXT,
  title: 'מציבים שלושה מספרים',
  intro: 'הציבו כל מספר בביטוי וחשבו. כתבו כל תוצאה כמספר שלם או כשבר.',
  label: 'הציבו וחשבו',
};
export { countLine };

export function makeDeck(r = Math.random) {
  let lastV = null;
  const seen = [];
  const shuffle = (arr) => { const o = arr.slice(); for (let i = o.length - 1; i > 0; i--) { const j = ri(r, 0, i); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  return () => {
    let w, m, sig, guard = 0;
    const n = weighted(r, N_SHARE); // drawn once, so the "not seen lately" rule keeps the n shares
    const top = n === 3 ? 5 : 9;
    do {
      w = ri(r, 2, top);
      do m = ri(r, 2, top); while (m === w);
      sig = `${n},${w},${m}`;
    } while (seen.includes(sig) && ++guard < 50);
    seen.push(sig); if (seen.length > 10) seen.shift();
    let v;
    do v = LETTERS[ri(r, 0, LETTERS.length - 1)]; while (v === lastV);
    lastV = v;
    const rows = shuffle([row('W', n, w), row('N', n, m)]);
    const inRows = rows.map((rw) => (whole(rw)
      ? [{ t: 'm', s: `${power(rw)} =` }, { t: 'in', aria: `התוצאה עבור ${v} שווה ${rw.kind === 'N' ? 'מינוס ' : ''}${rw.k}`, wide: true, max: 5 }]
      : [{ t: 'm', s: `${power(rw)} =` }, { t: 'frac', aria: [`המונה, עבור ${v} שווה ${rw.kind === 'N' ? 'מינוס ' : ''}${rw.k}`, 'המכנה'], max: 5 }]));
    const list = rows.map((rw) => `[[${sp(`${v} = ${rw.x}`)}]]`);
    return {
      key: `ts,${sig},${v},${rows.map((x) => x.kind).join('')},${r()}`,
      n, v, rows,
      q: `${v}^{-${n}}`,
      qAria: `${v} בחזקת מינוס ${n}`,
      lesson: lesson(v, n),
      steps: [{
        label: TEXT.label,
        ask: `חשבו עבור ${list[0]} ועבור ${list[1]}`,
        rows: inRows,
        check: (vals) => check(rows, v, vals),
        solved: rows.map(solvedLine),
      }],
    };
  };
}
