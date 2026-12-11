/* מדדים סטטיסטיים: שכיח, ממוצע, חציון וטווח (כיתה ח׳) — board #84.
   Fixes board #105 (Sulaiman 2026-11-28): the chapter is "מדדים סטטיסטיים" with four measures in this
   order, a practice part for each one (chapter.parts, see ../../core.js), new mode practice (a table, a bar
   chart, a picture of a population, a list of numbers or of names) and the mean of a frequency table
   (salaries and other contexts: multiply each value by its frequency instead of adding one by one). */
import { num, round } from '../../core.js';
import { split, th } from './util.js';
import { VARS, SURVEYS } from './frequency.js';
import { PIC_KINDS, picCats, picName, isPicItem } from '../../pic-kinds.js';

const W = { 3: 'שלושה', 4: 'ארבעה', 5: 'חמישה', 6: 'שישה' };
const sumOf = (xs) => xs.reduce((s, v) => s + v, 0);
const oneDecimal = (v) => Math.abs(v - round(v, 1)) < 1e-9;
/* independent check of a mean: the deviations from it cancel out */
const balances = (xs, m) => Math.abs(xs.reduce((s, v) => s + (v - m), 0)) < 1e-6;
/** a number as math text with a thousands separator: 12000 → "12,000", 7.5 → "7.5" */
const big = (v) => (Number.isInteger(v) && Math.abs(v) >= 1000 ? th(v) : num(v));

/* ── mode (board #105): the value that appears most often, always exactly one ── */
const tallyOf = (xs) => { const m = new Map(); for (const v of xs) m.set(v, (m.get(v) || 0) + 1); return m; };
/** all the modes of a list, by counting one by one (used by verify) */
function modesOf(xs) {
  const m = tallyOf(xs); let top = 0;
  m.forEach((c) => { if (c > top) top = c; });
  return [...m.keys()].filter((k) => m.get(k) === top);
}
/** k frequencies (each ≥ min) that add up to N, with exactly one largest */
function oneTop(R, N, k, min = 1) {
  for (let t = 0; t < 500; t++) {
    const f = split(R, N, k, min), s = [...f].sort((a, b) => b - a);
    if (s[0] > s[1]) return f;
  }
  const base = Math.floor((N - 1) / k), f = Array(k).fill(base);
  f[0] += N - base * k;
  return f;
}
const cell = (x) => (typeof x === 'number' ? `[[${x}]]` : x);
const times = (n) => (n === 1 ? 'פעם אחת' : n === 2 ? 'פעמיים' : `[[${n}]] פעמים`);
/* a story with 4 answers: { ask, who, head, vals }, from the surveys of chapter 1 */
const fromVar = (c) => ({ ask: c.ask, who: c.who, head: c.v, vals: c.vals });
const fromSurvey = (c) => ({ ask: c.ask, who: c.who, head: c.head, vals: c.cats });
const survey = (head) => fromSurvey(SURVEYS.find((c) => c.head === head));
/* the variables of the mode tables and bar charts (board #110, Sulaiman: "15 quantitative and 15 nominal
   variables"): chapter 1's variables, plus new ones */
export const MODE_QUANT = [
  ...VARS.filter((c) => c.vals.every((x) => typeof x === 'number')).map(fromVar),
  { ask: 'תלמידים נשאלו כמה שעות ביום הם משחקים במחשב', who: 'תלמידים', head: 'שעות משחק במחשב ביום', vals: [0, 1, 2, 3] },
  { ask: 'תלמידים נשאלו כמה כוסות מים הם שותים ביום', who: 'תלמידים', head: 'מספר כוסות המים ביום', vals: [4, 5, 6, 7] },
  { ask: 'משפחות נשאלו כמה חדרים יש בדירה שלהן', who: 'משפחות', head: 'מספר החדרים בדירה', vals: [3, 4, 5, 6] },
  { ask: 'תלמידים נשאלו בכמה חוגים הם משתתפים', who: 'תלמידים', head: 'מספר החוגים', vals: [0, 1, 2, 3] },
  { ask: 'תלמידים נשאלו כמה קילומטרים הם גרים מבית הספר', who: 'תלמידים', head: 'המרחק מבית הספר (בק״מ)', vals: [1, 2, 3, 4] },
];
export const MODE_NOMINAL = [
  ...VARS.filter((c) => c.vals.every((x) => typeof x === 'string')).map(fromVar),
  ...['משחק לוח', 'עונה', 'כלי נגינה', 'קינוח', 'תחום'].map(survey),
];
/* a shuffled bag per kind of variable: every variable comes up before one comes back */
const BAGS = { q: [], n: [] };
function pickVar(R, quant) {
  const k = quant ? 'q' : 'n';
  if (!BAGS[k].length) BAGS[k] = R.shuffle(quant ? MODE_QUANT : MODE_NOMINAL);
  return BAGS[k].pop();
}
const VALUE_NOT_COUNT = 'שימו לב: השכיח הוא הערך עצמו, לא מספר הפעמים שהוא מופיע.';

/** the question about one mode: a number box (and how often it appears) for numbers, options for names */
function askMode(vals, f, i) {
  const mode = vals[i], top = f[i];
  if (typeof mode === 'number') {
    return { rows: [{ label: 'השכיח:', parts: [{ ans: mode }] }, { label: 'כמה פעמים הוא מופיע?', parts: [{ ans: top }] }] };
  }
  return { choices: { options: [...vals], correct: i } };
}
/** checks a mode question against the full list of data */
function checkMode(q, raw) {
  const ms = modesOf(raw);
  if (ms.length !== 1) return 'the mode is not unique';
  const mode = ms[0], count = raw.filter((x) => x === mode).length;
  if (typeof mode === 'number') {
    if (!q.rows) return 'a number mode needs an answer box';
    if (q.rows[0].parts[0].ans !== mode) return `mode should be ${mode}`;
    if (q.rows[1] && q.rows[1].parts[0].ans !== count) return 'the count of the mode is wrong';
    if (q.rows[1] && count === mode) return 'the count equals the mode (the wrong method would pass)';
    return true;
  }
  const { options, correct } = q.choices;
  if (options[correct] !== mode) return `mode should be ${mode}`;
  if ([...new Set(raw)].sort().join() !== [...options].sort().join()) return 'the options are not the answers of the data';
  return true;
}

/* (a) a frequency table → the mode */
const modeTable = {
  id: 'mode-table',
  make(R) {
    const ctx = pickVar(R, R.bool()), N = R.pick([20, 24, 25, 30]);
    const quant = typeof ctx.vals[0] === 'number';
    let f, i;
    do { f = oneTop(R, N, 4); i = f.indexOf(Math.max(...f)); } while (new Set(f).size < 3 || (quant && f[i] === ctx.vals[i]));
    const mode = ctx.vals[i];
    return {
      tag: quant ? 'שכיח מטבלה (משתנה כמותי)' : 'שכיח מטבלה (משתנה שמי)',
      text: `${ctx.ask}. התשובות של [[${N}]] ${ctx.who} מסוכמות בטבלת השכיחויות. ${quant ? 'מהו השכיח, וכמה פעמים הוא מופיע?' : 'מהו השכיח?'}`,
      fig: { type: 'table', head: [ctx.head, 'שכיחות'], rows: ctx.vals.map((x, n) => [cell(x), `[[${f[n]}]]`]) },
      ...askMode(ctx.vals, f, i),
      hint: `השכיח הוא הערך שהשכיחות שלו הכי גדולה. ${quant ? `הוא נמצא בעמודה "${ctx.head}". ${VALUE_NOT_COUNT}` : 'מחפשים בעמודת השכיחות את המספר הגדול ביותר.'}`,
      steps: [
        `השכיחות הגדולה ביותר בטבלה היא [[${f[i]}]].`,
        `היא שייכת לתשובה ${cell(mode)}, ולכן השכיח הוא ${cell(mode)}.`,
        quant ? `[[${f[i]}]] הוא מספר הפעמים שהשכיח מופיע. הוא לא השכיח עצמו.` : `כלומר, הכי הרבה ${ctx.who} ענו ${mode}.`,
      ],
      data: { vals: ctx.vals, f },
    };
  },
  verify(q) {
    const { vals, f } = q.data;
    if (q.fig.rows.some((r, n) => r[0] !== cell(vals[n]) || r[1] !== `[[${f[n]}]]`)) return 'the table does not match the data';
    return checkMode(q, vals.flatMap((v, n) => Array(f[n]).fill(v)));
  },
};

/* (b) a bar chart → the mode */
const modeBars = {
  id: 'mode-bars',
  make(R) {
    const ctx = pickVar(R, R.bool()), k = R.pick([1, 2, 5]);
    const quant = typeof ctx.vals[0] === 'number';
    let f, i;
    do {
      f = ctx.vals.map(() => k * R.int(1, 5)); i = f.indexOf(Math.max(...f));
    } while (new Set(f).size < 3 || f.filter((v) => v === f[i]).length > 1 || (quant && f[i] === ctx.vals[i]));
    const mode = ctx.vals[i];
    return {
      tag: 'שכיח מדיאגרמת עמודות',
      text: `${ctx.ask}. התוצאות מוצגות בדיאגרמת העמודות. ${quant ? 'מהו השכיח, וכמה פעמים הוא מופיע?' : 'מהו השכיח?'}`,
      fig: { type: 'bars', bars: ctx.vals.map((x, n) => ({ label: x, value: f[n] })), max: 5 * k, hideValues: true, xLabel: ctx.head, yLabel: 'שכיחות', alt: 'דיאגרמת עמודות של תוצאות הסקר' },
      ...askMode(ctx.vals, f, i),
      hint: `השכיח הוא הערך שמתחת לעמודה הגבוהה ביותר.${quant ? ' כמה פעמים הוא מופיע? קוראים את גובה העמודה לפי המספרים שבצד. ' + VALUE_NOT_COUNT : ''}`,
      steps: [
        `העמודה הגבוהה ביותר היא של ${cell(mode)}, והגובה שלה [[${f[i]}]].`,
        `לכן השכיח הוא ${cell(mode)}: הוא מופיע [[${f[i]}]] פעמים, יותר מכל ערך אחר.`,
      ],
      data: { vals: ctx.vals, f },
    };
  },
  verify(q) {
    const { vals, f } = q.data;
    if (q.fig.bars.some((b, n) => b.label !== vals[n] || b.value !== f[n])) return 'the chart does not match the data';
    if (Math.max(...f) > q.fig.max) return 'a bar is above the chart';
    return checkMode(q, vals.flatMap((v, n) => Array(f[n]).fill(v)));
  },
};

/* (c) a picture of a population → the mode. 20 kinds of pictures (board #110); the drawings are in
   ../../figs-pics.jsx, the kinds and their categories in ../../pic-kinds.js */
const COLOUR = { unit: 'צבע', so: (x) => `הצבע השכיח הוא ${x}` };
const SAY = {
  shape: { unit: 'צורה', so: (x) => `הצורה השכיחה היא ${x}` },
  fruit: { unit: 'פרי', so: (x) => `הפרי השכיח הוא ${x}` },
  icecream: { unit: 'טעם', so: (x) => `הטעם השכיח הוא ${x}` },
  weather: { unit: 'סוג של מזג אוויר', so: (x) => `מזג האוויר השכיח הוא ${x}` },
  ball: { unit: 'סוג של כדור', so: (x) => `הכדור השכיח הוא ${x}` },
  face: { unit: 'פרצוף', so: (x) => `השכיח הוא הפרצוף ה${x}` },
  suit: { unit: 'צורה', so: (x) => `הצורה השכיחה היא ${x}` },
};
export const PICS = [
  { kind: 'shirt', t: (n) => `בתמונה החולצות של [[${n}]] ילדים בטיול השנתי.`, ask: 'מהו הצבע השכיח של החולצות?', all: 'החולצות' },
  { kind: 'cap', t: (n) => `בתמונה הכובעים של [[${n}]] ילדים בקייטנה.`, ask: 'מהו הצבע השכיח של הכובעים?', all: 'הכובעים' },
  { kind: 'car', t: (n) => `בתמונה [[${n}]] מכוניות שחונות בחניון של בית הספר.`, ask: 'מהו הצבע השכיח של המכוניות?', all: 'המכוניות' },
  { kind: 'balloon', t: (n) => `בתמונה [[${n}]] בלונים שקנו למסיבת סוף השנה.`, ask: 'מהו הצבע השכיח של הבלונים?', all: 'הבלונים' },
  { kind: 'umbrella', t: (n) => `בתמונה המטריות של [[${n}]] תלמידים ביום גשום.`, ask: 'מהו הצבע השכיח של המטריות?', all: 'המטריות' },
  { kind: 'mug', t: (n) => `בתמונה [[${n}]] ספלים על המדף בחדר המורים.`, ask: 'מהו הצבע השכיח של הספלים?', all: 'הספלים' },
  { kind: 'book', t: (n) => `בתמונה [[${n}]] ספרים מהמדף בספריית בית הספר.`, ask: 'מהו הצבע השכיח של הכריכות?', all: 'הספרים' },
  { kind: 'pencil', t: (n) => `בתמונה [[${n}]] עפרונות צבעוניים מהקלמר של נועה.`, ask: 'מהו הצבע השכיח של העפרונות?', all: 'העפרונות' },
  { kind: 'kite', t: (n) => `בתמונה [[${n}]] עפיפונים בפסטיבל עפיפונים על החוף.`, ask: 'מהו הצבע השכיח של העפיפונים?', all: 'העפיפונים' },
  { kind: 'gift', t: (n) => `בתמונה [[${n}]] מתנות שהביאו האורחים למסיבת יום ההולדת.`, ask: 'מהו הצבע השכיח של העטיפות?', all: 'המתנות' },
  { kind: 'house', t: (n) => `בתמונה [[${n}]] בתים ברחוב אחד בשכונה.`, ask: 'מהו הצבע השכיח של הבתים?', all: 'הבתים' },
  { kind: 'fish', t: (n) => `בתמונה [[${n}]] דגים באקווריום של הכיתה.`, ask: 'מהו הצבע השכיח של הדגים?', all: 'הדגים' },
  { kind: 'flower', t: (n) => `בתמונה [[${n}]] פרחים בגינה של בית הספר.`, ask: 'מהו הצבע השכיח של הפרחים?', all: 'הפרחים' },
  { kind: 'shape', t: (n) => `בתמונה [[${n}]] מדבקות שחילקה המורה לתלמידים.`, ask: 'איזו צורה היא השכיחה?', all: 'המדבקות' },
  { kind: 'fruit', t: (n) => `בתמונה [[${n}]] פירות שהביאו התלמידים להפסקת עשר.`, ask: 'איזה פרי הוא השכיח?', all: 'הפירות' },
  { kind: 'icecream', t: (n) => `בתמונה [[${n}]] גלידות שקנו ילדים בקיוסק.`, ask: 'איזה טעם גלידה הוא השכיח?', all: 'הגלידות' },
  { kind: 'weather', t: (n) => `בתמונה מזג האוויר בעיר במשך [[${n}]] ימים, ציור אחד לכל יום.`, ask: 'איזה מזג אוויר הוא השכיח?', all: 'הימים' },
  { kind: 'ball', t: (n) => `בתמונה [[${n}]] כדורים במחסן הספורט של בית הספר.`, ask: 'איזה כדור הוא השכיח?', all: 'הכדורים' },
  { kind: 'face', t: (n) => `בסוף השיעור כל תלמיד בחר פרצוף שמתאר איך הרגיש. בתמונה הבחירות של [[${n}]] תלמידים.`, ask: 'איזה פרצוף הוא השכיח?', all: 'התלמידים' },
  { kind: 'suit', t: (n) => `בתמונה [[${n}]] קלפים ששלפו מחפיסת קלפים.`, ask: 'איזו צורה היא השכיחה?', all: 'הקלפים' },
];
let PBAG = [];
const modePicture = {
  id: 'mode-picture',
  make(R) {
    if (!PBAG.length) PBAG = R.shuffle(PICS);
    const ctx = PBAG.pop(), n = R.pick([12, 14, 15, 16, 18]), say = PIC_KINDS[ctx.kind].colors ? COLOUR : SAY[ctx.kind];
    const cats = R.shuffle(picCats(ctx.kind)).slice(0, R.pick([3, 4]));
    let f, s;
    // one clear winner, but close enough to the next one that counting is needed
    do { f = oneTop(R, n, cats.length, 2); s = [...f].sort((a, b) => b - a); } while (s[0] - s[1] > 3);
    const items = R.shuffle(cats.flatMap((c, k) => Array(f[k]).fill(c)));
    const i = f.indexOf(Math.max(...f)), names = cats.map((c) => picName(ctx.kind, c));
    return {
      tag: 'שכיח מתמונה',
      text: `${ctx.t(n)} ${ctx.ask}`,
      fig: { type: 'pics', kind: ctx.kind, items, alt: `תמונה של ${n} ${ctx.all}` },
      choices: { options: names, correct: i },
      hint: `סופרים כמה יש מכל ${say.unit}. כדאי לסמן לעצמכם כל אחד שספרתם. השכיח הוא מה שמופיע הכי הרבה פעמים.`,
      steps: [
        `סופרים: ${cats.map((c, k) => `${names[k]} [[${f[k]}]]`).join(', ')}.`,
        `בדיקה: [[${f.join(' + ')} = ${n}]], כמספר ${ctx.all}.`,
        `${names[i]}: [[${f[i]}]] פעמים, יותר מכל האחרים. לכן ${say.so(names[i])}.`,
      ],
      data: { n },
    };
  },
  verify(q) {
    const { kind, items } = q.fig;
    if (items.length !== q.data.n || !q.text.includes(`[[${q.data.n}]]`)) return 'the picture does not have n members';
    if (items.some((it) => !isPicItem(kind, it))) return 'unknown member';
    return checkMode(q, items.map((it) => picName(kind, it)));
  },
};

/* (d) a list of data → the mode: numbers (a quantitative variable) or names (a nominal one) */
const LISTS = [
  { t: (n) => `בטבלה רשום מספר האחים והאחיות של [[${n}]] תלמידים בכיתה.`, pool: [0, 1, 2, 3, 4, 5] },
  { t: (n) => `בטבלה רשומים הציונים של [[${n}]] תלמידים בבוחן קצר.`, pool: [5, 6, 7, 8, 9, 10] },
  { t: (n) => `בטבלה רשום מספר הנקודות שקלעה שחקנית כדורסל ב-[[${n}]] משחקים.`, pool: [8, 10, 12, 14, 15, 16, 18, 20] },
  { t: (n) => `בטבלה רשומות מידות הנעליים של [[${n}]] תלמידים.`, pool: [35, 36, 37, 38, 39, 40] },
  { t: (n) => `בטבלה רשום כמה דקות חיכו [[${n}]] נוסעים לאוטובוס.`, pool: [2, 4, 5, 7, 8, 10, 12] },
  { t: (n) => `בטבלה רשומים הגילים של [[${n}]] ילדים בקייטנה.`, pool: [8, 9, 10, 11, 12] },
];
const modeList = {
  id: 'mode-list',
  make(R) {
    const quant = R.bool();
    let n, per, vals, text, who = '';
    if (quant) {
      const ctx = R.pick(LISTS); n = R.pick([12, 15, 18]); per = n % 6 === 0 ? 6 : 5;
      vals = R.shuffle(ctx.pool).slice(0, R.pick([4, 5])).sort((a, b) => a - b);
      text = `${ctx.t(n)} מהו השכיח?`;
    } else {
      const ctx = fromSurvey(R.pick(SURVEYS)); n = R.pick([12, 16, 20]); per = 4; who = ctx.who;
      vals = ctx.vals;
      text = `${ctx.ask}. בטבלה כל [[${n}]] התשובות שנאספו. מהו השכיח?`;
    }
    let f, i;
    do { f = oneTop(R, n, vals.length); i = f.indexOf(Math.max(...f)); } while (quant && f[i] === vals[i]);
    const raw = R.shuffle(vals.flatMap((v, k) => Array(f[k]).fill(v)));
    const rows = Array.from({ length: n / per }, (_, r) => raw.slice(r * per, r * per + per).map(cell));
    return {
      tag: quant ? 'שכיח מרשימה (משתנה כמותי)' : 'שכיח מרשימה (משתנה שמי)',
      text,
      fig: { type: 'table', rows },
      ...(quant ? { rows: [{ label: 'השכיח:', parts: [{ ans: vals[i] }] }] } : { choices: { options: [...vals], correct: i } }),
      hint: quant
        ? 'עוברים על הנתונים אחד אחד וסופרים כמה פעמים מופיע כל מספר. השכיח הוא המספר שמופיע הכי הרבה פעמים.'
        : 'עוברים על התשובות אחת אחת וסופרים כמה פעמים מופיעה כל תשובה. השכיח הוא התשובה שמופיעה הכי הרבה פעמים.',
      steps: [
        `סופרים: ${vals.map((v, k) => `${cell(v)} ${times(f[k])}`).join(', ')}.`,
        `בדיקה: [[${f.join(' + ')} = ${n}]], כמספר הנתונים.`,
        quant ? `[[${vals[i]}]] מופיע הכי הרבה פעמים, ולכן השכיח הוא [[${vals[i]}]].` : `התשובה ${vals[i]} מופיעה הכי הרבה פעמים, ולכן השכיח הוא ${vals[i]}. כלומר, הכי הרבה ${who} ענו ${vals[i]}.`,
      ],
      data: { raw },
    };
  },
  verify(q) {
    const { raw } = q.data;
    if (q.fig.rows.flat().join('|') !== raw.map(cell).join('|')) return 'the table does not show the data';
    if (!raw.every((x) => typeof x === typeof raw[0])) return 'mixed numbers and names';
    return checkMode(q, raw);
  },
};

const MEAN = [
  { t: (n) => `הציונים של נועה ב${W[n]} בחנים`, lo: 12, hi: 20, k: 5 },
  { t: (n) => `מספר הדקות שרץ יואב ב${W[n]} אימונים`, lo: 10, hi: 45, k: 1 },
  { t: (n) => `מספר הסלים שקלעה מאיה ב${W[n]} משחקים`, lo: 2, hi: 20, k: 1 },
  { t: (n) => `הטמפרטורה (במעלות) שנמדדה בצהריים ב${W[n]} ימים`, lo: 18, hi: 34, k: 1 },
];
const mean = {
  id: 'mean',
  make(R) {
    const ctx = R.pick(MEAN), n = R.pick([4, 5, 5, 6]);
    let xs, m;
    do { xs = Array.from({ length: n }, () => ctx.k * R.int(ctx.lo, ctx.hi)); m = sumOf(xs) / n; } while (!oneDecimal(m) || new Set(xs).size < n - 1);
    m = round(m, 1);
    return {
      tag: 'ממוצע',
      text: `${ctx.t(n)}: [[${xs.join(', ')}]]. חשבו את הממוצע.`,
      rows: [{ label: 'הממוצע:', parts: [{ ans: m }] }],
      hint: `מחברים את כל הנתונים ומחלקים במספר הנתונים (כאן [[${n}]]).`,
      steps: [
        `סכום הנתונים: [[${xs.join(' + ')} = ${sumOf(xs)}]]`,
        `מספר הנתונים: [[${n}]]`,
        `הממוצע: [[${sumOf(xs)} : ${n} = ${num(m)}]]`,
      ],
      data: { xs },
    };
  },
  verify(q) {
    const { xs } = q.data, m = q.rows[0].parts[0].ans;
    if (!q.text.includes(`[[${xs.join(', ')}]]`)) return 'the list is not shown';
    return balances(xs, m) ? true : 'mean is wrong';
  },
};

const median = {
  id: 'median',
  make(R) {
    const n = R.int(5, 8), lo = R.pick([1, 3, 10, 20]);
    let xs, sorted;
    do {
      xs = Array.from({ length: n }, () => R.int(lo, lo + 14));
      sorted = [...xs].sort((a, b) => a - b);
    } while (xs.join() === sorted.join() || new Set(xs).size < n - 1);
    const even = n % 2 === 0, a = sorted[Math.floor((n - 1) / 2)], b = sorted[Math.floor(n / 2)];
    const med = (a + b) / 2;
    return {
      tag: even ? 'חציון (מספר זוגי של נתונים)' : 'חציון',
      text: `מצאו את החציון של הנתונים: [[${xs.join(', ')}]]`,
      rows: [{ label: 'החציון:', parts: [{ ans: med }] }],
      hint: even
        ? 'קודם מסדרים את הנתונים מהקטן לגדול. כשמספר הנתונים זוגי, החציון הוא הממוצע של שני הנתונים האמצעיים.'
        : 'קודם מסדרים את הנתונים מהקטן לגדול. החציון הוא הנתון שנמצא בדיוק באמצע.',
      steps: even ? [
        `מסדרים מהקטן לגדול: [[${sorted.join(', ')}]]`,
        `יש [[${n}]] נתונים (מספר זוגי), ולכן יש שני נתונים אמצעיים: [[${a}]] ו-[[${b}]].`,
        `החציון הוא הממוצע שלהם: [[(${a} + ${b}) : 2 = ${num(med)}]]`,
      ] : [
        `מסדרים מהקטן לגדול: [[${sorted.join(', ')}]]`,
        `יש [[${n}]] נתונים (מספר אי-זוגי), ולכן הנתון האמצעי הוא במקום ה-[[${(n + 1) / 2}]].`,
        `החציון: [[${med}]]`,
      ],
      data: { xs },
    };
  },
  verify(q) {
    // peel off the smallest and the largest value until one or two are left
    const rest = [...q.data.xs];
    while (rest.length > 2) {
      rest.splice(rest.indexOf(Math.min(...rest)), 1);
      rest.splice(rest.indexOf(Math.max(...rest)), 1);
    }
    const med = rest.length === 2 ? (rest[0] + rest[1]) / 2 : rest[0];
    return q.rows[0].parts[0].ans === med ? true : `median should be ${med}`;
  },
};

const modeRange = {
  id: 'mode-range',
  make(R) {
    const lo = R.pick([0, 2, 5, 10, 30]);
    let pool;
    do { pool = R.shuffle(Array.from({ length: 13 }, (_, i) => lo + i)).slice(0, R.pick([4, 5])); } while (Math.max(...pool) - Math.min(...pool) < 5);
    const counts = pool.map((_, i) => (i === 0 ? R.pick([3, 3, 4]) : i === 1 ? R.pick([1, 2]) : 1));
    let xs;
    do { xs = R.shuffle(pool.flatMap((v, i) => Array(counts[i]).fill(v))); } while (xs.some((v, i) => i > 1 && v === xs[i - 1] && v === xs[i - 2]));
    const mx = Math.max(...xs), mn = Math.min(...xs);
    return {
      tag: 'שכיח וטווח',
      text: `מצאו את השכיח ואת הטווח של הנתונים: [[${xs.join(', ')}]]`,
      rows: [
        { label: 'השכיח:', parts: [{ ans: pool[0] }] },
        { label: 'הטווח:', parts: [{ ans: mx - mn }] },
      ],
      hint: 'השכיח הוא הנתון שמופיע הכי הרבה פעמים. הטווח הוא ההפרש בין הנתון הגדול ביותר לקטן ביותר.',
      steps: [
        `הנתון [[${pool[0]}]] מופיע [[${counts[0]}]] פעמים, יותר מכל נתון אחר. לכן השכיח הוא [[${pool[0]}]].`,
        `הנתון הגדול ביותר הוא [[${mx}]] והקטן ביותר הוא [[${mn}]].`,
        `הטווח: [[${mx} - ${mn} = ${mx - mn}]]`,
      ],
      data: { xs },
    };
  },
  verify(q) {
    const { xs } = q.data;
    const seen = new Map();
    for (const v of xs) seen.set(v, (seen.get(v) || 0) + 1);
    const top = Math.max(...seen.values());
    const modes = [...seen.keys()].filter((v) => seen.get(v) === top);
    if (modes.length !== 1) return 'the mode is not unique';
    if (q.rows[0].parts[0].ans !== modes[0]) return 'mode is wrong';
    let hi = -Infinity, lo = Infinity;
    for (const v of xs) { if (v > hi) hi = v; if (v < lo) lo = v; }
    return q.rows[1].parts[0].ans === hi - lo && hi - lo > 0 ? true : 'range is wrong';
  },
};

/* the mean of a frequency table (board #105, Sulaiman: "3 workers earn 9,000, 17 earn 12,000 … find the
   mean: multiply the number of workers by the salary instead of adding one by one"). The mean comes out
   whole or with one decimal; big numbers get a thousands separator. */
const pickSorted = (R, pool, k) => R.shuffle(pool).slice(0, k).sort((a, b) => a - b);
const run = (R, from, to, k) => { const a = R.int(from, to - k + 1); return Array.from({ length: k }, (_, d) => a + d); };
export const MEAN_TABLES = [
  { t: 'בטבלה המשכורות החודשיות של העובדים במפעל', vh: 'משכורת (ש״ח)', fh: 'מספר העובדים', unit: 'ש״ח',
    vals: (R) => pickSorted(R, [7000, 8000, 9000, 10000, 12000, 14000, 15000, 18000], R.pick([3, 4])), N: [20, 25, 40, 50],
    who: 'כמה עובדים יש במפעל?', sum: 'סכום כל המשכורות:', what: 'המשכורת הממוצעת:' },
  { t: 'בטבלה ציוני התלמידים בשכבה במבחן במתמטיקה', vh: 'ציון', fh: 'מספר התלמידים',
    vals: (R) => pickSorted(R, [55, 60, 65, 70, 75, 80, 85, 90, 95, 100], 4), N: [20, 25, 30, 40],
    who: 'כמה תלמידים נבחנו?', sum: 'סכום כל הציונים:', what: 'הציון הממוצע:' },
  { t: 'בטבלה ציוני התלמידים בבוחן', vh: 'ציון', fh: 'מספר התלמידים',
    vals: (R) => run(R, 5, 10, 4), N: [10, 20, 25],
    who: 'כמה תלמידים נבחנו?', sum: 'סכום כל הציונים:', what: 'הציון הממוצע:' },
  { t: 'בטבלה מספר השערים שהבקיעה קבוצת כדורגל במשחקי העונה', vh: 'שערים במשחק', fh: 'מספר המשחקים',
    vals: () => [0, 1, 2, 3], N: [10, 20, 25],
    who: 'כמה משחקים שיחקה הקבוצה?', sum: 'סכום כל השערים:', what: 'ממוצע השערים למשחק:' },
  { t: 'בטבלה מספר הספרים שקראו תלמידי הכיתה בחופשה', vh: 'מספר הספרים', fh: 'מספר התלמידים',
    vals: (R) => run(R, 1, 5, 4), N: [10, 20, 25],
    who: 'כמה תלמידים יש בכיתה?', sum: 'סכום כל הספרים:', what: 'ממוצע הספרים לתלמיד:' },
  { t: 'בטבלה מספר האחים והאחיות של תלמידי השכבה', vh: 'מספר האחים והאחיות', fh: 'מספר התלמידים',
    vals: (R) => (R.bool() ? [0, 1, 2, 3, 4] : [1, 2, 3, 4]), N: [20, 25, 40, 50],
    who: 'כמה תלמידים יש בשכבה?', sum: 'סכום כל האחים והאחיות:', what: 'ממוצע האחים והאחיות לתלמיד:' },
  { t: 'בטבלה מידות הנעליים שמכרה חנות ביום אחד', vh: 'מידה', fh: 'מספר הזוגות',
    vals: (R) => run(R, 35, 42, 4), N: [10, 20, 25],
    who: 'כמה זוגות נעליים נמכרו?', sum: 'סכום כל המידות:', what: 'המידה הממוצעת:' },
  { t: 'בטבלה הגילים של הילדים בקייטנה', vh: 'גיל', fh: 'מספר הילדים',
    vals: (R) => run(R, 8, 13, 4), N: [20, 25, 40],
    who: 'כמה ילדים יש בקייטנה?', sum: 'סכום כל הגילים:', what: 'הגיל הממוצע:' },
  { t: 'בטבלה מחירי הכרטיסים שנמכרו להופעה', vh: 'מחיר כרטיס (ש״ח)', fh: 'מספר הכרטיסים', unit: 'ש״ח',
    vals: (R) => pickSorted(R, [40, 60, 80, 100, 120, 150], 3), N: [20, 25, 40, 50],
    who: 'כמה כרטיסים נמכרו?', sum: 'סכום כל המכירות:', what: 'מחיר הכרטיס הממוצע:' },
];
const box = (ans) => ({ ans, w: Math.max(4, big(ans).length) });
const meanTable = {
  id: 'mean-from-table',
  make(R) {
    const ctx = R.pick(MEAN_TABLES);
    let vals, N, f, total;
    do {
      vals = ctx.vals(R); N = R.pick(ctx.N);
      f = split(R, N, vals.length, 1); total = sumOf(vals.map((v, i) => v * f[i]));
    } while (!oneDecimal(total / N) || new Set(f).size < Math.min(3, vals.length));
    const m = round(total / N, 1), unit = ctx.unit ? [{ t: ctx.unit }] : [];
    const each = vals.map((v, i) => `[[${f[i]} * ${big(v)} = ${big(f[i] * v)}]]`);
    return {
      tag: 'ממוצע מטבלת שכיחויות',
      text: `${ctx.t}. חשבו את הממוצע.`,
      fig: { type: 'table', head: [ctx.vh, ctx.fh], rows: vals.map((v, i) => [`[[${big(v)}]]`, `[[${f[i]}]]`]) },
      rows: [
        { label: ctx.who, parts: [{ ans: N }] },
        { label: ctx.sum, parts: [box(total), ...unit] },
        { label: ctx.what, parts: [box(m), ...unit] },
      ],
      hint: 'כופלים כל ערך בשכיחות שלו ומחברים את המכפלות: זה סכום כל הנתונים. אחר כך מחלקים במספר כל הנתונים (סכום השכיחויות), לא במספר השורות בטבלה.',
      steps: [
        `מספר כל הנתונים הוא סכום השכיחויות: [[${f.join(' + ')} = ${N}]]`,
        `כופלים כל ערך בשכיחות שלו:\n${each.join('\n')}`,
        `סכום כל הנתונים: [[${vals.map((v, i) => big(f[i] * v)).join(' + ')} = ${big(total)}]]`,
        `הממוצע: [[${big(total)} : ${N} = ${big(m)}]]${ctx.unit ? ' ' + ctx.unit : ''}`,
      ],
      data: { vals, f },
    };
  },
  verify(q) {
    const { vals, f } = q.data;
    const all = vals.flatMap((v, i) => Array(f[i]).fill(v));   // the full list of data, one by one
    if (q.fig.rows.some(([v, c], i) => v !== `[[${big(vals[i])}]]` || c !== `[[${f[i]}]]`)) return 'the table does not match the data';
    if (new Set(vals).size !== vals.length || f.some((x) => x < 1)) return 'a value is repeated or missing';
    if (q.rows[0].parts[0].ans !== all.length) return 'count is wrong';
    let s = 0; for (const v of all) s += v;
    if (q.rows[1].parts[0].ans !== s) return 'sum is wrong';
    const m = q.rows[2].parts[0].ans;
    if (Math.abs(m * 10 - Math.round(m * 10)) > 1e-9) return 'mean has more than one decimal';
    return balances(all, m) ? true : 'mean is wrong';
  },
};

const MISS = [
  { t: (n, m) => `הממוצע של ${W[n]} ציונים הוא [[${m}]]`, known: (n) => `${W[n - 1]} מהציונים הם`, q: 'מהו הציון הנוסף?', ask: 'הציון הנוסף:', lo: 12, hi: 20, k: 5 },
  { t: (n, m) => `דן שיחק ${W[n]} משחקי כדורסל וקלע בממוצע [[${m}]] נקודות למשחק`, known: (n) => `ב${W[n - 1]} מהמשחקים קלע`, q: 'כמה נקודות קלע במשחק הנוסף?', ask: 'מספר הנקודות במשחק הנוסף:', lo: 4, hi: 24, k: 1 },
  { t: (n, m) => `הגובה הממוצע של ${W[n]} שתילים הוא [[${m}]] ס״מ`, known: (n) => `הגבהים של ${W[n - 1]} מהם, בס״מ`, q: 'מה הגובה של השתיל הנוסף?', ask: 'הגובה של השתיל הנוסף (בס״מ):', lo: 10, hi: 40, k: 1 },
];
const missingValue = {
  id: 'missing-value',
  make(R) {
    const ctx = R.pick(MISS), n = R.pick([4, 5]);
    let xs;
    do { xs = Array.from({ length: n }, () => ctx.k * R.int(ctx.lo, ctx.hi)); } while (sumOf(xs) % n !== 0 || new Set(xs).size < n);
    const m = sumOf(xs) / n, x = xs[n - 1], known = xs.slice(0, -1);
    return {
      tag: 'נתון חסר לפי הממוצע',
      text: `${ctx.t(n, m)}. ${ctx.known(n)}: [[${known.join(', ')}]]. ${ctx.q}`,
      rows: [{ label: ctx.ask, parts: [{ ans: x }] }],
      hint: `אם הממוצע של [[${n}]] נתונים הוא [[${m}]], הסכום של כולם הוא [[${n} * ${m}]].`,
      steps: [
        `סכום כל הנתונים: [[${n} * ${m} = ${n * m}]]`,
        `סכום הנתונים הידועים: [[${known.join(' + ')} = ${sumOf(known)}]]`,
        `הנתון החסר: [[${n * m} - ${sumOf(known)} = ${x}]]`,
      ],
      data: { known, m, n },
    };
  },
  verify(q) {
    const { known, m, n } = q.data, x = q.rows[0].parts[0].ans;
    if (known.length !== n - 1) return 'wrong number of known values';
    return balances([...known, x], m) && x > 0 ? true : 'missing value is wrong';
  },
};

/* the practice parts, in the order of the lesson (board #105) */
export const PARTS = [
  { id: 'mode', name: 'שכיח', gens: ['mode-table', 'mode-bars', 'mode-picture', 'mode-list'] },
  { id: 'mean', name: 'ממוצע', gens: ['mean', 'mean-from-table', 'missing-value'] },
  { id: 'median', name: 'חציון', gens: ['median'] },
  { id: 'range', name: 'טווח', gens: ['mode-range'] },
];

/* lesson cards (fixes board #105, Sulaiman 2026-11-28: the chapter holds four measures, שכיח, ממוצע, חציון,
   טווח, with the mode condensed from chapter 1 and a new card on the mean of a frequency table). Earlier:
   #99 moved the intro to statistical measures to chapter 1; #95 asked for an example for each measure and
   one example that finds all of them, with the meaning of every final answer.
   Board #132 (Sulaiman 2026-12-05): instead of "הסבר ודוגמאות" + "תרגול", five sub-chapters (SUBS below): an
   introduction to the four measures, then each measure with its explanation, examples and practice. The texts
   are the same cards, split differently. */
const INTRO = { t: 'ארבעה מדדים סטטיסטיים', items: [
      'בפרק הקודם למדנו שכיחות ושכיחות יחסית. בפרק הזה נלמד ארבעה מדדים סטטיסטיים, כל אחד בתורו:',
      { list: ['שכיח: הנתון שמופיע הכי הרבה פעמים.', 'ממוצע: אם נחלק את הסכום שווה בשווה, כמה יקבל כל אחד.', 'חציון: הנתון שנמצא בדיוק באמצע.', 'טווח: כמה הנתונים מפוזרים, מהקטן ביותר עד הגדול ביותר.'] },
      { note: 'לכל מדד יש תת-פרק משלו, לפי הסדר: שכיח, ממוצע, חציון וטווח. בכל תת-פרק יש הסבר, דוגמאות ותרגול.' },
    ] };
const LESSON = [
    INTRO,
    { t: 'שכיח', items: [
      'השכיח הוא הנתון שמופיע הכי הרבה פעמים.',
      { ex: 'מספר האחים של [[9]] תלמידים: [[1, 2, 0, 2, 3, 2, 1, 4, 2]]. מהו השכיח?', sol: ['סופרים כמה פעמים מופיע כל נתון: [[0]] פעם אחת, [[1]] פעמיים, [[2]] ארבע פעמים, [[3]] ו-[[4]] פעם אחת.', 'הנתון [[2]] מופיע הכי הרבה פעמים, ולכן השכיח הוא [[2]].', 'כלומר, הכי הרבה תלמידים בכיתה הם עם שני אחים.'] },
      { list: [
        'בטבלת שכיחויות: השכיח הוא הערך שהשכיחות שלו הכי גדולה.',
        'בדיאגרמת עמודות: השכיח הוא הערך שמתחת לעמודה הגבוהה ביותר.',
        'גם לנתונים שהם שמות יש שכיח. אם הכי הרבה תלמידים בחרו "כדורגל", השכיח הוא כדורגל.',
      ] },
      { ex: 'בטבלה מידות הנעליים של תלמידי הכיתה. מהו השכיח?', fig2: { type: 'table', head: ['מידה', 'שכיחות'], rows: [['[[37]]', '[[5]]'], ['[[38]]', '[[9]]'], ['[[39]]', '[[6]]']] }, sol: ['השכיחות הגדולה ביותר היא [[9]].', 'היא שייכת למידה [[38]], ולכן השכיח הוא [[38]].'] },
      { note: 'טעות נפוצה: לענות [[9]]. [[9]] הוא מספר הפעמים, והשכיח הוא הערך עצמו: [[38]]. ואם שני נתונים מופיעים הכי הרבה פעמים, מספר זהה של פעמים, יש שני שכיחים.' },
    ] },
    { t: 'ממוצע', items: [
      'הממוצע הוא סכום כל הנתונים חלקי מספר הנתונים.',
      { ex: 'הציונים של גיל: [[70, 85, 90, 75]]. מהו הממוצע?', sol: ['סכום הנתונים: [[70 + 85 + 90 + 75 = 320]]', 'מספר הנתונים: [[4]]', 'הממוצע: [[320 : 4 = 80]]', 'כלומר, אם כל ארבעת הציונים היו שווים, כל ציון היה [[80]].'] },
    ] },
    { t: 'ממוצע מטבלת שכיחויות', items: [
      'כשהנתונים רשומים בטבלת שכיחויות, כל ערך מופיע כמה פעמים. במקום לחבר את הנתונים אחד אחד, כופלים.',
      { list: [
        'כופלים כל ערך בשכיחות שלו.',
        'מחברים את כל המכפלות. זה סכום כל הנתונים.',
        'מחלקים במספר כל הנתונים, כלומר בסכום השכיחויות.',
      ] },
      { ex: 'בטבלה המשכורות החודשיות של העובדים במפעל. מהי המשכורת הממוצעת?', fig2: { type: 'table', head: ['משכורת (ש״ח)', 'מספר העובדים'], rows: [['[[9,000]]', '[[3]]'], ['[[12,000]]', '[[17]]'], ['[[15,000]]', '[[5]]']] }, sol: [
        'מספר העובדים: [[3 + 17 + 5 = 25]]',
        '[[17]] עובדים מקבלים [[12,000]] ש״ח. במקום לחבר [[12,000]] שבע-עשרה פעמים, כופלים: [[17 * 12,000 = 204,000]]',
        'כך גם בשאר השורות: [[3 * 9,000 = 27,000]] ו-[[5 * 15,000 = 75,000]]',
        'סכום כל המשכורות: [[27,000 + 204,000 + 75,000 = 306,000]]',
        'המשכורת הממוצעת: [[306,000 : 25 = 12,240]] ש״ח',
        'כלומר, אם כל העובדים היו מקבלים משכורת שווה, כל אחד היה מקבל [[12,240]] ש״ח.',
      ] },
      { note: 'טעות נפוצה: לחלק במספר השורות בטבלה ([[3]]). מחלקים במספר כל הנתונים: כאן [[25]] עובדים.' },
    ] },
    { t: 'חציון', items: [
      'החציון הוא הנתון האמצעי, אחרי שמסדרים את הנתונים מהקטן לגדול.',
      { ex: 'מהו החציון של [[12, 5, 9, 3, 8]]?', sol: ['מסדרים מהקטן לגדול: [[3, 5, 8, 9, 12]]', 'יש [[5]] נתונים, והנתון השלישי נמצא בדיוק באמצע. החציון הוא [[8]].', 'כלומר, שני נתונים קטנים מ-[[8]] ושני נתונים גדולים ממנו.'] },
      { list: ['מספר אי-זוגי של נתונים: יש נתון אחד באמצע, והוא החציון.', 'מספר זוגי של נתונים: [[3, 5, 8, 10]]. החציון הוא הממוצע של שני האמצעיים: [[(5 + 8) : 2 = 6.5]].'] },
      { note: 'טעות נפוצה: לקחת את הנתון האמצעי בלי לסדר קודם. תמיד מסדרים את הנתונים לפני שמחפשים את החציון.' },
    ] },
    { t: 'טווח', items: [
      'הטווח הוא ההפרש בין הנתון הגדול ביותר לנתון הקטן ביותר. הוא מראה כמה הנתונים מפוזרים.',
      { ex: 'מהו הטווח של [[4, 7, 4, 9, 2, 4, 7]]?', sol: ['הגדול ביותר הוא [[9]] והקטן ביותר הוא [[2]].', 'הטווח: [[9 - 2 = 7]]', 'כלומר, המרחק בין הנתון הקטן לגדול הוא [[7]].'] },
    ] },
    { t: 'דוגמה מסכמת: כל המדדים יחד', items: [
      { ex: '[[8]] תלמידים רשמו כמה ספרים קראו בחופשה: [[2, 6, 1, 6, 3, 6, 8, 0]]. מצאו את השכיח, הממוצע, החציון והטווח.', sol: [
        'שכיח: הנתון [[6]] מופיע שלוש פעמים, יותר מכל נתון אחר. השכיח הוא [[6]].',
        'ממוצע: [[2 + 6 + 1 + 6 + 3 + 6 + 8 + 0 = 32]], ואז [[32 : 8 = 4]]. הממוצע הוא [[4]].',
        'חציון: מסדרים [[0, 1, 2, 3, 6, 6, 6, 8]]. יש [[8]] נתונים, ולכן לוקחים את שני האמצעיים: [[(3 + 6) : 2 = 4.5]]. החציון הוא [[4.5]].',
        'טווח: [[8 - 0 = 8]].',
        'מה זה אומר? הכי הרבה תלמידים קראו [[6]] ספרים (השכיח). אם נחלק את כל הספרים שווה בשווה, כל תלמיד יקבל [[4]] ספרים (הממוצע). חצי מהתלמידים קראו פחות מ-[[4.5]] ספרים, וחצי קראו יותר (החציון).',
      ] },
      { note: 'שלושת המדדים יצאו שונים: [[6]], [[4]] ו-[[4.5]]. כל אחד מהם מתאר את אותם נתונים מזווית אחרת.' },
    ] },
];
const card = (t) => LESSON.find((c) => c.t === t);
/* the five sub-chapters (board #132): name = the sub-chapter button (also its stored name and the admin link
   "&sub=<name>"); part = its practice (PARTS); the summary example closes the last measure, when all four are known */
export const SUBS = [
  { id: 'intro', name: 'הקדמה', lesson: [INTRO] },
  { id: 'mode', name: 'שכיח', part: 'mode', lesson: [card('שכיח')] },
  { id: 'mean', name: 'ממוצע', part: 'mean', lesson: [card('ממוצע'), card('ממוצע מטבלת שכיחויות')] },
  { id: 'median', name: 'חציון', part: 'median', lesson: [card('חציון')] },
  { id: 'range', name: 'טווח', part: 'range', lesson: [card('טווח'), card('דוגמה מסכמת: כל המדדים יחד')] },
];

export default {
  id: 'central',
  name: 'מדדים סטטיסטיים',
  grade: 'ח׳',
  about: 'ארבעה מדדים שמתארים קבוצת נתונים: השכיח, הממוצע (גם מטבלת שכיחויות), החציון, והטווח שמראה כמה הנתונים מפוזרים',
  place: 'נושא חדש בתחום "מספרים": "סטטיסטיקה והסתברות" ← פרק שני, אחרי "שכיחות ושכיחות יחסית"',
  lesson: LESSON,
  gens: [modeTable, modeBars, modePicture, modeList, mean, meanTable, missingValue, median, modeRange],
  parts: PARTS,
  subs: SUBS,
};
