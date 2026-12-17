/* Shared by the number steps of the statistics "תרגול נוסף" types (st-2-4-b, st-2-5-b; UI: ./more-ui.jsx NumStep).
   Pure logic, no React. */

/** what the student typed → a number, or null. Accepts "13400", "13,400", "13 400", "77.5", "77,5", "−3", "₪". */
export function readNum(s) {
  let t = String(s == null ? '' : s).trim().replace(/[−–]/g, '-').replace(/[₪\s ]/g, '');
  t = /^-?[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(t) ? t.replace(/,/g, '') : t.replace(',', '.');
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(t)) return null;
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
}
export const same = (a, b) => a != null && b != null && Math.abs(a - b) < 1e-6;
/** 13400 → "13,400"; 77.5 → "77.5" */
export const th = (v) => {
  const r = Math.round(v * 100) / 100;
  const [i, d] = String(Math.abs(r)).split('.');
  return (r < 0 ? '-' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (d ? `.${d}` : '');
};

/**
 * Check a step of number boxes. answers: the right numbers; vals: the typed texts; msgFor(i, v) → the message
 * for a wrong value v in box i. Returns { empty } (nothing typed), { missing: [i…], note } (some box empty or
 * not a number: a note, not counted), or { ok: [bool…], msgs: [text of every wrong box, in order] }.
 */
export function checkBoxes(answers, vals, msgFor, names) {
  if (vals.every((v) => !String(v || '').trim())) return { empty: true };
  const nums = vals.map(readNum);
  const missing = nums.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
  if (missing.length) {
    const blank = missing.filter((i) => !String(vals[i] || '').trim());
    const list = missing.map((i) => `ה${names[i]}`);
    const what = list.length < 2 ? list[0] : `${list.slice(0, -1).join(', ')} ו${list[list.length - 1]}`;
    return { missing, note: blank.length === missing.length ? `השלימו גם את ${what}.` : `בתיבה של ${what} כתבו מספר בלבד.` };
  }
  const ok = nums.map((v, i) => same(v, answers[i]));
  return { ok, msgs: ok.map((x, i) => (x ? null : msgFor(i, nums[i]))).filter(Boolean) };
}

/* ── fractions (qtypes st-3-1-g, st-3-1-c, st-4-1-c: a NumStep row with `frac: true` gives [numerator, denominator]) ── */
const whole = (s) => { const v = readNum(s); return v !== null && Number.isInteger(v) ? v : null; };
/** [n, d] typed → { n, d } (whole numbers, d ≠ 0), or null */
export function readFrac(v) {
  if (!Array.isArray(v)) return null;
  const n = whole(v[0]), d = whole(v[1]);
  return n === null || d === null || d === 0 ? null : { n, d };
}
/** f (from readFrac) equals n/d exactly: cross multiplication of whole numbers, no floats */
export const sameQ = (f, n, d) => !!f && f.n * d === n * f.d;
const blankBox = (v) => (Array.isArray(v) ? v.every((x) => !String(x || '').trim()) : !String(v || '').trim());
const partBlank = (v) => (Array.isArray(v) ? v.some((x) => !String(x || '').trim()) : !String(v || '').trim());

/**
 * Like checkBoxes, for rows of numbers AND fractions. answers[i]: a number, or [n, d] for a fraction row.
 * names[i]: the box's full name for the notes (e.g. 'ההסתברות לכדורסל'). msgFor(i, v, all) → the message for a
 * wrong box (v = a number, or { n, d }; all = every box read). Returns { empty } | { missing, note } | { ok, msgs }.
 */
export function checkMixed(answers, vals, msgFor, names) {
  if (vals.every(blankBox)) return { empty: true };
  const read = vals.map((v, i) => (Array.isArray(answers[i]) ? readFrac(v) : readNum(v)));
  const missing = read.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
  if (missing.length) {
    const list = missing.map((i) => names[i]);
    const what = list.length < 2 ? list[0] : `${list.slice(0, -1).join(', ')} ו${list[list.length - 1]}`;
    if (missing.every((i) => partBlank(vals[i]))) return { missing, note: `השלימו גם את ${what}.` };
    const fr = missing.some((i) => Array.isArray(answers[i]));
    return { missing, note: fr ? `בתיבות של ${what} כתבו מספרים שלמים (המכנה לא [[0]]).` : `בתיבה של ${what} כתבו מספר בלבד.` };
  }
  const ok = read.map((v, i) => (Array.isArray(answers[i]) ? sameQ(v, answers[i][0], answers[i][1]) : same(v, answers[i])));
  return { ok, read, msgs: ok.map((x, i) => (x ? null : msgFor(i, read[i], read))).filter(Boolean) };
}
