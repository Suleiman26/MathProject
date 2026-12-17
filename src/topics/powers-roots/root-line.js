/* "שורש על הציר" (qtypes pr-4-1-d), tab "תרגול נוסף" of chapter "4. שורשים", group "א. שורשים מדויקים".
   Two non-exact roots per card, one at a time: tap a piece [a, a+1] of the main axis (2…10) to magnify it, put
   the point on a tenth, "בדיקה". Right when the point is less than a tenth from √N, checked with whole numbers
   only: P = tenths, right ⇔ (P − 1)² < 100N < (P + 1)². After every check the square of the point is shown.
   Pure logic, no React. Tests: node --test src/topics/powers-roots/root-line.test.mjs
   Text convention: math inside Hebrew is [[…]] (roots via the shared <Root>). No full stop right after math. */

export const AMIN = 2;
export const AMAX = 10;
const isq = (n) => { let r = Math.floor(Math.sqrt(n)); while (r * r > n) r--; while ((r + 1) * (r + 1) <= n) r++; return r; };
export const POOL = (() => { const a = []; for (let n = 5; n <= 99; n++) if (isq(n) ** 2 !== n) a.push(n); return a; })();
/** the whole part of √N */
export const floorRoot = (n) => isq(n);
/** the tenths (P) accepted for √N: always the two that bracket it */
export function accepted(n) { const m = isq(100 * n); return [m, m + 1]; }
export const isRight = (n, P) => (P - 1) ** 2 < 100 * n && 100 * n < (P + 1) ** 2;
/** the tenth nearest to √N (for "show"): compare 100N with (m + ½)² ⇔ 400N with (2m + 1)² */
export function nearest(n) { const m = isq(100 * n); return 400 * n > (2 * m + 1) ** 2 ? m + 1 : m; }

/** P tenths → "7.1" / "7" */
export const tenth = (P) => (P % 10 === 0 ? `${P / 10}` : `${Math.floor(P / 10)}.${P % 10}`);
/** (P/10)² exactly: "50.41" */
export function sq(P) {
  const s = P * P;
  const w = Math.floor(s / 100), f = s % 100;
  if (!f) return `${w}`;
  return `${w}.${String(f).padStart(2, '0').replace(/0$/, '')}`;
}
export const sqLine = (P) => `${tenth(P)}^2 = ${sq(P)}`;

const IDEA = [50, 30];
/** a card: { ns: [N1, N2] } — two roots in different pieces */
export function makeDeck(rand = Math.random, { idea = false } = {}) {
  const pick = (a) => a[Math.floor(rand() * a.length) % a.length];
  let first = idea;
  const seen = [];
  return () => {
    let ns;
    if (first) { first = false; ns = IDEA.slice(); } else {
      let guard = 0;
      do { const a = pick(POOL); let b; do b = pick(POOL); while (isq(b) === isq(a)); ns = [a, b]; }
      while (ns.some((n) => seen.includes(n)) && ++guard < 100);
    }
    seen.push(...ns); while (seen.length > 10) seen.shift();
    return { ns };
  };
}

export const TEXT = {
  title: 'שורש על הציר',
  intro: 'לחצו על קטע בציר כדי להגדיל אותו. בהגדלה גררו את הנקודה או לחצו על המקום, ודייקו עם הכפתורים.',
  label: 'מקמו את השורש על הציר',
  lens: (a) => `הקטע שבין ${a} ל-${a + 1}, בהגדלה`,
  pickSeg: 'לחצו על הקטע של הציר שבו נמצא השורש',
  pickPt: 'לחצו על הציר המוגדל כדי לשים את הנקודה',
  chosen: 'המקום שבחרתם:',
  check: 'בדיקה',
  show: 'הצגת התשובה',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
  win: 'כל הכבוד!',
  less: 'עשירית שמאלה',
  more: 'עשירית ימינה',
  seg: (a) => `הקטע שבין ${a} ל-${a + 1}`,
};
export const ask = (n, i) => (i === 0 ? `מקמו את [[√${n}]] על הציר, בדיוק של עשירית` : `עכשיו מקמו את [[√${n}]]`);

/** a check: point P (tenths) on the magnified piece [seg, seg+1] → { ok, msg } | { trap, msg };
    the square of the point is always shown */
export function check(n, P, seg = Math.floor(P / 10)) {
  const a = isq(n);
  const S = `[[${sqLine(P)}]]`;
  const R = `[[√${n}]]`;
  if (isRight(n, P)) return { ok: true, msg: `נכון: ${between(n, P)}` };
  if (seg !== a) {
    const why = seg < a ? `[[${seg + 1}^2 = ${(seg + 1) ** 2}]] קטן מ-[[${n}]]` : `[[${seg}^2 = ${seg * seg}]] גדול מ-[[${n}]]`;
    return { trap: 'piece', msg: `${S}, רחוק מ-[[${n}]]: ${R} אינו בין ${seg} ל-${seg + 1}, כי ${why}` };
  }
  if (P * P < 100 * n) return { trap: 'low', msg: `${S}, קטן מ-[[${n}]], ולכן ${R} נמצא ימינה יותר` };
  return { trap: 'high', msg: `${S}, גדול מ-[[${n}]], ולכן ${R} נמצא שמאלה יותר` };
}

/** the two tenths around √N, P one of them: "[[6.7^2 = 44.89]] ו-[[6.8^2 = 46.24]], ולכן [[√46]] נמצא בין …" */
export function between(n, P) {
  const lo = P * P < 100 * n ? P : P - 1;
  return `[[${sqLine(lo)}]] ו-[[${sqLine(lo + 1)}]], ולכן [[√${n}]] נמצא בין [[${tenth(lo)}]] ל-[[${tenth(lo + 1)}]]`;
}

/** the closing line; ps = the points placed */
export function lesson(ns, ps) {
  const lo = (n, P) => (P * P < 100 * n ? P : P - 1);
  const parts = ns.map((n, i) => `[[√${n}]] נמצא בין [[${tenth(lo(n, ps[i]))}]] ל-[[${tenth(lo(n, ps[i]) + 1)}]]`);
  return `שורש שאינו מדויק הוא מספר רגיל עם מקום על הציר: ${parts.join(', ו-')}`;
}
