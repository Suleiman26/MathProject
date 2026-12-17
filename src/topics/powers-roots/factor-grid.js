/* "מלבן של גורמים" (qtypes pr-2-3-d), tab "תרגול נוסף" of chapter "2. חוקי חזקות", group "3. חזקה של חזקה".
   (Bᵃ)ʳ drawn as a rectangle of factors: a factors in every row, r rows. Two sliders (2–12) reshape it; find four
   different rectangles equal to the target power B^T. The count of factors is rows × columns, like an area.
   Pure logic, no React. Tests: node --test src/topics/powers-roots/factor-grid.test.mjs
   Text convention: math inside Hebrew is [[…]] (M, src/topics/new/rich.jsx). */

export const MIN = 2;
export const MAX = 12;
export const NEED = 4;
export const TARGETS = [12, 18, 20, 24, 30, 36]; // each has at least 4 pairs a · r = T with a, r in 2–12
export const BASES = [2, 3, 5];
export const CARDS = BASES.flatMap((base) => TARGETS.map((t) => ({ base, t })));
const IDEA = { base: 2, t: 12 };

export const keyOf = (a, r) => `${a}:${r}`;
export function pairsOf(it) {
  const out = [];
  for (let a = MIN; a <= MAX; a++) for (let r = MIN; r <= MAX; r++) if (a * r === it.t) out.push([a, r]);
  return out;
}
export const powPow = (B, a, r) => `(${B}^${a})^${r}`;
export const flat = (B, e) => `${B}^{${e}}`;

export const TEXT = {
  title: 'מלבן של גורמים',
  intro: 'בכל שורה יש [[a]] גורמים, ויש [[b]] שורות. הזיזו את המחוונים ומצאו ארבעה מלבנים שונים ששווים לחזקה שבמטרה.',
  label: 'מצאו ארבעה מלבנים',
  aLabel: 'גורמים בשורה',
  rLabel: 'מספר השורות',
  slot: (k) => `מלבן ${k}`,
  check: 'בדיקה',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
  dup: 'את המלבן הזה כבר מצאתם. הזיזו את המחוונים למלבן אחר.',
  win: 'כל הכבוד! מצאתם ארבעה מלבנים.',
};
export const question = (it) => `מצאו ארבעה זוגות של [[a]] ו-[[b]] שעבורם [[(${it.base}^{a})^{b} = ${flat(it.base, it.t)}]].`;

/** first visit: the idea's own card; then shuffled bags, never a card again within 8 */
export function makeDeck(rand = Math.random, { idea = false } = {}) {
  const pick = (k) => Math.floor(rand() * k) % k;
  let first = idea ? [IDEA] : [];
  let bag = [];
  const recent = [];
  const id = (c) => `${c.base}:${c.t}`;
  return () => {
    let c;
    if (first.length) c = first.shift();
    else {
      if (!bag.length) {
        bag = CARDS.slice();
        for (let i = bag.length - 1; i > 0; i--) { const j = pick(i + 1); [bag[i], bag[j]] = [bag[j], bag[i]]; }
      }
      let i = bag.findIndex((x) => !recent.includes(id(x)));
      if (i < 0) i = 0;
      c = bag.splice(i, 1)[0];
    }
    recent.push(id(c)); if (recent.length > 8) recent.shift();
    return { ...c };
  };
}

const rowsOf = (a, r) => `[[${r}]] שורות של [[${a}]] גורמים`;

/** the sliders at (a, r) → { dup } | { ok, left } | { trap, msg } */
export function check(it, a, r, found = [], wrongBefore = 0) {
  const { base: B, t: T } = it;
  if (a * r === T) {
    if (found.includes(keyOf(a, r))) return { dup: true };
    return { ok: true, left: NEED - found.length - 1 };
  }
  if (a + r === T) {
    return { trap: 'add', msg: `[[${a} + ${r} = ${T}]], אבל במלבן יש ${rowsOf(a, r)}: [[${a} · ${r} = ${a * r}]] גורמים, כלומר [[${powPow(B, a, r)} = ${flat(B, a * r)}]].` };
  }
  let msg = `במלבן ${rowsOf(a, r)}: [[${a} · ${r} = ${a * r}]] גורמים, כלומר [[${powPow(B, a, r)} = ${flat(B, a * r)}]] ולא [[${flat(B, T)}]].`;
  if (wrongBefore >= 1) msg += ` חפשו שני מספרים שהמכפלה שלהם ${T}.`;
  return { trap: a * r < T ? 'low' : 'high', msg };
}

const LEFT = ['', 'עוד מלבן אחד.', 'עוד שני מלבנים.', 'עוד שלושה מלבנים.'];
export const okLine = (it, a, r, left) => `נמצא: [[${powPow(it.base, a, r)} = ${flat(it.base, it.t)}]]. ${LEFT[left] || ''}`.trim();

export function lesson(it, pairs) {
  const prods = pairs.map(([a, r]) => `[[${a} · ${r} = ${it.t}]]`).join(', ');
  return `בכל מלבן מספר הגורמים הוא מספר השורות כפול מספר הגורמים בשורה: ${prods}. לכן בחזקה של חזקה כופלים את המעריכים: [[(${it.base}^{a})^{b} = ${it.base}^{a · b}]].`;
}

/* the screen (./PairHunt.jsx): x = a (factors in a row), y = r (rows) */
export const SL = {
  x: { name: 'a', label: TEXT.aLabel, min: MIN, max: MAX, start: 2 },
  y: { name: 'b', label: TEXT.rLabel, min: MIN, max: MAX, start: 2 },
};
export const readout = (it, a, r) => [powPow(it.base, a, r), `= ${flat(it.base, a * r)}`];
export const sub = (it, a, r) => `${rowsOf(a, r)}: [[${a} · ${r} = ${a * r}]] גורמים`;
export const slotMath = (it, a, r) => powPow(it.base, a, r);
export const slotSub = (it, a, r) => `${a} · ${r} = ${a * r}`;
