/* "הנקודה על הישר?" (qtypes lf-6-2-b), tab "תרגול נוסף" of chapter "6. משוואת y=mx+b" (unit "תרגול").
   A line and a point P: step 1 substitute P's x (typed y), step 2 is P on the line?
   Pure logic, no React. Tests: node --test src/topics/linear-function/point-on-line.test.mjs
   Card: m in ±2..±5, b in −9..9 (b = 0 on 10%), x₀ in −5..5 without 0 and 1; 25% of the lines with b ≠ 0 are
   written with the free number first (y = 1 + 3x). On the line 50%; off: P's y is a slip's value (60%) or the
   right y ± 1..3. |every value| ≤ 40.
   Until step 1 is over P shows only its x (with P's y in view, "copy it" would win step 1 on every on-line card).
   Slips of step 1 (each only where it applies; the guard redraws a card where two of them, or one and the right y,
   are equal — Fable: the b slips apply only when b ≠ 0, so b = 0 cards stay):
     noB   m·x₀          (b ≠ 0)  forgot to add b
     bSign m·x₀ − b      (b ≠ 0)  the sign of b
     add   m + x₀ + b             "3x" read as 3 + x
     neg   −m·x₀ + b     (m < 0 or x₀ < 0)  the sign of the product
   No step-1 line holds P's y (only m, b, x₀). */
import { ri, pick, br, lineStr, checkNums } from './more-kit.js';

export const TEXT = {
  title: 'הנקודה על הישר?',
  label1: 'הצבה',
  label2: 'על הישר?',
  yes: 'כן, הנקודה על הישר',
  no: 'לא, הנקודה לא על הישר',
  lesson: 'נקודה נמצאת על הישר רק אם היא מקיימת את המשוואה: מציבים את ה-[[x]] שלה ובודקים אם יוצא ה-[[y]] שלה',
};

export function slips(m, b, x0) {
  const out = [];
  if (b !== 0) out.push({ key: 'noB', v: m * x0 }, { key: 'bSign', v: m * x0 - b });
  out.push({ key: 'add', v: m + x0 + b });
  if (m < 0 || x0 < 0) out.push({ key: 'neg', v: -m * x0 + b });
  return out;
}

export function make(r = Math.random) {
  const on = r() < 0.5;
  const zeroB = r() < 0.1;
  for (;;) {
    const m = ri(r, 2, 5) * pick(r, [-1, 1]);
    const b = zeroB ? 0 : ri(r, 1, 9) * pick(r, [-1, 1]);
    const x0 = pick(r, [-5, -4, -3, -2, -1, 2, 3, 4, 5]);
    const y = m * x0 + b;
    const sl = slips(m, b, x0);
    const vals = [y, ...sl.map((s) => s.v)];
    if (new Set(vals).size !== vals.length) continue;
    const flip = b !== 0 && r() < 0.25;
    let py = y, offKind = null;
    if (!on) {
      if (r() < 0.6) { const s = pick(r, sl); py = s.v; offKind = s.key; } else { py = y + ri(r, 1, 3) * pick(r, [-1, 1]); offKind = 'near'; }
    }
    if ([...vals, py].some((v) => Math.abs(v) > 40)) continue;
    return { m, b, x0, y, py, on, flip, offKind, slips: sl, line: lineStr(m, b, flip), sig: `${m},${b},${x0},${py}` };
  }
}

const P = (it) => `P(${it.x0}, ${it.py})`;
/** before step 1 is over P has only its x */
export const head = (it, open) => (open
  ? `הישר [[${it.line}]] ונקודה [[P]] שבה [[x = ${it.x0}]]`
  : `הישר [[${it.line}]] והנקודה [[${P(it)}]]`);

export const intro1 = (it) => `הציבו [[x = ${it.x0}]] במשוואת הישר`;
export const rows1 = () => [{ name: 'y =', unit: '' }];
const mx = (m) => (m === 1 ? 'x' : m === -1 ? '-x' : `${m}x`);
const bText = (b) => `[[b = ${b}]]`;
export function msg1(it, v) {
  const s = it.slips.find((q) => q.v === v);
  switch (s && s.key) {
    case 'noB': return `אחרי הכפל צריך להוסיף גם את המספר החופשי ${bText(it.b)}`;
    case 'bSign': return `שימו לב לסימן של המספר החופשי: ${bText(it.b)}`;
    case 'add': return `[[${mx(it.m)}]] פירושו [[${it.m}]] כפול [[x]]: כופלים, לא מחברים`;
    case 'neg': return `כפל במספר שלילי: בדקו את הסימן של [[${it.m} · ${br(it.x0)}]]`;
    default: return it.b ? `הציבו [[${it.x0}]] במקום [[x]] וחשבו: קודם כפל, אחר כך המספר החופשי` : `הציבו [[${it.x0}]] במקום [[x]] וכפלו`;
  }
}
export const check1 = (it, vals) => checkNums([it.y], vals, (i, v) => msg1(it, v), ['[[y]]']);
export function solved1(it) {
  const tail = it.b ? ` ${it.b < 0 ? '-' : '+'} ${Math.abs(it.b)}` : '';
  return `[[y = ${it.m} · ${br(it.x0)}${tail} = ${it.y}]]`;
}

/* step 2 */
export const ask2 = (it) => `האם [[${P(it)}]] על הישר?`;
export const opts2 = () => [{ key: 'yes', text: TEXT.yes }, { key: 'no', text: TEXT.no }];
export const right2 = (it) => (it.on ? 'yes' : 'no');
const gives = (it) => `על הישר, כאשר [[x = ${it.x0}]] יוצא [[y = ${it.y}]]`;
export const msg2 = (it) => (it.on
  ? `${gives(it)}: בדיוק ה-[[y]] של [[P]]`
  : `${gives(it)}, אבל ל-[[P]] יש [[y = ${it.py}]]`);
export const why2 = (it) => (it.on
  ? `${gives(it)}: בדיוק ה-[[y]] של [[P]], ולכן הנקודה על הישר`
  : `${gives(it)}, אבל ל-[[P]] יש [[y = ${it.py}]], ולכן הנקודה לא על הישר`);
