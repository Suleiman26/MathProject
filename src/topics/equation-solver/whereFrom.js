/* "מאיפה הגיע כל חלק?" (qtypes es-5-2-f) in tab "תרגול נוסף" of chapter "5. שאלות מילוליות".
   A story and its equation. Step 1: put every part of the equation on the words of the story it came from (marked
   phrases; when x itself is not a part, the phrase that says what x is stays empty). Step 2: solve (type x).
   Six frames, the chapter's own kinds: tickets + delivery, think of a number, age difference, age times, two savings
   boxes, three consecutive numbers. Multipliers and age gaps are words ("שלושה כרטיסים", "פי שלושה", "בחמש שנים"),
   so a part's digits do not point at its phrase; in the savings frame the same number is often a start sum and a
   weekly sum ("20" and "20x"); the sentence order changes. Every equation has one whole positive root.
   Math inside Hebrew is [[…]].
   Pure logic, no React. Tests: node --test src/topics/equation-solver/whereFrom.test.mjs
   Component: ./WhereFromTab.jsx. Brief: design/qtypes-build/_night-build/brief-es-5-2-f.md. */
import { makeR, num } from '../new/core.js';

export const TAG = 'מאיפה הגיע כל חלק?';
export const ASK = 'כל חלק של המשוואה הגיע ממילים בסיפור. גררו כל חלק אל המילים שלו, או לחצו על החלק ואז על המילים. שימו לב: לפעמים נשארות בסיפור מילים בלי חלק. בסוף פותרים את המשוואה.';
export const LABELS = { 1: 'מאיפה הגיע כל חלק?', 2: 'פותרים את המשוואה' };
export const TEXT = {
  all: 'הניחו כל חלק של המשוואה על המילים שלו בסיפור',
  pickFirst: 'קודם בחרו חלק של המשוואה, ואז לחצו על המילים',
  wrong: (n) => (n === 1 ? 'חלק אחד לא במקום' : `${n} חלקים לא במקום`),
};

const MASC = { 2: 'שני', 3: 'שלושה', 4: 'ארבעה', 5: 'חמישה' };
const FEM = { 2: 'שתי', 3: 'שלוש', 4: 'ארבע', 5: 'חמש' };
const TIMES = { 2: 'בשתיים', 3: 'בשלוש', 4: 'בארבע', 5: 'בחמש' };
const PI = { 2: 'פי שניים', 3: 'פי שלושה', 4: 'פי ארבעה' };
const YEARS = { 2: 'בשנתיים', 3: 'בשלוש שנים', 4: 'בארבע שנים', 5: 'בחמש שנים', 6: 'בשש שנים', 7: 'בשבע שנים', 8: 'בשמונה שנים', 9: 'בתשע שנים' };
const ITEMS = [
  { one: 'כרטיס', many: 'כרטיסים', f: false }, { one: 'ספר', many: 'ספרים', f: false }, { one: 'כדור', many: 'כדורים', f: false },
  { one: 'חולצה', many: 'חולצות', f: true }, { one: 'מחברת', many: 'מחברות', f: true }, { one: 'קופסה', many: 'קופסאות', f: true },
];
const GIRLS = ['נועה', 'מאיה', 'תמר', 'שירה', 'לילא', 'יסמין', 'דנה', 'הילה', 'נור', 'יעל'];
const BOYS = ['עומר', 'יוסי', 'איתי', 'רועי', 'אמיר', 'כרים', 'דניאל', 'תומר', 'סאמי', 'יונתן'];
export const FAMS = ['tickets', 'number', 'ageDiff', 'ageTimes', 'savings', 'consec'];

const P = (i) => ({ p: i });
/** a number inside substituted math: (−3) in brackets */
const sv = (v) => (v < 0 ? `(${num(v)})` : num(v));

/* ── the six frames: each returns { fam, story, phrases, parts, tokens, eq, x, A, B, C, D, ... } ─────────── */
function tickets(r, w = {}) {
  const it = w.item ?? r.pick(ITEMS);
  let x, k, f, T;
  for (let t = 0; t < 200; t++) {
    x = w.x ?? r.int(8, 40); k = w.k ?? r.int(2, 5); f = w.f ?? r.int(4, 20); T = k * x + f;
    if (f !== x && f !== T && T <= 200) break;
  }
  const kw = `${(it.f ? FEM : MASC)[k]} ${it.many}`;
  const phrases = [`[[x]] שקלים`, kw, `${f} שקלים דמי משלוח`, `בסך הכול ${T} שקלים`];
  const v = w.v ?? r.int(1, 2);
  const story = v === 1
    ? [`${it.one} ${it.f ? 'אחת' : 'אחד'} עולה `, P(0), `. קנו `, P(1), ` ושילמו גם `, P(2), `. שילמו `, P(3), `.`]
    : [`בהזמנה של `, P(1), ` שילמו `, P(3), `, כולל `, P(2), `. כל ${it.one} עולה `, P(0), `.`];
  const one = `${it.one} ${it.f ? 'אחת' : 'אחד'}`;
  return {
    fam: 'tickets', v, x, A: k, B: f, C: 0, D: T, story, phrases, decoy: 0,
    decoyWhy: `המילים "[[x]] שקלים" רק אומרות מה זה [[x]], המחיר של ${one}`,
    parts: [
      { s: `${k}x`, ph: 1, why: `[[${k}x]] הוא המחיר של כל ה${it.many} יחד: [[${k}]] פעמים [[x]]` },
      { s: `${f}`, ph: 2, why: `[[${f}]] לא תלוי במספר ה${it.many}: זה סכום שמשלמים פעם אחת` },
      { s: `${T}`, ph: 3, why: `[[${T}]] עומד לבד באגף השני: זה כל מה ששילמו` },
    ],
    tokens: [0, ' + ', 1, ' = ', 2],
    sub: (y) => `${k} * ${sv(y)} + ${f}`,
    slips: [
      [T - f, `[[${T - f}]] הוא [[${k}x]], המחיר של כל ה${it.many} יחד. כמה עולה ${one}?`],
      [(T + f) / k, `כדי לבודד את [[${k}x]] מחסרים [[${f}]] משני האגפים, ולא מוסיפים`],
      [T / k, `קודם מחסרים [[${f}]] משני האגפים, ורק אחר כך מחלקים ב-[[${k}]]`],
      [T - f - k, `[[${k}x]] הוא [[${k}]] כפול [[x]], ולכן מחלקים ב-[[${k}]], ולא מחסרים`],
    ],
    solve: [`[[${k}x + ${f} = ${T}]]`, `מחסרים [[${f}]] משני האגפים: [[${k}x = ${T - f}]]`, `מחלקים ב-[[${k}]] ומקבלים [[x = ${x}]]`],
    meaning: `${one} עולה ${x} שקלים`,
  };
}

function number(r, w = {}) {
  const minus = w.minus ?? r.bool(0.35);
  let x, k, b, T;
  for (let t = 0; t < 200; t++) {
    x = w.x ?? r.int(3, 20); k = w.k ?? r.int(2, 5); b = w.b ?? r.int(2, 15); T = minus ? k * x - b : k * x + b;
    if (T > 0 && b !== x && b !== T && T !== x) break;
  }
  const phrases = [`מספר [[x]]`, `כפלתי אותו ${TIMES[k]}`, minus ? `חיסרתי ${b}` : `הוספתי ${b}`, `קיבלתי ${T}`];
  const v = w.v ?? r.int(1, 2);
  const story = v === 1
    ? [`חשבתי על `, P(0), `, `, P(1), `, אחר כך `, P(2), ` ו`, P(3), `.`]
    : [P(3), ` אחרי שחשבתי על `, P(0), `, `, P(1), ` ו`, P(2), `.`];
  const op = minus ? ' - ' : ' + ';
  const mid = minus ? T + b : T - b;
  return {
    fam: 'number', v, x, A: k, B: minus ? -b : b, C: 0, D: T, story, phrases, decoy: 0,
    decoyWhy: 'המילים "מספר [[x]]" רק אומרות מה זה [[x]], המספר שחשבתי עליו',
    parts: [
      { s: `${k}x`, ph: 1, why: `[[${k}x]] הוא המספר שחשבתי עליו אחרי הכפל` },
      { s: `${b}`, ph: 2, why: `[[${b}]] הוא מה ש${minus ? 'חיסרתי' : 'הוספתי'} אחרי הכפל` },
      { s: `${T}`, ph: 3, why: `[[${T}]] הוא מה שיצא בסוף` },
    ],
    tokens: [0, op, 1, ' = ', 2],
    sub: (y) => `${k} * ${sv(y)}${op}${b}`,
    slips: [
      [mid, `[[${mid}]] הוא [[${k}x]], המספר אחרי הכפל. מהו המספר שחשבתי עליו?`],
      [minus ? (T - b) / k : (T + b) / k, minus
        ? `ב-[[${k}x - ${b}]] מוסיפים [[${b}]] לשני האגפים, ולא מחסרים`
        : `כדי לבודד את [[${k}x]] מחסרים [[${b}]] משני האגפים, ולא מוסיפים`],
      [T / k, `קודם ${minus ? 'מוסיפים' : 'מחסרים'} [[${b}]] ${minus ? 'לשני' : 'משני'} האגפים, ורק אחר כך מחלקים ב-[[${k}]]`],
    ],
    solve: [`[[${k}x${op}${b} = ${T}]]`, `${minus ? 'מוסיפים' : 'מחסרים'} [[${b}]] ${minus ? 'לשני' : 'משני'} האגפים: [[${k}x = ${mid}]]`, `מחלקים ב-[[${k}]] ומקבלים [[x = ${x}]]`],
    meaning: `המספר שחשבתי עליו הוא ${x}`,
  };
}

function ageDiff(r, w = {}) {
  const girls = w.girls ?? r.bool(0.5);
  const [Y, O] = r.shuffle(girls ? GIRLS : BOYS).slice(0, 2);
  let x, d, T;
  for (let t = 0; t < 100; t++) { x = w.x ?? r.int(6, 20); d = w.d ?? r.int(2, 9); T = 2 * x + d; if (T !== x + d) break; }
  const g = girls ? { bat: 'בת', all: 'יחד הן בנות', older: 'מבוגרת', from: 'ממנה' } : { bat: 'בן', all: 'יחד הם בני', older: 'מבוגר', from: 'ממנו' };
  const v = w.v ?? r.int(1, 2);
  const phrases = v === 1
    ? [`${Y} ${g.bat} [[x]]`, `${g.older} ${g.from} ${YEARS[d]}`, `${g.all} ${T}`]
    : [`${Y} ${g.bat} [[x]]`, `${g.older} מ${Y} ${YEARS[d]}`, `${g.all} ${T}`];
  const story = v === 1
    ? [P(0), `, ו${O} `, P(1), `. `, P(2), `.`]
    : [`${O} `, P(1), `. `, P(0), `, ו`, P(2), `.`];
  return {
    fam: 'ageDiff', v, x, A: 2, B: d, C: 0, D: T, story, phrases, decoy: null,
    parts: [
      { s: 'x', ph: 0, why: `[[x]] הוא הגיל של ${Y}` },
      { s: `x + ${d}`, ph: 1, why: `[[x + ${d}]] גדול מ-[[x]] ב-[[${d}]], כלומר הגיל של ${O}` },
      { s: `${T}`, ph: 2, why: `[[${T}]] הוא סכום שני הגילים` },
    ],
    tokens: [0, ' + (', 1, ') = ', 2],
    sub: (y) => `${sv(y)} + (${sv(y)} + ${d})`,
    slips: [
      [x + d, `[[${x + d}]] הוא הגיל של ${O}, [[x + ${d}]], ו-[[x]] הוא הגיל של ${Y}`],
      [T - d, `[[x + x + ${d}]] הם [[2x + ${d}]], כי יש כאן פעמיים [[x]]`],
      [T / 2, `קודם מחסרים [[${d}]] משני האגפים, ורק אחר כך מחלקים ב-[[2]]`],
    ],
    solve: [`[[x + (x + ${d}) = ${T}]]`, `מכנסים: [[2x + ${d} = ${T}]]`, `מחסרים [[${d}]] משני האגפים: [[2x = ${T - d}]]`, `מחלקים ב-[[2]] ומקבלים [[x = ${x}]]`],
    meaning: `${Y} ${g.bat} ${x}, ו${O} ${g.bat} ${x + d}`,
  };
}

function ageTimes(r, w = {}) {
  const girls = w.girls ?? r.bool(0.5);
  const name = r.pick(girls ? GIRLS : BOYS);
  let x, k, T;
  /* real ages: the parent is at least 24 and at least 18 years older (k·x ≥ 24, (k − 1)·x ≥ 18), total ≤ 80 */
  k = w.k ?? r.int(2, 4);
  const [lo, hi] = { 2: [18, 26], 3: [9, 20], 4: [6, 16] }[k];
  x = w.x ?? r.int(lo, hi); T = (k + 1) * x;
  const g = girls
    ? { bat: 'בת', par: 'אמה', parOf: 'האם', rel: `אמה מבוגרת ממנה ${PI[k]}`, all: `יחד הן בנות ${T}` }
    : { bat: 'בן', par: 'אביו', parOf: 'האב', rel: `אביו מבוגר ממנו ${PI[k]}`, all: `יחד הם בני ${T}` };
  const phrases = [`${name} ${g.bat} [[x]]`, g.rel, g.all];
  const v = w.v ?? r.int(1, 2);
  const story = v === 1 ? [P(0), `, ו`, P(1), `. `, P(2), `.`] : [P(2), `: `, P(0), `, ו`, P(1), `.`];
  return {
    fam: 'ageTimes', v, x, A: k + 1, B: 0, C: 0, D: T, story, phrases, decoy: null,
    parts: [
      { s: 'x', ph: 0, why: `[[x]] הוא הגיל של ${name}` },
      { s: `${k}x`, ph: 1, why: `[[${k}x]] הוא פי [[${k}]] מהגיל של ${name}: הגיל של ${g.parOf}` },
      { s: `${T}`, ph: 2, why: `[[${T}]] הוא סכום שני הגילים` },
    ],
    tokens: [0, ' + ', 1, ' = ', 2],
    sub: (y) => `${sv(y)} + ${k} * ${sv(y)}`,
    slips: [
      [k * x, `[[${k * x}]] הוא [[${k}x]], הגיל של ${g.parOf}, ו-[[x]] הוא הגיל של ${name}`],
      [T / k, `[[x + ${k}x]] הם [[${k + 1}x]], ולא [[${k}x]]`],
      [T - k, `[[x + ${k}x]] הם [[${k + 1}x]], ולכן מחלקים ב-[[${k + 1}]] ולא מחסרים`],
    ],
    solve: [`[[x + ${k}x = ${T}]]`, `מכנסים: [[${k + 1}x = ${T}]]`, `מחלקים ב-[[${k + 1}]] ומקבלים [[x = ${x}]]`],
    meaning: `${name} ${g.bat} ${x}, ו${girls ? 'אמה בת' : 'אביו בן'} ${k * x}`,
  };
}

function savings(r, w = {}) {
  const [n1, n2] = r.shuffle([...r.shuffle(GIRLS).slice(0, 1), ...r.shuffle(BOYS).slice(0, 1)]);
  const fem = (n) => GIRLS.includes(n);
  const clash = w.clash ?? r.bool(0.6);
  let x, p, q, a, b;
  for (let t = 0; t < 400; t++) {
    x = w.x ?? r.int(2, 8); q = r.pick([5, 10, 15, 20]); p = q + r.pick([5, 10, 15]);
    a = clash ? p : r.pick([10, 15, 20, 25, 30, 35, 40, 45, 50, 60]);
    b = a + (p - q) * x;
    const vals = [a, b, p, q];
    const twins = vals.length - new Set(vals).size;
    if (b <= 160 && (clash ? twins === 1 && a === p : twins === 0)) break;
  }
  const gap = p - q;
  const add = (n) => (fem(n) ? 'היא מוסיפה' : 'הוא מוסיף');
  const phrases = [`${a} ₪`, `${p} ₪ בכל שבוע`, `${b} ₪`, `${q} ₪ בכל שבוע`, `אחרי [[x]] שבועות`];
  const v = w.v ?? r.int(1, 2);
  const s1 = [`ל${n1} יש בקופה `, P(0), `, ו${add(n1)} לה `, P(1), `.`];
  const s2 = [`ל${n2} יש בקופה `, P(2), `, ו${add(n2)} לה `, P(3), `.`];
  const end = [P(4), ` יהיה לשניהם אותו סכום.`];
  const story = v === 1 ? [...s1, ' ', ...s2, ' ', ...end] : [...s2, ' ', ...s1, ' ', ...end];
  const L = (y) => a + p * y, R = (y) => b + q * y;
  return {
    fam: 'savings', v, x, A: p, B: a, C: q, D: b, story, phrases, decoy: 4, clash,
    decoyWhy: 'המילים "אחרי [[x]] שבועות" רק אומרות מה זה [[x]], מספר השבועות',
    parts: [
      { s: `${a}`, ph: 0, why: `[[${a}]] הוא מה שיש ל${n1} בקופה כבר בהתחלה, בלי קשר לשבועות` },
      { s: `${p}x`, ph: 1, why: `[[${p}x]] גדל עם מספר השבועות, כלומר מה ש${n1} ${fem(n1) ? 'מוסיפה' : 'מוסיף'} בכל השבועות יחד` },
      { s: `${b}`, ph: 2, why: `[[${b}]] הוא מה שיש ל${n2} בקופה כבר בהתחלה, בלי קשר לשבועות` },
      { s: `${q}x`, ph: 3, why: `[[${q}x]] גדל עם מספר השבועות, כלומר מה ש${n2} ${fem(n2) ? 'מוסיפה' : 'מוסיף'} בכל השבועות יחד` },
    ],
    tokens: [0, ' + ', 1, ' = ', 2, ' + ', 3],
    subBoth: (y) => `כש-[[x = ${num(y)}]] הסכומים לא שווים: ל${n1} [[${a} + ${p} * ${sv(y)} = ${num(L(y))}]], ול${n2} [[${b} + ${q} * ${sv(y)} = ${num(R(y))}]]`,
    slips: [
      [b - a, `אחרי שמחסרים [[${q}x]] ו-[[${a}]] משני האגפים נשאר [[${gap}x = ${b - a}]], כלומר [[${b - a}]] הוא [[${gap}x]] ולא [[x]]`],
      [(b - a) / p, `מחסרים [[${q}x]] משני האגפים: [[${p}x - ${q}x = ${gap}x]]`],
      [(b - a) / q, `מחסרים [[${q}x]] משני האגפים: [[${p}x - ${q}x = ${gap}x]]`],
    ],
    solve: [`[[${a} + ${p}x = ${b} + ${q}x]]`, `מחסרים [[${q}x]] ו-[[${a}]] משני האגפים: [[${gap}x = ${b - a}]]`, `מחלקים ב-[[${gap}]] ומקבלים [[x = ${x}]]`],
    meaning: `אחרי ${x} שבועות יש לכל אחד מהם ${L(x)} ₪`,
  };
}

function consec(r, w = {}) {
  const x = w.x ?? r.int(5, 40), T = 3 * x + 3;
  const v = w.v ?? r.int(1, 2);
  const phrases = v === 1
    ? [`המספר הקטן הוא [[x]]`, 'המספר האמצעי', 'המספר הגדול', `סכום שלושתם ${T}`]
    : [`הקטן, שהוא [[x]]`, 'האמצעי', 'הגדול', `סכומם ${T}`];
  const story = v === 1
    ? [`שלושה מספרים עוקבים: `, P(0), `, אחריו `, P(1), `, ואחריו `, P(2), `. `, P(3), `.`]
    : [P(2), `, `, P(1), ` ו`, P(0), `, הם שלושה מספרים עוקבים, ו`, P(3), `.`];
  return {
    fam: 'consec', v, x, A: 3, B: 3, C: 0, D: T, story, phrases, decoy: null,
    parts: [
      { s: 'x', ph: 0, why: '[[x]] הוא המספר הקטן' },
      { s: 'x + 1', ph: 1, why: '[[x + 1]] גדול מהמספר הקטן ב-[[1]]' },
      { s: 'x + 2', ph: 2, why: '[[x + 2]] גדול מהמספר הקטן ב-[[2]]' },
      { s: `${T}`, ph: 3, why: `[[${T}]] הוא הסכום של שלושת המספרים` },
    ],
    tokens: [0, ' + (', 1, ') + (', 2, ') = ', 3],
    sub: (y) => `${sv(y)} + (${sv(y)} + 1) + (${sv(y)} + 2)`,
    slips: [
      [x + 1, `[[${x + 1}]] הוא המספר האמצעי, [[x + 1]], ו-[[x]] הוא המספר הקטן`],
      [x + 2, `[[${x + 2}]] הוא המספר הגדול, [[x + 2]], ו-[[x]] הוא המספר הקטן`],
      [T - 3, `אחרי שמכנסים ומחסרים [[3]] נשאר [[3x = ${T - 3}]], כלומר [[${T - 3}]] הוא [[3x]] ולא [[x]]`],
    ],
    solve: [`[[x + (x + 1) + (x + 2) = ${T}]]`, `מכנסים: [[3x + 3 = ${T}]]`, `מחסרים [[3]] משני האגפים: [[3x = ${3 * x}]]`, `מחלקים ב-[[3]] ומקבלים [[x = ${x}]]`],
    meaning: `המספרים הם ${x}, ${x + 1} ו-${x + 2}`,
  };
}

const MAKERS = { tickets, number, ageDiff, ageTimes, savings, consec };

/** the equation as math text */
export function eqText(ex) {
  return ex.tokens.map((t) => (typeof t === 'number' ? ex.parts[t].s : t)).join('').replace(/\s+/g, ' ').trim();
}
/** the story as plain text (for keys and tests) */
export const storyText = (ex) => ex.story.map((s) => (typeof s === 'string' ? s : ex.phrases[s.p])).join('');

export function make(rand = Math.random, want = {}) {
  const r = makeR(rand);
  const fam = want.fam ?? r.pick(FAMS);
  const ex = MAKERS[fam](r, want);
  ex.eq = eqText(ex);
  ex.key = storyText(ex);
  return ex;
}

/** the idea's own example first; then the frames in a shuffled round, never the same frame twice in a row */
export function deck(rand = Math.random) {
  const r = makeR(rand);
  let bag = [], last = '', n = 0;
  const seen = [];
  return () => {
    let ex;
    if (n === 0) ex = make(rand, { fam: 'tickets', item: ITEMS[0], x: 25, k: 3, f: 12, v: 1 });
    else {
      if (!bag.length) { bag = r.shuffle(FAMS); if (bag[0] === last) bag.push(bag.shift()); }
      const fam = bag.shift();
      for (let t = 0; t < 20; t++) { ex = make(rand, { fam }); if (!seen.includes(ex.key)) break; }
    }
    last = ex.fam; seen.push(ex.key); if (seen.length > 10) seen.shift();
    n += 1;
    return { ...ex, n };
  };
}

/** step 1: at[i] = the phrase part i sits on (or null) */
export function checkPlaces(ex, at) {
  if (at.some((p) => p === null || p === undefined)) return { ok: false, format: true, msg: TEXT.all };
  const right = at.map((p, i) => p === ex.parts[i].ph);
  if (right.every(Boolean)) return { ok: true, right };
  const lines = [];
  at.forEach((p, i) => {
    if (right[i]) return;
    lines.push(p === ex.decoy ? `${ex.decoyWhy}. מאיפה הגיע [[${ex.parts[i].s}]]?` : ex.parts[i].why);
  });
  return { ok: false, right, lines, msg: TEXT.wrong(lines.length) };
}

/** step 2: x */
export function checkX(src, ex) {
  const s = String(src == null ? '' : src).replace(/[‎‏‪-‮⁦-⁩\s]/g, '').replace(/[−–—]/g, '-').replace(/,/g, '.');
  if (!s) return { ok: false, format: true, msg: 'כתבו כאן מספר' };
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { ok: false, format: true, msg: 'כאן כותבים מספר אחד: כמה זה x' };
  const v = Number(s);
  if (Math.abs(v - ex.x) < 1e-9) return { ok: true };
  for (const [w, msg] of ex.slips) if (Number.isFinite(w) && Math.abs(v - w) < 1e-9 && Math.abs(w - ex.x) > 1e-9) return { ok: false, msg };
  if (ex.subBoth) return { ok: false, msg: ex.subBoth(v) };
  const val = ex.A * v + ex.B;
  return { ok: false, msg: `כש-[[x = ${num(v)}]] יוצא [[${ex.sub(v)} = ${num(val)}]], ולא [[${ex.D}]]` };
}

export const win = (ex) => `כל הכבוד! [[x = ${ex.x}]]`;
