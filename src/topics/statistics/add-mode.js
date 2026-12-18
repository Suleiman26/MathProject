/* "כמה צריך להוסיף?" (qtypes st-2-2-b), tab "תרגול נוסף" of chapter "2. מדדים סטטיסטיים" (unit "שכיח").
   A list (shown unsorted) with ONE clear mode M (a times). Step 1: how many times AT LEAST must T be added so T is
   the ONLY mode? T is already there b times (b = 0 … a − 2), so the answer is a − b + 1 (a − b gives two modes).
   Step 2 (choice): "and if T is added exactly k times, what is the mode?" — M alone / T alone / two modes M and T;
   k is drawn so each of the three answers is right a third of the time (k = ans − 2 / ans − 1 / ans or ans + 1).
   Data: 7–10 values from 1–9; every other value at most twice and fewer than a times; the list is never sorted.
   Pure logic, no React. Tests: node --test src/topics/statistics/add-mode.test.mjs */
import { checkExact } from './exact.js';

const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, a) => a[Math.floor(r() * a.length)];
function shuffle(r, a) {
  const x = a.slice();
  for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
  return x;
}
const N = (v) => `[[${v}]]`;
const times = (k) => (k === 1 ? 'פעם אחת' : k === 2 ? 'פעמיים' : `${N(k)} פעמים`);

export const STORIES = [
  'מספר האחים והאחיות של תלמידים בכיתה:',
  'כמה ספרים קראו תלמידים בחופש:',
  'מספר השערים שהבקיעה קבוצה בכל משחק:',
  'ציונים בבוחן קצר (מ-[[1]] עד [[9]]):',
  'כמה פעמים בשבוע ילדים רוכבים על אופניים:',
];

/** the count of each value: Map value → count */
export const counts = (xs) => xs.reduce((m, v) => m.set(v, (m.get(v) || 0) + 1), new Map());
/** the modes of a list, small to big */
export function modes(xs) {
  const c = counts(xs), top = Math.max(...c.values());
  return [...c.keys()].filter((v) => c.get(v) === top).sort((a, b) => a - b);
}

/** one exercise: { key, story, list, M, T, a, b, ans, k, outcome: 'M' | 'T' | 'both' } */
export function make(r = Math.random, key = 'm1') {
  for (let t = 0; t < 2000; t++) {
    const a = ri(r, 3, 5), b = ri(r, 0, a - 2);
    const [M, T, ...rest] = shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const L = ri(r, 7, 10), list = [...Array(a).fill(M), ...Array(b).fill(T)];
    for (const o of rest) {
      if (list.length >= L) break;
      const c = Math.min(ri(r, 1, 2), a - 1, L - list.length);
      for (let i = 0; i < c; i++) list.push(o);
    }
    if (list.length !== L) continue;
    const shown = shuffle(r, list);
    if (shown.every((v, i) => i === 0 || shown[i - 1] <= v)) continue;
    const ans = a - b + 1;
    const o = pick(r, ['M', 'both', 'T']);
    const k = o === 'M' ? ans - 2 : o === 'both' ? ans - 1 : ans + (r() < 0.5 ? 1 : 2); // T: always MORE than the least, so step 2 really asks about another number
    return { key, story: pick(r, STORIES), list: shown, M, T, a, b, ans, k, outcome: o };
  }
  throw new Error('no exercise');
}
export function makeDeck(r = Math.random) {
  let n = 0, last = null;
  return () => {
    let it;
    for (let t = 0; t < 20; t++) { it = make(r, `m${n + 1}`); if (`${it.M}${it.T}` !== last) break; }
    last = `${it.M}${it.T}`; n += 1;
    return it;
  };
}

export const TEXT = {
  title: 'כמה צריך להוסיף?',
  label1: 'כמה פעמים לפחות?', // fixed: names the stats rows
  label2: 'ואם מוסיפים מספר אחר של פעמים?',
};
export const ask = (it) => `כמה פעמים לפחות צריך להוסיף לרשימה את המספר ${N(it.T)} כדי ש-${N(it.T)} יהיה השכיח היחיד?`;
export const ROWS = [{ name: 'מוסיפים', unit: 'פעמים' }];

/** the message for a wrong number of times v ({ n, d }) */
export function msgFor(it, v) {
  const { M, T, a, b, ans } = it;
  const x = v.d === 1 ? v.n : null;
  const has = b ? `${N(T)} כבר מופיע ${times(b)}` : `${N(T)} עוד לא מופיע ברשימה`;
  if (x === ans - 1) return `אחרי ${times(x)} ${N(T)} יופיע ${times(a)}, בדיוק כמו ${N(M)}. אז יש שני שכיחים, ${N(M)} ו-${N(T)}. צריך עוד פעם אחת.`;
  if (b && x === a + 1) return `לא מתחילים מאפס: ${has}. כמה פעמים חסרות לו כדי לעבור את ${N(M)}?`;
  if (x === a && b) return `לא מתחילים מאפס: ${has}. ספרו כמה פעמים מופיע ${N(M)}, ו-${N(T)} צריך להופיע יותר.`;
  if (x !== null && x > ans) return `גם כך ${N(T)} יהיה השכיח היחיד, אבל אפשר פחות. ${has}, ו-${N(M)} מופיע ${times(a)}.`;
  if (x === 0 && !b) return `לא מספיק. ${N(M)} מופיע ${times(a)}, ו-${N(T)} עדיין לא יופיע בכלל. ספרו שוב.`;
  if (x !== null && x >= 0 && x < ans - 1) return `לא מספיק. ${N(M)} מופיע ${times(a)}, ו-${N(T)} יופיע רק ${times(b + x)}. ספרו שוב.`;
  return `ספרו כמה פעמים מופיע כל מספר. השכיח היחיד מופיע יותר פעמים מכל מספר אחר.`;
}
export const check = (it, vals) => checkExact([it.ans], vals, (i, v) => msgFor(it, v), ['מספר הפעמים']);
export const solvedLine = (it) => `${N(it.M)} מופיע ${times(it.a)}, ו-${N(it.T)} ${it.b ? `מופיע ${times(it.b)}` : 'לא מופיע'}. אחרי ${times(it.ans)} ${N(it.T)} יופיע ${times(it.a + 1)}, יותר מ-${N(it.M)}.`;

export const ask2 = (it) => `ואם מוסיפים את ${N(it.T)} בדיוק ${times(it.k)}, מה יהיה השכיח?`;
export const opts2 = (it) => [
  { key: 'M', text: `רק ${N(it.M)}` },
  { key: 'T', text: `רק ${N(it.T)}` },
  { key: 'both', text: `שני שכיחים: ${N(it.M)} ו-${N(it.T)}` },
];
const after = (it) => `אחרי ${times(it.k)}: ${N(it.T)} מופיע ${times(it.b + it.k)}, ו-${N(it.M)} מופיע ${times(it.a)}.`;
export const why2 = (it) => after(it);
export const wrong2 = (it) => `${after(it)} ${it.outcome === 'M' ? `${N(it.M)} עדיין מופיע יותר.` : it.outcome === 'both' ? 'הם מופיעים אותו מספר פעמים, ולכן שניהם שכיחים.' : `${N(it.T)} מופיע יותר.`}`;
export const lesson = () => 'השכיח נקבע רק לפי ספירה. כששני מספרים מופיעים אותו מספר פעמים, הכי הרבה, יש שני שכיחים.';
