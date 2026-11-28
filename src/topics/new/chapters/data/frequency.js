/* שכיחות ושכיחות יחסית (כיתות ז׳–ח׳) — board #84 */
import { num } from '../../core.js';
import { fr, frEq, split, sameFrac } from './util.js';

/* 25 survey stories (fixes board #94, Sulaiman 2026-11-22: "25 different kinds"). Every category
   reads after "בחרו ב…" (no definite article). A shuffle bag gives all 25 before one comes back. */
const CTX = [
  { ask: 'תלמידי שכבת ז׳ נשאלו מהו ענף הספורט האהוב עליהם', who: 'תלמידים', head: 'ענף ספורט', cats: ['כדורגל', 'כדורסל', 'שחייה', 'ריקוד'] },
  { ask: 'תלמידים נשאלו איזו חיית מחמד הם הכי אוהבים', who: 'תלמידים', head: 'חיית מחמד', cats: ['כלב', 'חתול', 'דג', 'תוכי'] },
  { ask: 'ילדים נשאלו מהו טעם הגלידה האהוב עליהם', who: 'ילדים', head: 'טעם', cats: ['וניל', 'שוקולד', 'תות', 'מנגו'] },
  { ask: 'תלמידים נשאלו איזה כלי נגינה היו רוצים ללמוד', who: 'תלמידים', head: 'כלי נגינה', cats: ['גיטרה', 'פסנתר', 'תופים', 'כינור'] },
  { ask: 'תלמידים נשאלו מהי עונת השנה האהובה עליהם', who: 'תלמידים', head: 'עונה', cats: ['קיץ', 'חורף', 'אביב', 'סתיו'] },
  { ask: 'תלמידים נשאלו מהו הצבע האהוב עליהם', who: 'תלמידים', head: 'צבע', cats: ['כחול', 'אדום', 'ירוק', 'שחור'] },
  { ask: 'תלמידים נשאלו מהו המקצוע האהוב עליהם בבית הספר', who: 'תלמידים', head: 'מקצוע', cats: ['מתמטיקה', 'אנגלית', 'מדעים', 'ספורט'] },
  { ask: 'תלמידים נשאלו איך הם מגיעים בדרך כלל לבית הספר', who: 'תלמידים', head: 'דרך הגעה', cats: ['הליכה', 'אוטובוס', 'רכב', 'אופניים'] },
  { ask: 'ילדים נשאלו מהו הפרי האהוב עליהם', who: 'ילדים', head: 'פרי', cats: ['תפוח', 'בננה', 'ענבים', 'אבטיח'] },
  { ask: 'תלמידים נשאלו מה הם אוכלים בדרך כלל בארוחת הבוקר', who: 'תלמידים', head: 'ארוחת בוקר', cats: ['דגנים', 'כריך', 'חביתה', 'יוגורט'] },
  { ask: 'ילדים נשאלו מהו המשקה האהוב עליהם', who: 'ילדים', head: 'משקה', cats: ['מים', 'מיץ', 'שוקו', 'תה'] },
  { ask: 'תלמידים נשאלו איזה סוג סרטים הם הכי אוהבים', who: 'תלמידים', head: 'סוג סרט', cats: ['קומדיה', 'אקשן', 'אנימציה', 'מתח'] },
  { ask: 'תלמידים נשאלו מה הם הכי אוהבים לעשות בהפסקה', who: 'תלמידים', head: 'פעילות', cats: ['כדור', 'קלפים', 'ציור', 'שיחה'] },
  { ask: 'ילדים נשאלו מהו הירק האהוב עליהם', who: 'ילדים', head: 'ירק', cats: ['מלפפון', 'עגבנייה', 'גזר', 'פלפל'] },
  { ask: 'משפחות נשאלו באיזו דרך הן נוסעות לחופשה', who: 'משפחות', head: 'דרך נסיעה', cats: ['מטוס', 'רכבת', 'רכב', 'אוטובוס'] },
  { ask: 'תלמידים נשאלו איזה מזג אוויר הם הכי אוהבים', who: 'תלמידים', head: 'מזג אוויר', cats: ['שמש', 'גשם', 'שלג', 'עננים'] },
  { ask: 'תלמידים נשאלו מהי המנה האהובה עליהם', who: 'תלמידים', head: 'מנה', cats: ['פיצה', 'פסטה', 'שניצל', 'פלאפל'] },
  { ask: 'תלמידים נשאלו איזה סוג ספרים הם הכי אוהבים לקרוא', who: 'תלמידים', head: 'סוג ספר', cats: ['הרפתקאות', 'מדע', 'קומיקס', 'בלשים'] },
  { ask: 'משפחות נשאלו איפה הן הכי אוהבות לבלות בחופשה', who: 'משפחות', head: 'מקום', cats: ['ים', 'הרים', 'עיר', 'מדבר'] },
  { ask: 'ילדים נשאלו איזה בעל חיים הם הכי אוהבים לראות בגן החיות', who: 'ילדים', head: 'בעל חיים', cats: ['אריה', 'פיל', 'ג׳ירפה', 'קוף'] },
  { ask: 'תלמידים נשאלו באיזה חוג הם רוצים להשתתף', who: 'תלמידים', head: 'חוג', cats: ['רובוטיקה', 'ציור', 'מחול', 'תיאטרון'] },
  { ask: 'תלמידים נשאלו מהו סוג המוזיקה האהוב עליהם', who: 'תלמידים', head: 'סוג מוזיקה', cats: ['פופ', 'ראפ', 'רוק', 'קלאסית'] },
  { ask: 'ילדים נשאלו מהו הקינוח האהוב עליהם', who: 'ילדים', head: 'קינוח', cats: ['עוגה', 'גלידה', 'פודינג', 'עוגיות'] },
  { ask: 'תלמידים נשאלו איזה משחק לוח הם הכי אוהבים', who: 'תלמידים', head: 'משחק לוח', cats: ['שחמט', 'דמקה', 'שש-בש', 'רמי'] },
  { ask: 'תלמידים נשאלו באיזה תחום היו רוצים לעבוד כשיגדלו', who: 'תלמידים', head: 'תחום', cats: ['רפואה', 'הוראה', 'הנדסה', 'תעופה'] },
];
/* the survey stories are also used by the mode practice of chapter 2 (board #105) */
export { CTX as SURVEYS };
let BAG = [];
const pickCtx = (R) => { if (!BAG.length) BAG = R.shuffle(CTX); return BAG.pop(); };
/* every single answer of the survey, mixed: verify() recounts from this list */
const rawOf = (R, cats, f) => R.shuffle(cats.flatMap((c, i) => Array(f[i]).fill(c)));
const times = (n) => (n === 1 ? 'פעם אחת' : `[[${n}]] פעמים`);
const countIn = (raw, c) => { let n = 0; for (const x of raw) if (x === c) n++; return n; };

/* a bar chart → how many in total, how many more */
const readBars = {
  id: 'read-bars',
  make(R) {
    const ctx = pickCtx(R), k = R.pick([1, 2, 5]);
    let f;
    do { f = ctx.cats.map(() => k * R.int(1, 5)); } while (new Set(f).size < 3);
    let i, j;
    do { i = R.int(0, 3); j = R.int(0, 3); } while (f[i] <= f[j]);
    const N = f.reduce((s, v) => s + v, 0);
    return {
      tag: 'קריאת דיאגרמת עמודות',
      text: `${ctx.ask}. התוצאות מוצגות בדיאגרמת העמודות.`,
      fig: { type: 'bars', bars: ctx.cats.map((c, n) => ({ label: c, value: f[n] })), max: 5 * k, hideValues: true, xLabel: ctx.head, yLabel: 'שכיחות', alt: 'דיאגרמת עמודות של תוצאות הסקר' },
      rows: [
        { label: `כמה ${ctx.who} השתתפו בסקר?`, parts: [{ ans: N }] },
        { label: `כמה ${ctx.who} יותר בחרו ב${ctx.cats[i]} מאשר ב${ctx.cats[j]}?`, parts: [{ ans: f[i] - f[j] }] },
      ],
      hint: 'גובה כל עמודה הוא השכיחות: כמה בחרו בתשובה הזאת. קראו את הגובה לפי המספרים שבצד.',
      steps: [
        `קוראים את גובה העמודות: ${ctx.cats.map((c, n) => `${c} [[${f[n]}]]`).join(', ')}.`,
        `מספר המשתתפים הוא סכום כל השכיחויות: [[${f.join(' + ')} = ${N}]]`,
        `ההפרש בין ${ctx.cats[i]} ל${ctx.cats[j]}: [[${f[i]} - ${f[j]} = ${f[i] - f[j]}]]`,
      ],
      data: { raw: rawOf(R, ctx.cats, f), a: ctx.cats[i], b: ctx.cats[j] },
    };
  },
  verify(q) {
    const { raw, a, b } = q.data;
    const bars = q.fig.bars;
    for (const bar of bars) if (countIn(raw, bar.label) !== bar.value) return `bar ${bar.label} does not match the data`;
    if (q.rows[0].parts[0].ans !== raw.length) return 'total is wrong';
    return q.rows[1].parts[0].ans === countIn(raw, a) - countIn(raw, b) && q.rows[1].parts[0].ans > 0 ? true : 'difference is wrong';
  },
};

/* a raw list of data → the frequency of each value */
const TALLY = [
  { t: 'בטבלה רשום מספר האחים והאחיות של כל תלמיד בכיתה', lo: 0 },
  { t: 'בטבלה רשומים ציוני התלמידים בבוחן קצר', lo: 7 },
  { t: 'בטבלה רשום מספר השערים שהבקיעה קבוצת כדורגל בכל משחק העונה', lo: 0 },
  { t: 'בטבלה רשום מספר הספרים שקרא כל תלמיד בחופשה', lo: 1 },
];
const tally = {
  id: 'tally',
  make(R) {
    const ctx = R.pick(TALLY), per = R.pick([5, 6]), n = per * 3;
    const vals = [0, 1, 2, 3].map((d) => ctx.lo + d);
    let f;
    do { f = split(R, n, 4, 1); } while (new Set(f).size < 3 || Math.max(...f) > 8);
    const raw = R.shuffle(vals.flatMap((v, i) => Array(f[i]).fill(v)));
    const rows = [0, 1, 2].map((r) => raw.slice(r * per, r * per + per).map((v) => `[[${v}]]`));
    return {
      tag: 'מרשימת נתונים לשכיחות',
      text: `${ctx.t} ([[${n}]] נתונים). מצאו את השכיחות של כל ערך: כמה פעמים הוא מופיע.`,
      fig: { type: 'table', rows },
      rows: vals.map((v, i) => ({ label: `השכיחות של [[${v}]]:`, parts: [{ ans: f[i] }] })),
      hint: `עברו על הנתונים אחד אחד וסמנו כל נתון שספרתם. בסוף סכום השכיחויות צריך להיות [[${n}]].`,
      steps: [
        `הערך [[${vals[0]}]] מופיע ${times(f[0])}, והערך [[${vals[1]}]] מופיע ${times(f[1])}.`,
        `הערך [[${vals[2]}]] מופיע ${times(f[2])}, והערך [[${vals[3]}]] מופיע ${times(f[3])}.`,
        `בדיקה: [[${f.join(' + ')} = ${n}]], כמספר הנתונים.`,
      ],
      data: { raw, vals },
    };
  },
  verify(q) {
    const { raw, vals } = q.data;
    const shown = q.fig.rows.flat().join(' ');
    if (shown !== raw.map((v) => `[[${v}]]`).join(' ')) return 'the table does not show the data';
    let total = 0;
    for (let i = 0; i < vals.length; i++) {
      const c = raw.reduce((s, x) => s + (x === vals[i] ? 1 : 0), 0);
      if (q.rows[i].parts[0].ans !== c || c < 1) return `frequency of ${vals[i]} is wrong`;
      total += c;
    }
    return total === raw.length ? true : 'frequencies do not add up';
  },
};

/* the raw answers of a survey → the student builds the frequency table (board #94) */
const buildTable = {
  id: 'build-table',
  make(R) {
    const ctx = pickCtx(R), N = 20;
    let f;
    do { f = split(R, N, 4, 1); } while (new Set(f).size < 3 || Math.max(...f) > 9);
    const raw = rawOf(R, ctx.cats, f);
    const rows = [0, 1, 2, 3, 4].map((r) => raw.slice(r * 4, r * 4 + 4));
    return {
      tag: 'בונים טבלת שכיחויות',
      text: `${ctx.ask}. בטבלה העליונה כל [[${N}]] התשובות שנאספו. בנו טבלת שכיחויות: כמה פעמים מופיעה כל תשובה?`,
      fig: { type: 'table', rows },
      tableHead: [ctx.head, 'שכיחות'],
      rows: [...ctx.cats.map((c, n) => ({ label: c, parts: [{ ans: f[n] }] })), { label: 'סך הכול', parts: [{ ans: N }] }],
      hint: `עברו על התשובות אחת אחת וסמנו כל תשובה שספרתם. סך הכול הוא מספר כל התשובות, [[${N}]].`,
      steps: [
        `סופרים כל תשובה: ${ctx.cats.map((c, n) => `${c} ${times(f[n])}`).join(', ')}.`,
        `סך הכול: [[${f.join(' + ')} = ${N}]], כמספר כל התשובות. הטבלה מוכנה.`,
      ],
      data: { raw, cats: ctx.cats },
    };
  },
  verify(q) {
    const { raw, cats } = q.data;
    if (q.fig.rows.flat().join('|') !== raw.join('|')) return 'the table does not show the data';
    let total = 0;
    for (let n = 0; n < cats.length; n++) {
      const c = countIn(raw, cats[n]);
      if (q.rows[n].label !== cats[n] || q.rows[n].parts[0].ans !== c || c < 1) return `frequency of ${cats[n]} is wrong`;
      total += c;
    }
    return total === raw.length && q.rows[cats.length].parts[0].ans === raw.length ? true : 'total is wrong';
  },
};

/* a frequency table → relative frequency as a fraction and as a percent */
const relative = {
  id: 'relative',
  make(R) {
    const ctx = pickCtx(R), N = R.pick([20, 25, 40, 50]);
    let f, i;
    do { f = split(R, N, 4, 2); i = R.int(0, 3); } while (new Set(f).size < 3 || (100 * f[i]) % N !== 0);
    const pct = (100 * f[i]) / N, c = ctx.cats[i];
    return {
      tag: 'שכיחות יחסית',
      text: `${ctx.ask}. התוצאות רשומות בטבלת השכיחויות. מהי השכיחות היחסית של ${c}?`,
      fig: { type: 'table', head: [ctx.head, 'שכיחות'], rows: ctx.cats.map((x, n) => [x, `[[${f[n]}]]`]) },
      rows: [
        { label: 'כשבר:', parts: [{ frac: [f[i], N] }] },
        { label: 'באחוזים:', parts: [{ ans: pct }, '%'] },
      ],
      hint: 'שכיחות יחסית היא השכיחות חלקי מספר כל הנתונים. קודם מחברים את כל השכיחויות.',
      steps: [
        `מספר כל הנתונים: [[${f.join(' + ')} = ${N}]]`,
        `השכיחות של ${c} היא [[${f[i]}]], ולכן השכיחות היחסית היא [[${frEq(f[i], N)}]]`,
        `באחוזים: [[${fr(f[i], N)} = ${fr(pct, 100)} = ${pct}%]]`,
      ],
      data: { raw: rawOf(R, ctx.cats, f), c },
    };
  },
  verify(q) {
    const { raw, c } = q.data;
    for (const [name, v] of q.fig.rows) if (`[[${countIn(raw, name)}]]` !== v) return 'the table does not match the data';
    const k = countIn(raw, c);
    if (!sameFrac(q.rows[0].parts[0], k, raw.length)) return 'fraction is wrong';
    return q.rows[1].parts[0].ans * raw.length === 100 * k ? true : 'percent is wrong';
  },
};

/* the total is known, one frequency is missing */
const missing = {
  id: 'missing',
  make(R) {
    const ctx = pickCtx(R), N = R.pick([20, 25, 50]);
    let f, i;
    do { f = split(R, N, 4, 2); i = R.int(0, 3); } while (new Set(f).size < 3 || (100 * f[i]) % N !== 0);
    const pct = (100 * f[i]) / N, c = ctx.cats[i];
    const known = f.filter((_, n) => n !== i), sumKnown = N - f[i];
    return {
      tag: 'שכיחות חסרה',
      text: `${ctx.ask}. בסקר השתתפו [[${N}]] ${ctx.who}, אבל שכיחות אחת נמחקה מהטבלה.`,
      fig: { type: 'table', head: [ctx.head, 'שכיחות'], rows: [...ctx.cats.map((x, n) => [x, n === i ? '?' : `[[${f[n]}]]`]), ['סך הכול', `[[${N}]]`]] },
      rows: [
        { label: `כמה ${ctx.who} בחרו ב${c}?`, parts: [{ ans: f[i] }] },
        { label: `מהי השכיחות היחסית של ${c}, באחוזים?`, parts: [{ ans: pct }, '%'] },
      ],
      hint: 'סכום כל השכיחויות שווה למספר המשתתפים. חברו את השכיחויות הידועות והחסירו מהסך הכול.',
      steps: [
        `השכיחויות הידועות: [[${known.join(' + ')} = ${sumKnown}]]`,
        `השכיחות החסרה: [[${N} - ${sumKnown} = ${f[i]}]]`,
        `השכיחות היחסית: [[${fr(f[i], N)} = ${fr(pct, 100)} = ${pct}%]]`,
      ],
      data: { raw: rawOf(R, ctx.cats, f), c, N },
    };
  },
  verify(q) {
    const { raw, c, N } = q.data;
    if (raw.length !== N) return 'total is wrong';
    let hidden = 0;
    for (const [name, v] of q.fig.rows.slice(0, -1)) {
      if (v === '?') { hidden++; if (name !== c) return 'wrong row is hidden'; } else if (`[[${countIn(raw, name)}]]` !== v) return 'the table does not match the data';
    }
    const k = countIn(raw, c);
    if (hidden !== 1 || q.rows[0].parts[0].ans !== k) return 'missing frequency is wrong';
    return q.rows[1].parts[0].ans * N === 100 * k ? true : 'percent is wrong';
  },
};

/* from a relative frequency (percent) back to the number of answers */
const fromPercent = {
  id: 'from-percent',
  make(R) {
    const ctx = pickCtx(R), N = R.pick([20, 40, 50, 60, 80, 120, 200]);
    let pct;
    do { pct = 5 * R.int(1, 15); } while ((pct * N) % 100 !== 0 || pct === 50);
    const c = R.pick(ctx.cats), k = (pct * N) / 100;
    return {
      tag: 'משכיחות יחסית לשכיחות',
      text: `${ctx.ask}. בסקר השתתפו [[${N}]] ${ctx.who}, והשכיחות היחסית של ${c} היא [[${pct}%]].`,
      rows: [
        { label: `כמה ${ctx.who} בחרו ב${c}?`, parts: [{ ans: k }] },
        { label: `כמה ${ctx.who} בחרו בתשובה אחרת?`, parts: [{ ans: N - k }] },
      ],
      hint: `השכיחות היחסית היא החלק מתוך כל המשתתפים. חשבו [[${pct}%]] מתוך [[${N}]].`,
      steps: [
        `[[${pct}%]] מתוך [[${N}]]: [[${fr(pct, 100)} * ${N} = ${num(k)}]]`,
        `לכן [[${k}]] ${ctx.who} בחרו ב${c}.`,
        `כל השאר: [[${N} - ${k} = ${N - k}]]`,
      ],
      data: { N, pct },
    };
  },
  verify(q) {
    const { N, pct } = q.data;
    const k = q.rows[0].parts[0].ans, rest = q.rows[1].parts[0].ans;
    if (!Number.isInteger(k) || k <= 0 || k >= N) return 'count is not a sensible whole number';
    if (k * 100 !== pct * N) return 'count does not give the percent';
    return k + rest === N ? true : 'the rest is wrong';
  },
};

/* what is the variable of the survey, and is it quantitative or nominal (fixes board #102, Sulaiman
   2026-11-28). `vals` are the answers: numbers → משתנה כמותי, names → משתנה שמי. verify() decides the
   kind from the values themselves, not from a stored flag. */
export const VARS = [
  { ask: 'תלמידים נשאלו כמה אחים ואחיות יש להם', who: 'תלמידים', v: 'מספר האחים והאחיות', vals: [0, 1, 2, 3] },
  { ask: 'תלמידים נשאלו כמה ספרים הם קראו בחופשה', who: 'תלמידים', v: 'מספר הספרים שקראו בחופשה', vals: [1, 2, 3, 4] },
  { ask: 'ילדים נשאלו בני כמה הם', who: 'ילדים', v: 'הגיל (בשנים)', vals: [10, 11, 12, 13] },
  { ask: 'תלמידים נשאלו כמה שעות הם ישנים בלילה', who: 'תלמידים', v: 'מספר שעות השינה בלילה', vals: [7, 8, 9, 10] },
  { ask: 'משפחות נשאלו כמה מכוניות יש להן', who: 'משפחות', v: 'מספר המכוניות במשפחה', vals: [0, 1, 2, 3] },
  { ask: 'תלמידים נשאלו איזה ציון הם קיבלו בבוחן', who: 'תלמידים', v: 'הציון בבוחן', vals: [7, 8, 9, 10] },
  { ask: 'ילדים נשאלו כמה חיות מחמד יש להם בבית', who: 'ילדים', v: 'מספר חיות המחמד בבית', vals: [0, 1, 2, 3] },
  { ask: 'תלמידים נשאלו כמה דקות הם הולכים מהבית לבית הספר', who: 'תלמידים', v: 'זמן ההליכה לבית הספר (בדקות)', vals: [5, 10, 15, 20] },
  { ask: 'תלמידים נשאלו מהי מידת הנעליים שלהם', who: 'תלמידים', v: 'מידת הנעליים', vals: [36, 37, 38, 39] },
  { ask: 'תלמידים נשאלו כמה פעמים בשבוע הם עושים ספורט', who: 'תלמידים', v: 'מספר הפעמים בשבוע שעושים ספורט', vals: [1, 2, 3, 4] },
  { ask: 'ילדים נשאלו מהו הפרי האהוב עליהם', who: 'ילדים', v: 'הפרי האהוב', vals: ['תפוח', 'בננה', 'ענבים', 'אבטיח'] },
  { ask: 'תלמידים נשאלו מהו צבע העיניים שלהם', who: 'תלמידים', v: 'צבע העיניים', vals: ['חום', 'כחול', 'ירוק', 'אפור'] },
  { ask: 'תלמידים נשאלו איך הם מגיעים בדרך כלל לבית הספר', who: 'תלמידים', v: 'דרך ההגעה לבית הספר', vals: ['הליכה', 'אוטובוס', 'רכב', 'אופניים'] },
  { ask: 'תלמידים נשאלו מהו ענף הספורט האהוב עליהם', who: 'תלמידים', v: 'ענף הספורט האהוב', vals: ['כדורגל', 'כדורסל', 'שחייה', 'טניס'] },
  { ask: 'ילדים נשאלו איזו חיית מחמד יש להם', who: 'ילדים', v: 'סוג חיית המחמד', vals: ['כלב', 'חתול', 'דג', 'תוכי'] },
  { ask: 'תלמידים נשאלו מהו המקצוע האהוב עליהם בבית הספר', who: 'תלמידים', v: 'המקצוע האהוב', vals: ['מתמטיקה', 'אנגלית', 'מדעים', 'ספורט'] },
  { ask: 'ילדים נשאלו מהו טעם הגלידה האהוב עליהם', who: 'ילדים', v: 'טעם הגלידה האהוב', vals: ['וניל', 'שוקולד', 'תות', 'מנגו'] },
  { ask: 'משפחות נשאלו מהו הצבע של המכונית שלהן', who: 'משפחות', v: 'צבע המכונית', vals: ['לבן', 'שחור', 'אפור', 'כחול'] },
  { ask: 'תלמידים נשאלו מהו סוג המוזיקה האהוב עליהם', who: 'תלמידים', v: 'סוג המוזיקה האהוב', vals: ['פופ', 'ראפ', 'רוק', 'קלאסית'] },
  { ask: 'משפחות נשאלו באיזו דרך הן נוסעות לחופשה', who: 'משפחות', v: 'דרך הנסיעה לחופשה', vals: ['מטוס', 'רכבת', 'רכב', 'אוטובוס'] },
];
export const KINDS = ['משתנה כמותי', 'משתנה שמי'];
const isQuant = (vals) => vals.every((x) => typeof x === 'number');
const cell = (x) => (typeof x === 'number' ? `[[${x}]]` : x);
/* the wrong answers to "what is the variable": who was asked, how many were asked, the frequency */
const notVar = (who) => [`ה${who} שנשאלו`, `מספר ה${who} שנשאלו`, `כמה ${who} נתנו כל תשובה`];
let VBAG = [];
const variable = {
  id: 'variable',
  make(R) {
    if (!VBAG.length) VBAG = R.shuffle(VARS);
    const ctx = VBAG.pop(), N = R.pick([20, 24, 25, 30]);
    let f;
    do { f = split(R, N, 4, 1); } while (new Set(f).size < 3 || Math.max(...f) > N / 2);
    const quant = isQuant(ctx.vals), kind = quant ? 0 : 1;
    const opts = R.shuffle([ctx.v, ...notVar(ctx.who)]);
    return {
      tag: 'משתנה כמותי או שמי',
      text: `${ctx.ask}. בסקר השתתפו [[${N}]] ${ctx.who}, והתשובות מסוכמות בטבלה.`,
      fig: { type: 'table', head: ['תשובה', 'שכיחות'], rows: ctx.vals.map((x, n) => [cell(x), `[[${f[n]}]]`]) },
      choices: [
        { ask: 'א. מהו המשתנה בסקר?', options: opts, correct: opts.indexOf(ctx.v),
          hint: 'המשתנה הוא מה ששואלים עליו כל משתתף. התשובות שלהם הן הערכים של המשתנה.' },
        { ask: 'ב. מה סוג המשתנה?', options: KINDS, correct: kind,
          hint: 'הסתכלו על התשובות בטבלה: אם הן מספרים שסופרים או מודדים, המשתנה כמותי. אם הן שמות או סוגים, המשתנה שמי.' },
      ],
      steps: [
        `בסקר שואלים כל אחד על ${ctx.v}, ולכן המשתנה הוא ${ctx.v}.`,
        `[[${N}]] הוא מספר ה${ctx.who} שנשאלו, ובעמודת השכיחות רשום כמה ${ctx.who} נתנו כל תשובה. הם לא המשתנה.`,
        quant
          ? `הערכים של המשתנה הם מספרים: [[${ctx.vals.join(', ')}]]. לכן זה משתנה כמותי.`
          : `הערכים של המשתנה הם שמות: ${ctx.vals.join(', ')}. הם לא מספרים, ולכן זה משתנה שמי.`,
      ],
      data: { v: ctx.v, who: ctx.who, vals: ctx.vals, f, N },
    };
  },
  verify(q) {
    const { v, who, vals, f, N } = q.data;
    const [a, b] = q.choices;
    if (f.reduce((s, x) => s + x, 0) !== N || f.some((x) => x < 1)) return 'frequencies do not add up to the participants';
    if (q.fig.rows.some((r, n) => r[0] !== cell(vals[n]) || r[1] !== `[[${f[n]}]]`)) return 'the table does not match the data';
    const wrong = notVar(who);
    if (a.options.filter((o) => o === v).length !== 1 || a.options[a.correct] !== v) return 'the variable is not the one marked option';
    if (!a.options.every((o) => o === v || wrong.includes(o)) || wrong.includes(v)) return 'an unknown or right-looking distractor';
    const want = isQuant(vals) ? 'משתנה כמותי' : 'משתנה שמי';
    if (!vals.every((x) => typeof x === typeof vals[0])) return 'mixed numbers and names';
    return b.options[b.correct] === want && b.options.length === 2 ? true : `the kind should be ${want}`;
  },
};

export default {
  id: 'frequency',
  name: 'שכיחות ושכיחות יחסית',
  grade: 'ז׳–ח׳',
  about: 'מכירים מדדים סטטיסטיים ומשתנה כמותי ושמי, קוראים טבלאות ודיאגרמות, סופרים כמה פעמים מופיע כל נתון, מוצאים את השכיח ומחשבים איזה חלק הוא מכל הנתונים',
  place: 'נושא חדש בתחום "מספרים": "סטטיסטיקה והסתברות" ← פרק ראשון בנושא (לפני "מדדים סטטיסטיים")',
  lesson: [
    { t: 'מהו מדד סטטיסטי?', items: [
      'כשיש לנו הרבה נתונים, למשל הציונים של כל הכיתה, קשה לראות את התמונה כולה. רוצים לתאר את כל הנתונים במספר אחד.',
      'מספר אחד שמתאר קבוצה של נתונים נקרא מדד סטטיסטי.',
      { list: ['שכיח: הנתון שמופיע הכי הרבה פעמים.', 'ממוצע: אם נחלק את הסכום שווה בשווה, כמה יקבל כל אחד.', 'חציון: הנתון שנמצא בדיוק באמצע.'] },
      { note: 'כל מדד עונה על שאלה אחרת, ולכן לפעמים הם יוצאים שונים. נתחיל בשכיחות, בשכיחות יחסית ובשכיח, ובפרק הבא נלמד את הממוצע ואת החציון.' },
    ] },
    { t: 'מהי שכיחות?', items: [
      'השכיחות של נתון היא מספר הפעמים שהוא מופיע.',
      'שאלו [[20]] תלמידים מהו הפרי האהוב עליהם. את התשובות מסכמים בטבלת שכיחויות:',
      { fig: { type: 'table', head: ['פרי', 'שכיחות'], rows: [['תפוח', '[[8]]'], ['בננה', '[[5]]'], ['ענבים', '[[7]]']] } },
      'השכיחות של "תפוח" היא [[8]]: שמונה תלמידים בחרו בתפוח.',
      { note: 'סכום כל השכיחויות שווה למספר הנתונים: [[8 + 5 + 7 = 20]].' },
    ] },
    { t: 'משתנה כמותי ומשתנה שמי', items: [
      'בסקר שואלים כל משתתף על אותו דבר. הדבר ששואלים עליו נקרא המשתנה, והתשובות הן הערכים של המשתנה.',
      'בסקר הפירות המשתנה הוא הפרי האהוב, והערכים שלו הם תפוח, בננה וענבים.',
      { list: [
        'משתנה כמותי: הערכים הם מספרים שסופרים או מודדים. למשל מספר האחים והאחיות של כל תלמיד: [[0, 1, 2, 3]] וכן הלאה.',
        'משתנה שמי: הערכים הם שמות או סוגים, לא מספרים. למשל צבע העיניים: חום, כחול, ירוק וכן הלאה.',
      ] },
      { note: 'הפרי האהוב הוא משתנה שמי: הערכים שלו הם שמות של פירות. השכיחות היא לא המשתנה: היא אומרת כמה פעמים הופיע כל ערך.' },
    ] },
    { t: 'דיאגרמת עמודות', items: [
      'אפשר להציג את אותן שכיחויות בדיאגרמת עמודות:',
      { fig: { type: 'bars', bars: [{ label: 'תפוח', value: 8 }, { label: 'בננה', value: 5 }, { label: 'ענבים', value: 7 }], max: 10, xLabel: 'פרי', yLabel: 'שכיחות', alt: 'דיאגרמת עמודות: הפרי על הציר האופקי, השכיחות על הציר האנכי' } },
      { list: [
        'בציר האופקי (השוכב, למטה) נמצא המשתנה: כאן סוגי הפירות.',
        'בציר האנכי (העומד) נמצאת השכיחות. גובה כל עמודה הוא השכיחות של הערך שמתחתיו.',
      ] },
      'העמודה הגבוהה ביותר מראה את הנתון השכיח ביותר: כאן זה "תפוח".',
    ] },
    { t: 'שכיח', items: [
      'השכיח הוא הנתון שמופיע הכי הרבה פעמים.',
      { ex: 'מספר האחים של [[9]] תלמידים: [[1, 2, 0, 2, 3, 2, 1, 4, 2]]. מהו השכיח?', sol: ['סופרים כמה פעמים מופיע כל נתון: [[0]] פעם אחת, [[1]] פעמיים, [[2]] ארבע פעמים, [[3]] ו-[[4]] פעם אחת.', 'הנתון [[2]] מופיע הכי הרבה פעמים, ולכן השכיח הוא [[2]].', 'כלומר, הכי הרבה תלמידים בכיתה הם עם שני אחים.'] },
      { note: 'אם שני נתונים מופיעים הכי הרבה פעמים, מספר זהה של פעמים, יש שני שכיחים.' },
    ] },
    { t: 'שכיחות יחסית', items: [
      'השכיחות היחסית אומרת איזה חלק מכל הנתונים הוא הנתון הזה. מחלקים את השכיחות במספר כל הנתונים.',
      'אפשר לכתוב אותה כשבר, כמספר עשרוני או באחוזים.',
      { ex: 'מהי השכיחות היחסית של "בננה" בסקר הפירות?', sol: ['השכיחות של "בננה" היא [[5]], ומספר כל הנתונים הוא [[20]].', 'השכיחות היחסית: [[{5|20} = {1|4}]]', 'באחוזים: [[{5|20} = {25|100} = 25%]]'] },
      { note: 'טעות נפוצה: לחלק במספר השורות בטבלה. מחלקים תמיד במספר כל הנתונים (כאן [[20]]). סכום כל השכיחויות היחסיות הוא [[1]], כלומר [[100%]].' },
    ] },
  ],
  gens: [readBars, tally, buildTable, relative, missing, fromPercent, variable],
};
