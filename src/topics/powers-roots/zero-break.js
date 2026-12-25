/* "ה-x שמקלקל" (qtypes pr-3-5-d), tab "תרגול נוסף" of chapter "3. פרמטרי", group "ה. חזקה אפס".
   An expression (x − 3)^0 with a slider for x (−8…8): the live value is 1 everywhere except where the base is
   0 ("לא מוגדר"). Step 1: find that x ("בדיקה"). Step 2: choose why (three reasons, one tap).
   Pure logic, no React. Tests: node --test src/topics/powers-roots/zero-break.test.mjs
   Text convention: math inside Hebrew is [[…]]. No full stop right after a math piece. */

export const XMIN = -8;
export const XMAX = 8;
export const FORMS = ['xm', 'mx', 'tx']; // x − z (x + |z| when z < 0) · z − x · 2x − 2z
const ZS = [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6];

const par = (v) => (v < 0 ? `(${v})` : `${v}`);
const sgn = (c) => (c < 0 ? `+ ${-c}` : `- ${c}`); // "− c" written with the right sign
/** the base as shown, with x (or a number put in for x) */
export function base(form, z, x = 'x') {
  const X = x === 'x' ? 'x' : par(x);
  if (form === 'xm') return `${X} ${sgn(z)}`;
  if (form === 'mx') return `${z} - ${X}`;
  return x === 'x' ? `2x ${sgn(2 * z)}` : `2 · ${X} ${sgn(2 * z)}`;
}
/** the base's value at x (integer) */
export const baseAt = (form, z, x) => (form === 'xm' ? x - z : form === 'mx' ? z - x : 2 * x - 2 * z);
export const expr = (form, z) => `(${base(form, z)})^0`;
/** the live line at x: { s, undef } — "(2 - 3)^0 = (-1)^0 = 1" or "(3 - 3)^0 = 0^0" */
export function live(form, z, x) {
  const v = baseAt(form, z, x);
  const head = `(${base(form, z, x)})^0`;
  if (v === 0) return { s: `${head} = 0^0`, undef: true };
  return { s: `${head} = ${par(v)}^0 = 1`, undef: false };
}

/** three reasons; each in two wordings so no length tells the right one */
export const REASONS = {
  base: ['כי שם הבסיס שווה 0, ו-0 בחזקת 0 אינו מוגדר', 'כי שם הבסיס הוא 0, וחזקה 0 צריכה בסיס שאינו 0'],
  exp: ['כי שם המעריך שווה 0, וחזקה 0 אינה מוגדרת', 'כי רק שם המעריך הוא 0, ולכן אי אפשר לחשב את הביטוי'],
  zero: ['כי שם כל הביטוי שווה 0, ולא 1 כמו תמיד', 'כי שם הביטוי יוצא 0, ואי אפשר לכתוב אותו כמספר'],
};
export const KEYS = ['base', 'exp', 'zero'];

const IDEA = { form: 'xm', z: 3 };
/** a card: { form, z, start, opts: [{ key, text }] } */
export function makeDeck(rand = Math.random, { idea = false } = {}) {
  const pick = (a) => a[Math.floor(rand() * a.length) % a.length];
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)) % (i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  let first = idea;
  let lastZ = null;
  return () => {
    let c;
    if (first) { first = false; c = { ...IDEA }; } else {
      let guard = 0;
      do c = { form: pick(FORMS), z: pick(ZS) }; while (c.z === lastZ && ++guard < 50);
    }
    lastZ = c.z;
    const starts = [];
    for (let x = XMIN; x <= XMAX; x++) if (Math.abs(x - c.z) >= 3) starts.push(x);
    c.start = pick(starts);
    c.opts = shuffle(KEYS).map((key) => ({ key, text: pick(REASONS[key]) }));
    return c;
  };
}

export const TEXT = {
  title: 'שמקלקל',
  intro: 'הזיזו את המחוון כדי לשנות את [[x]], והמחשב יחשב את הביטוי בכל מקום.',
  slider: 'הערך של x',
  undef: 'לא מוגדר',
  label1: 'מצאו את המקום שבו הביטוי לא מוגדר',
  label2: 'למה דווקא שם?',
  ask2: 'למה הביטוי לא מוגדר דווקא במקום הזה?',
  check: 'בדיקה',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
  win: 'כל הכבוד!',
};
export const ask1 = (c) => `לאיזה [[x]] הביטוי [[${expr(c.form, c.z)}]] אינו מוגדר? הזיזו את המחוון ולחצו "בדיקה"`;

/** step 1: the slider at x → { ok, msg } | { msg } */
export function check1(c, x) {
  const L = live(c.form, c.z, x);
  if (L.undef) return { ok: true, msg: `נכון: כש-[[x = ${x}]] הבסיס הוא 0` };
  return { msg: `כאן [[${L.s}]], והביטוי מוגדר. חפשו את המקום שבו הבסיס שווה 0` };
}

/** step 2: the reason tapped → { ok } | { msg } */
export function check2(c, key) {
  if (key === 'base') return { ok: true };
  const z = `[[${live(c.form, c.z, c.z).s}]]`;
  if (key === 'exp') return { msg: `המעריך הוא 0 בכל מקום, ובכל המקומות האחרים הביטוי שווה 1. מה שמשתנה הוא הבסיס: כאן ${z}, ו-0 בחזקת 0 אינו מוגדר` };
  return { msg: `הביטוי אינו שווה 0 באף מקום: בכל המקומות האחרים הוא שווה 1. כאן הבסיס הוא 0, ${z}, ו-0 בחזקת 0 אינו מוגדר` };
}

export function lesson(c) {
  return `החוק [[a^0 = 1]] נכון רק כשהבסיס אינו 0. בביטוי [[${expr(c.form, c.z)}]] הבסיס הוא 0 רק כש-[[x = ${c.z}]], ולכן שם הביטוי אינו מוגדר, ובכל מקום אחר הוא שווה 1`;
}
