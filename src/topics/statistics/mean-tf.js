/* "נכון או לא נכון על ממוצע" (qtypes st-2-3-g), tab "תרגול נוסף" of chapter "2. מדדים סטטיסטיים" (unit "ממוצע").
   Three general claims about the mean; each one is marked נכון / לא נכון. A false claim is answered with a
   counterexample made of real numbers; a true one with a short reason and an example. Pure logic, no React.
   Tests: node --test src/topics/statistics/mean-tf.test.mjs (every claim is checked there by an independent
   predicate: true kinds on thousands of random data sets, false kinds on the counterexample shown).
   Math inside Hebrew is [[…]] (drawn by M, src/topics/new/rich.jsx); ":" is division, as in the chapter.

   Kinds (k and the data are random per card):
     true   BETWEEN  SUM  ADDK  SUBK  MULK  ADDMEAN  ADDBIG  ONEKN (k added to one of n values: the mean grows by k : n)
     false  INDATA  ZERO  ABOVE  HALF  ONEK  MULADD
   A card: three different kinds; how many are true comes from the bag 0,1,1,1,2,2,2,3 (50% overall);
   ADDK and SUBK never together; no kind of the card before comes back right away. Look rules ("תמיד", "אם מוסיפים", a number, "פי") are measured in the test. */

export const TRUE_KINDS = ['BETWEEN', 'SUM', 'ADDK', 'SUBK', 'MULK', 'ADDMEAN', 'ADDBIG', 'ONEKN'];
export const FALSE_KINDS = ['INDATA', 'ZERO', 'ABOVE', 'HALF', 'ONEK', 'MULADD'];
const TRUE_BAG = [0, 1, 1, 1, 2, 2, 2, 3];
const NB = ' ';

const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, a) => a[Math.floor(r() * a.length)];
function shuffle(r, a) {
  const x = a.slice();
  for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
  return x;
}
const sumOf = (xs) => xs.reduce((s, v) => s + v, 0);
const meanOf = (xs) => sumOf(xs) / xs.length;
/** a number as text: no float noise, at most 2 decimals */
export const nf = (v) => String(Math.round(v * 100) / 100);
const two = (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-9; // at most two decimals
const L = (xs) => `[[${xs.map(nf).join(', ').replace(/ /g, NB)}]]`;
const N = (v) => `[[${nf(v)}]]`;
/** "the mean of 2, 4, 9 is 5" as one math piece: (2 + 4 + 9) : 3 = 5 */
const calc = (xs) => `[[${`(${xs.map(nf).join(' + ')}) : ${xs.length} = ${nf(meanOf(xs))}`.replace(/ /g, NB)}]]`;

/* a few whole numbers with a whole mean */
function wholeMeanSet(r, n, lo, hi) {
  for (let t = 0; t < 400; t++) {
    const xs = Array.from({ length: n }, () => ri(r, lo, hi));
    if (sumOf(xs) % n === 0 && new Set(xs).size > 1) return xs;
  }
  return [2, 4, 9].slice(0, n);
}

/** one claim of a kind: { kind, truth, text, why, data } (why = the explanation line, numbers computed) */
export function claim(kind, r = Math.random) {
  switch (kind) {
    case 'BETWEEN': {
      const xs = wholeMeanSet(r, 3, 1, 15);
      return { kind, truth: true, data: { xs },
        text: 'הממוצע תמיד גדול מהנתון הקטן ביותר או שווה לו.',
        why: `נכון: כל נתון גדול מהקטן ביותר או שווה לו, ולכן גם הממוצע שלהם. לדוגמה, הממוצע של ${L(xs)} הוא ${N(meanOf(xs))}, והקטן ביותר הוא ${N(Math.min(...xs))}.` };
    }
    case 'SUM': {
      const xs = wholeMeanSet(r, ri(r, 3, 4), 2, 15), m = meanOf(xs);
      return { kind, truth: true, data: { xs },
        text: 'סכום הנתונים שווה תמיד לממוצע כפול מספרם.',
        why: `נכון: הממוצע הוא הסכום חלקי מספר הנתונים, ולכן הסכום הוא הממוצע כפול מספר הנתונים. לדוגמה, ב-${L(xs)} הממוצע ${N(m)} והסכום ${N(sumOf(xs))}: ${`[[${`${nf(m)} · ${xs.length} = ${sumOf(xs)}`.replace(/ /g, NB)}]]`}.` };
    }
    case 'ADDK': case 'SUBK': {
      const k = ri(r, 2, 9), sub = kind === 'SUBK';
      const xs = wholeMeanSet(r, 3, sub ? k + 1 : 1, sub ? k + 14 : 14);
      const ys = xs.map((v) => (sub ? v - k : v + k));
      return { kind, truth: true, data: { xs, k },
        text: sub ? `אם מחסירים ${N(k)} מכל הנתונים, הממוצע קטן ב-${N(k)}.` : `אם מוסיפים ${N(k)} לכל הנתונים, הממוצע גדל ב-${N(k)}.`,
        why: `נכון: ${sub ? 'כל נתון קטן' : 'כל נתון גדל'} ב-${N(k)}, ולכן גם הממוצע. לדוגמה, ${calc(xs)}, ואחרי השינוי ${calc(ys)}.` };
    }
    case 'MULK': {
      const k = pick(r, [2, 3, 10]);
      const xs = wholeMeanSet(r, 3, 1, 9), ys = xs.map((v) => v * k);
      return { kind, truth: true, data: { xs, k },
        text: `אם כופלים כל נתון פי ${N(k)}, הממוצע גדל פי ${N(k)}.`,
        why: `נכון: הסכום גדל פי ${N(k)} ומספר הנתונים לא משתנה. לדוגמה, ${calc(xs)}, ואחרי הכפל ${calc(ys)}.` };
    }
    case 'ADDMEAN': {
      const xs = wholeMeanSet(r, 3, 1, 15), m = meanOf(xs);
      return { kind, truth: true, data: { xs },
        text: 'אם מוסיפים נתון ששווה לממוצע, הממוצע אינו משתנה.',
        why: `נכון: הנתון החדש לא ״מושך״ לאף צד. לדוגמה, ${calc(xs)}, ואחרי שמוסיפים ${N(m)}: ${calc([...xs, m])}.` };
    }
    case 'ADDBIG': {
      const xs = wholeMeanSet(r, 3, 1, 12), m = meanOf(xs);
      let add = 0, ys;
      for (let t = 0; t < 200; t++) { add = m + ri(r, 1, 12); ys = [...xs, add]; if (two(meanOf(ys))) break; }
      return { kind, truth: true, data: { xs, add },
        text: 'אם מוסיפים נתון גדול מהממוצע, הממוצע גדל.',
        why: `נכון: הנתון החדש ״מושך״ את הממוצע למעלה. לדוגמה, ${calc(xs)}, ואחרי שמוסיפים ${N(add)}: ${calc(ys)}.` };
    }
    case 'ONEKN': {
      const n = ri(r, 3, 4), j = ri(r, 1, 3), k = n * j;
      const xs = wholeMeanSet(r, n, 1, 12), ys = [xs[0] + k, ...xs.slice(1)];
      return { kind, truth: true, data: { xs, k },
        text: `אם מוסיפים ${N(k)} לנתון אחד מתוך ${N(n)} נתונים, הממוצע גדל ב-${N(j)}.`,
        why: `נכון: הסכום גדל ב-${N(k)}, ומחלקים אותו ב-${N(n)}. לדוגמה, ${calc(xs)}, ואחרי שמוסיפים ${N(k)} ל-${N(xs[0])}: ${calc(ys)}.` };
    }
    case 'INDATA': {
      let xs;
      for (let t = 0; t < 400; t++) {
        const n = ri(r, 2, 4);
        xs = Array.from({ length: n }, () => ri(r, 1, 12));
        const m = meanOf(xs);
        if (two(m) && !xs.includes(m) && new Set(xs).size === n) break;
      }
      return { kind, truth: false, data: { xs },
        text: 'בכל רשימה, הממוצע הוא תמיד אחד מהנתונים.',
        why: `לא נכון. דוגמה: ${calc(xs)}, ו-${N(meanOf(xs))} אינו אחד הנתונים.` };
    }
    case 'ZERO': {
      const xs = wholeMeanSet(r, ri(r, 3, 4), 2, 12);
      return { kind, truth: false, data: { xs },
        text: `אם מוסיפים את הנתון ${N(0)}, הממוצע אינו משתנה.`,
        why: `לא נכון. דוגמה: ${calc(xs)}, ועם ${N(0)}: ${calc([...xs, 0])}. הסכום לא גדל, אבל מספר הנתונים גדל.` };
    }
    case 'ABOVE': {
      const v = ri(r, 3, 9), xs = Array(ri(r, 3, 4)).fill(v);
      return { kind, truth: false, data: { xs },
        text: 'תמיד יש ברשימה לפחות נתון אחד שגדול מהממוצע.',
        why: `לא נכון. דוגמה: ${calc(xs)}, ואף נתון אינו גדול מ-${N(v)}.` };
    }
    case 'HALF': {
      let xs;
      for (let t = 0; t < 400; t++) {
        xs = wholeMeanSet(r, 4, 1, 14);
        const m = meanOf(xs), up = xs.filter((x) => x > m).length, dn = xs.filter((x) => x < m).length;
        if (up !== dn) break;
      }
      const m = meanOf(xs), up = xs.filter((x) => x > m).length, dn = xs.filter((x) => x < m).length;
      const upT = up === 1 ? 'נתון אחד גדול ממנו' : `${N(up)} נתונים גדולים ממנו`;
      const dnT = dn === 1 ? 'ונתון אחד קטן ממנו' : `ו-${N(dn)} נתונים קטנים ממנו`;
      return { kind, truth: false, data: { xs },
        text: 'חצי מהנתונים גדולים מהממוצע וחצי קטנים ממנו.',
        why: `לא נכון. דוגמה: ${calc(xs)}. יש כאן ${upT} ${dnT}.` };
    }
    case 'ONEK': {
      const n = ri(r, 3, 4), k = n * ri(r, 1, 2);
      const xs = wholeMeanSet(r, n, 1, 12), ys = [xs[0] + k, ...xs.slice(1)];
      return { kind, truth: false, data: { xs, k },
        text: `אם מוסיפים ${N(k)} לנתון אחד בלבד, הממוצע גדל ב-${N(k)}.`,
        why: `לא נכון. דוגמה: ${calc(xs)}. מוסיפים ${N(k)} רק ל-${N(xs[0])}: ${calc(ys)}. הממוצע גדל רק ב-${N(meanOf(ys) - meanOf(xs))}.` };
    }
    case 'MULADD': {
      const k = pick(r, [2, 3]);
      let xs;
      for (let t = 0; t < 400; t++) { xs = wholeMeanSet(r, 3, 1, 9); if (meanOf(xs) * (k - 1) !== k) break; }
      const ys = xs.map((v) => v * k);
      return { kind, truth: false, data: { xs, k },
        text: `אם כופלים כל נתון פי ${N(k)}, הממוצע גדל ב-${N(k)}.`,
        why: `לא נכון. דוגמה: ${calc(xs)}, ואחרי הכפל ${calc(ys)}. הממוצע גדל פי ${N(k)}, כלומר ב-${N(meanOf(ys) - meanOf(xs))}.` };
    }
    default: throw new Error(`unknown kind ${kind}`);
  }
}

/** a deck of cards: each card = { key, rows: [claim, claim, claim] }; no card twice in a row */
export function makeDeck(r = Math.random) {
  let bag = [], n = 0, last = '', prev = new Set(); // prev: the kinds of the card before (never again right away)
  return function next() {
    for (let t = 0; t < 50; t++) {
      if (!bag.length) bag = shuffle(r, TRUE_BAG);
      const nt = bag.pop();
      const tk = shuffle(r, TRUE_KINDS.filter((k) => !prev.has(k))), fk = shuffle(r, FALSE_KINDS.filter((k) => !prev.has(k)));
      let kinds = [...tk.slice(0, nt), ...fk.slice(0, 3 - nt)];
      if (kinds.includes('ADDK') && kinds.includes('SUBK')) continue;
      kinds = shuffle(r, kinds);
      const sig = kinds.slice().sort().join();
      if (sig === last) continue;
      last = sig; prev = new Set(kinds);
      n += 1;
      return { key: `c${n}`, rows: kinds.map((k) => claim(k, r)) };
    }
    n += 1;
    return { key: `c${n}`, rows: ['BETWEEN', 'ZERO', 'HALF'].map((k) => claim(k, r)) };
  };
}

export const TEXT = {
  title: 'נכון או לא נכון על ממוצע',
  intro: 'שלוש טענות על ממוצע. לכל טענה לחצו נכון או לא נכון.',
  label: 'נכון או לא נכון?', // fixed: it is the step name in the answer stats
  yes: 'נכון',
  no: 'לא נכון',
  win: 'כל הכבוד! כל הסימונים נכונים.',
  lesson: 'כדי להראות שטענה לא נכונה, מספיקה דוגמה אחת שבה היא נכשלת.',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
};
export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);
