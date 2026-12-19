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
