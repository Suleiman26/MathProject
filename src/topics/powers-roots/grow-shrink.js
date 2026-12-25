/* "ככל ש-x גדל" (qtypes pr-3-6-e), tab "תרגול נוסף" of chapter "3. פרמטרי", group "ו. חזקה שלילית".
   A slider moves x over 1…10 and a column shows x^{-k} live. Step 1 (slider held): what happens to the value
   when x grows from 1 to 10 (or shrinks from 10 to 1)? Step 2: bring the value to a target decimal.
   Pure logic, no React. Exact: targets are 1/x^k written as a finite decimal (BigInt).
   Tests: node --test src/topics/powers-roots/grow-shrink.test.mjs
   Text convention: math inside Hebrew is [[…]]. No full stop right after a math piece. */

export const XMIN = 1;
export const XMAX = 10;
export const TARGETS = { 1: [2, 4, 5, 8, 10], 2: [2, 4, 5, 10], 3: [2, 5, 10] };
const B = BigInt;

/** 1/x^k as an exact finite decimal string ("0.04"), or null when it does not end */
export function dec(x, k) {
  const d = B(x) ** B(k);
  for (let p = 0; p <= 12; p++) {
    const t = 10n ** B(p);
    if (t % d === 0n) { const n = (t / d).toString().padStart(p, '0'); return p === 0 ? n : `0.${n}`; }
  }
  return null;
}
export const pw = (x, k) => `${x}^{-${k}}`;
export const frac = (x, k) => `{1|${x}^${k}}`;
export const val = (x, k) => 1 / x ** k; // drawing only
/** x^k with exponent 1 left out */
const xk = (k) => (k === 1 ? 'x' : `x^${k}`);

/** the four answers of step 1 (shown shuffled) */
export const OPTS = {
  near0: 'הערך קטן ומתקרב ל-0, אבל לא מגיע אליו',
  up1: 'הערך גדל, עד שהוא מגיע ל-1',
  hit0: 'הערך קטן, עד שהוא מגיע ל-0',
  neg: 'הערך יורד מתחת ל-0 ונעשה שלילי',
};
export const OPT_KEYS = Object.keys(OPTS);

const IDEA = { k: 2, x: 5, dir: 'grow' };
/** a card: { k, x, dir, start, opts: [key] } */
export function makeDeck(rand = Math.random, { idea = false } = {}) {
  const pick = (a) => a[Math.floor(rand() * a.length) % a.length];
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)) % (i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  let first = idea;
  const seen = [];
  return () => {
    let c;
    if (first) { first = false; c = { ...IDEA }; } else {
      let guard = 0;
      do { const k = pick([1, 2, 3]); c = { k, x: pick(TARGETS[k]), dir: pick(['grow', 'shrink']) }; }
      while (seen.some((s) => s.k === c.k && s.x === c.x) && ++guard < 100);
    }
    seen.push(c); if (seen.length > 6) seen.shift();
    c.start = c.dir === 'grow' ? XMIN : XMAX;
    c.opts = shuffle(OPT_KEYS);
    return c;
  };
}

export const TEXT = {
  title: 'גדל',
  intro: 'המחוון משנה את [[x]], והעמודה מראה את הערך של הביטוי. הגובה המלא של העמודה הוא 1.',
  slider: 'הערך של x',
  label1: 'מה יקרה לערך?',
  label2: 'הביאו את הערך למטרה',
  lock: 'בחרו תשובה, ואז אפשר להזיז את המחוון',
  check: 'בדיקה',
  show: 'הצגת התשובה',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
  win: 'כל הכבוד!',
  target: 'המטרה',
};
export const ask1 = (c) => (c.dir === 'grow'
  ? `מה יקרה לערך של [[x^{-${c.k}}]] כש-[[x]] יגדל מ-1 עד 10?`
  : `מה יקרה לערך של [[x^{-${c.k}}]] כש-[[x]] יקטן מ-10 עד 1?`);
export const ask2 = (c) => `הזיזו את המחוון כך שהערך של [[x^{-${c.k}}]] יהיה [[${dec(c.x, c.k)}]], ולחצו "בדיקה"`;
export const right1 = (c) => (c.dir === 'grow' ? 'near0' : 'up1');

/** step 1: the answer tapped → { ok } | { msg } */
export function check1(c, key) {
  if (key === right1(c)) return { ok: true };
  const k = c.k;
  const F = `{1|${xk(k)}}`;
  if (key === 'neg') return { msg: `[[x^{-${k}} = ${F}]] הוא 1 חלקי מספר חיובי, ולכן הוא אף פעם לא שלילי` };
  if (c.dir === 'grow') {
    if (key === 'up1') return { msg: `כש-[[x]] גדל, גם [[${xk(k)}]] גדל, ולכן השבר [[${F}]] קטן. כש-[[x = 1]] הוא כבר שווה 1, וממנו הוא רק יורד` };
    return { msg: `הערך קטן, אבל לא מגיע ל-0: [[${F}]] הוא 1 חלקי מספר חיובי, ולכן הוא תמיד גדול מ-0` };
  }
  if (key === 'near0') return { msg: `כש-[[x]] קטן, גם [[${xk(k)}]] קטן, ולכן השבר [[${F}]] גדל, עד 1 כש-[[x = 1]]` };
  return { msg: `כש-[[x]] קטן, השבר [[${F}]] דווקא גדל: המכנה קטן, ולכן השבר גדל` };
}

/** step 2: the slider at x → { ok, msg } | { msg } */
export function check2(c, x) {
  const T = dec(c.x, c.k);
  if (x === c.x) return { ok: true };
  const here = `[[${pw(x, c.k)} = ${x === 1 ? '1' : `{1|${B(x) ** B(c.k)}}`}]]`;
  if (x < c.x) return { msg: `${here} גדול מ-[[${T}]], ולכן צריך [[x]] גדול יותר` };
  return { msg: `${here} קטן מ-[[${T}]], ולכן צריך [[x]] קטן יותר` };
}

export function lesson(c) {
  const k = c.k;
  return `כש-[[x]] חיובי, ככל שהוא גדל, [[x^{-${k}} = {1|${xk(k)}}]] קטן ומתקרב ל-0, אבל אף פעם לא מגיע אליו. ` +
    `המטרה: [[${pw(c.x, k)} = {1|${B(c.x) ** B(k)}}]], כלומר [[${dec(c.x, k)}]]`;
}
