/* "שכיח מדיאגרמת נקודות" (qtypes st-2-2-g), tab "תרגול נוסף" of chapter "2. מדדים סטטיסטיים" (unit "שכיח").
   A dot plot: one column of dots over every value of a number line (each dot = one data value). Step 1: type the
   mode. Step 2: a counting question (more than / at least / less than / at most k). n = 12–20; the mode is the ONE
   tallest column (at least one dot taller than any other) and stands anywhere on the axis; k is strictly inside the
   axis and has at least one dot (so counting k by mistake gives another number). Pure logic, no React.
   Tests: node --test src/topics/statistics/dot-mode.test.mjs */

const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, a) => a[Math.floor(r() * a.length)];
const N = (v) => `[[${v}]]`;

export const STORIES = [
  {
    key: 'goals', lo: 0, hi: 5, kMin: 2, word: 'משחקים', axis: 'שערים במשחק',
    story: 'מספר השערים שהקבוצה הבקיעה בכל משחק העונה. כל נקודה היא משחק אחד.',
    q: {
      more: (k) => `בכמה משחקים הובקעו יותר מ-${N(k)} שערים?`, atleast: (k) => `בכמה משחקים הובקעו ${N(k)} שערים או יותר?`,
      less: (k) => `בכמה משחקים הובקעו פחות מ-${N(k)} שערים?`, atmost: (k) => `בכמה משחקים הובקעו ${N(k)} שערים או פחות?`,
    },
  },
  {
    key: 'sib', lo: 0, hi: 5, kMin: 2, word: 'תלמידים', axis: 'אחים ואחיות',
    story: 'כמה אחים ואחיות יש לכל תלמיד בכיתה. כל נקודה היא תלמיד אחד.',
    q: {
      more: (k) => `לכמה תלמידים יש יותר מ-${N(k)} אחים ואחיות?`, atleast: (k) => `לכמה תלמידים יש ${N(k)} אחים ואחיות או יותר?`,
      less: (k) => `לכמה תלמידים יש פחות מ-${N(k)} אחים ואחיות?`, atmost: (k) => `לכמה תלמידים יש ${N(k)} אחים ואחיות או פחות?`,
    },
  },
  {
    key: 'books', lo: 1, hi: 7, kMin: 2, word: 'תלמידים', axis: 'ספרים',
    story: 'כמה ספרים קרא כל תלמיד בחופש הגדול. כל נקודה היא תלמיד אחד.',
    q: {
      more: (k) => `כמה תלמידים קראו יותר מ-${N(k)} ספרים?`, atleast: (k) => `כמה תלמידים קראו ${N(k)} ספרים או יותר?`,
      less: (k) => `כמה תלמידים קראו פחות מ-${N(k)} ספרים?`, atmost: (k) => `כמה תלמידים קראו ${N(k)} ספרים או פחות?`,
    },
  },
  {
    key: 'grade', lo: 5, hi: 10, kMin: 6, word: 'תלמידים', axis: 'ציון',
    story: 'הציונים של תלמידי הכיתה בבוחן קצר. כל נקודה היא תלמיד אחד.',
    q: {
      more: (k) => `כמה תלמידים קיבלו ציון גבוה מ-${N(k)} בבוחן?`, atleast: (k) => `כמה תלמידים קיבלו ציון ${N(k)} או יותר בבוחן?`,
      less: (k) => `כמה תלמידים קיבלו ציון נמוך מ-${N(k)} בבוחן?`, atmost: (k) => `כמה תלמידים קיבלו ציון ${N(k)} או פחות בבוחן?`,
    },
  },
];
export const KINDS = ['more', 'atleast', 'less', 'atmost'];
/** how many data with value v satisfy the question (kind, k) */
export const inside = (kind, v, k) => (kind === 'more' ? v > k : kind === 'atleast' ? v >= k : kind === 'less' ? v < k : v <= k);
export const countOf = (vals, f, kind, k) => vals.reduce((s, v, i) => s + (inside(kind, v, k) ? f[i] : 0), 0);

/** one exercise: { key, st (story), vals, f (dots per value), n, mode, m (its dots), kind, k, ans } */
export function make(r = Math.random, key = 'x1') {
  const st = pick(r, STORIES);
  const vals = []; for (let v = st.lo; v <= st.hi; v++) vals.push(v);
  const L = vals.length;
  for (let t = 0; t < 5000; t++) {
    const mi = ri(r, 0, L - 1);
    const m = ri(r, 4, 7);
    const f = vals.map((_, i) => (i === mi ? m : ri(r, 0, m - 1)));
    const n = f.reduce((a, b) => a + b, 0);
    if (n < 12 || n > 20) continue;
    if (f.filter((x) => x === 0).length > 2) continue;
    if (Math.max(...f.filter((_, i) => i !== mi)) >= m) continue;
    const mode = vals[mi];
    if (mode === m && r() < 0.75) continue; // the dot count rarely equals the value (it is the trap of step 1)
    const kind = pick(r, KINDS);
    const ks = vals.filter((v, i) => v > st.lo && v < st.hi && v >= st.kMin && f[i] > 0);
    if (!ks.length) continue;
    const k = pick(r, ks);
    const ans = countOf(vals, f, kind, k);
    if (ans === 0 || ans === n) continue;
    return { key, st, vals, f, n, mode, mi, m, kind, k, ans };
  }
  throw new Error('no exercise');
}
export function makeDeck(r = Math.random) {
  let n = 0, last = null;
  return () => {
    let it;
    for (let t = 0; t < 20; t++) { it = make(r, `x${n + 1}`); if (it.st.key !== last) break; }
    last = it.st.key; n += 1;
    return it;
  };
}

export const TEXT = { title: 'שכיח מדיאגרמת נקודות', label1: 'מה השכיח?', label2: 'סופרים נקודות' };
export const ROWS1 = [{ name: 'השכיח' }];
export const rows2 = (it) => [{ name: `מספר ה${it.st.word}` }];
export const question = (it) => it.st.q[it.kind](it.k);
const fOf = (it, v) => it.f[it.vals.indexOf(v)];

/** step 1: the message for a wrong mode v */
export function msg1(it, v) {
  if (v === it.m) return `${N(v)} הוא מספר הנקודות בעמודה הגבוהה. השכיח הוא הערך שעל הציר, מתחת לעמודה הזאת.`;
  if (it.vals.includes(v)) {
    const a = fOf(it, v);
    return `${a === 0 ? `מעל ${N(v)} אין נקודות` : a === 1 ? `מעל ${N(v)} יש נקודה אחת` : `מעל ${N(v)} יש ${N(a)} נקודות`}, ויש עמודה גבוהה יותר.`;
  }
  return 'השכיח הוא אחד הערכים שעל הציר: הערך שמעליו הכי הרבה נקודות.';
}
const SWAP = { more: 'atleast', atleast: 'more', less: 'atmost', atmost: 'less' };
const OTHER = { more: 'atmost', atleast: 'less', less: 'atleast', atmost: 'more' };
/** step 2: the message for a wrong count v */
export function msg2(it, v) {
  const { kind, k, n } = it;
  const w = it.st.word;
  if (v === n) return `${N(n)} הוא מספר כל הנקודות בדיאגרמה. השאלה שואלת רק על חלק מה${w}.`;
  if (v === countOf(it.vals, it.f, SWAP[kind], k)) {
    if (kind === 'more') return `יותר מ-${N(k)} לא כולל את ${N(k)} עצמו: את הנקודות בעמודה של ${N(k)} לא סופרים.`;
    if (kind === 'less') return `פחות מ-${N(k)} לא כולל את ${N(k)} עצמו: את הנקודות בעמודה של ${N(k)} לא סופרים.`;
    return `${kind === 'atleast' ? `${N(k)} או יותר` : `${N(k)} או פחות`} כולל גם את ${N(k)} עצמו: סופרים גם את הנקודות בעמודה של ${N(k)}`;
  }
  if (v === countOf(it.vals, it.f, OTHER[kind], k)) return `ספרתם את הצד השני של הציר. השאלה שואלת על ה${w} ${{ more: `שמימין ל-${N(k)}`, less: `שמשמאל ל-${N(k)}`, atleast: `מ-${N(k)} וימינה`, atmost: `מ-${N(k)} ושמאלה` }[kind]} בציר.`;
  if (v === fOf(it, k)) return `זה מספר הנקודות בעמודה של ${N(k)} בלבד. השאלה שואלת על כמה עמודות יחד.`;
  return `ספרו את הנקודות בכל העמודות המתאימות, וחברו אותן.`;
}
export function readWhole(s) {
  const t = String(s || '').trim().replace(/[−–]/g, '-');
  if (!t) return { blank: true };
  return /^-?\d{1,3}$/.test(t) ? { v: Number(t) } : { bad: true };
}
const checkOne = (answer, vals, msg, name) => {
  const x = readWhole(vals[0]);
  if (x.blank) return { empty: true };
  if (x.bad) return { missing: [0], note: `בתיבה של ${name} כתבו מספר שלם בלבד.` };
  return x.v === answer ? { ok: [true], msgs: [] } : { ok: [false], msgs: [msg(x.v)] };
};
export const check1 = (it, vals) => checkOne(it.mode, vals, (v) => msg1(it, v), 'השכיח');
export const check2 = (it, vals) => checkOne(it.ans, vals, (v) => msg2(it, v), `מספר ה${it.st.word}`);
export const solved1 = (it) => `השכיח הוא ${N(it.mode)}: מעליו ${N(it.m)} נקודות, יותר מכל ערך אחר.`;
export function solved2(it) {
  const parts = it.vals.map((v, i) => (inside(it.kind, v, it.k) && it.f[i] > 0 ? it.f[i] : null)).filter((x) => x !== null);
  return parts.length > 1 ? `${N(`${parts.join(' + ')} = ${it.ans}`.replace(/ /g, ' '))} ${it.st.word}` : `${N(it.ans)} ${it.st.word}`;
}
export const lesson = 'בדיאגרמת נקודות כל נקודה היא נתון אחד. השכיח הוא הערך שמעליו העמודה הגבוהה ביותר.';
