/* qtype tri-3-7-h "מהשם אל המספר": three scalene triangles, one segment in each; its name gives one number: the median half of the side, the
   bisector half of the angle, the altitude 90° minus the angle beside it. The order changes; the marks show after the answer. */
import { bag, deckOf, pick, ri, shuffle } from '../../equations-advanced/more-kit.js';
import { checkBoxes } from '../../statistics/num-check.js';
import { NAMES, halvesOut, LETTERS, POSITIVE, DIM, deg, sid, aid, drawCev, markOf, pickScalene, eq } from './cev.js';
import { notAngle } from './iso.js';

export const TEXT = {
  title: 'מהשם אל המספר',
  lesson: 'תיכון נותן חצי מהצלע, חוצה זווית נותן חצי מהזווית, וגובה נותן זווית ישרה',
};
const THE = { med: 'התיכון', alt: 'הגובה', bis: 'חוצה הזווית' };

function part(r, kind, l) {
  const [v, b, c, f] = l, name = `${v}${b}${c}`, seg = `[[${v}${f}]]`, x = pick(r, [b, c]), y = x === b ? c : b;   // x = the end on the asked side
  const near = `∢${x}${v}${f}`, tri3 = `${v}${b === x ? b + f : f + c}`;
  if (kind === 'med') {
    const BC = 2 * ri(r, 4, 15), ans = BC / 2, half = x === b ? `${b}${f}` : `${f}${c}`, m = markOf('med', l);
    const { tri, fig } = pickScalene(r, kind, l, (t, P) => drawCev(P, l, { sides: m.sides.map((s) => ({ ...s, ...([s.a, s.b].includes(x) ? { ask: String(ans) } : { value: String(ans) }) })), dim: { value: String(BC), off: 36 } }), undefined, (L, fig) => halvesOut(L, fig, l));
    return {
      kind, l, tri, fig, ans, half, given: BC, unit: 'ס"מ', row: 'האורך', noun: 'אורך', other: sid(y, f), part: sid(x, f), hide: [sid(y, f)],
      text: `${seg} הוא תיכון במשולש [[${name}]], ו-[[${b}${c} = ${BC}]] ס"מ`, ask: `מה האורך של [[${half}]]?`,
      msg: (n) => (n <= 0 ? POSITIVE : eq(n, BC) ? `[[${BC}]] היא כל הצלע, והתיכון מגיע לאמצע שלה` : n > BC ? `[[${half}]] הוא חלק מהצלע [[${b}${c}]], ולכן הוא קצר מ-[[${BC}]]` : `תיכון מגיע לאמצע הצלע, לכן [[${b}${f} = ${f}${c}]]`),
      solved: `[[${half} = ${ans}]] ס"מ, חצי מהצלע [[${b}${c}]]`,
    };
  }
  if (kind === 'bis') {
    let A, ans; const id = { b: aid(b, v, f), c: aid(f, v, c) }, mine = x === b ? id.b : id.c, its = x === b ? id.c : id.b;
    const { tri, fig } = pickScalene(r, kind, l, (t, P) => { A = 180 - t.B - t.C; ans = A / 2; return drawCev(P, l, { angles: markOf('bis', l).angles.map((a) => ({ ...a, value: deg(ans) })) }); });
    return {
      kind, l, tri, fig, ans, given: A, unit: '°', row: 'הזווית', noun: 'זווית', part: mine, hide: [its],
      text: `${seg} חוצה את [[∢${b}${v}${c}]] במשולש [[${name}]], ו-[[∢${b}${v}${c} = ${deg(A)}]]`, ask: `מה הגודל של [[${near}]]?`,
      msg: (n) => notAngle(n) || (eq(n, A) ? `[[${deg(A)}]] היא כל הזווית, ו-${seg} מחלק אותה` : n > A ? `[[${near}]] היא חלק מ-[[∢${b}${v}${c}]], ולכן היא קטנה מ-[[${deg(A)}]]` : `חוצה זווית מחלק את [[∢${b}${v}${c}]] לשתי זוויות שוות`),
      solved: `[[${near} = ${deg(ans)}]], חצי מ-[[∢${b}${v}${c}]]`,
    };
  }
  let g, ans; const mine = aid(x, v, f), at = `∢${x}`;
  const { tri, fig } = pickScalene(r, kind, l, (t, P) => { g = x === b ? t.B : t.C; ans = 90 - g; return drawCev(P, l, { angles: [...markOf('alt', l).angles.map((a) => ({ ...a, b: x })), { id: mine, v, a: x, b: f, value: deg(ans) }, { id: 'given', v: x, a: v, b: f, value: deg(g) }] }); },
    (t) => { const q = x === b ? t.B : t.C; return Math.abs(q - 45) >= 3 && q >= 28 && q <= 70; });
  return {
    kind, l, tri, fig, ans, given: g, unit: '°', row: 'הזווית', noun: 'זווית', part: mine, hide: ['sq'],
    text: `${seg} הוא גובה במשולש [[${name}]], ו-[[${at} = ${deg(g)}]]`, ask: `מה הגודל של [[${near}]]?`,
    msg: (n) => notAngle(n) || (eq(n, g) ? `[[${deg(g)}]] היא הזווית ליד [[${x}]], ומחפשים את הזווית ליד [[${v}]]` : eq(n, 90) ? `[[90°]] היא הזווית ליד [[${f}]], בין הגובה לצלע` : eq(n, 180 - g) ? `הורדתם רק את [[${at}]], אבל במשולש [[${tri3}]] יש גם זווית ישרה`
      : `הגובה מאונך לצלע. חשבו לפי סכום הזוויות במשולש [[${tri3}]]`),
    solved: `[[${near} = ${deg(ans)}]], כי [[90° + ${deg(g)} + ${deg(ans)} = 180°]]`,
  };
}
export function makeCard(r, kind, key) {
  const order = kind.split('-'), sets = shuffle(r, LETTERS), parts = order.map((k, i) => ({ ...part(r, k, sets[i]), label: `${i + 1}. ${THE[k]}` }));
  for (const p of parts) {
    p.check = (vals) => checkBoxes([p.ans], vals, (i, n) => p.msg(n), [p.noun]);
    p.figLabel = `משולש ${p.l.slice(0, 3).join('')} והקטע ${p.l[0]}${p.l[3]}: ${NAMES[p.kind]}`;
    p.veil = { [p.part]: 'ask', ...Object.fromEntries(p.hide.map((id) => [id, 'hide'])) };
  }
  return { key, kind, order, parts, sig: parts.map((p) => `${p.kind}${p.given}`).join('-') };
}
export const ORDERS = ['med-bis-alt', 'med-alt-bis', 'bis-med-alt', 'bis-alt-med', 'alt-med-bis', 'alt-bis-med'];
/** the first exercise goes in the order of his card */
export function makeDeck(r = Math.random) {
  const next = bag(r, ORDERS); let first = true;
  return deckOf(r, () => { if (first) { first = false; return ORDERS[0]; } return next(); }, makeCard, 'nn');
}
export { DIM };
