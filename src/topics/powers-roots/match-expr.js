/* "התאמת ביטויים" (qtypes pr-3-7-d), tab "תרגול נוסף" of chapter "3. פרמטרי", group "ז. ביטוי מעורב".
   Five expressions and five results that look alike; every expression goes to the result it equals (one each).
   Each expression is of a different kind, so the laws compete (add / multiply / subtract exponents, a power of a
   product, a negative exponent, a letter that cancels). Pure logic, no React.
   Tests: node --test src/topics/powers-roots/match-expr.test.mjs
   Text convention: math inside Hebrew is [[…]] (M syntax: x^{-2}, ·, ÷). No full stop right after math. */

export const PAIRS = [['x', 'y'], ['a', 'b'], ['m', 'n'], ['p', 'q']];
const ri = (rand, lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));

/** v to the power e, M syntax (1 → v, negative in braces) */
export const pw = (v, e) => (e === 1 ? v : e < 0 ? `${v}^{${e}}` : `${v}^${e}`);
/** the monomial vᵃwᵇ (b = 0: one letter) */
export const mono = (v, w, a, b) => `${pw(v, a)}${b ? pw(w, b) : ''}`;

/* each kind: the shown expression, its result exponents {a, b}, the classic slip {a, b} and the reason key */
const KINDS = {
  PP(r, v) {
    let p, q; do { p = ri(r, 2, 4); q = ri(r, 2, 4); } while (p + q === p * q);
    return { expr: `(${pw(v, p)})^${q}`, a: p * q, b: 0, slip: { a: p + q, b: 0 }, why: 'PP' };
  },
  MS(r, v) {
    let p, q; do { p = ri(r, 2, 7); q = ri(r, 2, 7); } while (p === q || p + q === p * q);
    return { expr: `${pw(v, p)} · ${pw(v, q)}`, a: p + q, b: 0, slip: { a: p * q, b: 0 }, why: 'MS' };
  },
  DV(r, v) {
    const q = ri(r, 2, 5);
    if (r() < 0.5) { const m = ri(r, 2, 4); return { expr: `${pw(v, q * m)} ÷ ${pw(v, q)}`, a: q * m - q, b: 0, slip: { a: m, b: 0 }, why: 'DVd' }; }
    const p = q + ri(r, 2, 9);
    return { expr: `${pw(v, p)} ÷ ${pw(v, q)}`, a: p - q, b: 0, slip: { a: p + q, b: 0 }, why: 'DVa' };
  },
  NG(r, v) {
    const p = ri(r, 2, 5), q = p + ri(r, 2, 9);
    return { expr: `${pw(v, -p)} · ${pw(v, q)}`, a: q - p, b: 0, slip: { a: q + p, b: 0 }, why: 'NG', p };
  },
  DP(r, v) {
    let p, q, s; do { p = ri(r, 2, 6); q = ri(r, 2, 6); s = ri(r, 2, 5); } while (p + q - s < 2);
    return { expr: `${pw(v, p)} · ${pw(v, q)} ÷ ${pw(v, s)}`, a: p + q - s, b: 0, slip: { a: p + q + s, b: 0 }, why: 'DP' };
  },
  CW(r, v, w) {
    const p = ri(r, 2, 6), s = ri(r, 2, 5), q = ri(r, 2, 4);
    return { expr: `${mono(v, w, p, q)} · ${mono(v, w, s, -q)}`, a: p + s, b: 0, slip: { a: p + s, b: q }, why: 'CW', q };
  },
  PD(r, v, w) {
    const p = ri(r, 2, 4), q = ri(r, 2, 4);
    return { expr: `(${pw(v, p)}${w})^${q}`, a: p * q, b: q, slip: { a: p + q, b: q }, why: 'PD', p, q: 1 };
  },
  PD2(r, v, w) {
    const p = ri(r, 2, 3), s = ri(r, 2, 3), q = ri(r, 2, 3);
    return { expr: `(${mono(v, w, p, s)})^${q}`, a: p * q, b: s * q, slip: { a: p + q, b: s + q }, why: 'PD', p, q: s };
  },
  WM(r, v, w) {
    const p = ri(r, 2, 6), q = ri(r, 2, 5), s = ri(r, 2, 6);
    return { expr: `${mono(v, w, p, q)} · ${pw(v, s)}`, a: p + s, b: q, slip: { a: p * s, b: q }, why: 'WM', q };
  },
  WD(r, v, w) {
    const s = ri(r, 2, 5), p = s + ri(r, 2, 9), q = ri(r, 2, 5);
    const slip = p % s === 0 ? { a: p / s, b: q } : { a: p + s, b: q };
    return { expr: `${mono(v, w, p, q)} ÷ ${pw(v, s)}`, a: p - s, b: q, slip, why: 'WD', q, sd: p % s === 0 };
  },
};
export const ONE = ['PP', 'MS', 'DV', 'NG', 'DP'];
export const TWO = ['PD', 'PD2', 'WM', 'WD'];

function pickK(rand, pool, k) {
  const a = pool.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, k);
}
const key = (x) => `${x.a},${x.b}`;

/** the card rules: results different, the one-letter ones close (spread ≤ 4), the two-letter ones alike, ≥ 2 traps */
export function fits(items) {
  const keys = items.map(key);
  if (new Set(keys).size !== keys.length) return false;
  const ones = items.filter((x) => !x.b), twos = items.filter((x) => x.b);
  if (ones.some((x) => x.a < 2 || x.a > 12) || twos.some((x) => x.a < 2 || x.a > 12 || x.b < 2 || x.b > 9)) return false;
  const lo = Math.min(...ones.map((x) => x.a)), hi = Math.max(...ones.map((x) => x.a));
  if (hi - lo > 4) return false;
  if (twos.some((x) => x.a < lo - 2 || x.a > hi + 2)) return false;
  if (twos.length === 2 && twos[0].a !== twos[1].a && twos[0].b !== twos[1].b) return false;
  const traps = items.filter((x) => x.slip && key(x.slip) !== key(x) && keys.includes(key(x.slip))).length;
  return traps >= 2;
}

/** a card: { v, w, rows: [{ a, b, s }], items: [{ expr, row, kind, why, … }] } (items in pile order) */
export function makeCard(rand = Math.random) {
  for (let t = 0; t < 50000; t++) {
    const two = rand() < 0.5 ? 1 : 2;
    const [v, w] = PAIRS[Math.floor(rand() * PAIRS.length) % PAIRS.length];
    const kinds = [...pickK(rand, TWO, two), 'CW', ...pickK(rand, ONE, 4 - two)];
    const items = kinds.map((k) => ({ kind: k, ...KINDS[k](rand, v, w) }));
    if (!fits(items)) continue;
    const rows = items.map((x) => ({ a: x.a, b: x.b }))
      .sort((p, q) => (!!p.b - !!q.b) || p.a - q.a || p.b - q.b)
      .map((x) => ({ ...x, s: mono(v, w, x.a, x.b) }));
    const pile = pickK(rand, items, items.length).map((x) => ({ ...x, row: rows.findIndex((y) => y.a === x.a && y.b === x.b) }));
    return { v, w, rows, items: pile };
  }
  throw new Error('no card');
}

export function makeDeck(rand = Math.random) {
  const seen = [];
  return () => {
    let c, g = 0;
    do c = makeCard(rand); while (seen.includes(c.items.map((x) => x.expr).sort().join('|')) && ++g < 50);
    seen.push(c.items.map((x) => x.expr).sort().join('|')); while (seen.length > 10) seen.shift();
    return c;
  };
}

/** the reason line for one expression (why = its kind); slip = the chosen result is the classic slip */
function reason(card, it, slip) {
  const { v, w } = card;
  switch (it.why) {
    case 'PP': return slip ? 'בחזקה של חזקה כופלים את המעריכים, ולא מחברים אותם.' : 'בחזקה של חזקה כופלים את המעריכים.';
    case 'MS': return slip ? 'בכפל חזקות עם אותו בסיס מחברים את המעריכים, ולא כופלים אותם.' : 'בכפל חזקות עם אותו בסיס מחברים את המעריכים.';
    case 'DVd': return slip ? 'בחילוק חזקות עם אותו בסיס מחסרים את המעריכים, ולא מחלקים אותם.' : 'בחילוק חזקות עם אותו בסיס מחסרים את המעריכים.';
    case 'DVa': return slip ? 'בחילוק חזקות עם אותו בסיס מחסרים את המעריכים, ולא מחברים אותם.' : 'בחילוק חזקות עם אותו בסיס מחסרים את המעריכים.';
    case 'NG': return `מחברים את המעריכים, ושימו לב שהמעריך של [[${pw(v, -it.p)}]] שלילי.`;
    case 'DP': return slip ? 'את המעריך של החזקה שמחלקים בה מחסרים, ולא מחברים.' : 'בכפל מחברים את המעריכים, ובחילוק מחסרים אותם.';
    case 'CW': return `החזקות של [[${w}]] מתבטלות, כי [[${pw(w, it.q)} · ${pw(w, -it.q)} = 1]], ואת המעריכים של [[${v}]] מחברים.`;
    case 'PD': return slip ? 'החזקה שעל הסוגריים חלה על כל גורם בתוכם, ואת המעריכים כופלים, ולא מחברים.' : `החזקה שעל הסוגריים חלה על כל גורם בתוכם: גם על [[${pw(v, it.p)}]] וגם על [[${pw(w, it.q)}]] שבפנים.`;
    case 'WM': return slip ? `את המעריכים של [[${v}]] מחברים, ולא כופלים, ו-[[${pw(w, it.q)}]] נשאר כמו שהוא.` : `מחברים רק מעריכים של אותו בסיס: את המעריכים של [[${v}]] מחברים, ו-[[${pw(w, it.q)}]] נשאר כמו שהוא.`;
    case 'WD': return slip ? `את המעריכים של [[${v}]] מחסרים, ולא ${it.sd ? 'מחלקים' : 'מחברים'}, ו-[[${pw(w, it.q)}]] נשאר כמו שהוא.` : `מחסרים רק מעריכים של אותו בסיס: את המעריכים של [[${v}]] מחסרים, ו-[[${pw(w, it.q)}]] נשאר כמו שהוא.`;
    default: return '';
  }
}

/** at[i] = the row chosen for item i → { ok: bool[], msgs: [one line per wrong item] } */
export function check(card, at) {
  const ok = card.items.map((x, i) => at[i] === x.row);
  const msgs = [];
  card.items.forEach((x, i) => {
    if (ok[i] || at[i] == null) return;
    const r = card.rows[at[i]];
    const slip = !!x.slip && x.slip.a === r.a && x.slip.b === r.b;
    msgs.push(`[[${x.expr}]] לא שווה ל-[[${r.s}]]: ${reason(card, x, slip)}`);
  });
  return { ok, msgs };
}

/** plain text for aria labels: x^{-2} → x⁻², · stays */
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const plain = (s) => String(s).replace(/\^\{?(-?\d+)\}?/g, (m, e) => [...e].map((c) => SUP[c]).join(''));

export const TEXT = {
  title: 'התאמת ביטויים',
  intro: 'גררו כל ביטוי אל התוצאה שלו, או לחצו על ביטוי ואז על התוצאה.',
  label: 'התאימו כל ביטוי לתוצאה שלו',
  pile: 'הביטויים שעוד לא במקום',
  pileEmpty: 'כל הביטויים במקום',
  slot: (s) => `מקום לביטוי ששווה ל-${plain(s)}`,
  all: 'שימו כל ביטוי ליד תוצאה, ואז לחצו בדיקה',
  pickFirst: 'לחצו קודם על ביטוי, ואז על התוצאה שלו',
  wrong: (k) => (k === 1 ? 'התאמה אחת לא נכונה, והיא מסומנת באדום. הנכונות נשארות במקום.' : `${k} התאמות לא נכונות, והן מסומנות באדום. הנכונות נשארות במקום.`),
  win: 'כל הכבוד! כל ההתאמות נכונות.',
  check: 'בדיקה',
  show: 'הצגת התשובה',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
};
export const lesson = () => 'בכפל חזקות עם אותו בסיס מחברים את המעריכים, בחילוק מחסרים אותם, בחזקה של חזקה כופלים אותם, וחזקה של מכפלה חלה על כל גורם בסוגריים.';
