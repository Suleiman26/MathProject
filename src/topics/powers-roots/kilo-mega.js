/* "קילו, מגה, גיגה" (qtypes pr-2-1-g), tab "תרגול נוסף" of chapter "2. חוקי חזקות" (unit "1. כפל חזקות").
   Memory units as powers of 10: every unit is 10³ of the one below it (decimal / SI: 1 קילו-בייט = 10³ בייט,
   1 מגה-בייט = 10⁶ בייט, 1 גיגה-בייט = 10⁹ בייט). A short story, then two questions; question 2 builds on
   the answer of question 1. The student writes each answer as a power of 10 (only the exponent is typed).
   Families: L = Sulaiman's own example (always the first exercise), F = files (count × size, then a unit
   down), D = devices (a unit down, then × count).
   Pure logic, no React. Tests: node --test src/topics/powers-roots/kilo-mega.test.mjs

   All arithmetic is with whole numbers (the exponents); the tests check every item in BigInt bytes.
   Text convention: math inside Hebrew is [[…]] (drawn by M, src/topics/new/rich.jsx): "^n" is a raised
   exponent ("^{12}", "^{3+1}" when it is longer than one digit), "·" a dot. 10¹ is always written "10". */

/** a power of 10 as written: 10^1 → "10", 10^12 → "10^{12}" */
export const P = (e) => (e === 1 ? '10' : `10^${String(e).length > 1 ? `{${e}}` : e}`);

/* ── Units ─────────────────────────────────────────────────────────────── */
// index i: one unit = 10^(3i) bytes
export const U = ['בייט', 'קילו-בייט', 'מגה-בייט', 'גיגה-בייט'];
const JUMPS = (j) => Array.from({ length: j }, () => '10^3').join(' · ');   // never "= 10^6"
const TIMES = { 1: 'פעם אחת', 2: 'פעמיים', 3: 'שלוש פעמים' };

/* ── The items ─────────────────────────────────────────────────────────── */
export const NAMES = ['נועה', 'עידו', 'מאיה', 'נדב', 'שירה', 'איתי'];
// F: [key, singular, plural, gender, size exponent s, unit index, counts, story]
export const THINGS = [
  { key: 'photo', sg: 'תמונה', pl: 'תמונות', g: 'f', s: 1, u: 2, cs: [1, 2, 3, 4], story: 'בטלפון של {name} יש {C} תמונות, וכל תמונה תופסת {S} מגה-בייט.' },
  { key: 'song', sg: 'שיר', pl: 'שירים', g: 'm', s: 1, u: 2, cs: [1, 2, 3], story: 'ברשימת השירים של {name} יש {C} שירים, וכל שיר תופס {S} מגה-בייט.' },
  { key: 'clip', sg: 'סרטון', pl: 'סרטונים', g: 'm', s: 2, u: 2, cs: [1, 3], story: 'בתיקייה של {name} יש {C} סרטונים, וכל סרטון תופס {S} מגה-בייט.' },
  { key: 'movie', sg: 'סרט', pl: 'סרטים', g: 'm', s: 1, u: 3, cs: [1, 2], story: 'בספריית הסרטים של {name} יש {C} סרטים, וכל סרט תופס {S} גיגה-בייט.' },
  { key: 'doc', sg: 'מסמך', pl: 'מסמכים', g: 'm', s: 2, u: 1, cs: [1, 3, 4], story: 'באתר של בית הספר יש {C} מסמכים, וכל מסמך תופס {S} קילו-בייט.' },
];
// D: a device of 10^s גיגה-בייט; question 1 = a unit j below, question 2 = 10^c such devices
export const DEVICES = [
  { key: 'card', pl: 'כרטיסים', s: 2, cs: [1, 2, 3], story: 'בכרטיס זיכרון יש {S} גיגה-בייט.', where: 'בכרטיס', each: 'בכל כרטיס', one: 'בכרטיס אחד', place: 'בחנות יש {C} כרטיסים כאלה.' },
  { key: 'drive', pl: 'כוננים', s: 3, cs: [1, 2], story: 'בכונן של מחשב יש {S} גיגה-בייט.', where: 'בכונן', each: 'בכל כונן', one: 'בכונן אחד', place: 'במעבדת המחשבים יש {C} כוננים כאלה.' },
  { key: 'phone', pl: 'טלפונים', s: 2, cs: [1, 2], story: 'בטלפון של {name} יש זיכרון של {S} גיגה-בייט.', where: 'בזיכרון של הטלפון', each: 'בכל טלפון', one: 'בטלפון אחד', place: 'בשכבה יש {C} טלפונים כאלה.' },
];

/* Each item: from = the unit of the story, to = the unit of the answer of question 2 (F) / of both (D);
   x1, x2 = the right exponents; f1, f2 = the exponents of the factors of each question (they add up to
   x1, x2). F: f1 = [c, s], f2 = [x1, 3 × j]. D: f1 = [s, 3 × j], f2 = [x1, c]. */
function buildItems() {
  const F = [], D = [];
  for (const t of THINGS) for (const c of t.cs) for (let j = 1; j <= 2; j++) {
    if (t.u - j < 0) continue;
    if (c === 2 && t.s === 2) continue; // 2 + 2 = 2 · 2: "multiplied the exponents" would be right
    const x1 = c + t.s;
    F.push({ id: `F:${t.key}:${c}:${j}`, fam: 'F', key: t.key, t, c, j, s: t.s, from: t.u, to: t.u - j,
      x1, x2: x1 + 3 * j, f1: [c, t.s], f2: [x1, ...Array(j).fill(3)] });
  }
  for (const d of DEVICES) for (let j = 1; j <= 3; j++) for (const c of d.cs) {
    const x1 = d.s + 3 * j;
    D.push({ id: `D:${d.key}:${j}:${c}`, fam: 'D', key: d.key, t: d, c, j, s: d.s, from: 3, to: 3 - j,
      x1, x2: x1 + c, f1: [d.s, ...Array(j).fill(3)], f2: [x1, c] });
  }
  return { F, D };
}
export const ITEMS = buildItems();
/** Sulaiman's example: MB → B (10³ · 10³), then GB → B (10³ · 10⁶) */
export const IDEA = { id: 'L', fam: 'L', key: 'idea', j: 2, from: 2, to: 0, x1: 6, x2: 9, f1: [3, 3], f2: [3, 6] };

/* ── Deck ──────────────────────────────────────────────────────────────── */
// The idea's example first; then shuffled bags of 5 (F ×3, D ×2). In a family a thing uniformly, never the
// thing of the exercise before; in F then j = 2 (60%) or 1 when the thing has both; then an item uniformly.
// No item twice within 10. A name (when the story has one) never twice in a row.
// idea = false: no idea's example (a later visit of the chip in the same page session).
export const BAG = ['F', 'F', 'F', 'D', 'D'];
export function makeDeck(rand = Math.random, { idea = true } = {}) {
  const pick = (n) => Math.floor(rand() * n) % n;
  let bag = [];
  let lastKey = null;
  let lastName = null;
  let first = idea;
  const recent = [];
  const named = (it) => {
    const names = NAMES.filter((n) => n !== lastName);
    const name = names[pick(names.length)];
    lastName = name;
    return { ...it, name };
  };
  return () => {
    if (first) { first = false; return { ...IDEA }; }
    if (!bag.length) {
      bag = BAG.slice();
      for (let i = bag.length - 1; i > 0; i--) { const j = pick(i + 1); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    }
    const fam = bag.shift();
    const all = ITEMS[fam];
    const keys = [...new Set(all.map((i) => i.key))].filter((k) => k !== lastKey);
    for (let g = 0; g < 200; g++) {
      const key = keys[pick(keys.length)];
      let pool = all.filter((i) => i.key === key && !recent.includes(i.id));
      if (fam === 'F' && pool.some((i) => i.j === 2)) {
        const want = rand() < 0.6 ? 2 : 1;
        const p = pool.filter((i) => i.j === want);
        if (p.length) pool = p;
      }
      if (!pool.length) continue;
      const it = pool[pick(pool.length)];
      recent.push(it.id);
      if (recent.length > 9) recent.shift();
      lastKey = key;
      return named(it);
    }
    // never reached with this table (each thing has ≥ 3 items); stay safe
    const it = all[pick(all.length)];
    lastKey = it.key;
    return named(it);
  };
}

/* ── Writing ───────────────────────────────────────────────────────────── */
export const TEXT = {
  title: 'קילו, מגה, גיגה',
  intro: 'כל יחידת זיכרון גדולה פי [[10^3]] מהיחידה שלפניה. כתבו כל תשובה כחזקה של 10.',
  unitsTitle: 'יחידות זיכרון',
  // small to big: "the one before" of each unit is the line above it
  units: ['בקילו-בייט יש [[10^3]] בייט.', 'במגה-בייט יש [[10^3]] קילו-בייט.', 'בגיגה-בייט יש [[10^3]] מגה-בייט.'],
  kilo: 'כאן, כמו בקילוגרם ובקילומטר, קילו הוא [[10^3 = 1,000]].',
  // fixed: they are the step names in the answer stats
  labels: { 1: 'שאלה 1 — כתבו כחזקה של 10', 2: 'שאלה 2 — כתבו כחזקה של 10' },
  aria: 'המעריך של 10',
};
export const NOTE = {
  whole: 'בתיבה כותבים רק את המעריך של 10, ולא את המספר כולו.',
  exp: 'כתבו בתיבה רק את המעריך, מספר שלם אחד.',
};
export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);

const fill = (s, it) => s.replace('{name}', it.name || NAMES[0]).replace('{C}', `[[${P(it.c)}]]`).replace('{S}', `[[${P(it.s)}]]`);

/** the story line above the questions */
export function story(it) {
  if (it.fam === 'L') return 'במגה-בייט יש [[10^3]] קילו-בייט, ובקילו-בייט יש [[10^3]] בייט.';
  return fill(it.t.story, it);
}
/** the question of a step */
export function question(it, step) {
  if (it.fam === 'L') return step === 1 ? 'כמה בייט יש במגה-בייט?' : 'ובגיגה-בייט, שהוא [[10^3]] מגה-בייט?';
  if (it.fam === 'F') {
    return step === 1
      ? `כמה ${U[it.from]} ${it.t.g === 'f' ? 'תופסות' : 'תופסים'} כל ה${it.t.pl} יחד?`
      : `וכמה ${U[it.to]} זה?`;
  }
  return step === 1 ? `כמה ${U[it.to]} יש ${it.t.where}?` : `${fill(it.t.place, it)} כמה ${U[it.to]} יש בכולם יחד?`;
}
/** the unit word beside the answer of a step */
export const unitOf = (it, step) => U[it.fam === 'F' && step === 1 ? it.from : it.to];
export const answer = (it, step) => (step === 1 ? it.x1 : it.x2);
export const factorsOf = (it, step) => (step === 1 ? it.f1 : it.f2);
const factorsLine = (f) => f.map(P).join(' · ');

/** the solved line of a step (for M): "10^3 · 10 = 10^{3+1} = 10^4" */
export function doneLine(it, step) {
  const f = factorsOf(it, step);
  return `${factorsLine(f)} = 10^{${f.join('+')}} = ${P(answer(it, step))}`;
}

/** the closing line */
export function lesson(it) {
  if (it.fam === 'L') return 'במגה-בייט יש [[10^6]] בייט, מיליון, ובגיגה-בייט יש [[10^9]] בייט, מיליארד.';
  if (it.fam === 'F') return `כל ה${it.t.pl} יחד: [[${factorsLine(it.f1)} = ${P(it.x1)}]] ${U[it.from]}, שהם [[${P(it.x2)}]] ${U[it.to]}.`;
  return `${it.t.one}: [[${P(it.x1)}]] ${U[it.to]}, וב-[[${P(it.c)}]] ${it.t.pl}: [[${P(it.x1)} · ${P(it.c)} = ${P(it.x2)}]] ${U[it.to]}.`;
}

/* ── Reading ───────────────────────────────────────────────────────────── */
/** "6", " 6 ", "+6", "06" → {v: 6}; "−2" → {v: -2}; {empty} | {whole} (a whole number, not an exponent) | {format} */
export function readExp(src) {
  let s = String(src == null ? '' : src)
    .replace(/[؜‎‏‪-‮⁦-⁩]/g, '')
    .replace(/[−–—‒﹣－]/g, '-')
    .replace(/ /g, ' ')
    .trim();
  if (!s) return { empty: true };
  if (s[0] === '+') s = s.slice(1).trim();
  if (/^-?\d+$/.test(s)) {
    const v = Number(s);
    return Math.abs(v) >= 100 ? { whole: true } : { v };
  }
  if (/^\d{1,3}(,\d{3})+$/.test(s) || /^\d{1,3}( \d{3})+$/.test(s)) return { whole: true };
  return { format: true };
}

/* ── Checking (right first, then the first mistake that fits, in this order) ─── */
/** the named mistakes of a step: [[name, typed value, text], …] in order (first that fits wins) */
export function trapsOf(it, step) {
  const L = [];
  const f = factorsOf(it, step);
  const x = answer(it, step);
  const prod = f.reduce((a, b) => a * b, 1);
  const conv = (it.fam === 'F' && step === 2) || (it.fam !== 'F' && step === 1);
  const from = U[it.from], to = U[it.to], j = it.j;
  const bare = `[[10]] הוא [[10^1]], ולכן גם הוא מוסיף [[1]] למעריך.`;
  // a forgotten factor: a bare 10, the size, the count
  if (it.fam === 'F' && step === 1) {
    const { t, c, s } = it;
    if (s === 1) L.push(['bare', x - 1, bare]);
    else L.push(['size', x - s, `כל ${t.sg} ${t.g === 'f' ? 'תופסת' : 'תופס'} [[${P(s)}]] ${U[t.u]}, ולכן כופלים גם ב-[[${P(s)}]].`]);
    if (c === 1) { if (s !== 1) L.push(['bare', x - 1, bare]); }
    else L.push(['count', x - c, `יש [[${P(c)}]] ${t.pl}, ולכן כופלים גם ב-[[${P(c)}]].`]);
  }
  if (it.fam === 'D' && step === 2) {
    const { t, c } = it;
    if (c === 1) L.push(['bare', x - 1, bare]);
    else L.push(['count', x - c, `יש [[${P(c)}]] ${t.pl} כאלה, ולכן כופלים גם ב-[[${P(c)}]].`]);
  }
  if (it.fam === 'L' && step === 2) {
    L.push(['count', 6, 'בגיגה-בייט יש [[10^3]] מגה-בייט, ובכל אחד מהם [[10^6]] בייט: [[10^3 · 10^6]].']);
  }
  // a unit step: the number before it, or the wrong way
  if (conv) {
    const x0 = x - 3 * j;
    L.push(['noConv', x0, `${to} הוא יחידה קטנה יותר, ולכן המספר גדל: בכל ${from} יש [[${JUMPS(j)}]] ${to}.`]);
    L.push(['wrongDir', x0 - 3 * j, `${to} הוא יחידה קטנה יותר, ולכן המספר גדל: המעריך עולה, ולא יורד.`]);
  }
  // question 2 without the answer of question 1
  if (step === 2) {
    if (it.fam === 'F') L.push(['prev', 3 * j, `גם התשובה של שאלה 1 נכנסת לחשבון: [[${P(it.x1)} · ${JUMPS(j)}]].`]);
    if (it.fam === 'D') L.push(['prev', it.c, `גם התשובה של שאלה 1 נכנסת לחשבון: ${it.t.each} יש [[${P(it.x1)}]] ${to}.`]);
    if (it.fam === 'L') L.push(['prev', 3, 'גם התשובה של שאלה 1 נכנסת לחשבון: במגה-בייט יש [[10^6]] בייט.']);
  }
  L.push(['prod', prod, 'בכפל חזקות עם אותו בסיס מחברים את המעריכים, ולא כופלים אותם.']);
  if (conv) {
    const x0 = x - 3 * j;
    for (let k = 1; k <= 3; k++) {
      if (k === j) continue;
      L.push([`jumps${k}`, x0 + 3 * k, `מ${from} ל${to} כופלים ${TIMES[j]} ב-[[10^3]]: [[${JUMPS(j)}]].`]);
    }
  }
  return L;
}

/** the text of a try that fits no named mistake: the 1st one asks to read again; from the 2nd on, the factors */
export function genericText(it, step, nth) {
  if (nth <= 1) return 'בדקו שוב: מצאו בסיפור וביחידות הזיכרון את כל החזקות של [[10]] שכופלים כאן.';
  return `בדקו שוב: [[${factorsLine(factorsOf(it, step))}]]. בכפל חזקות של 10 מחברים את המעריכים.`;
}

/** which mistake a typed whole exponent is: 'right' | a trap name | 'generic' */
export function judge(it, step, v) {
  if (v === answer(it, step)) return { trap: 'right' };
  const hit = trapsOf(it, step).find(([, val]) => val === v);
  return hit ? { trap: hit[0], text: hit[2] } : { trap: 'generic' };
}

/** one step's check. gen = generic tries of this step so far.
    {empty} | {note: text} (not a try) | {ok} | {trap, msg} */
export function check(it, step, src, gen = 0) {
  const r = readExp(src);
  if (r.empty) return { empty: true };
  if (r.whole) return { note: NOTE.whole };
  if (r.format) return { note: NOTE.exp };
  const j = judge(it, step, r.v);
  if (j.trap === 'right') return { ok: true };
  if (j.trap === 'generic') return { trap: 'generic', msg: genericText(it, step, gen + 1) };
  return { trap: j.trap, msg: j.text };
}

/** for a screen reader: the step's row "10 בחזקת □ מגה-בייט" */
export const rowAria = (it, step) => `${TEXT.aria}, ב${unitOf(it, step)}`;
