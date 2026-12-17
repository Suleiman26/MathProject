/* "גדר לגינה ריבועית" (qtypes pr-4-3-c), tab "תרגול נוסף" of chapter "4. שורשים", group "ג. פעולות עם שורשים".
   A square garden of area N = a²·b m² (a 2–6, b square-free). Step 1: the side a√b (simplified); step 2: the fence,
   S·a√b exactly (S = 4 sides, or 3 when one side leans on the house wall); step 3: the fence rounded to a tenth,
   with √b given to three decimals (this page has no side calculator: src/lib/calc-topics.js). Only items where
   S·a·(√b to 3 decimals) and the exact S·a√b round to the same tenth are used (tested).
   Pure logic, no React. Screen: ./RootSteps.jsx with the garden drawing of ./GardenFence.jsx (Fig).
   Tests: node --test src/topics/powers-roots/garden-fence.test.mjs */
import { ri, sp, readAll, deckOf, BASE_TEXT, countLine, readDec, decText } from './root-typed.js';

const B = BigInt;
export const B_LIST = [2, 3, 5, 6, 7, 10, 11];
export function isqrt(n) { n = B(n); if (n < 2n) return n; let x = B(Math.floor(Math.sqrt(Number(n)))); while (x * x > n) x--; while ((x + 1n) * (x + 1n) <= n) x++; return x; }
export const squareFree = (r) => { for (let k = 2; k * k <= r; k++) if (r % (k * k) === 0) return false; return r >= 2; };
/** round(√m · 10^p) exactly (never a tie: √m is irrational or whole) */
export function rootRound(m, p) {
  const M = B(m) * 100n ** B(p);
  const r0 = isqrt(M);
  return 4n * M >= (2n * r0 + 1n) ** 2n ? r0 + 1n : r0;
}

export function items() {
  const out = [];
  for (let a = 2; a <= 6; a++) for (const b of B_LIST) for (const S of [4, 3]) {
    const k = S * a;
    const R = rootRound(k * k * b, 1);              // the fence in tenths, exact
    const H = rootRound(b, 3);                      // √b in thousandths
    const RH = (B(k) * H + 50n) / 100n;             // k · (√b ≈) in tenths, rounded half up
    if (RH !== R) continue;
    out.push({ a, b, S, N: a * a * b, k, R: Number(R), H: Number(H) });
  }
  return out;
}
export const ITEMS = items();

export const TEXT = {
  ...BASE_TEXT,
  title: 'גדר לגינה ריבועית',
  intro: 'תשובה עם שורש היא אורך אמיתי. מצאו אותו מדויק, ואז בעיגול לעשירית.',
  story4: 'גינה ריבועית ששטחה',
  story3: 'גינה ריבועית ששטחה',
  m2: 'מ״ר',
  around4: 'מסביב לגינה בונים גדר.',
  around3: 'בונים גדר משלושה צדדים. הצד הרביעי צמוד לקיר הבית.',
  wall: 'קיר הבית',
  fence: 'גדר',
  side: 'צלע',
  l1: 'אורך הצלע, מפושט',
  l2: 'אורך הגדר, מדויק',
  l3: 'אורך הגדר, בעיגול לעשירית',
  a1: 'כתבו את אורך הצלע במטרים, כשורש מפושט.',
  a2_4: 'הגדר מקיפה את כל הגינה. כתבו את אורכה המדויק, מפושט.',
  a2_3: 'הגדר בנויה משלושה צדדים בלבד. כתבו את אורכה המדויק, מפושט.',
  int: 'כתבו בכל תיבה מספר שלם: המספר שלפני השורש והמספר שבתוכו.',
  dec: 'כתבו את האורך בעיגול לעשירית: מספר עם ספרה אחת אחרי הנקודה, כמו 12.5',
};
export { countLine };
export const hText = (it) => decText(it.H, 3);
export const roundText = (it) => decText(it.R, 1);

/** a√b-shaped answer: target c√b with c²·b = want */
function rootAnswer(vals, c, b) {
  const r = readAll(vals, 2, TEXT.int);
  if (!r.nums) return { r };
  const [x, y] = r.nums;
  return { x, y, ok: x === c && y === b, same: x >= 1 && y >= 1 && x * x * y === c * c * b };
}

export function check1(it, vals) {
  const { r, x, y, ok, same } = rootAnswer(vals, it.a, it.b);
  if (r) return r;
  if (ok) return { ok: true };
  if (same) return { note: `השוויון נכון, אבל עוד אפשר לפשט: ב-[[√${y}]] יש גורם שהוא ריבוע.` };
  if (x === it.a * it.a && y === it.b) return { msg: `מהשורש יוצא השורש של הריבוע: [[${sp(`√${it.a * it.a} = ${it.a}`)}]]` };
  return { msg: `השטח הוא הצלע בריבוע, אבל [[${sp(`(${x}√${y})^2 = ${x * x * y}`)}]], ולא [[${it.N}]]` };
}

export function check2(it, vals) {
  const { r, x, y, ok, same } = rootAnswer(vals, it.k, it.b);
  if (r) return r;
  if (ok) return { ok: true };
  if (same) return { note: `השוויון נכון, אבל עוד אפשר לפשט: ב-[[√${y}]] יש גורם שהוא ריבוע.` };
  const side = `${it.a}√${it.b}`;
  if (x === it.a && y === it.b) return { msg: `זה אורך הצלע. בגדר יש [[${it.S}]] צלעות כאלה.` };
  if (x === (7 - it.S) * it.a && y === it.b) return { msg: it.S === 3 ? 'הגדר רק משלושה צדדים: הצד הרביעי צמוד לקיר.' : 'הגדר מקיפה את כל ארבעת הצדדים.' };
  if (x === it.a && y === it.S * it.b) return { msg: `את [[${it.S}]] כופלים במספר שלפני השורש, לא במספר שבתוכו.` };
  return { msg: `הגדר היא [[${it.S}]] צלעות של [[${side}]]: כופלים ב-[[${it.S}]] את המספר שלפני השורש.` };
}

export function check3(it, vals) {
  const v = readDec(vals[0]);
  if (v === '') return { empty: true };
  if (Number.isNaN(v) || v === undefined) return { note: TEXT.dec };
  const tenths = (x) => v.n * 10n === B(x) * v.d;         // the typed value equals x tenths
  if (tenths(it.R)) return { ok: true };
  if (v.d !== 10n) return { note: TEXT.dec };
  const hund = rootRound(it.k * it.k * it.b, 2);           // the exact value in hundredths (rounded)
  const floorT = isqrt(B(it.k * it.k * it.b) * 100n);     // the exact value in tenths, cut
  const sideT = rootRound(it.a * it.a * it.b, 1);          // the side rounded first
  const h = `√${it.b} ≈ ${hText(it)}`;
  if (tenths(floorT) && floorT !== B(it.R)) return { msg: `בדקו את העיגול: הספרה שאחרי העשיריות היא [[${Number(hund % 10n)}]], ולכן מעגלים כלפי מעלה.` };
  if (tenths(sideT * B(it.S)) && sideT * B(it.S) !== B(it.R)) return { msg: `עגלו רק בסוף: חשבו [[${sp(`${it.k} · ${hText(it)}`)}]] ורק אז עגלו.` };
  if (tenths(sideT)) return { msg: `זה אורך הצלע. בגדר יש [[${it.S}]] צלעות כאלה.` };
  if (tenths(it.k * it.b * 10)) return { msg: `[[√${it.b}]] אינו [[${it.b}]]: היעזרו ב-[[${sp(h)}]]` };
  return { msg: `חשבו [[${sp(`${it.k} · ${hText(it)}`)}]] ועגלו לעשירית.` };
}

export const lesson = (it) => `[[${it.k}√${it.b}]] מטרים הם אורך אמיתי: בערך [[${roundText(it)}]] מטרים של גדר.`;

export function makeDeck(r = Math.random) {
  const pick = deckOf((rr) => ITEMS[ri(rr, 0, ITEMS.length - 1)], r, 10, (x, y) => x === y);
  return () => {
    const it = pick();
    return {
      key: `gf,${it.a},${it.b},${it.S},${r()}`,
      it,
      qAria: `גינה ריבועית ששטחה ${it.N} מטרים רבועים. ${it.S === 4 ? TEXT.around4 : TEXT.around3}`,
      lesson: lesson(it),
      steps: [
        {
          label: TEXT.l1, ask: TEXT.a1,
          row: [{ t: 'in', aria: 'המספר שלפני השורש' }, { t: 'root', parts: [{ t: 'in', aria: 'המספר שבתוך השורש' }] }],
          check: (vals) => check1(it, vals),
          solved: `√${it.N} = √(${it.a * it.a} · ${it.b}) = ${it.a}√${it.b}`,
        },
        {
          label: TEXT.l2, ask: it.S === 4 ? TEXT.a2_4 : TEXT.a2_3,
          row: [{ t: 'in', aria: 'המספר שלפני השורש' }, { t: 'root', parts: [{ t: 'in', aria: 'המספר שבתוך השורש' }] }],
          check: (vals) => check2(it, vals),
          solved: `${it.S} · ${it.a}√${it.b} = ${it.k}√${it.b}`,
        },
        {
          label: TEXT.l3, ask: `היעזרו ב-[[${sp(`√${it.b} ≈ ${hText(it)}`)}]] ועגלו את התוצאה לעשירית.`,
          row: [{ t: 'm', s: `${it.k}√${it.b} ≈` }, { t: 'in', aria: 'אורך הגדר בעיגול לעשירית', wide: true, dec: true }],
          check: (vals) => check3(it, vals),
          solved: `${it.k}√${it.b} ≈ ${it.k} · ${hText(it)} ≈ ${roundText(it)}`,
        },
      ],
    };
  };
}
