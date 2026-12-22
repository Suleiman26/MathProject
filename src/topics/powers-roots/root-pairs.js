/* "זוגות יוצאים" (qtypes pr-4-2-f), tab "תרגול נוסף" of chapter "4. שורשים", group "ב. פישוט שורשים".
   √72: (1) split 72 with endless tiles 2, 3, 5, 7 until nothing splits (ends by itself): 2 · 2 · 2 · 3 · 3;
   (2) tap two equal numbers under the root: the pair leaves as ONE number; "אין עוד זוגות" when it is over;
   (3) write a√b. A second way beside his "biggest perfect square".
   The 45 numbers up to 300 made of 2, 3, 5, 7 only, with 3–5 factors, at least one pair and at least one left over;
   12 of them have two pairs: half of the cards. Pure logic, no React.
   Screen: ./RootPairs.jsx, src/components/tiles/MoveStep.jsx. Tests: node --test src/topics/powers-roots/root-pairs.test.mjs */
import { checkBoxes, readNum } from '../statistics/num-check.js';
import { deckOf } from '../../components/tiles/tile-step-core.js';
import { joined } from '../../components/tiles/move-core.js';

export const TILES = [2, 3, 5, 7];
const mul = (a) => a.reduce((m, n) => m * n, 1);
/** 72 → [2, 2, 2, 3, 3]; null when another factor is needed */
export function split(n) { const out = []; let k = n; for (const t of TILES) while (k % t === 0) { out.push(t); k /= t; } return k === 1 ? out : null; }
export function card(n) {
  const fs = split(n), out = [], left = [];
  for (const t of TILES) { const c = fs.filter((f) => f === t).length; for (let i = 0; i < Math.floor(c / 2); i++) out.push(t); if (c % 2) left.push(t); }
  return { sig: n, n, fs, out, left, c: mul(out), r: mul(left) };
}
export const NUMBERS = [];
for (let n = 2; n <= 300; n++) { const f = split(n); if (f && f.length >= 3 && f.length <= 5) { const c = card(n); if (c.out.length && c.left.length) NUMBERS.push(n); } }
const BY = [1, 2].map((k) => NUMBERS.filter((n) => card(n).out.length === k));
export const make = (r = Math.random, pairs = 2) => { const list = BY[pairs - 1]; return card(list[Math.floor(r() * list.length)]); };
export const makeDeck = (r = Math.random) => deckOf([1, 2], make, r);

const N = (s) => `[[${s}]]`;
const isTile = (n) => TILES.includes(n);
const TRAY = TILES.map((n) => ({ id: `t${n}`, math: String(n), say: String(n), tap: true }));

/* step 1. state: { out: [split off, in order], rest: what is left to split } */
export const splitRules = {
  start: (it) => ({ out: [], rest: it.n }),
  view(s, it) {
    const last = isTile(s.rest); // over: the factors stand small to big, as step 2 starts
    const ps = last ? splitRules.fin(s).map((n, i) => ({ id: `e${i}`, math: String(n), look: 'out' }))
      : [...s.out.map((n, i) => ({ id: `o${i}`, math: String(n), look: 'out' })), { id: 'rest', math: String(s.rest), look: 'live' }];
    return { lead: s.out.length ? `${it.n} =` : '', line: joined(ps), tray: TRAY };
  },
  move(s, [id]) {
    const n = Number(id.slice(1));
    return s.rest % n ? { err: `${N(n)} לא מחלק את ${N(s.rest)} בלי שארית` } : { state: { out: [...s.out, n], rest: s.rest / n } };
  },
  done: (s) => isTile(s.rest),
  fin: (s) => [...s.out, s.rest].sort((a, b) => a - b),
};
/* step 2. state: { out: [went outside], fs: [{ k: place in the list, v }] under the root } */
export const pairRules = {
  picks: 2,
  start: (it) => ({ out: [], fs: it.fs.map((v, k) => ({ k, v })) }),
  view: (s, it) => ({
    lead: `√${it.n} =`,
    line: [...joined(s.out.map((n, i) => ({ id: `o${i}`, math: String(n), look: 'out' }))),
      { id: 'root', root: joined(s.fs.map((f) => ({ id: `f${f.k}`, math: String(f.v), say: String(f.v), tap: true }))) }],
  }),
  move(s, ids) {
    const [a, b] = ids.map((id) => s.fs.find((f) => `f${f.k}` === id));
    if (a.v !== b.v) return { err: `${N(Math.min(a.v, b.v))} ו-${N(Math.max(a.v, b.v))} שונים. רק זוג של מספרים שווים יוצא` };
    return { state: { out: [...s.out, a.v], fs: s.fs.filter((f) => f !== a && f !== b) } };
  },
  done: (s) => new Set(s.fs.map((f) => f.v)).size === s.fs.length,
  early: () => 'נשאר עוד זוג של מספרים שווים',
  fin: (s) => ({ out: [...s.out].sort((a, b) => a - b), left: s.fs.map((f) => f.v) }),
};

export const TEXT = {
  title: 'זוגות יוצאים מהשורש',
  step1: (it) => ({
    label: 'מפרקים למכפלה', ask: `פרקו את ${N(it.n)} למכפלה. בכל פעם לחצו על מספר שמחלק את המספר המסומן.`,
    show: 'הצגת התשובה', tray: 'המספרים',
  }),
  step2: {
    label: 'מוציאים זוגות מהשורש', ask: 'לחצו על שני מספרים שווים. לא נשאר זוג? לחצו על הכפתור.',
    finish: 'אין עוד זוגות', show: 'הצגת התשובה',
  },
  label3: 'כותבים את התוצאה',
  line3: (it) => `כתבו את ${N(`√${it.n}`)} עם מספר אחד מחוץ לשורש ומספר אחד בתוך השורש`,
  more: 'נכון, אבל אפשר לפשט עוד',
};
/* ── step 3 ── */
export const rows = [{ name: 'בחוץ' }, { name: 'בפנים' }];
const NAMES = ['מספר שבחוץ', 'מספר שבפנים'];
const add = (a) => a.reduce((m, n) => m + n, 0);
const whole = (v) => Number.isInteger(v) && v > 0;
export function msgs3(it, c, r) {
  const out = [];
  if (!whole(c)) out.push('מחוץ לשורש כותבים מספר שלם וחיובי');
  if (!whole(r)) out.push('בתוך השורש כותבים מספר שלם וחיובי');
  if (out.length) return out;
  if (c !== it.c) {
    if (it.out.length > 1 && c === add(it.out)) out.push(`${N(`${it.out.join(' + ')} = ${c}`)}, אבל בין המספרים שבחוץ יש כפל ולא חיבור`);
    else if (c === it.c * it.c) out.push('מכל זוג יוצא רק מספר אחד, ולא שניים');
    else if (it.out.includes(c)) out.push(`${N(c)} הוא רק אחד מהמספרים שיצאו מהשורש`);
  }
  if (r !== it.r) {
    if (it.left.length > 1 && r === add(it.left)) out.push(`${N(`${it.left.join(' + ')} = ${r}`)}, אבל בין המספרים שבפנים יש כפל ולא חיבור`);
    else if (it.left.length > 1 && it.left.includes(r)) out.push(`${N(r)} הוא רק אחד מהמספרים שנשארו בשורש`);
  }
  if (out.length) return out;
  if (c > 50) return ['המספר שבחוץ גדול מדי'];
  if (r > 300) return ['המספר שבפנים גדול מדי'];
  return [`${N(`${c}^2 · ${r} = ${c * c * r}`)}, ולא ${N(it.n)}`];
}
export function check3(it, vals) {
  const base = checkBoxes([it.c, it.r], vals, () => '', NAMES);
  if (base.empty || base.missing || base.ok.every(Boolean)) return base;
  const [c, r] = vals.map(readNum);
  if (whole(c) && whole(r) && c * c * r === it.n) return { missing: [0], note: TEXT.more }; // true, not finished: not counted
  return { ok: base.ok, msgs: msgs3(it, c, r) };
}
export const solved = (it) => N(`√${it.n} = ${it.c}√${it.r}`);
export const lesson = (it) => { const p = it.out[it.out.length - 1]; return `${N(`√(${p}·${p}) = ${p}`)}, ולכן מכל זוג יוצא מהשורש מספר אחד.`; };
