/* "עץ מתפצל" (qtypes pr-1-1-e): the logic of ./TreeSplit.jsx (tested by tree-split.test.mjs).
   A tree where every branch splits into the same number of branches (the base) a number of times (the exponent):
   it has base^exponent leaves. The student sets both with two sliders and must reach the target number of leaves
   in three different ways. Every target has EXACTLY three ways inside the sliders (base 2–32, exponent 1–10). */

export const BMIN = 2, BMAX = 32, KMIN = 1, KMAX = 10;
export const TARGETS = [64, 256, 729, 1024];
export const IDEA = 64;            // Sulaiman's example opens the first visit
export const NEED = 3;             // ways to find
export const BIG = 999999;         // past this the count is written in words
export const DRAW_MAX = 1024;      // the most nodes drawn in one level

export const leaves = (a, k) => a ** k; // ≤ 32^10 = 2^50: exact in a JS number

/** every (base, exponent) inside the sliders with base^exponent = t, smallest base first */
export function waysOf(t) {
  const out = [];
  for (let a = BMIN; a <= BMAX; a++) for (let k = KMIN; k <= KMAX; k++) if (leaves(a, k) === t) out.push([a, k]);
  return out;
}

/** a deck of exercises: shuffled rounds of the targets, never the same target twice in a row */
export function makeDeck(rnd = Math.random, { idea = false } = {}) {
  let bag = [], last = null, first = idea;
  return () => {
    let t;
    if (first) { first = false; t = IDEA; }
    else {
      if (!bag.length) {
        bag = TARGETS.slice();
        for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
        if (bag[bag.length - 1] === last) [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
      }
      t = bag.pop();
    }
    last = t;
    return { t, ways: waysOf(t) };
  };
}

/** a number as the student reads it: 65,536; past 999,999 in words */
export const numText = (n) => (n > BIG ? 'יותר ממיליון' : n.toLocaleString('en-US'));
export const pow = (a, k) => `${a}^${k}`;
const times = (k) => (k === 1 ? 'פיצול אחד' : `${k} פיצולים`);

/** the live line under the tree */
export function liveLine(a, k) {
  const n = leaves(a, k);
  return n > BIG ? `[[${pow(a, k)}]]: יותר ממיליון עלים` : `[[${pow(a, k)} = ${numText(n)}]] עלים`;
}

/** a check of the tree on screen. found = [[a,k], ...] already found.
    → { ok: true, done } | { warn } (already found: not counted) | { err } (a wrong try) */
export function check(it, a, k, found) {
  const t = it.t, n = leaves(a, k);
  if (n === t) {
    if (found.some(([x, y]) => x === a && y === k)) return { warn: `את [[${pow(a, k)}]] כבר מצאתם. חפשו דרך אחרת.` };
    return { ok: true, done: found.length + 1 >= NEED };
  }
  const N = numText(n);
  const has = `יש ${N} עלים`;
  if (a * k === t) {
    return { err: `לעץ [[${pow(a, k)}]] ${has} ולא ${t}. שימו לב: [[${a} · ${k} = ${t}]], אבל בחזקה כופלים את ${a} בעצמו ${k} פעמים.` };
  }
  if (it.ways.some(([x]) => x === a)) {
    return { err: `פיצול ל-${a} ענפים מתאים, אבל אחרי ${times(k)} ${has} ולא ${t}. כמה פיצולים צריך?` };
  }
  if (it.ways.some(([, y]) => y === k)) {
    const kk = k === 1 ? 'פיצול אחד מתאים' : `${k} פיצולים מתאימים`;
    return { err: `${kk}, אבל כשכל ענף מתפצל ל-${a} ${has} ולא ${t}. לכמה ענפים צריך להתפצל?` };
  }
  return { err: `לעץ [[${pow(a, k)}]] ${has}, ${n < t ? 'פחות' : 'יותר'} מ-${t}.` };
}

/** the closing line: all three ways are the same number */
export function lesson(it) {
  const chain = it.ways.map(([a, k]) => pow(a, k)).join(' = ');
  return `[[${chain} = ${it.t}]]: הבסיס קובע לכמה ענפים מתפצל כל ענף, והמעריך קובע כמה פעמים מתפצלים.`;
}

/** how much of the tree is drawn: levels while a level has at most DRAW_MAX nodes */
export function drawnLevels(a, k) {
  let L = 0;
  while (L < k && leaves(a, L + 1) <= DRAW_MAX) L++;
  return L;
}

export const TEXT = {
  title: 'עץ מתפצל',
  intro: 'כל ענף בעץ מתפצל לאותו מספר ענפים. קבעו לכמה ענפים מתפצל כל ענף וכמה פעמים מתפצלים, ובנו עץ עם מספר העלים שבמטרה בשלוש דרכים שונות.',
  goal: (t) => `המטרה: עץ עם ${t} עלים`,
  label: 'בונים את העץ בשלוש דרכים',
  base: 'לכמה ענפים מתפצל כל ענף?',
  baseTag: 'הבסיס',
  exp: 'כמה פעמים מתפצלים?',
  expTag: 'המעריך',
  slot: (i) => `דרך ${i + 1}`,
  partial: (L, k) => `העץ גדול מדי לציור מלא: מצוירים ${L} פיצולים מתוך ${k}.`,
  check: 'בדיקה',
  show: 'הצגת התשובה',
  shown: 'שלוש הדרכים:',
  win: 'כל הכבוד!',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
};
export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);
