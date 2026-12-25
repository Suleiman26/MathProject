/* "איזה מדד עונה?" (qtypes st-2-5-f), tab "תרגול נוסף" of chapter "2. מדדים סטטיסטיים" (unit "טווח", the last one:
   the type mixes all four measures). Four questions from life, four boxes (שכיח, ממוצע, חציון, טווח); each question
   goes to the measure that answers it. A card has 3 or 4 different measures (half the cards: one measure twice and one
   box empty), so the last question is never forced by elimination. Bank: 6 questions per measure, each answered by
   exactly one measure; the mean questions say plainly "share everything equally" (board #215: clear before tricky); decoys ("הכי גבוה … הכי נמוך" is
   טווח, "הרץ שהגיע רביעי" is חציון, a numeric שכיח). Pure logic, no React.
   Tests: node --test src/topics/statistics/which-measure.test.mjs */

const pick = (r, a) => a[Math.floor(r() * a.length)];
const shuffle = (r, a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export const MEASURES = [
  { key: 'mode', name: 'שכיח' },
  { key: 'mean', name: 'ממוצע' },
  { key: 'median', name: 'חציון' },
  { key: 'range', name: 'טווח' },
];
export const NAME = Object.fromEntries(MEASURES.map((m) => [m.key, m.name]));

export const BANK = [
  { id: 'm1', m: 'mode', text: 'איזה טעם גלידה הזמינו הכי הרבה ילדים?' },
  { id: 'm2', m: 'mode', text: 'איזו מידת נעליים נמכרה בחנות הכי הרבה פעמים?' },
  { id: 'm3', m: 'mode', text: 'איזה צבע בחרו יותר ילדים מכל צבע אחר?' },
  { id: 'm4', m: 'mode', text: 'איזה מספר יצא בקובייה הכי הרבה פעמים?' },
  { id: 'm5', m: 'mode', text: 'לאיזה חוג נרשמו יותר תלמידים מאשר לכל חוג אחר?' },
  { id: 'm6', m: 'mode', text: 'איזה ציון במבחן קיבלו יותר תלמידים מכל ציון אחר?' },
  { id: 'a1', m: 'mean', text: 'הילדים שמו את כל הכסף שלהם בקופה אחת וחילקו אותו שווה בשווה. כמה כסף קיבל כל ילד?' },
  { id: 'a2', m: 'mean', text: 'בכל יום בשבוע ירדה כמות אחרת של גשם. אם כל הגשם הזה היה מתחלק באופן שווה בין הימים, כמה גשם היה יורד בכל יום?' },
  { id: 'a3', m: 'mean', text: 'כל שחקן בקבוצה קלע מספר אחר של נקודות. אם כולם היו קולעים אותו מספר, והקבוצה הייתה מגיעה לאותה תוצאה, כמה נקודות היה קולע כל שחקן?' },
  { id: 'a4', m: 'mean', text: 'כל תלמיד אסף מספר אחר של בקבוקים. אם מחלקים את כל הבקבוקים באופן שווה בין התלמידים, כמה בקבוקים יש לכל תלמיד?' },
  { id: 'a5', m: 'mean', text: 'מחברים את כל הציונים במבחן ומחלקים במספר התלמידים. איזה ציון מקבלים?' },
  { id: 'a6', m: 'mean', text: 'מחברים את כל דקות האימון של דן בשבוע ומחלקים במספר הימים. כמה דקות אימון יוצאות לכל יום?' },
  { id: 'd1', m: 'median', text: 'כשמסדרים את הילדים בשורה לפי הגובה, מה הגובה של הילד שעומד באמצע?' },
  { id: 'd2', m: 'median', text: 'איזה ציון הוא כזה שחצי מהכיתה קיבלו ציון גבוה ממנו, וחצי קיבלו ציון נמוך ממנו?' },
  { id: 'd3', m: 'median', text: 'מסדרים את המשכורות מהקטנה לגדולה. מה המשכורת שנמצאת בדיוק באמצע הרשימה?' },
  { id: 'd4', m: 'median', text: 'שבעה רצים סיימו מרוץ. מה הזמן של הרץ שהגיע רביעי?' },
  { id: 'd5', m: 'median', text: 'תשעה תלמידים עומדים בשורה, מהציון הנמוך לציון הגבוה. מה הציון של התלמיד החמישי?' },
  { id: 'd6', m: 'median', text: 'מסדרים את הספרים על המדף מהדק לעבה. כמה עמודים יש בספר שנמצא באמצע?' },
  { id: 'r1', m: 'range', text: 'מה ההפרש בין הילד הגבוה ביותר לילד הנמוך ביותר בכיתה?' },
  { id: 'r2', m: 'range', text: 'בכמה מעלות הייתה השעה החמה ביותר ביום חמה יותר מהשעה הקרה ביותר?' },
  { id: 'r3', m: 'range', text: 'כמה רחוקים זה מזה הציון הכי גבוה והציון הכי נמוך במבחן?' },
  { id: 'r4', m: 'range', text: 'כמה שנים מפרידות בין הילד הכי צעיר לילד הכי מבוגר במחנה?' },
  { id: 'r5', m: 'range', text: 'בכמה שקלים יקר המוצר היקר ביותר בחנות מהמוצר הזול ביותר?' },
  { id: 'r6', m: 'range', text: 'כמה ס״מ צריך להוסיף לילד הכי נמוך, כדי שיהיה באותו גובה כמו הילד הכי גבוה?' },
];

/** the measures of one card: all four (half), or three with one of them twice */
function plan(r) {
  const keys = MEASURES.map((m) => m.key);
  if (r() < 0.5) return shuffle(r, keys);
  const three = shuffle(r, keys).slice(0, 3);
  return shuffle(r, [...three, pick(r, three)]);
}
/** one exercise: { key, qs: [{ id, m, text }] (4), avoid: ids of the card before } */
export function make(r = Math.random, key = 'w1', avoid = []) {
  const ms = plan(r);
  const used = new Set(avoid);
  const qs = ms.map((m) => {
    const q = pick(r, BANK.filter((b) => b.m === m && !used.has(b.id)));
    used.add(q.id);
    return q;
  });
  return { key, qs };
}
export function makeDeck(r = Math.random) {
  let k = 0, last = [];
  return () => { const it = make(r, `w${k + 1}`, last); last = it.qs.map((q) => q.id); k += 1; return it; };
}

/** placed: measure keys per question → { ok: [bool], msgs: [text per wrong question] } */
export function check(it, placed) {
  const ok = it.qs.map((q, i) => placed[i] === q.m);
  const msgs = [];
  ok.forEach((x, i) => { if (!x) msgs.push(msgFor(i, placed[i])); });
  return { ok, msgs };
}
const WHAT = {
  mode: 'שכיח עונה על השאלה ״מה מופיע הכי הרבה פעמים?״',
  mean: 'ממוצע עונה על השאלה ״כמה מקבל כל אחד, אם מחלקים הכול שווה בשווה?״',
  median: 'חציון הוא הנתון שבאמצע, כשמסדרים את הנתונים מהקטן לגדול',
  range: 'טווח הוא ההפרש בין הנתון הגדול ביותר לנתון הקטן ביותר',
};
/** a wrong place: what the CHOSEN measure answers (not the answer) */
export const msgFor = (i, said) => `שאלה [[${i + 1}]]: ${WHAT[said]}, וכאן שואלים משהו אחר`;

export const TEXT = {
  title: 'איזה מדד עונה?', label: 'לאיזה מדד שייכת כל שאלה?',
  ask: 'גררו כל שאלה אל המדד שעונה עליה, או לחצו על שאלה ואחר כך על מדד. יכול להיות שבקופסה אחת יהיו שתי שאלות, ובקופסה אחרת אף אחת.',
  all: 'שימו כל אחת מארבע השאלות בקופסה, ואז לחצו בדיקה.',
  pickFirst: 'קודם לחצו על שאלה, ואחר כך על המדד שלה.',
  solved: 'כל השאלות במקום.',
  grip: 'גררו את השאלה',
};
export const lesson = 'כל מדד עונה על שאלה אחרת. שכיח: מה מופיע הכי הרבה פעמים. ממוצע: כמה מקבל כל אחד, אם מחלקים הכול שווה בשווה. חציון: מה באמצע, כשמסדרים מהקטן לגדול. טווח: כמה רחוקים זה מזה הגדול ביותר והקטן ביותר.';
