/* "אפשר לחבר מעריכים?" (qtypes pr-2-1-f): pure logic for ./CanAdd.jsx.
   A round = six cards, each a short exercise; the student puts each card into the box "אפשר לחבר מעריכים" or
   "אי אפשר לחבר מעריכים". "אפשר" families: S2 a^p · a^q, B a · a^q (a bare factor), S3 a^p · a^q · a^r.
   "אי אפשר" families: DB a^p · c^q (other bases, other exponents), DE a^p · c^p (other bases, same exponent),
   OP a^p + a^q (same base, but a sum). Every value is exact (BigInt). Proof of every number and text: the brief's
   proof script (pr-2-1-f.mjs) + the advisor's; ./can-add.test.mjs re-checks all of it. */

const B = (x) => BigInt(x);
export const P = (a, e) => B(a) ** B(e);
/** 1000 → "1,000" (the site writes big numbers with commas) */
export const th = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const ex = (e) => (String(e).length > 1 ? `{${e}}` : String(e));
/** a power as math source, the chapter's way: an exponent 1 is not written (5, not 5^1) */
export const pw = (a, e) => (e === 1 ? `${a}` : `${a}^${ex(e)}`);

export const BASES = [2, 3, 4, 5, 6, 7, 8, 9];
// never two bases that are powers of one another (2³ · 4² is "no" as written, "yes" after 4 = 2²)
const RELATED = [[2, 4], [2, 8], [4, 8], [3, 9]];
export const related = (a, c) => RELATED.some(([x, y]) => (x === a && y === c) || (x === c && y === a));
export const YES_FAMS = ['S2', 'B', 'S3'];

/** the whole k-th root of v, or null */
export function root(v, k) {
  if (v < 2n) return null;
  let lo = 1n, hi = 2n;
  while (hi ** B(k) <= v) hi *= 2n;
  while (lo < hi - 1n) { const m = (lo + hi) / 2n; if (m ** B(k) <= v) lo = m; else hi = m; }
  return lo ** B(k) === v ? lo : null;
}

/* ── cards ── card: { fam, yes, f: [[base, exp], …], op: '·' | '+', text (math source), value, expSum, id } */
export function mk(fam, f, op = '·') {
  const text = f.map(([b, e]) => pw(b, e)).join(op === '+' ? ' + ' : ' · ');
  const value = op === '+' ? f.reduce((s, [b, e]) => s + P(b, e), 0n) : f.reduce((s, [b, e]) => s * P(b, e), 1n);
  const expSum = f.reduce((s, [, e]) => s + e, 0);
  return { fam, yes: YES_FAMS.includes(fam), f, op, text, value, expSum, id: text };
}
function build() {
  const F = { S2: [], B: [], S3: [], DB: [], DE: [], OP: [] };
  for (const a of BASES) {
    for (let p = 2; p <= 6; p++) for (let q = 2; q <= 6; q++) F.S2.push(mk('S2', [[a, p], [a, q]]));
    for (let q = 2; q <= 7; q++) { F.B.push(mk('B', [[a, 1], [a, q]])); F.B.push(mk('B', [[a, q], [a, 1]])); }
    for (let p = 1; p <= 4; p++) for (let q = 1; q <= 4; q++) for (let r = 1; r <= 4; r++) {
      const ones = [p, q, r].filter((x) => x === 1).length;
      if (ones <= 1 && p + q + r <= 10) F.S3.push(mk('S3', [[a, p], [a, q], [a, r]]));
    }
    for (const c of BASES) {
      if (c === a || related(a, c)) continue;
      for (let p = 1; p <= 6; p++) for (let q = 1; q <= 6; q++) {
        if (p === q || Math.max(p, q) < 2) continue;
        const card = mk('DB', [[a, p], [c, q]]);
        if (!root(card.value, card.expSum)) F.DB.push(card);
      }
      for (let p = 2; p <= 5; p++) {
        const card = mk('DE', [[a, p], [c, p]]);
        if (!root(card.value, card.expSum)) F.DE.push(card);   // leaves out 4^p · 9^p (= 6^{2p})
      }
    }
    for (let p = 1; p <= 5; p++) for (let q = 1; q <= 5; q++) {
      if (Math.max(p, q) < 2) continue;
      // 2^p + 2^p IS one power of 2 (2^{p+1}): true as "אי אפשר לחבר", but left out to avoid the argument (advisor)
      if (a === 2 && p === q) continue;
      const card = mk('OP', [[a, p], [a, q]], '+');
      if (card.value > 1000n || P(a, p + q) > 100000n) continue;
      if (!root(card.value, card.expSum)) F.OP.push(card);
    }
  }
  return F;
}
export const FAM = build();

/** the idea's six cards, first round only; not in the idea's alternating order (advisor: a rhythm would sort it) */
export const IDEA = [
  mk('S2', [[3, 4], [3, 2]]), mk('B', [[5, 1], [5, 6]]), mk('DB', [[3, 4], [4, 2]]),
  mk('OP', [[2, 3], [2, 4]], '+'), mk('DE', [[2, 3], [5, 3]]), mk('S2', [[7, 2], [7, 2]]),
];

export const basesOf = (c) => [...new Set(c.f.map(([b]) => b))];
/** yes / no / yes / no … or no / yes / no / yes … */
export const alternates = (cards) => cards.every((c, i) => i === 0 || c.yes !== cards[i - 1].yes);

/* ── deck ──
   y = 2, 3 or 4 "אפשר" cards (uniform). "אפשר": one S2, one of B / S3 (50/50), the rest S2 50% / B 25% / S3 25%.
   "אי אפשר": one OP, one of DB 60% / DE 40%, the rest DB 40% / DE 30% / OP 30%. Each card uniformly from its
   family; six different cards; no base on more than 2 cards; no card from the last 3 rounds; at least one
   "אי אפשר" card with two different exponents. Then shuffled, never in a strictly alternating order.
   idea = true: the idea's six first. */
export function makeDeck(rand = Math.random, { idea = true } = {}) {
  const pick = (n) => Math.floor(rand() * n) % n;
  const w = (pairs) => { let r = rand(), i = 0; while (i < pairs.length - 1 && r >= pairs[i][1]) { r -= pairs[i][1]; i++; } return pairs[i][0]; };
  let first = idea;
  const recent = [];
  const remember = (cards) => { recent.push(cards.map((c) => c.id)); if (recent.length > 3) recent.shift(); };
  return () => {
    if (first) { first = false; remember(IDEA); return IDEA.slice(); }
    for (let g = 0; g < 1000; g++) {
      const y = 2 + pick(3);
      const yesF = ['S2', rand() < 0.5 ? 'B' : 'S3'];
      while (yesF.length < y) yesF.push(w([['S2', 0.5], ['B', 0.25], ['S3', 0.25]]));
      const noF = ['OP', rand() < 0.6 ? 'DB' : 'DE'];
      while (noF.length < 6 - y) noF.push(w([['DB', 0.4], ['DE', 0.3], ['OP', 0.3]]));
      const cards = []; const used = new Set(); const baseUse = {}; let bad = false;
      for (const fam of [...yesF, ...noF]) {
        let c = null;
        for (let h = 0; h < 50 && !c; h++) {
          const x = FAM[fam][pick(FAM[fam].length)];
          if (used.has(x.id) || recent.some((r) => r.includes(x.id))) continue;
          if (basesOf(x).some((b) => (baseUse[b] || 0) >= 2)) continue;
          c = x;
        }
        if (!c) { bad = true; break; }
        cards.push(c); used.add(c.id); basesOf(c).forEach((b) => { baseUse[b] = (baseUse[b] || 0) + 1; });
      }
      if (bad) continue;
      if (!cards.some((c) => !c.yes && new Set(c.f.map(([, e]) => e)).size > 1)) continue;
      do {
        for (let i = cards.length - 1; i > 0; i--) { const j = pick(i + 1); [cards[i], cards[j]] = [cards[j], cards[i]]; }
      } while (alternates(cards));
      remember(cards);
      return cards;
    }
    throw new Error('deck stuck');
  };
}

/* ── texts ── */
export const BOX = { yes: 'אפשר', no: 'אי אפשר' };                                    // the boxes' visible titles
export const BOX_FULL = { yes: 'אפשר לחבר מעריכים', no: 'אי אפשר לחבר מעריכים' };    // aria and live lines
export const TEXT = {
  title: 'אפשר לחבר מעריכים?',
  label: 'מיון לשתי קופסאות',
  ask: 'אפשר לחבר כאן את המעריכים? לחצו על הקופסה המתאימה.',
  empty: 'כל הכרטיסים בקופסאות. לחצו על בדיקה.',
  emptyMore: 'כרטיס שלא במקום? לחצו עליו והוא יעבור לקופסה השנייה.',
  right: 'כל הכרטיסים במקום.',
  win: 'כל הכרטיסים במקום. מחברים את המעריכים רק בכפל של חזקות עם אותו בסיס.',
  end: 'כך ממיינים: מחברים את המעריכים רק בכפל של חזקות עם אותו בסיס.',
  check: 'בדיקה',
  show: 'הצגת התשובה',
  next: 'כרטיסים חדשים',
  other: 'כרטיסים אחרים',
  moved: 'הועבר לכאן',
  deck: 'החפיסה',
};
export const cardOf = (n, total) => `כרטיס ${n} מתוך ${total}`;
export const countLine = (n) => (n === 1 ? 'פתרתם סיבוב אחד' : `פתרתם ${n} סיבובים`);
export const ariaOf = (c) => c.f.map(([b, e]) => (e === 1 ? `${b}` : `${b} בחזקת ${e}`)).join(c.op === '+' ? ' ועוד ' : ' כפול ');
export const boxOf = (yes) => BOX_FULL[yes ? 'yes' : 'no'];
/** a card in a box, as a control (the deck is empty): tap = to the other box */
export const chipAria = (c, yes) => `${ariaOf(c)}, בקופסה ${boxOf(yes)}. לחצו כדי להעביר לקופסה השנייה.`;
/** a card in a box while cards still wait (not a control) */
export const chipSay = (c, yes) => `${ariaOf(c)}, בקופסה ${boxOf(yes)}.`;
export const saidIn = (c, yes) => `${ariaOf(c)} בקופסה ${boxOf(yes)}.`;
export const saidMove = (c, yes) => `${ariaOf(c)} עבר לקופסה ${boxOf(yes)}.`;

const plus = (c) => c.f.map(([, e]) => e).join('+');
/** why this card is in the wrong box (its own reason) */
export const WHY = {
  // an "אפשר" card put into "אי אפשר"
  S2: (c) => { const a = c.f[0][0]; return `[[${c.text}]] הוא כפל, ושני הגורמים עם הבסיס [[${a}]]. לכן אפשר לחבר: [[${c.text} = ${a}^{${plus(c)}} = ${pw(a, c.expSum)}]].`; },
  B: (c) => { const a = c.f[0][0]; return `[[${a}]] לבד הוא [[${a}^1]], ולכן גם כאן כפל עם אותו בסיס: [[${c.text} = ${a}^{${plus(c)}} = ${pw(a, c.expSum)}]].`; },
  S3: (c) => { const a = c.f[0][0]; return `כפל של שלושה גורמים, כולם עם הבסיס [[${a}]]. לכן אפשר לחבר: [[${c.text} = ${a}^{${plus(c)}} = ${pw(a, c.expSum)}]].`; },
  // an "אי אפשר" card put into "אפשר"
  DB: (c) => `בסיסים שונים, [[${c.f[0][0]}]] ו-[[${c.f[1][0]}]]. מחברים את המעריכים רק כשהבסיסים זהים.`,
  DE: (c) => `המעריכים שווים, אבל הבסיסים שונים, [[${c.f[0][0]}]] ו-[[${c.f[1][0]}]]. מחברים את המעריכים רק כשהבסיסים זהים.`,
  OP: (c) => { const [[a, p], [, q]] = c.f; return `זה חיבור, ולא כפל: [[${c.text} = ${th(P(a, p))} + ${th(P(a, q))} = ${th(c.value)}]], ולא [[${a}^{${p}+${q}} = ${th(P(a, p + q))}]].`; },
};
export const tail = (n) => (n === 0 ? '' : n === 1 ? ' יש עוד כרטיס אחד שלא במקום.' : ` יש עוד ${n} כרטיסים שלא במקום.`);
export const leftNote = (n) => (n === 1 ? 'נשאר עוד כרטיס אחד בחוץ. הכניסו אותו לקופסה.' : `נשארו עוד ${n} כרטיסים בחוץ. הכניסו כל כרטיס לקופסה.`);

/* ── the check ──
   placed: for each card of the round (in the round's order) true = in "אפשר", false = in "אי אפשר", null = still
   in the deck. Cards left → a note (not a try). All right → right. Else the FIRST wrong card in the round's order
   is ringed, with its own reason and how many more are wrong. */
export function check(cards, placed) {
  const left = placed.filter((x) => x == null).length;
  if (left) return { kind: 'left', warn: leftNote(left) };
  const wrong = cards.map((c, i) => (placed[i] !== c.yes ? i : -1)).filter((i) => i >= 0);
  if (!wrong.length) return { kind: 'right' };
  const c = cards[wrong[0]];
  return { kind: 'bad', ring: wrong[0], err: WHY[c.fam](c) + tail(wrong.length - 1) };
}
