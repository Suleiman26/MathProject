/* "בדקו את הביטוי של עומר" (qtypes es-1-2-b): chapter "1. ביטוי אלגברי", tab "בדקו את הביטוי".
   A short story with a variable, and an expression a student (עומר) wrote for it. The student
   substitutes a given number in the story and in Omer's expression, decides whether Omer is
   right, and if not writes a correct expression (checked by value: any equivalent form).
   Pure logic, no React. Reuses the chapter's safe parser and by-value checker (./words.js).
   Tests: node --test src/topics/equation-solver/checkExpr.test.mjs

   Text convention (as in words.js): math inside Hebrew text is [[3x-10]]; [[x=40]] is drawn as
   one left-to-right "x = 40". About 1 in 4 exercises Omer is right; then his expression is the
   correct one written differently (so the student must really substitute). */
import { parse, evalAst, hasX, sameValue, check } from './words.js';

const BOYS = ['אבי', 'אורן', 'יוסי', 'דניאל', 'איתי', 'יונתן', 'רועי', 'עידו', 'תומר', 'אחמד', 'מוחמד', 'יוסף', 'כרים', 'סאמי', 'עלי', 'מחמוד', 'אמיר', 'ראמי', 'חאלד'];
const GIRLS = ['נועה', 'מאיה', 'תמר', 'שירה', 'יעל', 'הילה', 'מיכל', 'דנה', 'טליה', 'אביגיל', 'לילא', 'אלין', 'סלמא', 'יסמין', 'אמל', 'רנא', 'הדיל', 'ליאן', 'סיוון', 'נור'];

const g = (p, m, f) => (p.f ? f : m);
const X = '[[x]]';
const rep = (m, s = 'x') => Array(m).fill(s).join('+');            // rep(3) = "x+x+x"
const range = (a, b, step = 1) => { const out = []; for (let v = a; v <= b; v += step) out.push(v); return out; };

function tools(r) {
  const int = (a, b) => a + Math.floor(r() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(r() * arr.length)];
  const people = (n) => {
    const out = [];
    while (out.length < n) {
      const f = r() < 0.5;
      const name = pick(f ? GIRLS : BOYS);
      if (!out.some((p) => p.n === name)) out.push({ n: name, f });
    }
    return out;
  };
  return { int, pick, people };
}

/* Every template: [id, tag, make(tools) → {
     tale   the story (x is defined in it),
     aim    "ל…" what the expression is for ("לסכום שנועה שילמה"),
     q      the story question for step 1 ("כמה שקלים שילמה נועה?"),
     unit   the unit of the answer,
     xs     comfortable numbers for x (the exercise uses one of them),
     ans    the correct expression, written the way the story goes,
     alts   the same expression written differently (Omer is right),
     wrong  [[Omer's wrong expression, why it is wrong]] (realistic mistakes),
     story  x → hint for a wrong story value (never the answer itself),
     fix    hint for a wrong correction (words, not the expression) }] */
export const CHECKS = [
  ['cinema', 'קולנוע', ({ int, pick, people }) => {
    const [a] = people(1), m = int(2, 4), k = pick([5, 10, 15]);
    return {
      tale: `כרטיס לסרט עולה ${X} שקלים. ${a.n} ${g(a, 'קנה', 'קנתה')} ${m} כרטיסים ${g(a, 'וקיבל', 'וקיבלה')} ${k} שקלים הנחה על כל הקנייה.`,
      aim: `לסכום ש${a.n} ${g(a, 'שילם', 'שילמה')}`,
      q: `כמה שקלים ${g(a, 'שילם', 'שילמה')} ${a.n}?`,
      unit: 'שקלים', xs: range(20, 50, 5),
      ans: `${m}x-${k}`,
      alts: [`${rep(m)}-${k}`],
      wrong: [
        [`${m}(x-${k})`, `הסוגריים מורידים את ההנחה מכל כרטיס. בסיפור ההנחה היא פעם אחת, על כל הקנייה.`],
        [`${pick([`${m}x`, rep(m)])}+${k}`, `הנחה מקטינה את המחיר, לכן מחסירים ${k}.`],   // repeated too, so "x+x+x" never gives the verdict away
        [`x+${m}-${k}`, `${m} כרטיסים ב-${X} שקלים זה כפל: [[${m}x]], לא [[x+${m}]].`],
        [`${m}x`, `שכחו את ההנחה של ${k} שקלים.`],
      ],
      story: (x) => `חשבו שוב את הסיפור: ${m} כרטיסים ב-${x} שקלים, ואז ההנחה.`,
      fix: `${m} כרטיסים ב-${X} שקלים כל אחד, ומכל הקנייה יורדים ${k} שקלים.`,
    };
  }],
  ['shirts', 'מבצע בחנות', ({ int, pick, people }) => {
    const [a] = people(1), m = int(2, 3), k = pick([5, 10, 15]);
    return {
      tale: `חולצה עולה ${X} שקלים. במבצע כל חולצה זולה ב-${k} שקלים, ו${a.n} ${g(a, 'קנה', 'קנתה')} ${m} חולצות במבצע.`,
      aim: `לסכום ש${a.n} ${g(a, 'שילם', 'שילמה')}`,
      q: `כמה שקלים ${g(a, 'שילם', 'שילמה')} ${a.n}?`,
      unit: 'שקלים', xs: range(30, 80, 5),
      ans: `${m}(x-${k})`,
      alts: [`${m}x-${m * k}`, ...(m === 2 ? [rep(m, `(x-${k})`)] : [])],
      wrong: [
        [`${m}x-${k}`, `ההנחה היא על כל חולצה, לא פעם אחת. חולצה אחת במבצע עולה [[x-${k}]].`],
        [`${m}(x+${k})`, `במבצע החולצה זולה יותר, לכן מחסירים ${k}.`],
        [`x-${k}`, `זה המחיר של חולצה אחת במבצע, אבל ${a.n} ${g(a, 'קנה', 'קנתה')} ${m} חולצות.`],
        [`${m}+x-${k}`, `${m} חולצות זה כפל, לא חיבור.`],
      ],
      story: (x) => `חשבו שוב: קודם המחיר של חולצה אחת במבצע, ואחר כך ${m} חולצות כאלה.`,
      fix: `כל חולצה עולה במבצע ${k} שקלים פחות מ-${X}, ו${a.n} ${g(a, 'קנה', 'קנתה')} ${m} כאלה.`,
    };
  }],
  ['pizza', 'פיצה', ({ int, pick, people }) => {
    const [a] = people(1), m = int(2, 4), k = pick([4, 5, 6, 8]);
    return {
      tale: `מגש פיצה עולה ${X} שקלים, ותוספת זיתים עולה ${k} שקלים למגש. ${a.n} ${g(a, 'הזמין', 'הזמינה')} ${m} מגשים, ועל כל אחד תוספת זיתים.`,
      aim: `לסכום ש${a.n} ${g(a, 'שילם', 'שילמה')}`,
      q: `כמה שקלים ${g(a, 'שילם', 'שילמה')} ${a.n}?`,
      unit: 'שקלים', xs: range(30, 60, 5),
      ans: `${m}(x+${k})`,
      alts: [`${m}x+${m * k}`, ...(m === 2 ? [rep(m, `(x+${k})`)] : [])],
      wrong: [
        [`${m}x+${k}`, `התוספת היא על כל מגש, לא פעם אחת. מגש אחד עם זיתים עולה [[x+${k}]].`],
        [`x+${k}`, `זה המחיר של מגש אחד עם זיתים, אבל ${a.n} ${g(a, 'הזמין', 'הזמינה')} ${m} מגשים.`],
        [`${m}+x+${k}`, `${m} מגשים זה כפל, לא חיבור.`],
        [`${m}(x-${k})`, `התוספת עולה כסף, לכן מוסיפים ${k}.`],
      ],
      story: (x) => `חשבו שוב: כמה עולה מגש אחד עם זיתים, ואחר כך ${m} מגשים כאלה.`,
      fix: `כל מגש עולה ${X} שקלים ועוד ${k} על הזיתים, ויש ${m} מגשים.`,
    };
  }],
  ['pages', 'קריאה', ({ int, pick, people }) => {
    const [a] = people(1), t = pick([150, 180, 200, 240, 300]), d = int(3, 5);
    return {
      tale: `בספר יש ${t} עמודים. ${a.n} ${g(a, 'קורא', 'קוראת')} ${X} עמודים בכל יום.`,
      aim: `למספר העמודים שנשארו ל${a.n} אחרי ${d} ימים`,
      q: `כמה עמודים נשארו ל${a.n} לקרוא אחרי ${d} ימים?`,
      unit: 'עמודים', xs: [10, 12, 15, 20, 25, 30],
      ans: `${t}-${d}x`,
      alts: [`${t}-(${rep(d)})`],
      wrong: [
        [`${pick([`${d}x`, rep(d)])}-${t}`, `בחיסור הסדר חשוב: מתחילים מכל הספר, ${t} עמודים, ומחסירים ממנו את מה שכבר נקרא.`],
        [`${t}-x`, `ב-${d} ימים קוראים ${d} פעמים ${X} עמודים, לא פעם אחת.`],
        [`${t}-x-${d}`, `${d} ימים של ${X} עמודים זה כפל: [[${d}x]].`],
      ],
      story: (x) => `חשבו שוב: כמה עמודים ${a.n} ${g(a, 'קורא', 'קוראת')} ב-${d} ימים, וכמה מתוך ${t} עוד נשארו.`,
      fix: `מכל הספר, ${t} עמודים, מחסירים את מה שנקרא: ${d} ימים של ${X} עמודים.`,
    };
  }],
  ['age-sum', 'גילים', ({ int, people }) => {
    const [a, b] = people(2), k = int(2, 6);
    return {
      tale: `${a.n} ${g(a, 'בן', 'בת')} ${X}. ${b.n} ${g(b, 'גדול', 'גדולה')} ${g(a, 'ממנו', 'ממנה')} ב-${k} שנים.`,
      aim: `לסכום הגילים של ${a.n} ו${b.n}`,
      q: `מה סכום הגילים של ${a.n} ו${b.n}?`,
      unit: 'שנים', xs: range(8, 14),
      ans: `x+(x+${k})`,
      alts: [`2x+${k}`, `x+x+${k}`],
      wrong: [
        [`x+${k}`, `זה רק הגיל של ${b.n}. בסכום צריך גם את הגיל של ${a.n}.`],
        [`2x-${k}`, `${b.n} ${g(b, 'גדול', 'גדולה')} יותר, לכן הגיל ${g(b, 'שלו', 'שלה')} [[x+${k}]], ולא [[x-${k}]].`],
        [`2(x+${k})`, `הסוגריים מוסיפים ${k} שנים לשניהם, אבל רק ${b.n} ${g(b, 'גדול', 'גדולה')} ב-${k}.`],
        [`${k}x+x`, `"${g(b, 'גדול', 'גדולה')} ב-${k}" זה חיבור, לא כפל.`],
      ],
      story: (x) => `חשבו שוב: ${a.n} ${g(a, 'בן', 'בת')} ${x}. ${g(b, 'בן', 'בת')} כמה ${b.n}? ואז מחברים את שני הגילים.`,
      fix: `הגיל של ${a.n} הוא ${X}, ו${b.n} ${g(b, 'גדול', 'גדולה')} ${g(a, 'ממנו', 'ממנה')} ב-${k}. מחברים את שני הגילים.`,
    };
  }],
  ['mother', 'יום הולדת', ({ int, people }) => {
    const [a] = people(1), k = int(24, 34), j = int(3, 9);
    return {
      tale: `${a.n} ${g(a, 'בן', 'בת')} ${X}. אמא ${g(a, 'שלו', 'שלה')} מבוגרת ${g(a, 'ממנו', 'ממנה')} ב-${k} שנים.`,
      aim: `לגיל של אמא בעוד ${j} שנים`,
      q: `בת כמה תהיה אמא בעוד ${j} שנים?`,
      unit: 'שנים', xs: range(8, 14),
      ans: `x+${k}+${j}`,
      alts: [`x+${k + j}`, `${j}+x+${k}`],
      wrong: [
        [`x+${k}-${j}`, `בעוד ${j} שנים כולם מבוגרים יותר, לכן מוסיפים ${j}.`],
        [`x+${j}`, `זה הגיל של ${a.n} בעוד ${j} שנים. אמא מבוגרת ב-${k} שנים.`],
        [`x+${k}`, `זה הגיל של אמא היום. מה יהיה בעוד ${j} שנים?`],
        [`${k}x+${j}`, `"מבוגרת ב-${k}" זה חיבור, לא כפל.`],
      ],
      story: (x) => `חשבו שוב: בת כמה אמא היום, ואחר כך מוסיפים ${j} שנים.`,
      fix: `הגיל של אמא גדול מ-${X} ב-${k} שנים, ובעוד ${j} שנים היא תהיה מבוגרת יותר.`,
    };
  }],
  ['taxi', 'מונית', ({ int, pick, people }) => {
    const [a] = people(1), k = pick([10, 12, 15]), p = int(3, 6);
    return {
      tale: `נסיעה במונית עולה ${k} שקלים בכניסה, ועוד ${p} שקלים על כל קילומטר. ${a.n} ${g(a, 'נסע', 'נסעה')} ${X} קילומטרים.`,
      aim: `למחיר הנסיעה`,
      q: `כמה שקלים עלתה הנסיעה?`,
      unit: 'שקלים', xs: range(4, 20),
      ans: `${k}+${p}x`,
      alts: [`${p}x+${k}`],
      wrong: [
        [`${p}(x+${k})`, `הסוגריים כופלים גם את ${k} השקלים של הכניסה, אבל משלמים אותם רק פעם אחת.`],
        [`${k}x+${p}`, `המספרים התחלפו: ${p} שקלים משלמים על כל קילומטר, ו-${k} שקלים רק פעם אחת.`],
        [`x+${p}+${k}`, `על כל קילומטר משלמים ${p} שקלים. על ${X} קילומטרים זה כפל: [[${p}x]].`],
      ],
      story: (x) => `חשבו שוב: ${x} קילומטרים, ${p} שקלים על כל אחד, ועוד ${k} שקלים בכניסה.`,
      fix: `${k} שקלים בכניסה, ועוד ${p} שקלים על כל אחד מ-${X} הקילומטרים.`,
    };
  }],
  ['plant', 'צמח', ({ int, people }) => {
    const [a] = people(1), k = int(2, 5), w = int(3, 6);
    return {
      tale: `${a.n} ${g(a, 'שתל', 'שתלה')} שתיל בגובה ${X} ס"מ. בכל שבוע השתיל גדל ב-${k} ס"מ.`,
      aim: `לגובה השתיל אחרי ${w} שבועות`,
      q: `מה הגובה של השתיל אחרי ${w} שבועות?`,
      unit: 'ס"מ', xs: range(8, 25),
      ans: `x+${w}*${k}`,
      alts: [`x+${w * k}`, `${w * k}+x`],
      wrong: [
        [`x+${k}`, `השתיל גדל ${k} ס"מ בכל שבוע, ועברו ${w} שבועות.`],
        [`${w}(x+${k})`, `הסוגריים כופלים גם את הגובה שבהתחלה. רק הגדילה חוזרת ${w} פעמים.`],
        [`${w}x+${k}`, `לא הגובה שבהתחלה חוזר ${w} פעמים, אלא הגדילה של ${k} ס"מ.`],
      ],
      story: (x) => `חשבו שוב: השתיל התחיל ב-${x} ס"מ, ובכל אחד מ-${w} השבועות גדל ב-${k}.`,
      fix: `הגובה שבהתחלה הוא ${X}, ובכל אחד מ-${w} השבועות נוספים ${k} ס"מ.`,
    };
  }],
  ['marbles', 'גולות', ({ int, people }) => {
    const [a, b] = people(2), k = int(4, 12); let j = int(3, 10); if (j === k) j = k - 1;
    return {
      tale: `ל${a.n} היו ${X} גולות. ${g(a, 'הוא נתן', 'היא נתנה')} ${k} גולות ל${b.n}, ואחר כך ${g(a, 'קנה', 'קנתה')} עוד ${j}.`,
      aim: `למספר הגולות של ${a.n} עכשיו`,
      q: `כמה גולות יש ל${a.n} עכשיו?`,
      unit: 'גולות', xs: range(20, 60, 5),
      ans: `x-${k}+${j}`,
      alts: [`x+${j}-${k}`, k > j ? `x-${k - j}` : `x+${j - k}`],
      wrong: [
        [`x+${k}+${j}`, `גולות שנותנים יוצאות, לכן מחסירים ${k}.`],
        [`x-${k}-${j}`, `גולות שקונים נכנסות, לכן מוסיפים ${j}.`],
        [`${k}-x+${j}`, `בחיסור הסדר חשוב: מתחילים מ-${X} הגולות שהיו, ומהן מחסירים ${k}.`],
      ],
      story: (x) => `חשבו שוב: היו ${x} גולות, ${k} יצאו ו-${j} נכנסו.`,
      fix: `מתחילים מ-${X} גולות, ${k} יוצאות ו-${j} נכנסות.`,
    };
  }],
  ['rectangle', 'מלבן', ({ int }) => {
    const k = int(2, 7);
    return {
      tale: `האורך של מלבן הוא ${X} ס"מ, והרוחב שלו קצר מהאורך ב-${k} ס"מ.`,
      aim: `להיקף המלבן`,
      q: `מה ההיקף של המלבן?`,
      unit: 'ס"מ', xs: range(10, 25),
      ans: `2x+2(x-${k})`,
      alts: [`4x-${2 * k}`, `2x+2x-${2 * k}`],
      wrong: [
        [`2x+x-${k}`, `למלבן יש שתי צלעות רוחב, ולכל אחת אורך [[x-${k}]].`],
        [`x+x-${k}`, `ההיקף הוא כל ארבע הצלעות: שני אורכים ושני רוחבים.`],
        [`2x+2x-${k}`, `שני רוחבים הם [[2(x-${k})]]: מחסירים ${k} מכל אחד מהם.`],
        [`4x+${2 * k}`, `הרוחב קצר מהאורך, לכן מחסירים.`],
      ],
      story: (x) => `חשבו שוב: האורך ${x} ס"מ, מה הרוחב? ההיקף הוא שני אורכים ושני רוחבים.`,
      fix: `ההיקף הוא שני אורכים של ${X} ושני רוחבים, וכל רוחב קצר מ-${X} ב-${k}.`,
    };
  }],
  ['candies', 'סוכריות', ({ int, people }) => {
    const [a, b] = people(2), m = int(2, 4), k = m * int(1, 3);
    return {
      tale: `${a.n} ${g(a, 'חילק', 'חילקה')} ${X} סוכריות שווה בשווה בין ${m} ילדים, ו${b.n} ${g(b, 'היה אחד', 'הייתה אחת')} מהם. אחר כך ${b.n} ${g(b, 'קיבל', 'קיבלה')} מאמא עוד ${k} סוכריות.`,
      aim: `למספר הסוכריות של ${b.n}`,
      q: `כמה סוכריות יש ל${b.n}?`,
      unit: 'סוכריות', xs: [12, 18, 24, 30, 36, 40, 48, 60].filter((v) => v % m === 0),
      ans: `x/${m}+${k}`,
      alts: [`${k}+x/${m}`, `(x+${m * k})/${m}`],
      wrong: [
        [`(x+${k})/${m}`, `את הסוכריות מאמא ${b.n} ${g(b, 'קיבל', 'קיבלה')} לבד, אחרי החלוקה. לכן לא מחלקים גם אותן.`],
        [`${m}x+${k}`, `כשמחלקים בין ${m} ילדים, כל אחד מקבל [[x/${m}]]. זה חילוק, לא כפל.`],
        [`x-${m}+${k}`, `לחלק בין ${m} ילדים זה לחלק ב-${m}, לא להוריד ${m}.`],
      ],
      story: (x) => `חשבו שוב: ${x} סוכריות לחלק ל-${m} ילדים, ואז עוד ${k} מאמא.`,
      fix: `${X} הסוכריות מתחלקות שווה בשווה בין ${m} ילדים, ואחר כך ${b.n} ${g(b, 'מקבל', 'מקבלת')} עוד ${k}.`,
    };
  }],
  ['gift', 'מתנה', ({ int, pick }) => {
    const m = int(2, 4), k = m * pick([5, 10, 15]);
    return {
      tale: `${m} אחים קנו יחד מתנה לאמא במחיר ${X} שקלים. סבתא נתנה להם ${k} שקלים, ואת השאר הם חילקו ביניהם שווה בשווה.`,
      aim: `לסכום שכל אח שילם`,
      q: `כמה שקלים שילם כל אח?`,
      unit: 'שקלים', xs: [60, 90, 120, 150, 180, 240].filter((v) => v % m === 0 && v > k),
      ans: `(x-${k})/${m}`,
      alts: [`x/${m}-${k / m}`],
      wrong: [
        [`x-${k}/${m}`, `אצל עומר רק ${k} מתחלק ב-${m}. קודם מורידים את הכסף של סבתא, ואת כל השאר מחלקים.`],
        [`x/${m}-${k}`, `סבתא נתנה ${k} שקלים פעם אחת, לא לכל אח.`],
        [`(x+${k})/${m}`, `הכסף של סבתא מקטין את מה שהאחים משלמים, לכן מחסירים ${k}.`],
      ],
      story: (x) => `חשבו שוב: מ-${x} שקלים מורידים את מה שסבתא נתנה, ואת השאר מחלקים ל-${m}.`,
      fix: `מהמחיר ${X} מורידים את ${k} השקלים של סבתא, ואת מה שנשאר מחלקים בין ${m} אחים.`,
    };
  }],
  ['walk', 'הדרך לבית הספר', ({ pick, people }) => {
    const [a] = people(1), d = pick([800, 1000, 1200, 1500]), k = pick([100, 150, 200]);
    return {
      tale: `הדרך מהבית של ${a.n} לבית הספר היא ${d} מטרים. ${a.n} ${g(a, 'הלך', 'הלכה')} ${X} מטרים ${g(a, 'ועצר', 'ועצרה')} בקיוסק, ואחר כך ${g(a, 'הלך', 'הלכה')} עוד ${k} מטרים.`,
      aim: `למרחק שנשאר ל${a.n} ללכת`,
      q: `כמה מטרים נשארו ל${a.n} ללכת?`,
      unit: 'מטרים', xs: range(100, 600, 50),
      ans: `${d}-x-${k}`,
      alts: [`${d}-(x+${k})`, `${d - k}-x`],
      wrong: [
        [`${d}-x+${k}`, `גם את ${k} המטרים שאחרי הקיוסק כבר הלכו, לכן מחסירים גם אותם.`],
        [`x+${k}-${d}`, `בחיסור הסדר חשוב: מתחילים מכל הדרך, ${d} מטרים, ומחסירים ממנה את מה שכבר הלכו.`],
        [`${d}-x`, `אחרי הקיוסק הלכו עוד ${k} מטרים. גם אותם מחסירים.`],
      ],
      story: (x) => `חשבו שוב: מכל הדרך, ${d} מטרים, מחסירים את מה שכבר הלכו: ${x} מטרים ועוד ${k}.`,
      fix: `מכל הדרך, ${d} מטרים, מחסירים את ${X} המטרים עד הקיוסק ואת ${k} המטרים שאחריו.`,
    };
  }],
  ['running', 'ריצה', ({ pick, people }) => {
    const [a] = people(1), k = pick([5, 10]);
    return {
      tale: `ביום ראשון ${a.n} ${g(a, 'רץ', 'רצה')} ${X} דקות. בכל יום אחר כך ${g(a, 'הוא רץ', 'היא רצה')} ${k} דקות יותר מביום שלפניו.`,
      aim: `למספר הדקות ש${a.n} ${g(a, 'רץ', 'רצה')} בשלושת הימים הראשונים`,
      q: `כמה דקות ${g(a, 'רץ', 'רצה')} ${a.n} בשלושת הימים הראשונים יחד?`,
      unit: 'דקות', xs: range(10, 30, 5),
      ans: `x+(x+${k})+(x+${2 * k})`,
      alts: [`3x+${3 * k}`, `3(x+${k})`],
      wrong: [
        [`x+(x+${k})+(x+${k})`, `ביום השלישי רצים ${k} דקות יותר מביום השני, כלומר [[x+${2 * k}]].`],
        [`3x`, `שכחו את הדקות שנוספו בכל יום.`],
        [`x+${k}+${2 * k}`, `בכל יום רצים ${X} דקות ועוד תוספת, לכן ${X} מופיע שלוש פעמים.`],
      ],
      story: (x) => `חשבו שוב: כמה דקות בכל אחד משלושת הימים? ביום ראשון ${x}, ובכל יום ${k} יותר.`,
      fix: `ביום ראשון ${X} דקות, בכל יום ${k} דקות יותר מביום שלפניו, ומחברים שלושה ימים.`,
    };
  }],
  ['father', 'אבא', ({ int, pick, people }) => {
    const [a] = people(1), m = int(3, 4), k = int(2, 8);
    return {
      tale: `${a.n} ${g(a, 'בן', 'בת')} ${X}, והגיל של אבא ${g(a, 'שלו', 'שלה')} גדול פי ${m} מהגיל ${g(a, 'שלו', 'שלה')}.`,
      aim: `לגיל של אבא לפני ${k} שנים`,
      q: `בן כמה היה אבא לפני ${k} שנים?`,
      unit: 'שנים', xs: range(9, 14),
      ans: `${m}x-${k}`,
      alts: [`${rep(m)}-${k}`],
      wrong: [
        [`${m}(x-${k})`, `קודם מוצאים את הגיל של אבא היום, [[${m}x]], ורק ממנו מורידים ${k}. הסוגריים מורידים ${k} מהגיל של ${a.n}.`],
        [`x+${m}-${k}`, `"פי ${m}" זה כפל: [[${m}x]], לא [[x+${m}]].`],
        [`${pick([`${m}x`, rep(m)])}+${k}`, `לפני ${k} שנים אבא היה צעיר יותר, לכן מחסירים ${k}.`],
      ],
      story: (x) => `חשבו שוב: בן כמה אבא היום אם ${a.n} ${g(a, 'בן', 'בת')} ${x}? ואז חוזרים ${k} שנים אחורה.`,
      fix: `הגיל של אבא היום הוא פי ${m} מ-${X}, ולפני ${k} שנים הוא היה קטן ב-${k}.`,
    };
  }],
  ['basket', 'כדורסל', ({ int, people }) => {
    const [a] = people(1), k = int(2, 5);
    return {
      tale: `בכדורסל סל רגיל שווה 2 נקודות, וסל מחוץ לקשת שווה 3 נקודות. ${a.n} ${g(a, 'קלע', 'קלעה')} ${X} סלים רגילים ו-${k} סלים מחוץ לקשת.`,
      aim: `למספר הנקודות של ${a.n}`,
      q: `כמה נקודות ${g(a, 'קלע', 'קלעה')} ${a.n}?`,
      unit: 'נקודות', xs: range(2, 12),
      ans: `2x+3*${k}`,
      alts: [`2x+${3 * k}`, `${3 * k}+x+x`],
      wrong: [
        [`2x+${k}`, `כל סל מחוץ לקשת שווה 3 נקודות, לכן ${k} סלים כאלה שווים [[3*${k}]] נקודות.`],
        [`x+${k}`, `זה מספר הסלים, לא מספר הנקודות.`],
        [`2(x+${k})`, `הסוגריים נותנים 2 נקודות גם לסלים מחוץ לקשת, אבל הם שווים 3.`],
        [`3x+${2 * k}`, `הנקודות התחלפו: הסלים הרגילים, ${X}, שווים 2 נקודות כל אחד.`],
      ],
      story: (x) => `חשבו שוב: ${x} סלים של 2 נקודות, ו-${k} סלים של 3 נקודות.`,
      fix: `${X} סלים של 2 נקודות, ועוד ${k} סלים של 3 נקודות.`,
    };
  }],
  ['fruit', 'שוק', ({ int, people }) => {
    const [a] = people(1), k = int(2, 4);
    return {
      tale: `קילו תפוחים עולה ${X} שקלים, וקילו בננות זול ממנו ב-${k} שקלים. ${a.n} ${g(a, 'קנה', 'קנתה')} 2 קילו תפוחים וקילו בננות.`,
      aim: `לסכום ש${a.n} ${g(a, 'שילם', 'שילמה')}`,
      q: `כמה שקלים ${g(a, 'שילם', 'שילמה')} ${a.n}?`,
      unit: 'שקלים', xs: range(6, 15),
      ans: `2x+(x-${k})`,
      alts: [`3x-${k}`, `x+x+x-${k}`],
      wrong: [
        [`2x-${k}`, `קילו בננות עולה [[x-${k}]] שקלים. לא רק מורידים ${k}: צריך גם את המחיר עצמו.`],
        [`2x+${k}`, `קילו בננות לא עולה ${k} שקלים. הוא זול מהתפוחים ב-${k}: [[x-${k}]].`],
        [`3x+${k}`, `הבננות זולות יותר, לכן מחסירים ${k}.`],
      ],
      story: (x) => `חשבו שוב: 2 קילו תפוחים ב-${x} שקלים לקילו, ועוד קילו בננות שזול ב-${k}.`,
      fix: `2 קילו תפוחים ב-${X} שקלים, ועוד קילו בננות שעולה ${k} שקלים פחות.`,
    };
  }],
  ['trip', 'טיול שנתי', ({ int, pick }) => {
    const m = int(2, 4), k = int(3, 9);
    return {
      tale: `לטיול השנתי נרשמו ${m} כיתות, ובכל כיתה ${X} תלמידים. ביום הטיול ${k} תלמידים היו חולים ונשארו בבית.`,
      aim: `למספר התלמידים שיצאו לטיול`,
      q: `כמה תלמידים יצאו לטיול?`,
      unit: 'תלמידים', xs: range(25, 35),
      ans: `${m}x-${k}`,
      alts: [`${rep(m)}-${k}`],
      wrong: [
        [`${m}(x-${k})`, `הסוגריים מורידים ${k} תלמידים מכל כיתה, אבל בסיפור חסרו ${k} תלמידים בסך הכול.`],
        [`${pick([`${m}x`, rep(m)])}+${k}`, `תלמידים שנשארו בבית לא יצאו לטיול, לכן מחסירים ${k}.`],
        [`x-${k}`, `זו רק כיתה אחת, ונרשמו ${m} כיתות.`],
      ],
      story: (x) => `חשבו שוב: ${m} כיתות של ${x} תלמידים, ומכולם חסרו ${k}.`,
      fix: `${m} כיתות של ${X} תלמידים, ומכל התלמידים יחד חסרו ${k}.`,
    };
  }],
  ['truck', 'כביש', ({ int, pick }) => {
    const k = pick([10, 15, 20, 25]), h = int(2, 4);
    return {
      tale: `מכונית נוסעת במהירות ${X} קמ"ש, ומשאית איטית ממנה ב-${k} קמ"ש. שתיהן נסעו ${h} שעות.`,
      aim: `למרחק שהמשאית עברה`,
      q: `כמה קילומטרים עברה המשאית?`,
      unit: 'ק"מ', xs: range(60, 100, 10),
      ans: `${h}(x-${k})`,
      alts: [`${h}x-${h * k}`, ...(h === 2 ? [rep(h, `(x-${k})`)] : [])],
      wrong: [
        [`${h}x-${k}`, `המשאית איטית ב-${k} קמ"ש בכל שעה, לכן כופלים ב-${h} את כל [[x-${k}]].`],
        [`${h}(x+${k})`, `המשאית איטית יותר, לכן המהירות שלה [[x-${k}]].`],
        [`x-${k}`, `זו המהירות של המשאית. מרחק = מהירות כפול זמן.`],
        [`${h}x`, `זה המרחק של המכונית. המשאית איטית יותר.`],
      ],
      story: (x) => `חשבו שוב: מה המהירות של המשאית אם המכונית נוסעת ${x} קמ"ש? ואז ${h} שעות.`,
      fix: `המהירות של המשאית קטנה מ-${X} ב-${k}, והיא נסעה ${h} שעות.`,
    };
  }],
  ['stickers', 'מדבקות', ({ pick, people }) => {
    const [a] = people(1), k = pick([4, 6, 8, 10]);
    return {
      tale: `${a.n} ${g(a, 'קנה', 'קנתה')} ${X} מדבקות. חצי מהן ${g(a, 'הוא הדביק', 'היא הדביקה')} באלבום, ו-${k} מהשאר ${g(a, 'נתן', 'נתנה')} לאח ${g(a, 'שלו', 'שלה')}.`,
      aim: `למספר המדבקות שנשארו ל${a.n}`,
      q: `כמה מדבקות נשארו ל${a.n}?`,
      unit: 'מדבקות', xs: range(30, 80, 2).filter((v) => v / 2 > k),
      ans: `x/2-${k}`,
      alts: [`x-x/2-${k}`, `(x-${2 * k})/2`],
      wrong: [
        [`x-2-${k}`, `חצי זה לחלק ב-2: [[x/2]]. לא מורידים 2.`],
        [`(x-${k})/2`, `קודם הדביקו חצי, ורק מהחצי שנשאר נתנו ${k}. לכן לא מחלקים את ${k} ב-2.`],
        [`x/2+${k}`, `מדבקות שנותנים יוצאות, לכן מחסירים ${k}.`],
      ],
      story: (x) => `חשבו שוב: חצי מ-${x} הלכו לאלבום, ומהחצי שנשאר יצאו עוד ${k}.`,
      fix: `חצי מ-${X} המדבקות הודבקו, ומהחצי שנשאר יצאו עוד ${k}.`,
    };
  }],
];

/* ── Building one exercise ─────────────────────────────────────────────── */
const ast = (s) => { const r = parse(s); if (!r.ok) throw new Error('bad expression in a check story: ' + s); return r.ast; };
export const valueAt = (s, x) => evalAst(ast(s), x);
/** a number inside Hebrew text, drawn left-to-right (so −20 never shows as 20-) */
export const fmt = (v) => { const t = Math.round(v * 100) / 100; return `[[${t}]]`; };
const whole = (v) => Number.isFinite(v) && Math.abs(v - Math.round(v)) < 1e-9;

/** One exercise from a template (index or id). right: true / false / undefined (= 1 in 4). */
export function makeCheck(which, r = Math.random, right) {
  const i = typeof which === 'number' ? which : CHECKS.findIndex((t) => t[0] === which);
  const [id, tag, make] = CHECKS[i];
  const T = tools(r);
  if (right === undefined) right = r() < 0.25;
  for (let attempt = 0; attempt < 60; attempt++) {
    const s = make(T);
    const good = s.xs.filter((x) => { const v = valueAt(s.ans, x); return whole(v) && v > 0; });
    const options = [];
    if (right) for (const e of s.alts) for (const x of good) if (whole(valueAt(e, x))) options.push([e, x, null]);
    if (!right) {
      for (const [e, why] of s.wrong) for (const x of good) {
        const v = valueAt(e, x);
        if (whole(v) && Math.abs(v - valueAt(s.ans, x)) > 1e-9) options.push([e, x, why]);
      }
    }
    if (!options.length) continue;
    // a fair pick: first the expression, then a number that works for it
    const exprs = [...new Set(options.map((o) => o[0]))];
    const e = T.pick(exprs);
    const [omer, x, why] = T.pick(options.filter((o) => o[0] === e));
    const storyVal = Math.round(valueAt(s.ans, x)), omerVal = Math.round(valueAt(omer, x));
    // step 4 (only when Omer is wrong): his own expression and every other known mistake get their own message
    const traps = right ? [] : [
      [omer, `זה הביטוי של עומר. הציבו בו [[x=${x}]] ובדקו מול הסיפור: יוצא ${fmt(omerVal)} ולא ${storyVal}.`],
      ...s.wrong.filter(([e2]) => !sameValue(ast(e2), ast(omer))).map(([e2, w]) => [e2, w]),
    ];
    return {
      id, tag, tale: s.tale, aim: s.aim, q: s.q, unit: s.unit, x,
      ans: s.ans, omer, right, why, storyVal, omerVal,
      storyHint: s.story(x), fixHint: s.fix, traps,
    };
  }
  throw new Error('no exercise could be built from ' + id);
}

/** Endless exercises: every template once in a mixed order, then again. Out of every 4, one
    is "Omer is right" (shuffled), so it is about 1 in 4 and never a long run of the same. */
export function checkDeck(r = Math.random) {
  let queue = [], bag = [], last = null;
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return function next() {
    if (!queue.length) queue = shuffle(CHECKS.map((_, i) => i));
    if (!bag.length) bag = shuffle([true, false, false, false]);
    let at = queue.findIndex((i) => i !== last);
    if (at < 0) at = 0;
    const [i] = queue.splice(at, 1);
    last = i;
    return makeCheck(i, r, bag.pop());
  };
}

/* ── Checking the student's answers ─────────────────────────────────────── */
export const NUM_ERR = {
  empty: 'כתבו כאן מספר',
  calc: 'כתבו רק את המספר שיוצא, בלי פעולות חשבון',
  num: 'כתבו כאן מספר, למשל 25',
};
/** "110", " 110 ", "−20", "110 שקלים" → { v } ; otherwise { err: key of NUM_ERR } */
export function readNumber(src) {
  let s = String(src == null ? '' : src)
    .replace(/[‎‏‪-‮⁦-⁩]/g, '')
    .replace(/[−–—‒﹣－]/g, '-')
    .replace(/[֐-׿"'״׳]+/g, ' ')   // a unit typed after the number ("110 שקלים", ש"ח)
    .replace(/\s+/g, '')
    .replace(/(\d),(?=\d{3}(\D|$))/g, '$1')   // "1,300" → 1300
    .trim();
  if (!s) return { err: 'empty' };
  if (/^-?\d+(\.\d+)?$/.test(s)) return { v: parseFloat(s) };
  if (/^-?[\d.]+([-+*/×÷:()x][\d.x()]*)+$/i.test(s)) return { err: 'calc' };
  return { err: 'num' };
}

const has = (n, t) => n.t === t || (!!n.a && has(n.a, t)) || (!!n.b && has(n.b, t));
/** The order-of-operations tip for substituting into one expression. */
export function orderTip(src) {
  const n = ast(src);
  if (has(n, '/')) return has(n, 'grp') ? 'קודם מחשבים את המונה (מה שמעל קו השבר), ואחר כך מחלקים.' : 'קודם מחלקים, ואחר כך מחברים או מחסירים.';
  if (has(n, 'grp')) return 'קודם מחשבים את מה שבסוגריים.';
  if (has(n, '*') && (has(n, '+') || has(n, '-'))) return 'קודם כפל, ואחר כך חיבור וחיסור.';
  return 'מחשבים משמאל לימין.';
}
/** The expression with the number in place of x, e.g. "3(x-10)" at 40 → "3(40-10)", "3x" → "3*40". */
export function substitute(src, v) {
  const show = (n) => {
    switch (n.t) {
      case 'n': return String(n.v);
      case 'x': return String(v);
      case 'grp': return `(${show(n.a)})`;
      case 'neg': return `-${show(n.a)}`;
      case '+': case '-': return `${show(n.a)}${n.t}${show(n.b)}`;
      case '*': return n.imp && n.b.t === 'grp' ? `${show(n.a)}${show(n.b)}` : `${show(n.a)}*${show(n.b)}`;
      case '/': return `${show(n.a)}/${show(n.b)}`;
    }
    return '';
  };
  return show(ast(src));
}

/** Step 1: the value from the story. → { ok } | { ok: false, format, msg } | { ok: false, msg } */
export function checkStory(input, ex) {
  const r = readNumber(input);
  if (r.err) return { ok: false, format: true, msg: NUM_ERR[r.err] };
  if (Math.abs(r.v - ex.storyVal) < 1e-9) return { ok: true };
  if (!ex.right && Math.abs(r.v - ex.omerVal) < 1e-9) return { ok: false, msg: `זה מה שיוצא בביטוי של עומר. כאן מחשבים לפי הסיפור עצמו. ${ex.storyHint}` };
  return { ok: false, msg: ex.storyHint };
}

/** Step 2: the value of Omer's expression. tries = wrong tries so far (the 2nd hint shows the substitution). */
export function checkOmer(input, ex, tries = 0) {
  const r = readNumber(input);
  if (r.err) return { ok: false, format: true, msg: NUM_ERR[r.err] };
  if (Math.abs(r.v - ex.omerVal) < 1e-9) return { ok: true };
  if (ex.omerVal < 0 && Math.abs(r.v + ex.omerVal) < 1e-9) return { ok: false, msg: 'כמעט! בדקו את הסימן: כשמחסירים מספר גדול ממספר קטן, יוצא מספר שלילי.' };
  if (!ex.right && Math.abs(r.v - ex.storyVal) < 1e-9) return { ok: false, msg: 'זה מה שיצא בסיפור. כאן מציבים בביטוי של עומר בדיוק כמו שהוא כתב אותו, גם אם יש בו טעות.' };
  const tip = orderTip(ex.omer);
  if (tries < 1) return { ok: false, msg: `הציבו ${ex.x} במקום [[x]] וחשבו שוב. ${tip}` };
  return { ok: false, msg: `הציבו ${ex.x} במקום [[x]]: [[${substitute(ex.omer, ex.x)}]]. ${tip}` };
}

/** Step 3: true = "עומר צדק". */
export function checkVerdict(saysRight, ex, unit = ex.unit) {
  if (saysRight === ex.right) return { ok: true };
  return ex.right
    ? { ok: false, msg: `בדקו שוב: בסיפור יצא ${ex.storyVal} ${unit}, וגם אצל עומר יצא ${fmt(ex.omerVal)}. כשהמספרים שווים, הביטוי מתאים לסיפור.` }
    : { ok: false, msg: `בסיפור יצא ${ex.storyVal} ${unit}, ואצל עומר ${fmt(ex.omerVal)}. אם הביטוי מתאים לסיפור, צריך לצאת אותו מספר.` };
}

/** Step 4: a correct expression, checked by value (any equivalent form). */
export function checkFix(input, ex) {
  const part = { label: 'הביטוי הנכון', ans: ex.ans, traps: ex.traps, hint: ex.fixHint };
  const res = check(input, part);
  if (res.ok || res.format) return res;
  const p = parse(input);
  if (!hasX(p.ast) || ex.traps.some(([, h]) => h === res.msg)) return res;
  const v = evalAst(p.ast, ex.x);
  if (!Number.isFinite(v)) return { ok: false, msg: ex.fixHint };
  if (Math.abs(v - ex.storyVal) < 1e-9) {
    return { ok: false, msg: `כש-[[x=${ex.x}]] הביטוי שלכם נותן ${ex.storyVal}, כמו בסיפור, אבל במספרים אחרים הוא לא מתאים לסיפור. ${ex.fixHint}` };
  }
  return { ok: false, msg: `בדקו את הביטוי שלכם: כש-[[x=${ex.x}]] הוא נותן ${fmt(v)}, ובסיפור יצא ${ex.storyVal}. ${ex.fixHint}` };
}
