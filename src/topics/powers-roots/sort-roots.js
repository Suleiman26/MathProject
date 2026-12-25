/* "סדרו שורשים בלי מחשבון" (qtypes pr-4-2-d), tab "תרגול נוסף" of chapter "4. שורשים", group "ב. פישוט שורשים".
   Four cards: three c√n and one whole number k, close to each other; the student puts them from small to large.
   Everything is compared by SQUARES, whole numbers only: (c√n)² = c²n, k² (so 3√5 → √45, 7 → √49).
   Pure logic, no React. Tests: node --test src/topics/powers-roots/sort-roots.test.mjs
   Text convention: math inside Hebrew is [[…]] (roots via the shared <Root> in M). No full stop right after math. */

/** square-free radicands (so every c√n is already in its simplest form) */
export const SF = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15, 17, 19, 21, 22, 23];
export const KS = [5, 6, 7, 8, 9, 10];
export const CS = [2, 3, 4, 5, 6];

/** every c√n with (k−1)² < c²n < (k+1)², c²n ≠ k² */
export function cands(k) {
  const out = [];
  for (const c of CS) for (const n of SF) { const v = c * c * n; if (v > (k - 1) ** 2 && v < (k + 1) ** 2 && v !== k * k) out.push({ c, n, v }); }
  return out;
}
const shuffle = (rand, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** a card: { items: [{ s, v, c?, n?, k? }] in pile order, order: item indexes from small to large } */
export function makeCard(rand = Math.random) {
  for (let t = 0; t < 5000; t++) {
    const k = KS[Math.floor(rand() * KS.length) % KS.length];
    const below = Math.floor(rand() * 4) % 4; // how many roots are smaller than k: drawn uniformly
    const pool = shuffle(rand, cands(k));
    const pick = [];
    for (const x of pool) {
      if (pick.some((y) => y.c === x.c || y.n === x.n || y.v === x.v)) continue;
      const lo = pick.filter((y) => y.v < k * k).length;
      if (x.v < k * k ? lo >= below : pick.length - lo >= 3 - below) continue;
      pick.push(x);
      if (pick.length === 3) break;
    }
    if (pick.length < 3) continue;
    const items = shuffle(rand, [...pick.map((x) => ({ ...x, s: `${x.c}√${x.n}` })), { k, v: k * k, s: `${k}` }]);
    const order = items.map((_, i) => i).sort((a, b) => items[a].v - items[b].v);
    return { items, order };
  }
  throw new Error('no card');
}

export function makeDeck(rand = Math.random) {
  const seen = [];
  return () => {
    let c, g = 0;
    do c = makeCard(rand); while (seen.includes(c.order.map((i) => c.items[i].s).join('<')) && ++g < 50);
    seen.push(c.order.map((i) => c.items[i].s).join('<')); while (seen.length > 10) seen.shift();
    return c;
  };
}

/** one card as one root: 3√5 → √45, 7 → √49 */
export const asRoot = (x) => `√${x.v}`;
export const asEq = (x) => `${x.s} = ${asRoot(x)}`;

/* the worked example of the second hint: never one of the four cards, nor a number equal to one (√v), so it gives no
   part of the order away; the whole-number example 4 = √16 is safe on every card (KS starts at 5) */
export const EXAMPLES = [{ c: 3, n: 10 }, { c: 2, n: 7 }, { c: 4, n: 5 }, { c: 2, n: 15 }, { c: 3, n: 5 }];
export const exampleFor = (card) => EXAMPLES.find((x) => card.items.every((y) => y.v !== x.c * x.c * x.n && !(y.c === x.c && y.n === x.n)));

/** slots[j] = the item in place j (left = small) → { ok, bad: [j: the pair j, j+1 is in the wrong order], msgs }.
    msgs (board #207, Sulaiman): the 1st wrong order gives the idea, from the 2nd on also a worked example. */
export function check(card, slots, tries = 0) {
  const it = card.items;
  const bad = [];
  for (let j = 0; j + 1 < slots.length; j++) if (it[slots[j]].v > it[slots[j + 1]].v) bad.push(j);
  if (!bad.length) return { ok: true, bad, msgs: [] };
  const msgs = [TEXT.how];
  if (tries >= 1) {
    const { c, n } = exampleFor(card);
    msgs.push(`לדוגמה: [[${c} = √${c * c}]], ולכן [[${c}√${n} = √(${c * c} · ${n}) = √${c * c * n}]]`);
    msgs.push('גם מספר שלם לבדו אפשר לכתוב כשורש: [[4 = √16]]');
  }
  return { ok: false, bad, msgs };
}

export const lesson = (card) => `כל מספר נכתב כשורש אחד: ${card.order.map((i) => `[[${asEq(card.items[i])}]]`).join(', ')} ומשווים את המספרים שבתוך השורש.`;

export const TEXT = {
  title: 'סדרו שורשים בלי מחשבון',
  intro: 'סדרו את ארבעת המספרים מהקטן לגדול. גררו כרטיס למקום שלו, או לחצו על כרטיס ואז על מקום.',
  label: 'סדרו מהקטן לגדול',
  pile: 'הכרטיסים שעוד לא במקום',
  pileEmpty: 'כל הכרטיסים בשורה',
  small: 'הכי קטן',
  big: 'הכי גדול',
  slot: (j) => `מקום ${j + 1} מתוך 4, מהקטן לגדול`,
  how: 'רמז: הכניסו את המספר שמחוץ לשורש אל תוך השורש. כשכל מספר כתוב כשורש אחד, משווים רק את מה שבתוך השורש.',
  all: 'שימו את כל ארבעת הכרטיסים בשורה, ואז לחצו בדיקה',
  pickFirst: 'לחצו קודם על כרטיס, ואז על המקום שלו',
  wrong: 'הסדר עוד לא נכון. איפה שהסימן אדום, שני המספרים בסדר הפוך.',
  win: 'כל הכבוד! הסדר נכון.',
  /* the win banner: no math (mp-runtime skips a feedback node with more than 40 elements; the one-root forms are under the cards) */
  rule: 'מכניסים את המספר שמחוץ לשורש אל תוך השורש, וכך כל מספר נכתב כשורש אחד, כמו מתחת לכרטיסים. אחר כך משווים את המספרים שבתוך השורש.',
  swapped: 'הסדר הפוך',
  check: 'בדיקה',
  show: 'הצגת התשובה',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
};
