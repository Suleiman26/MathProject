import assert from 'node:assert/strict';
/* test helpers of the equations-advanced qtypes (not shipped to the page): math text → a JS function of x, so the
   tests check the SHOWN text independently of the generators' coefficients. */
export function toJs(s) {
  let t = String(s).replace(/\[\[|\]\]/g, '');
  for (let k = 0; k < 9 && /\{[^{}|]*\|[^{}|]*\}/.test(t); k++) t = t.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, '(($1)/($2))'); // {a|b}: innermost first
  t = t.replace(/[−–]/g, '-').replace(/·/g, '*').replace(/,(?=\d{3})/g, '').replace(/!=/g, '!==');
  t = t.replace(/\(([^()]*)\)\^2/g, '((($1))*(($1)))').replace(/x\^3/g, '(x*x*x)').replace(/x\^2/g, '(x*x)').replace(/(\d+)\^2/g, '($1*$1)');
  t = t.replace(/(\d)\s*(x|\()/g, '$1*$2').replace(/\)\s*(\(|x)/g, ')*$1').replace(/x\s*\(/g, 'x*(');
  return t;
}
export const fx = (s) => new Function('x', `return (${toJs(s)});`);
export const ev = (s, x = 0) => fx(s)(x);
export const clean = (s) => !/undefined|NaN|null|\[object/.test(String(s));
/** batch 4: the house rules on one shown text → a list of problems ([] = fine): no full stop right after math, never
    two math pieces side by side (only spaces / punctuation between them: RTL reverses them), never "+ -", raised powers
    only inside [[ ]], nothing undefined */
export function lint(s) {
  const t = String(s), out = [];
  if (!clean(t)) out.push('undefined/NaN');
  if (/\]\]\./.test(t)) out.push('full stop after math');
  if (/\]\][\s,:;.]*\[\[/.test(t)) out.push('two math pieces side by side');
  if (/\+ -|- -/.test(t)) out.push('+ -');
  if (/(^|[^\d.])1x/.test(t.replace(/\[\[|\]\]/g, ' '))) out.push('1x');
  if (/\^/.test(t.replace(/\[\[.*?\]\]/g, ''))) out.push('^ outside math');
  return out;
}
/** the math pieces of a text */
export const pieces = (s) => [...String(s).matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]);
/** batch 5: the drawn width of a math piece in characters (a fraction = its longer part, a power = its digit) */
export function widthOf(p) {
  let t = String(p);
  for (let k = 0; k < 5 && /\{[^{}|]*\|[^{}|]*\}/.test(t); k++) t = t.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, a, b) => '#'.repeat(Math.max(a.length, b.length)));
  return t.replace(/\^/g, '').length;
}
/** lint + the piece width (18 in a message, more on a line of its own) */
export const lintW = (s, max = 18) => [...lint(s), ...pieces(s).filter((p) => widthOf(p) > max).map((p) => `wide ${widthOf(p)}: ${p}`)];

/** batch T1: a student's solution. follows(i) → is line i + 1 right, taken from the line before it (line 1: from the
    exercise)? Exactly the line `bad` (from 1) must not be. → true, or a text that names the first problem */
export function chainOk(lines, follows, bad) {
  for (let i = 0; i < lines.length; i++) if (!!follows(i) === (i + 1 === bad)) return `line ${i + 1} (${lines[i]}): ${i + 1 === bad ? 'should be wrong' : 'does not follow'}`;
  return true;
}
/** the characters of a line as drawn ("^" and the marks [[ ]] are not drawn, a fraction = its longer part) */
export const lineLen = (t) => widthOf(String(t).replace(/\[\[|\]\]/g, ''));
/** shares of the wrong line, [line 1, line 2, …] */
export function lineShares(cards) {
  const out = cards[0].lines.map(() => 0);
  for (const c of cards) out[c.bad - 1] += 1 / cards.length;
  return out;
}
/** the rules of lineDeck, on many visits of 24 cards: every place equally often, on the first card too; never the same place
    three times running; no card back within 5 cards; keys differ; own (a test of a card) = the first card of its line */
export function lineDeckRules(makeDeck, seeded, own = null, runs = 1500) {
  const all = {}, first = {}; let n = 0, missing = 0;
  for (let s = 1; s <= runs; s++) {
    const d = makeDeck(seeded(s * 7919)), cs = Array.from({ length: 24 }, d);
    first[cs[0].bad] = (first[cs[0].bad] || 0) + 1 / runs;
    cs.forEach((c, i) => {
      all[c.bad] = (all[c.bad] || 0) + 1; n += 1;
      if (i > 1) assert.ok(!(c.bad === cs[i - 1].bad && c.bad === cs[i - 2].bad), 'the same place three times running');
      for (let k = Math.max(0, i - 5); k < i; k++) assert.notEqual(c.sig, cs[k].sig, `back after ${i - k}: ${c.sig}`);
    });
    assert.equal(new Set(cs.map((c) => c.key)).size, cs.length);
    if (own) { const at = cs.findIndex(own); if (at < 0) missing += 1; else assert.equal(cs.findIndex((c) => c.bad === cs[at].bad), at); }
  }
  assert.ok(missing / runs < 0.01, `his card is missing in ${missing} visits`);   // only when its line never came up: (3/4)^24
  const L = makeDeck(seeded(1))().lines.length;
  for (let k = 1; k <= L; k++) { assert.ok(Math.abs(all[k] / n - 1 / L) < 0.01, `line ${k}: ${all[k] / n}`); assert.ok(Math.abs(first[k] - 1 / L) < 0.04, `line ${k} first: ${first[k]}`); }
}
