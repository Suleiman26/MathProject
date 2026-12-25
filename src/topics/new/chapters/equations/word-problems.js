/* שאלות מילוליות (כיתות ז׳–ט׳) — board #84
   From a story to an equation and all the way to the answer: numbers / ages / shopping,
   geometry, percent, motion, and (grade 9) stories that lead to a quadratic equation.
   Every solution has the same four moves: choose x, write the equation, solve, answer in words. */
import { num, term, sum } from '../../core.js';

const TAG = 'שאלה מילולית';
const answers = (q) => q.rows.flatMap((r) => r.parts.filter((p) => p && typeof p === 'object' && 'ans' in p).map((p) => p.ans));
const numbersIn = (q) => (q.text.match(/\d+(\.\d+)?/g) || []).map(Number);
const hasAll = (q, nums) => { const t = numbersIn(q); return nums.every((v) => t.includes(v)); };

/* ── 1. numbers, ages, shopping: a linear equation ────────────────────────── */
const LINEAR = [
  (R) => {
    const a = R.int(2, 6), x = R.int(3, 15), b = R.int(2, 20), plus = R.bool(), c = plus ? a * x + b : a * x - b;
    if (c <= 0) return null;
    return {
      text: `חושבים על מספר. כופלים אותו ב-${a} ו${plus ? 'מוסיפים' : 'מחסרים'} ${b}. התוצאה היא ${c}.\nמהו המספר?`,
      rows: [{ label: 'המספר:', parts: [{ ans: x }] }],
      hint: 'סמנו את המספר ב-[[x]] וכתבו את הפעולות שעושים עליו, לפי הסדר, כמשוואה.',
      steps: ['נסמן ב-[[x]] את המספר.', `המשוואה: [[${sum([[a, 'x'], [plus ? b : -b, '']])} = ${c}]]`, `[[${a}x = ${plus ? c - b : c + b}]], ולכן [[x = ${x}]]`, `תשובה: המספר הוא ${x}.`],
      data: { kind: 'number', a, b: plus ? b : -b, c, nums: [a, b, c] },
    };
  },
  (R) => {
    const [big, small, she] = R.pick([['יעל', 'רון', true], ['עידו', 'תמר', false], ['שירה', 'נדב', true]]);
    const x = R.int(5, 14), d = R.int(2, 8), S = 2 * x + d;
    return {
      text: `${big} ${she ? 'מבוגרת' : 'מבוגר'} מ${small} ב-${d} שנים. סכום הגילים של שניהם הוא ${S}.\nמה הגיל של ${small}?`,
      rows: [{ label: `הגיל של ${small}:`, parts: [{ ans: x }] }],
      hint: `סמנו ב-[[x]] את הגיל של ${small}. איך כותבים בעזרת [[x]] את הגיל של ${big}?`,
      steps: [`נסמן ב-[[x]] את הגיל של ${small}. הגיל של ${big} הוא [[x + ${d}]]`, `המשוואה: [[x + x + ${d} = ${S}]]`, `[[2x = ${S - d}]], ולכן [[x = ${x}]]`, `תשובה: הגיל של ${small} הוא ${x}, והגיל של ${big} הוא ${x + d}.`],
      data: { kind: 'age-diff', d, S, nums: [d, S] },
    };
  },
  (R) => {
    const [kid, parent] = R.pick([['נועם', 'אמא'], ['דניאל', 'אבא'], ['אורי', 'סבתא']]);
    const k = parent === 'סבתא' ? R.int(5, 6) : R.int(3, 4), x = R.int(8, 13), S = x + k * x;
    return {
      text: `הגיל של ${parent} של ${kid} גדול פי ${k} מהגיל של ${kid}. סכום הגילים של שניהם הוא ${S}.\nמה הגיל של ${kid}?`,
      rows: [{ label: `הגיל של ${kid}:`, parts: [{ ans: x }] }],
      hint: `סמנו ב-[[x]] את הגיל של ${kid}. הגיל של ${parent} הוא פי ${k}, כלומר [[${k}x]]`,
      steps: [`נסמן ב-[[x]] את הגיל של ${kid}. הגיל של ${parent} הוא [[${k}x]]`, `המשוואה: [[x + ${k}x = ${S}]]`, `[[${k + 1}x = ${S}]], ולכן [[x = ${x}]]`, `תשובה: הגיל של ${kid} הוא ${x}, והגיל של ${parent} הוא ${k * x}.`],
      data: { kind: 'age-times', k, S, nums: [k, S] },
    };
  },
  (R) => {
    const [who, many, one, extra] = R.pick([['נועה קנתה', 'מחברות', 'מחברת אחת', 'קלמר'], ['מיכל קנתה', 'חולצות', 'חולצה אחת', 'כובע'], ['רותם קנתה', 'כרטיסים לסרט', 'כרטיס אחד', 'פופקורן']]);
    const n = R.int(3, 6), x = many === 'מחברות' ? R.int(4, 12) : R.int(25, 60), p = R.int(12, 35), T = n * x + p;
    return {
      text: `${who} ${n} ${many} במחיר זהה, וגם ${extra} שעלה ${p} ₪. בסך הכול היא שילמה ${T} ₪.\nכמה עולה ${one}?`,
      rows: [{ label: `המחיר של ${one}:`, parts: [{ ans: x }, { t: '₪' }] }],
      hint: `סמנו ב-[[x]] את המחיר של ${one}. מה המחיר של ${n} ${many} יחד?`,
      steps: [`נסמן ב-[[x]] את המחיר של ${one} (בשקלים).`, `המשוואה: [[${n}x + ${p} = ${T}]]`, `[[${n}x = ${T - p}]], ולכן [[x = ${x}]]`, `תשובה: המחיר של ${one} הוא ${x} ₪.`],
      data: { kind: 'number', a: n, b: p, c: T, nums: [n, p, T] },
    };
  },
  (R) => {
    const [n1, n2] = R.pick([['רון', 'גיל'], ['עמית', 'יובל'], ['אלון', 'תומר']]);
    const x = R.int(3, 10), gap = R.pick([5, 10, 15, 20]), b = R.pick([10, 15, 20, 25]), d = b + gap, c = R.pick([20, 30, 40, 50, 60]), a = c + x * gap;
    return {
      text: `ל${n1} יש בקופה ${a} ₪, והוא מוסיף לה ${b} ₪ בכל שבוע. ל${n2} יש בקופה ${c} ₪, והוא מוסיף לה ${d} ₪ בכל שבוע.\nאחרי כמה שבועות יהיה לשניהם אותו סכום?`,
      rows: [{ label: 'מספר השבועות:', parts: [{ ans: x }] }],
      hint: 'סמנו ב-[[x]] את מספר השבועות. כתבו ביטוי לסכום של כל אחד אחרי [[x]] שבועות, והשוו בין הביטויים.',
      steps: ['נסמן ב-[[x]] את מספר השבועות.', `המשוואה: [[${a} + ${b}x = ${c} + ${d}x]]`, `[[${a - c} = ${gap}x]], ולכן [[x = ${x}]]`, `תשובה: אחרי ${x} שבועות. לכל אחד מהם יהיו אז ${a + b * x} ₪.`],
      data: { kind: 'savings', a, b, c, d, nums: [a, b, c, d] },
    };
  },
  (R) => {
    const x = R.int(5, 40), S = 3 * x + 3;
    return {
      text: `הסכום של שלושה מספרים עוקבים הוא ${S}.\nמהו המספר הקטן מבין השלושה?`,
      rows: [{ label: 'המספר הקטן:', parts: [{ ans: x }] }],
      hint: 'מספרים עוקבים באים זה אחרי זה. אם הקטן הוא [[x]], הבאים אחריו הם [[x + 1]] ו-[[x + 2]]',
      steps: ['נסמן ב-[[x]] את המספר הקטן. שני המספרים האחרים הם [[x + 1]] ו-[[x + 2]]', `המשוואה: [[x + x + 1 + x + 2 = ${S}]]`, `[[3x + 3 = ${S}]], לכן [[3x = ${S - 3}]] ו-[[x = ${x}]]`, `תשובה: המספר הקטן הוא ${x} (המספרים הם ${x}, ${x + 1}, ${x + 2}).`],
      data: { kind: 'consecutive', S, nums: [S] },
    };
  },
];
const fromList = (list, tag) => (R) => { for (;;) { const q = R.pick(list)(R); if (q) return { tag, ...q }; } };

const linear = {
  id: 'linear-story',
  make: fromList(LINEAR, TAG),
  verify(q) {
    const d = q.data; const [x] = answers(q);
    if (!hasAll(q, d.nums)) return 'a number of the story is missing in the text';
    if (!(x > 0)) return 'answer must be positive';
    switch (d.kind) {
      case 'number': return d.a * x + d.b === d.c ? true : 'number story fails';
      case 'age-diff': return x + (x + d.d) === d.S ? true : 'ages fail';
      case 'age-times': return x + d.k * x === d.S ? true : 'ages fail';
      case 'savings': return d.a + d.b * x === d.c + d.d * x && d.b !== d.d ? true : 'savings fail';
      case 'consecutive': return x + (x + 1) + (x + 2) === d.S ? true : 'consecutive fail';
      default: return 'unknown kind';
    }
  },
};

/* ── 2. geometry ──────────────────────────────────────────────────────────── */
const GEO = [
  (R) => {
    const x = R.int(3, 14), k = R.int(2, 9), P = 2 * (2 * x + k);
    return {
      text: `האורך של מלבן גדול מהרוחב שלו ב-${k} ס״מ. היקף המלבן הוא ${P} ס״מ.\nמצאו את הרוחב ואת האורך של המלבן.`,
      rows: [{ label: 'הרוחב:', parts: [{ ans: x }, { t: 'ס״מ' }] }, { label: 'האורך:', parts: [{ ans: x + k }, { t: 'ס״מ' }] }],
      hint: 'סמנו את הרוחב ב-[[x]]. היקף של מלבן הוא סכום ארבע הצלעות: פעמיים הרוחב ופעמיים האורך.',
      steps: [`נסמן ב-[[x]] את הרוחב. האורך הוא [[x + ${k}]]`, `המשוואה (היקף): [[2 * (x + x + ${k}) = ${P}]]`, `[[4x + ${2 * k} = ${P}]], לכן [[4x = ${P - 2 * k}]] ו-[[x = ${x}]]`, `תשובה: הרוחב ${x} ס״מ והאורך ${x + k} ס״מ.`],
      data: { kind: 'rect-plus', k, P, nums: [k, P] },
    };
  },
  (R) => {
    const x = R.int(3, 12), m = R.int(2, 4), P = 2 * (x + m * x);
    return {
      text: `האורך של מלבן גדול פי ${m} מהרוחב שלו. היקף המלבן הוא ${P} ס״מ.\nמצאו את הרוחב ואת האורך של המלבן.`,
      rows: [{ label: 'הרוחב:', parts: [{ ans: x }, { t: 'ס״מ' }] }, { label: 'האורך:', parts: [{ ans: m * x }, { t: 'ס״מ' }] }],
      hint: `סמנו את הרוחב ב-[[x]]. האורך גדול פי ${m}, כלומר [[${m}x]]. היקף הוא סכום ארבע הצלעות.`,
      steps: [`נסמן ב-[[x]] את הרוחב. האורך הוא [[${m}x]]`, `המשוואה (היקף): [[2 * (x + ${m}x) = ${P}]]`, `[[${2 + 2 * m}x = ${P}]], ולכן [[x = ${x}]]`, `תשובה: הרוחב ${x} ס״מ והאורך ${m * x} ס״מ.`],
      data: { kind: 'rect-times', m, P, nums: [m, P] },
    };
  },
  (R) => {
    const x = R.int(4, 14), k = R.int(2, 8), P = 3 * x + 2 * k;
    return {
      text: `במשולש שווה-שוקיים כל שוק ארוכה מהבסיס ב-${k} ס״מ. היקף המשולש הוא ${P} ס״מ.\nמצאו את אורך הבסיס ואת אורך השוק.`,
      rows: [{ label: 'הבסיס:', parts: [{ ans: x }, { t: 'ס״מ' }] }, { label: 'השוק:', parts: [{ ans: x + k }, { t: 'ס״מ' }] }],
      hint: 'סמנו את הבסיס ב-[[x]]. במשולש שווה-שוקיים יש שתי שוקיים שוות, והיקף הוא סכום שלוש הצלעות.',
      steps: [`נסמן ב-[[x]] את אורך הבסיס. אורך כל שוק הוא [[x + ${k}]]`, `המשוואה (היקף): [[x + 2 * (x + ${k}) = ${P}]]`, `[[3x + ${2 * k} = ${P}]], לכן [[3x = ${P - 2 * k}]] ו-[[x = ${x}]]`, `תשובה: הבסיס ${x} ס״מ וכל שוק ${x + k} ס״מ.`],
      data: { kind: 'isosceles', k, P, nums: [k, P] },
    };
  },
  (R) => {
    const m = R.int(2, 3), step = m === 2 ? 4 : 5;
    const d = step * R.int(2, 14), x = (180 - d) / (m + 2);
    if (x < 15 || x + d === m * x) return null;
    return {
      text: `במשולש, זווית אחת גדולה פי ${m} מהזווית הקטנה, והזווית השלישית גדולה מהזווית הקטנה ב-${d}°.\nמצאו את שלוש הזוויות של המשולש.`,
      rows: [{ label: 'הזווית הקטנה:', parts: [{ ans: x }, '°'] }, { label: `הזווית שגדולה פי ${m}:`, parts: [{ ans: m * x }, '°'] }, { label: 'הזווית השלישית:', parts: [{ ans: x + d }, '°'] }],
      hint: 'סמנו את הזווית הקטנה ב-[[x]]. סכום הזוויות במשולש הוא [[180]]°.',
      steps: [`נסמן ב-[[x]] את הזווית הקטנה. שתי האחרות הן [[${m}x]] ו-[[x + ${d}]]`, `המשוואה (סכום הזוויות במשולש): [[x + ${m}x + x + ${d} = 180]]`, `[[${m + 2}x = ${180 - d}]], ולכן [[x = ${x}]]`, `תשובה: הזוויות הן ${x}°, ${m * x}° ו-${x + d}°.`],
      data: { kind: 'angles', m, d, nums: [m, d] },
    };
  },
];
const geometry = {
  id: 'geometry-story',
  make: fromList(GEO, 'שאלה מילולית בגיאומטריה'),
  verify(q) {
    const d = q.data; const a = answers(q);
    if (!hasAll(q, d.nums)) return 'a number of the story is missing in the text';
    if (a.some((v) => !(v > 0))) return 'lengths must be positive';
    switch (d.kind) {
      case 'rect-plus': return a[1] - a[0] === d.k && 2 * (a[0] + a[1]) === d.P ? true : 'rectangle fails';
      case 'rect-times': return a[1] === d.m * a[0] && 2 * (a[0] + a[1]) === d.P ? true : 'rectangle fails';
      case 'isosceles': return a[1] - a[0] === d.k && a[0] + 2 * a[1] === d.P && 2 * a[1] > a[0] ? true : 'triangle fails';
      case 'angles': return a[1] === d.m * a[0] && a[2] === a[0] + d.d && a[0] + a[1] + a[2] === 180 && a[0] < a[1] && a[0] < a[2] ? true : 'angles fail';
      default: return 'unknown kind';
    }
  },
};

/* ── 3. percent: find the original ────────────────────────────────────────── */
const percent = {
  id: 'percent-story',
  make(R) {
    const kind = R.pick(['down', 'down', 'up', 'part']);
    if (kind === 'part') {
      const p = R.pick([15, 20, 25, 30, 35, 40, 45, 60]), x = 20 * R.int(3, 12), N = (x * p) / 100;
      const [group, what, all, unit, total] = R.pick([
        ['מתלמידי השכבה', 'משתתפים בחוג ספורט', 'תלמידים יש בשכבה', 'תלמידים', 'מספר התלמידים בשכבה'],
        ['מעובדי המפעל', 'מגיעים לעבודה באופניים', 'עובדים יש במפעל', 'עובדים', 'מספר העובדים במפעל'],
        ['מהספרים בספרייה', 'הם ספרי מדע', 'ספרים יש בספרייה', 'ספרים', 'מספר הספרים בספרייה'],
      ]);
      return {
        tag: 'שאלה מילולית עם אחוזים',
        text: `${p}% ${group} ${what}, ואלה ${N} ${unit}.\nכמה ${all}?`,
        rows: [{ label: `${total}:`, parts: [{ ans: x }] }],
        hint: `סמנו ב-[[x]] את ${total}. [[${p}]]% מ-[[x]] הם [[${num(p / 100)}x]]`,
        steps: [`נסמן ב-[[x]] את ${total}.`, `[[${p}]]% מ-[[x]] הם [[${N}]]. המשוואה: [[${num(p / 100)}x = ${N}]]`, `[[x = ${N} : ${num(p / 100)} = ${x}]]`, `תשובה: ${total} הוא ${x}. בדיקה: [[${p}]]% מ-[[${x}]] הם [[${N}]]`],
        data: { kind, p, N, nums: [p, N] },
      };
    }
    const up = kind === 'up';
    const p = up ? R.pick([10, 20, 25, 50]) : R.pick([10, 20, 25, 30, 40, 50]);
    const x = 20 * R.int(2, 20), N = (x * (up ? 100 + p : 100 - p)) / 100, f = num((up ? 100 + p : 100 - p) / 100);
    const item = up
      ? R.pick(['מנוי לחדר כושר', 'כרטיס להופעה', 'זוג אוזניות', 'תיק גב'])
      : R.pick(['חולצה', 'זוג נעליים', 'תיק גב', 'משחק מחשב', 'שעון']);
    return {
      tag: 'שאלה מילולית עם אחוזים',
      text: up
        ? `המחיר של ${item} עלה ב-${p}%, והמחיר החדש הוא ${N} ₪.\nמה היה המחיר לפני ההתייקרות?`
        : `בסוף העונה המחיר של ${item} ירד ב-${p}%, והמחיר אחרי ההנחה הוא ${N} ₪.\nמה היה המחיר לפני ההנחה?`,
      rows: [{ label: up ? 'המחיר לפני ההתייקרות:' : 'המחיר לפני ההנחה:', parts: [{ ans: x }, { t: '₪' }] }],
      hint: up
        ? `סמנו את המחיר הקודם ב-[[x]]. אחרי התייקרות של [[${p}]]% המחיר הוא [[${100 + p}]]% מהמחיר הקודם. האחוזים מחושבים מהמחיר הקודם, לא מהחדש.`
        : `סמנו את המחיר המקורי ב-[[x]]. אחרי הנחה של [[${p}]]% משלמים [[${100 - p}]]% מהמחיר המקורי. האחוזים מחושבים מהמחיר המקורי, לא מהחדש.`,
      steps: [
        `נסמן ב-[[x]] את המחיר ${up ? 'לפני ההתייקרות' : 'לפני ההנחה'} (בשקלים).`,
        up ? `אחרי התייקרות של [[${p}]]% המחיר הוא [[${100 + p}]]% מהמחיר הקודם. המשוואה: [[${f}x = ${N}]]` : `אחרי הנחה של [[${p}]]% משלמים [[${100 - p}]]% מהמחיר. המשוואה: [[${f}x = ${N}]]`,
        `[[x = ${N} : ${f} = ${x}]]`,
        `תשובה: המחיר ${up ? 'לפני ההתייקרות' : 'לפני ההנחה'} היה ${x} ₪.`,
      ],
      data: { kind, p, N, nums: [p, N] },
    };
  },
  verify(q) {
    const { kind, p, N, nums } = q.data; const [x] = answers(q);
    if (!hasAll(q, nums)) return 'a number of the story is missing in the text';
    if (!Number.isInteger(N) || !Number.isInteger(x)) return 'not whole';
    const pct = kind === 'up' ? 100 + p : kind === 'down' ? 100 - p : p;
    return x * pct === N * 100 ? true : 'percent fails';
  },
};

/* ── 4. motion: distance = speed · time ───────────────────────────────────── */
const MOTION = [
  (R) => {
    const x = R.int(2, 5), v1 = 10 * R.int(6, 10), v2 = 10 * R.int(4, 8), d = (v1 + v2) * x;
    if (v1 === v2) return null;
    return {
      text: `המרחק בין שתי ערים הוא ${d} ק״מ. מכונית יצאה מהעיר הראשונה במהירות ${v1} קמ״ש. באותו זמן יצאה משאית מהעיר השנייה לקראתה, במהירות ${v2} קמ״ש.\nאחרי כמה שעות הן ייפגשו?`,
      rows: [{ label: 'הזמן עד הפגישה:', parts: [{ ans: x }, { t: 'שעות' }] }],
      hint: 'דרך = מהירות · זמן. כשנוסעים זה לקראת זה, עד הפגישה שתי הדרכים יחד שוות למרחק כולו.',
      steps: ['נסמן ב-[[x]] את מספר השעות עד הפגישה.', `המכונית עוברת [[${v1}x]] ק״מ והמשאית [[${v2}x]] ק״מ. יחד: [[${v1}x + ${v2}x = ${d}]]`, `[[${v1 + v2}x = ${d}]], ולכן [[x = ${x}]]`, `תשובה: הן ייפגשו אחרי ${x} שעות.`],
      data: { kind: 'towards', v1, v2, d, nums: [v1, v2, d] },
    };
  },
  (R) => {
    const t = R.int(2, 4), x = R.int(12, 24), k = R.int(2, 8), d = t * (2 * x + k);
    return {
      text: `שני רוכבי אופניים יצאו באותו זמן זה לקראת זה משני יישובים שהמרחק ביניהם ${d} ק״מ. המהירות של הרוכב הראשון גדולה ב-${k} קמ״ש מהמהירות של הרוכב השני. הם נפגשו אחרי ${t} שעות.\nמה המהירות של כל רוכב?`,
      rows: [{ label: 'הרוכב השני (האיטי):', parts: [{ ans: x }, { t: 'קמ״ש' }] }, { label: 'הרוכב הראשון (המהיר):', parts: [{ ans: x + k }, { t: 'קמ״ש' }] }],
      hint: `סמנו ב-[[x]] את המהירות של הרוכב האיטי. כל רוכב רכב [[${t}]] שעות, ויחד הם עברו את כל המרחק.`,
      steps: [`נסמן ב-[[x]] את המהירות של הרוכב השני. המהירות של הראשון היא [[x + ${k}]]`, `כל אחד רכב [[${t}]] שעות, ויחד עברו [[${d}]] ק״מ: [[${t}x + ${t} * (x + ${k}) = ${d}]]`, `[[${2 * t}x + ${t * k} = ${d}]], לכן [[${2 * t}x = ${d - t * k}]] ו-[[x = ${x}]]`, `תשובה: הרוכב השני רכב במהירות ${x} קמ״ש, והראשון במהירות ${x + k} קמ״ש.`],
      data: { kind: 'two-speeds', t, k, d, nums: [t, k, d] },
    };
  },
  (R) => {
    const car = R.bool();
    const x = R.int(1, 4), h = R.int(1, car ? 2 : 3), u = R.pick(car ? [10, 15, 20, 25, 30, 40, 50] : [2, 3, 4, 5, 6]);
    const v1 = x * u, v2 = (x + h) * u;
    if (car ? (v1 < 40 || v1 > 80 || v2 > 120) : (v1 < 4 || v1 > 6 || v2 < 10 || v2 > 24)) return null;
    const [slow, fast] = car ? ['המשאית', 'המכונית'] : ['הולך הרגל', 'רוכב האופניים'];
    const hTxt = h === 1 ? 'שעה אחת' : h === 2 ? 'שעתיים' : `${h} שעות`;
    const xTxt = x === 1 ? 'שעה אחת' : x === 2 ? 'שעתיים' : `${x} שעות`;
    return {
      text: car
        ? `משאית יצאה לדרך במהירות ${v1} קמ״ש. ${hTxt} אחריה יצאה מאותו מקום ובאותו כיוון מכונית, במהירות ${v2} קמ״ש.\nכמה שעות אחרי שיצאה המכונית היא תשיג את המשאית?`
        : `הולך רגל יצא לדרך במהירות ${v1} קמ״ש. ${hTxt} אחריו יצא מאותו מקום ובאותו כיוון רוכב אופניים, במהירות ${v2} קמ״ש.\nכמה שעות אחרי שיצא רוכב האופניים הוא ישיג את הולך הרגל?`,
      rows: [{ label: 'הזמן עד שמשיגים:', parts: [{ ans: x }, { t: 'שעות' }] }],
      hint: `ברגע שמשיגים, שניהם עברו בדיוק אותה דרך. שימו לב: ${slow} בדרך ${hTxt} יותר.`,
      steps: [
        `נסמן ב-[[x]] את מספר השעות מאז שיצא${car ? 'ה' : ''} ${fast}. ${slow} בדרך [[x + ${h}]] שעות.`,
        `ברגע שמשיגים, שניהם עברו אותה דרך: [[${v1} * (x + ${h}) = ${v2}x]]`,
        `[[${v1}x + ${v1 * h} = ${v2}x]], לכן [[${v1 * h} = ${v2 - v1}x]] ו-[[x = ${x}]]`,
        `תשובה: אחרי ${xTxt}. עד אז שניהם עברו ${v2 * x} ק״מ.`,
      ],
      data: { kind: 'catch-up', v1, v2, h, who: [slow, fast], nums: [v1, v2] },
    };
  },
];
const motion = {
  id: 'motion-story',
  make: fromList(MOTION, 'שאלת תנועה'),
  verify(q) {
    const d = q.data; const a = answers(q);
    if (!hasAll(q, d.nums)) return 'a number of the story is missing in the text';
    if (a.some((v) => !(v > 0))) return 'must be positive';
    switch (d.kind) {
      case 'towards': return d.v1 * a[0] + d.v2 * a[0] === d.d ? true : 'meeting fails';
      case 'two-speeds': return a[1] - a[0] === d.k && d.t * a[0] + d.t * a[1] === d.d ? true : 'speeds fail';
      case 'catch-up': return d.v1 * (a[0] + d.h) === d.v2 * a[0] && d.v2 > d.v1 ? true : 'catch-up fails';
      default: return 'unknown kind';
    }
  },
};

/* ── 5. grade 9: a story that leads to a quadratic equation ───────────────── */
const quadSteps = (k, A, w) => `פותחים סוגריים ומעבירים אגף: [[x^2 + ${term(k, 'x')} - ${A} = 0]]. הפתרונות: [[x_1 = ${w}]], [[x_2 = ${num(-(w + k))}]]`;
const QUAD = [
  (R) => {
    const w = R.int(3, 12), k = R.int(1, 8), A = w * (w + k);
    return {
      text: `האורך של מלבן גדול מהרוחב שלו ב-${k} ס״מ. שטח המלבן הוא ${A} סמ״ר.\nמצאו את הרוחב ואת האורך של המלבן.`,
      rows: [{ label: 'הרוחב:', parts: [{ ans: w }, { t: 'ס״מ' }] }, { label: 'האורך:', parts: [{ ans: w + k }, { t: 'ס״מ' }] }],
      hint: 'סמנו את הרוחב ב-[[x]]. שטח מלבן הוא אורך כפול רוחב. תקבלו משוואה ריבועית, ורק הפתרון החיובי מתאים.',
      steps: [`נסמן ב-[[x]] את הרוחב. האורך הוא [[x + ${k}]]`, `המשוואה (שטח): [[x(x + ${k}) = ${A}]]`, quadSteps(k, A, w), `אורך של צלע הוא מספר חיובי, לכן [[x = ${w}]]`, `תשובה: הרוחב ${w} ס״מ והאורך ${w + k} ס״מ.`],
      data: { kind: 'product', k, A, nums: [k, A] },
    };
  },
  (R) => {
    const w = R.int(3, 13), k = R.int(1, 7), A = w * (w + k);
    return {
      text: `מספר חיובי אחד גדול ממספר חיובי אחר ב-${k}. המכפלה של שני המספרים היא ${A}.\nמצאו את שני המספרים.`,
      rows: [{ label: 'המספר הקטן:', parts: [{ ans: w }] }, { label: 'המספר הגדול:', parts: [{ ans: w + k }] }],
      hint: `סמנו את המספר הקטן ב-[[x]]. המספר הגדול הוא [[x + ${k}]]. שימו לב ששני המספרים חיוביים.`,
      steps: [`נסמן ב-[[x]] את המספר הקטן. המספר הגדול הוא [[x + ${k}]]`, `המשוואה: [[x(x + ${k}) = ${A}]]`, quadSteps(k, A, w), `המספרים חיוביים, לכן [[x = ${w}]]`, `תשובה: המספרים הם ${w} ו-${w + k}.`],
      data: { kind: 'product', k, A, nums: [k, A] },
    };
  },
  (R) => {
    const w = R.int(3, 12), k = R.int(1, 7);
    if ((w * (w + k)) % 2) return null;
    const A = (w * (w + k)) / 2;
    return {
      text: `במשולש ישר-זווית ניצב אחד ארוך מהניצב השני ב-${k} ס״מ. שטח המשולש הוא ${A} סמ״ר.\nמצאו את האורכים של שני הניצבים.`,
      rows: [{ label: 'הניצב הקצר:', parts: [{ ans: w }, { t: 'ס״מ' }] }, { label: 'הניצב הארוך:', parts: [{ ans: w + k }, { t: 'ס״מ' }] }],
      hint: 'סמנו את הניצב הקצר ב-[[x]]. שטח משולש ישר-זווית הוא מכפלת הניצבים חלקי [[2]]',
      steps: [`נסמן ב-[[x]] את הניצב הקצר. הניצב הארוך הוא [[x + ${k}]]`, `המשוואה (שטח): [[{x(x + ${k})|2} = ${A}]], כלומר [[x(x + ${k}) = ${2 * A}]]`, quadSteps(k, 2 * A, w), `אורך של צלע הוא מספר חיובי, לכן [[x = ${w}]]`, `תשובה: הניצבים הם ${w} ס״מ ו-${w + k} ס״מ.`],
      data: { kind: 'half-product', k, A, nums: [k, A] },
    };
  },
  (R) => {
    const w = R.int(3, 12), k = R.int(2, 8), A = w * (w + k);
    return {
      text: `האריכו צלע אחת של ריבוע ב-${k} ס״מ, וקיבלו מלבן ששטחו ${A} סמ״ר.\nמה אורך הצלע של הריבוע?`,
      rows: [{ label: 'צלע הריבוע:', parts: [{ ans: w }, { t: 'ס״מ' }] }],
      hint: `סמנו את צלע הריבוע ב-[[x]]. צלעות המלבן הן [[x]] ו-[[x + ${k}]]`,
      steps: [`נסמן ב-[[x]] את צלע הריבוע. צלעות המלבן הן [[x]] ו-[[x + ${k}]]`, `המשוואה (שטח המלבן): [[x(x + ${k}) = ${A}]]`, quadSteps(k, A, w), `אורך של צלע הוא מספר חיובי, לכן [[x = ${w}]]`, `תשובה: אורך צלע הריבוע הוא ${w} ס״מ.`],
      data: { kind: 'product', k, A, nums: [k, A] },
    };
  },
];
const quadratic = {
  id: 'quadratic-story',
  make: fromList(QUAD, 'שאלה מילולית עם משוואה ריבועית (כיתה ט׳)'),
  verify(q) {
    const { kind, k, A, nums } = q.data; const a = answers(q);
    if (!hasAll(q, nums)) return 'a number of the story is missing in the text';
    const target = kind === 'half-product' ? 2 * A : A;
    // brute force: the only positive whole x with x(x + k) = target
    const sols = []; for (let x = 1; x <= 200; x++) if (x * (x + k) === target) sols.push(x);
    if (sols.length !== 1 || sols[0] !== a[0]) return 'the positive solution is wrong';
    if (a.length > 1 && a[1] !== a[0] + k) return 'second answer is wrong';
    // the steps name the negative solution too
    const neg = -(a[0] + k);
    return neg * (neg + k) === target && q.steps.some((s) => s.includes(`x_2 = ${num(neg)}]]`)) ? true : 'the negative solution in the steps is wrong';
  },
};

const full = {
  id: 'word-problems',
  name: 'שאלות מילוליות',
  grade: 'ז׳–ט׳',
  about: 'הופכים סיפור למשוואה, פותרים אותה ועונים במילים: מספרים, גיאומטריה, אחוזים ותנועה',
  place: 'הנושא "משוואות ליניאריות" ← פרק חדש אחרי "2. פתרון משוואות" (שם "1. ביטוי אלגברי" עוצר בביטוי, וכאן ממשיכים עד הפתרון). השאלות שמובילות למשוואה ריבועית (כיתה ט׳) מתאימות לנושא "משוואות ריבועיות" ← אחרי "5. סיכום ותרגול"',
  lesson: [
    { t: 'מהי שאלה מילולית?', items: [   // board #189 (Sulaiman): the information comes as text, and we turn it into an equation
      'שאלה מילולית היא סיפור קצר שיש בו מידע: מה ידוע, ומה צריך למצוא. אנחנו לוקחים את המידע שכתוב במילים, ומתרגמים אותו למשוואה. ומשוואה אנחנו כבר יודעים לפתור! למשל:',
      { fig: { type: 'table', head: ['מה כתוב בסיפור', 'איך כותבים במתמטיקה'], rows: [
        ['לדני יש גולות, ולא יודעים כמה', '[[x]]'],
        ['לנועה יש 3 גולות יותר מלדני', '[[x + 3]]'],
        ['לשניהם יחד יש 15 גולות', '[[x + x + 3 = 15]]'],
      ] } },
    ] },
    { t: 'ארבעה שלבים לכל שאלה', items: [
      'בשאלה מילולית הסיפור מסתיר משוואה. פותרים תמיד באותה דרך:',
      { list: [
        'בוחרים נעלם: מסמנים ב-[[x]] את מה שמחפשים, וכותבים בעזרתו את שאר הגדלים.',
        'כותבים משוואה לפי המידע שבסיפור.',
        'פותרים את המשוואה.',
        'עונים במילים על מה ששאלו, ובודקים שהתשובה הגיונית.',
      ] },
      { ex: 'האורך של מלבן גדול מהרוחב שלו ב-[[3]] ס״מ. היקף המלבן [[26]] ס״מ. מה הרוחב?', sol: [
        'נסמן ב-[[x]] את הרוחב. האורך הוא [[x + 3]]',
        'המשוואה (היקף): [[2 * (x + x + 3) = 26]]',
        '[[4x + 6 = 26]], לכן [[4x = 20]] ו-[[x = 5]]',
        'תשובה: הרוחב [[5]] ס״מ (והאורך [[8]] ס״מ).',
      ] },
    ] },
    { t: 'שאלות אחוזים', items: [
      'כשמחיר יורד ב-[[20]]%, משלמים [[80]]% מהמחיר המקורי, כלומר [[0.8x]]. כשמחיר עולה ב-[[20]]%, המחיר החדש הוא [[120]]% מהמחיר הקודם, כלומר [[1.2x]]',
      { ex: 'מחיר של חולצה ירד ב-[[20]]%, ועכשיו היא עולה [[120]] ₪. מה היה המחיר לפני ההנחה?', sol: [
        'נסמן ב-[[x]] את המחיר לפני ההנחה.',
        'המשוואה: [[0.8x = 120]]',
        '[[x = 120 : 0.8 = 150]]',
        'תשובה: המחיר לפני ההנחה היה [[150]] ₪.',
      ] },
      { note: 'טעות נפוצה: לחשב [[20]]% מהמחיר החדש ולהוסיף אותו ([[120 + 24 = 144]]). האחוזים תמיד מחושבים מהמחיר המקורי, ולכן צריך משוואה.' },
    ] },
    { t: 'שאלות תנועה', items: [
      'בכל שאלת תנועה משתמשים באותו קשר:',
      { f: 'דרך = מהירות * זמן' },
      'כדאי לסדר את הנתונים בטבלה. למשל: שתי מכוניות יוצאות זו לקראת זו במהירויות [[80]] ו-[[70]] קמ״ש, ונפגשות אחרי [[x]] שעות.',
      { fig: { type: 'table', head: ['', 'מהירות (קמ״ש)', 'זמן (שעות)', 'דרך (ק״מ)'], rowHead: true, rows: [['מכונית א׳', '[[80]]', '[[x]]', '[[80x]]'], ['מכונית ב׳', '[[70]]', '[[x]]', '[[70x]]']] } },
      { list: [
        'נוסעים זה לקראת זה: סכום שתי הדרכים שווה למרחק כולו.',
        'אחד משיג את השני: שניהם עברו בדיוק אותה דרך.',
      ] },
    ] },
    { t: 'כשמתקבלת משוואה ריבועית (כיתה ט׳)', items: [
      'בשאלות על שטח או על מכפלה מתקבלת לפעמים משוואה ריבועית עם שני פתרונות. בודקים איזה מהם מתאים לסיפור.',
      { ex: 'האורך של מלבן גדול מהרוחב ב-[[2]] ס״מ, ושטחו [[15]] סמ״ר. מה הרוחב?', sol: [
        'נסמן ב-[[x]] את הרוחב. האורך הוא [[x + 2]]',
        'המשוואה (שטח): [[x(x + 2) = 15]]',
        'פותחים סוגריים ומעבירים אגף: [[x^2 + 2x - 15 = 0]]. הפתרונות: [[x_1 = 3]], [[x_2 = -5]]',
        'אורך של צלע הוא מספר חיובי, לכן [[x = 3]]. תשובה: הרוחב [[3]] ס״מ.',
      ] },
      { note: 'פתרון שלילי של המשוואה אינו תשובה כשמחפשים אורך, גיל או כמות. תמיד חוזרים לסיפור ובודקים.' },
    ] },
  ],
  gens: [linear, geometry, percent, motion, quadratic],
};
export default full;

/* Board #84 (Sulaiman, 2026-11-21: "put the chapters at the places you suggested"): the chapter lives in
   two topics. "משוואות ליניאריות" gets the linear stories (numbers, geometry, percent, motion) and
   "משוואות ריבועיות" the stories that lead to a quadratic equation (grade 9). Same generators, same
   lesson cards, only split. */
/* Board #93 (Sulaiman): before the final answer the student may write the equation of the story, or
   (motion) fill a helper table. q.work says what x may stand for (the answer, or another quantity of
   the story a student may call x) and, for motion, the table's rows. Checked in ../../work.js. */
export function workOf(q) {
  const d = q.data; const a = answers(q); const xs = [...a];
  if (d.kind === 'age-diff') xs.push(a[0] + d.d);
  if (d.kind === 'age-times') xs.push(d.k * a[0]);
  if (d.kind === 'consecutive') xs.push(a[0] + 1, a[0] + 2);
  if (d.kind === 'catch-up') xs.push(a[0] + d.h);
  const names = { towards: ['המכונית', 'המשאית'], 'two-speeds': ['הרוכב הראשון', 'הרוכב השני'], 'catch-up': d.who }[d.kind];
  return { xs, table: names ? { names } : null };
}
const withWork = (g) => ({ ...g, make: (R) => { const q = g.make(R); return { ...q, work: workOf(q) }; } });

export const wordsLinear = {
  ...full,
  grade: 'ז׳–ח׳',
  lesson: full.lesson.slice(0, 4),
  gens: [linear, geometry, percent, motion].map(withWork),
};
export const wordsQuadratic = {
  ...full,
  id: 'word-problems-quad',
  grade: 'ט׳',
  about: 'סיפורים על שטח ועל מכפלה שמובילים למשוואה ריבועית: פותרים ובודקים איזה פתרון מתאים לסיפור',
  lesson: [full.lesson[1], full.lesson[4]],   // the four steps, and the quadratic card
  gens: [quadratic],
};
