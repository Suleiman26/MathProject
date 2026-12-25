/* "ממוצע של שתי כיתות" (qtypes st-2-3-c), tab "תרגול נוסף" of chapter "2. מדדים סטטיסטיים" (unit "ממוצע").
   Two classes: n1 students with mean m1, n2 students with mean m2. Step 1: type the mean of ALL the students
   (n1·m1 + n2·m2) : (n1 + n2), always a whole number. Step 2 (choice): why is it not exactly in the middle?
   Three reasons: "there are more students in class A" / "… in class B" / "the mean of class X is higher" (the
   misconception: X = the class with the higher mean). The bigger class is A or B half the time each, and the bigger
   class has the higher mean half the time, so neither "pick a class" nor "pick the higher mean" wins.
   In 20% of the exercises the classes are the same size: then the mean IS the middle, and step 2 asks why
   (same size / "always the middle of the two means" / "class X has the higher mean").
   Pure logic, no React. Tests: node --test src/topics/statistics/two-class.test.mjs */
import { checkExact, q, eqQ, show } from './exact.js';
import { same as is } from './num-check.js';

const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, a) => a[Math.floor(r() * a.length)];
function shuffle(r, a) {
  const x = a.slice();
  for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
  return x;
}
const N = (v) => `[[${v}]]`;
export const SAME_SHARE = 0.2;
export const TESTS = ['במבחן במתמטיקה', 'במבחן באנגלית', 'במבחן במדעים', 'במבחן בהיסטוריה'];
export const CLASSES = [['ח׳1', 'ח׳2'], ['ז׳3', 'ז׳4'], ['ט׳1', 'ט׳2'], ['ח׳3', 'ח׳4']];

/** one exercise: { key, test, names, n1, m1, n2, m2, all, mid, big: 0 | 1 | -1 (same size), hi: 0 | 1, opts } */
export function make(r = Math.random, key = 'c1') {
  const same = r() < SAME_SHARE;
  const bigHi = r() < 0.5; // the bigger class has the higher mean
  for (let t = 0; t < 20000; t++) {
    const n1 = ri(r, 16, 34), n2 = same ? n1 : ri(r, 16, 34);
    if (!same && Math.abs(n1 - n2) < 6) continue;
    const m1 = ri(r, 60, 92), m2 = ri(r, 60, 92);
    if (Math.abs(m1 - m2) < 6 || Math.abs(m1 - m2) > 24) continue;
    const S = n1 * m1 + n2 * m2;
    if (S % (n1 + n2)) continue;
    const big = same ? -1 : n1 > n2 ? 0 : 1, hi = m1 > m2 ? 0 : 1;
    if (!same && (big === hi) !== bigHi) continue;
    const all = S / (n1 + n2), mid = q(m1 + m2, 2);
    if (!same && eqQ(mid, all)) continue;
    const names = pick(r, CLASSES);
    const opts = same
      ? shuffle(r, [
        { key: 'right', text: 'כי בשתי הכיתות יש אותו מספר תלמידים' },
        { key: 'always', text: 'כי הממוצע של כולם תמיד באמצע בין שני הממוצעים' },
        { key: 'hi', text: `כי בכיתה ${names[hi]} הממוצע גבוה יותר` },
      ])
      : [0, 1].map((c) => ({ key: c === big ? 'right' : 'other', text: `כי בכיתה ${names[c]} יש יותר תלמידים` }))
        .concat([{ key: 'hi', text: `כי בכיתה ${names[hi]} הממוצע גבוה יותר` }]);
    return { key, test: pick(r, TESTS), names, n1, m1, n2, m2, S, all, mid, big, hi, opts: same ? opts : shuffle(r, opts) };
  }
  throw new Error('no exercise');
}
export function makeDeck(r = Math.random) {
  let n = 0, last = null;
  return () => {
    let it;
    for (let t = 0; t < 20; t++) { it = make(r, `c${n + 1}`); if (it.test !== last) break; }
    last = it.test; n += 1;
    return it;
  };
}

export const TEXT = {
  title: 'ממוצע של שתי כיתות',
  label1: 'מה הממוצע של כולם?', // fixed: names the stats rows
  label2: 'למה?',
};
export const story = (it) => `${it.test} נבחנו שתי כיתות:`;
/** the two class tiles: [{ name, n, m }] */
export const tiles = (it) => [{ name: it.names[0], n: it.n1, m: it.m1 }, { name: it.names[1], n: it.n2, m: it.m2 }];
export const ask1 = 'מה הממוצע של כל התלמידים בשתי הכיתות יחד?';
export const ROWS = [{ name: 'ממוצע' }];
/** "כותבים חישוב" (./mean-calc.js): students times mean in each class, divided by all the students */
export const calc = (it) => {
  const { n1, n2, m1, m2, names } = it;
  return {
    what: 'הממוצע של כולם', sets: [[n1 * m1, n2 * m2]], list: false, n: n1 + n2, count: 'מחלקים במספר כל התלמידים. כמה תלמידים יש בשתי הכיתות יחד?',
    sum: (v) => (is(v, m1 + m2) ? 'כל ממוצע מייצג כיתה שלמה: כופלים אותו במספר התלמידים בכיתה, ורק אז מחברים'
      : is(v, n1 * m1) ? `זה סכום הציונים בכיתה ${names[0]} בלבד. מוסיפים גם את כיתה ${names[1]}`
        : is(v, n2 * m2) ? `זה סכום הציונים בכיתה ${names[1]} בלבד. מוסיפים גם את כיתה ${names[0]}`
          : is(v, n1 * m2 + n2 * m1) ? 'החלפתם בין הכיתות: כופלים כל ממוצע במספר התלמידים של אותה כיתה'
            : is(v, n1 + n2) ? 'זה מספר התלמידים. הסכום הוא סכום הציונים: בכל כיתה מספר התלמידים כפול הממוצע'
              : 'סכום הציונים בכל כיתה הוא מספר התלמידים כפול הממוצע. מחברים את שתי הכיתות'),
    by: (d) => (is(d, 2) ? 'מחלקים במספר כל התלמידים, ולא במספר הכיתות' : is(d, n1) || is(d, n2) ? 'חילקתם במספר התלמידים של כיתה אחת. מחלקים במספר התלמידים בשתי הכיתות יחד' : null),
  };
};

/** step 1: the message for a wrong mean v ({ n, d }) */
export function msgFor(it, v) {
  const { n1, n2, m1, m2, S } = it;
  if (eqQ(v, it.mid) && it.big >= 0) return `${N(show(it.mid))} הוא בדיוק האמצע בין ${N(m1)} ל-${N(m2)}. אבל בכיתות יש מספר שונה של תלמידים, ולכל תלמיד אותו משקל. מחשבים את סכום כל הציונים.`;
  if (eqQ(v, S)) return `זה סכום כל הציונים. מחלקים אותו במספר כל התלמידים, ${N(n1 + n2)}`;
  if (eqQ(v, q(S, 2))) return `מחלקים במספר התלמידים, ${N(n1 + n2)}, ולא ב-${N(2)}`;
  if (eqQ(v, q(m1 + m2, n1 + n2))) return `קודם מוצאים את סכום הציונים בכל כיתה: מספר התלמידים כפול הממוצע.`;
  const lo = Math.min(m1, m2), hi = Math.max(m1, m2);
  if (v.n <= lo * v.d || v.n >= hi * v.d) return `הממוצע של כולם חייב להיות בין ${N(lo)} ל-${N(hi)}. חשבו שוב.`;
  return `סכום הציונים בכל כיתה: מספר התלמידים כפול הממוצע. מחברים את שני הסכומים ומחלקים ב-${N(n1 + n2)}`;
}
export const check = (it, vals) => checkExact([it.all], vals, (i, v) => msgFor(it, v), ['הממוצע']);
const eq = (s) => N(s.replace(/ /g, ' '));
export const solvedLines = (it) => [
  `סכום הציונים: ${eq(`${it.n1} · ${it.m1} + ${it.n2} · ${it.m2} = ${it.S}`)}`,
  `הממוצע של כולם: ${eq(`${it.S} : ${it.n1 + it.n2} = ${it.all}`)}`,
];
export const ask2 = (it) => (it.big < 0
  ? `הממוצע של כולם, ${N(it.all)}, הוא בדיוק באמצע בין ${N(it.m1)} ל-${N(it.m2)}. למה?`
  : `הממוצע של כולם הוא ${N(it.all)}, ולא בדיוק האמצע ${N(show(it.mid))}. למה?`);
export const why2 = (it) => (it.big < 0
  ? 'לשתי הכיתות אותו משקל, כי יש בהן אותו מספר תלמידים.'
  : `כיתה ${it.names[it.big]} גדולה יותר: יש בה ${N(Math.max(it.n1, it.n2))} תלמידים, ולכן הממוצע של כולם קרוב יותר לממוצע שלה, ${N(it.big ? it.m2 : it.m1)}`);
export function wrong2(it, said) {
  if (it.big < 0) return said === 'always' ? `לא תמיד. כשבכיתה אחת יש יותר תלמידים, הממוצע של כולם קרוב יותר לממוצע שלה. כאן בשתיהן ${N(it.n1)} תלמידים.` : `הממוצע הגבוה לא מושך אליו. כאן בשתי הכיתות ${N(it.n1)} תלמידים, ולכן לשתיהן אותו משקל.`;
  if (said === 'hi') return `ממוצע גבוה לא מושך אליו. מה שמושך הוא מספר התלמידים: בכיתה ${it.names[it.big]} יש ${N(Math.max(it.n1, it.n2))} תלמידים ובכיתה ${it.names[1 - it.big]} רק ${N(Math.min(it.n1, it.n2))}`;
  return `בדקו שוב: בכיתה ${it.names[it.big]} יש ${N(Math.max(it.n1, it.n2))} תלמידים ובכיתה ${it.names[1 - it.big]} ${N(Math.min(it.n1, it.n2))}`;
}
export const lesson = (it) => (it && it.big < 0
  ? 'כשבשתי הקבוצות אותו מספר תלמידים, הממוצע של כולם בדיוק באמצע. כשאחת גדולה יותר, היא מושכת אותו אליה.'
  : 'ממוצע של שתי קבוצות הוא לא האמצע בין הממוצעים: הקבוצה הגדולה יותר מושכת אותו אליה.');
