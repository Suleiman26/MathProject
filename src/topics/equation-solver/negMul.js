/* "המכפיל נכנס פנימה" (qtypes es-3-2-f): the pure logic of ./NegMulTab.jsx.
   An item: a negative multiplier k (−2 … −9) before brackets with two terms, e.g. −3(x − 4). The student opens
   the brackets one term at a time: for each term four tiles (the product, the product with the other sign, the
   term as written, the term with its sign flipped); each wrong tile names its own mistake and never the right
   product. Ported 1:1 from the build proof (design/qtypes-build/_night-build/proof/es-3-2-f.mjs) with the
   advisor's text fixes (short ask, the sign text says what is on screen, a negative factor in brackets).
   Families (deck bag 3 : 2 : 2): D1 k(x ± c), D2 k(bx ± c), D3 number first k(c ± bx). No k = −1, and never a
   number term with |c| = |k| (its "as written" tile would equal the multiplier). */
import { makeR, term, num } from '../new/core.js';

// a term: { c: signed coefficient, x: true for the letter term }; its text: term(c, 'x') / num(c)
export const T = (t) => (t.x ? term(t.c, 'x') : num(t.c));
export const par = (s) => (s.startsWith('-') ? `(${s})` : s);      // a negative factor in a product gets brackets
const op = (c) => (c < 0 ? '-' : '+');
const inner = (t1, t2) => `${T(t1)} ${op(t2.c)} ${T({ ...t2, c: Math.abs(t2.c) })}`;

export const LABELS = ['שלב 1: האיבר הראשון', 'שלב 2: האיבר השני'];
export const TAG = 'המכפיל נכנס פנימה';
export const WIN = 'כל הכבוד! תשובה נכונה';
export const FIN = 'התרגיל נחשב פתור רק כשכל מכפלה נכונה כבר בלחיצה הראשונה. נסו בתרגיל חדש.';
export const BAG = ['D1', 'D1', 'D1', 'D2', 'D2', 'D3', 'D3'];

export function make(fam, R) {
  for (let g = 0; g < 1000; g++) {
    const s2 = R.sign();                                            // the sign of the second term in the brackets
    let k, t1, t2;
    if (fam === 'D1') { k = -R.int(2, 9); t1 = { c: 1, x: true }; t2 = { c: s2 * R.int(2, 9), x: false }; }
    else if (fam === 'D2') { k = -R.int(2, 5); t1 = { c: R.int(2, 4), x: true }; t2 = { c: s2 * R.int(2, 9), x: false }; }
    else { k = -R.int(2, 6); t1 = { c: R.int(2, 9), x: false }; t2 = { c: s2 * R.int(1, 3), x: true }; }   // D3: number first
    const nt = t1.x ? t2 : t1;                                      // the number term
    if (Math.abs(nt.c) === -k) continue;
    return build(fam, k, t1, t2, R);
  }
  throw new Error('no item');
}

// spoken form for the stage's aria-label: "מינוס 3 כפול (x מינוס 4)"
const say = (s) => s.replace(/(^|\s)-\s?/g, '$1מינוס ').replace(/\s\+\s/g, ' פלוס ');

export function build(fam, k, t1, t2, R) {
  const terms = [t1, t2];
  const K = num(k);
  const expr = `${K}(${inner(t1, t2)})`;
  const prods = terms.map((t) => ({ c: k * t.c, x: t.x }));
  const answer = `${T(prods[0])} ${op(prods[1].c)} ${T({ ...prods[1], c: Math.abs(prods[1].c) })}`;
  const tiles = terms.map((t, i) => {
    const p = prods[i];
    const four = [
      { v: T(p), kind: 'ok' },
      { v: T({ ...p, c: -p.c }), kind: 'sign' },
      { v: T(t), kind: 'plain' },
      { v: T({ ...t, c: -t.c }), kind: 'flip' },
    ];
    return (R ? R.shuffle(four) : four).map((tile, j) => ({ ...tile, id: j }));
  });
  const it = { fam, k, terms, prods, expr, answer, tiles };
  it.ask = 'פתחו את הסוגריים: לכל איבר לחצו על המכפלה הנכונה.';
  it.prompt = terms.map((t, i) => `כפלו את [[${K}]] באיבר ${i ? 'השני' : 'הראשון'}, [[${T(t)}]]. לחצו על המכפלה.`);
  it.lines = terms.map((t, i) => `[[${K} * ${par(T(t))} = ${T(prods[i])}]]`);
  it.steps = [
    `האיבר הראשון: ${it.lines[0]}`,
    `האיבר השני: ${it.lines[1]}`,
    `התשובה: [[${expr} = ${answer}]]`,
    `[[${K}]] שלילי, ולכן הסימן של כל איבר שבתוך הסוגריים מתהפך.`,
  ];
  // what the stage shows: the multiplier, term 1, term 2 WITH its operator; the result slots the same way
  it.show = [T(t1), `${op(t2.c)} ${T({ ...t2, c: Math.abs(t2.c) })}`];
  it.slots = [T(prods[0]), `${op(prods[1].c)} ${T({ ...prods[1], c: Math.abs(prods[1].c) })}`];
  it.aria = `פותחים את הסוגריים: ${say(K)} כפול (${say(inner(t1, t2))})`;
  return it;
}

/** a picked tile on term i → { kind: 'ok' } | { kind: 'sign'|'plain'|'flip', msg } */
export function pick(it, i, tile) {
  const t = it.terms[i], K = num(it.k), tt = T(t);
  if (tile.kind === 'ok') return { kind: 'ok' };
  if (tile.kind === 'sign') {
    if (t.c < 0) return { kind: 'sign', msg: `מינוס כפול מינוס נותן פלוס: ל-[[${K}]] וגם ל-[[${tt}]] יש סימן מינוס, ולכן למכפלה יש סימן פלוס.` };
    return i === 0
      ? { kind: 'sign', msg: `כפל במספר שלילי הופך את הסימן: לפני [[${tt}]] אין מינוס, ולכן למכפלה יש סימן מינוס.` }
      : { kind: 'sign', msg: `כפל במספר שלילי הופך את הסימן: לפני [[${T({ ...t, c: Math.abs(t.c) })}]] יש פלוס, ולכן למכפלה יש סימן מינוס.` };
  }
  if (tile.kind === 'plain') {
    return i === 0
      ? { kind: 'plain', msg: `זה [[${tt}]] כמו שהוא, בלי הכפל. כפלו את [[${K}]] ב-[[${par(tt)}]].` }
      : { kind: 'plain', msg: `[[${K}]] כופל כל אחד מהאיברים שבתוך הסוגריים, גם את [[${tt}]]: כפלו את [[${K}]] ב-[[${par(tt)}]].` };
  }
  return { kind: 'flip', msg: `[[${tile.v}]] הוא רק [[${tt}]] עם סימן הפוך. כופלים ב-[[${K}]]: הופכים את הסימן וגם כופלים ב-[[${num(-it.k)}]].` };
}

/** the deck: the idea's −3(x − 4) first, then shuffled bags, never the same expression twice in a row */
export function negDeck(rand) {
  const R = makeR(rand); const order = []; let n = 0, prev = null;
  return () => {
    let it;
    if (n === 0) it = build('D1', -3, { c: 1, x: true }, { c: -4, x: false }, R);
    else {
      if (!order.length) order.push(...R.shuffle(BAG));
      const fam = order.shift();
      for (let g = 0; g < 200; g++) { it = make(fam, R); if (!prev || it.expr !== prev.expr) break; }
    }
    it.n = n++; prev = it; return it;
  };
}
