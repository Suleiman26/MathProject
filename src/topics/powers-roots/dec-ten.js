/* "עשרוני כחזקה של 10" (qtypes pr-2-6-g), tab "תרגול נוסף" of chapter "2. חוקי חזקות", group "6. חזקה שלילית".
   Two steps per card (order random): X "number → power" `0.001 = 10^□` (type the exponent) and V "power → number"
   `10^{-2} = □` (type the number; "0.01", ".01" and "0,01" are all read exactly, BigInt). Each step's exponent:
   −1 … −6 (75%) or 0 … 4 (25%, so "the exponent is always negative" fails); the two steps never share an exponent.
   Pure logic, no React. Screen: ./PowSteps.jsx (via ./DecTen.jsx). Tests: node --test src/topics/powers-roots/dec-ten.test.mjs */
import { ri, sp, readAll, deckOf, BASE_TEXT, countLine } from './pow-typed.js';

/** 10^e as the shown number: 0.001, 1, 1000 */
export const decOf = (e) => (e < 0 ? `0.${'0'.repeat(-e - 1)}1` : `1${'0'.repeat(e)}`);
export const powOf = (e) => `10^{${e}}`;

/** a typed number ("0.01", ".01", "0,01", "-100", "100") → { n, d } exact (BigInt, d a power of 10) | '' (empty) | NaN */
export function readDec(s) {
  const t = String(s == null ? '' : s).replace(/[−–]/g, '-').replace(/,/g, '.').replace(/\s+/g, '');
  if (!t) return '';
  const m = /^(-?)(\d*)(?:\.(\d*))?$/.exec(t);
  if (!m || !(m[2] + (m[3] || '')).length || (m[3] || '').length > 8 || m[2].length > 8) return NaN;
  const f = m[3] || '';
  return { n: BigInt(`${m[1]}${m[2] || '0'}${f}`), d: 10n ** BigInt(f.length) };
}
/** is the read number exactly 10^e? */
const isPow = (v, e) => (e < 0 ? v.n * 10n ** BigInt(-e) === v.d : v.n === v.d * 10n ** BigInt(e));
/** the exponent k with v = ±10^k, or null */
function expOf(v) {
  for (let k = -9; k <= 9; k++) { if (isPow(v, k)) return { k, neg: false }; if (isPow({ n: -v.n, d: v.d }, k)) return { k, neg: true }; }
  return null;
}

export function solvedX(e) {
  if (e >= 0) return `${decOf(e)} = ${powOf(e)}`;
  return e === -1 ? `0.1 = {1|10} = ${powOf(e)}` : `${decOf(e)} = {1|${decOf(-e)}} = {1|10^{${-e}}} = ${powOf(e)}`;
}
export function solvedV(e) {
  if (e >= 0) return `${powOf(e)} = ${decOf(e)}`;
  return e === -1 ? `${powOf(e)} = {1|10} = 0.1` : `${powOf(e)} = {1|10^{${-e}}} = {1|${decOf(-e)}} = ${decOf(e)}`;
}
const digits = (k) => (k === 1 ? 'ספרה אחת' : `${k} ספרות`);

export const NOTE_X = 'כתבו בתיבה מספר שלם: המעריך (עם הסימן, אם צריך).';
export const NOTE_V = 'כתבו בתיבה מספר עשרוני, לא שבר (למשל 0.5 או 20).'; // examples that are never an answer

/** step X: the exponent of `decOf(e) = 10^□` */
export function checkX(e, vals) {
  const r = readAll(vals, 1, NOTE_X);
  if (!r.nums) return r;
  const [x] = r.nums;
  if (x === e) return { ok: true };
  const D = decOf(e);
  if (e === 0) return { msg: `[[${sp('10^0 = 1')}]]: כל מספר (חוץ מ-0) בחזקת 0 שווה 1.` };
  if (e > 0) {
    if (x === -e) return { msg: `[[${D}]] גדול מ-1, ולכן המעריך חיובי: 1 ואחריו ${e === 1 ? 'אפס אחד' : `${e} אפסים`}.` };
    return { msg: `[[${sp(`10^{k}`)}]] הוא 1 ואחריו k אפסים. כמה אפסים יש ב-[[${D}]]?` }; // the rule with a letter: e itself is the answer
  }
  if (x === -e) return { msg: `[[${D}]] קטן מ-1, ולכן המעריך שלילי.` };
  if (x === e + 1 && e < -1) return { msg: `סופרים את כל הספרות אחרי הנקודה, כולל ה-1: ב-[[${D}]] יש ${digits(-e)} אחרי הנקודה.` };
  return { msg: `[[${sp(`10^{-k}`)}]] הוא 1 במקום ה-k אחרי הנקודה. כמה ספרות יש ב-[[${D}]] אחרי הנקודה?` };
}
/** step V: the number `10^{e} = □` */
export function checkV(e, vals) {
  const raw = String(vals[0] == null ? '' : vals[0]);
  const v = readDec(raw);
  if (v === '') return { empty: true };
  if (Number.isNaN(v)) return { note: NOTE_V };
  if (isPow(v, e)) return { ok: true };
  const P = sp(powOf(e)), g = expOf(v);
  if (e === 0) return { msg: `[[${sp('10^0 = 1')}]]: כל מספר (חוץ מ-0) בחזקת 0 שווה 1.` };
  if (e > 0) return { msg: `[[${P}]] הוא 1 ואחריו ${e === 1 ? 'אפס אחד' : `${e} אפסים`}.` };
  if (g && g.neg) return { msg: `מינוס במעריך לא הופך את המספר לשלילי: [[${sp(`${powOf(e)} = {1|10^{${-e}}}`)}]], מספר חיובי קטן מ-1.` };
  if (g && g.k === -e) return { msg: `מעריך שלילי נותן מספר קטן מ-1: [[${sp(`${powOf(e)} = {1|10^{${-e}}}`)}]]` };
  if (g && g.k < 0) return { msg: `[[${P}]] הוא 1 במקום ה-${-e} אחרי הנקודה: ${digits(-e)} אחרי הנקודה, והאחרונה היא 1.` };
  return { msg: `[[${sp(`${powOf(e)} = {1|10^{${-e}}}`)}]]: 1 במקום ה-${-e} אחרי הנקודה.` };
}

export const lesson = () => 'במספר קטן מ-1 המעריך שלילי: [[10^{-n}]] הוא 1 במקום ה-n אחרי הנקודה, למשל [[10^{-3} = 0.001]] (שלוש ספרות אחרי הנקודה).';

export const TEXT = {
  ...BASE_TEXT,
  title: 'עשרוני כחזקה של 10',
  intro: 'מעבירים בין מספר עשרוני לחזקה של 10. כתבו את המעריך או את המספר.',
  labelX: 'מספר ← חזקה של 10',
  labelV: 'חזקה של 10 ← מספר',
};
export { countLine };

const drawE = (rr) => (rr() < 0.75 ? -ri(rr, 1, 6) : ri(rr, 0, 4));

export function makeDeck(r = Math.random) {
  const next = deckOf((rr) => {
    const x = drawE(rr);
    let v; do v = drawE(rr); while (v === x);
    return { x, v, xFirst: rr() < 0.5 };
  }, r, 10, (p, q) => p.x === q.x && p.v === q.v);
  return () => {
    const it = next();
    const X = { label: TEXT.labelX, row: [{ t: 'm', s: `${decOf(it.x)} =` }, { t: 'pow', base: '10', aria: 'המעריך' }], check: (vals) => checkX(it.x, vals), solved: solvedX(it.x) };
    const V = { label: TEXT.labelV, row: [{ t: 'm', s: `${powOf(it.v)} =` }, { t: 'in', aria: 'המספר', wide: true, max: 10, cls: 'pq2-dec' }], check: (vals) => checkV(it.v, vals), solved: solvedV(it.v) };
    const qx = `${decOf(it.x)} = 10^{?}`, qv = `${powOf(it.v)} = ?`;
    const ax = `${decOf(it.x)} שווה 10 בחזקת מעריך חסר`, av = `10 בחזקת ${it.v < 0 ? `מינוס ${-it.v}` : it.v} שווה מספר חסר`;
    return {
      key: `dt,${it.x},${it.v},${it.xFirst},${r()}`,
      it,
      q: it.xFirst ? [qx, qv] : [qv, qx],
      qJoin: '',
      qAria: it.xFirst ? `${ax}, וגם ${av}` : `${av}, וגם ${ax}`,
      lesson: lesson(),
      steps: it.xFirst ? [X, V] : [V, X],
    };
  };
}
