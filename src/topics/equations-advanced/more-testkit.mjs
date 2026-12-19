/* test helpers of the equations-advanced qtypes (not shipped to the page): math text → a JS function of x, so the
   tests check the SHOWN text independently of the generators' coefficients. */
export function toJs(s) {
  let t = String(s).replace(/\[\[|\]\]/g, '').replace(/[−–]/g, '-').replace(/·/g, '*').replace(/,(?=\d{3})/g, '').replace(/!=/g, '!==');
  t = t.replace(/\(([^()]*)\)\^2/g, '((($1))*(($1)))').replace(/x\^2/g, '(x*x)').replace(/(\d+)\^2/g, '($1*$1)');
  t = t.replace(/(\d)\s*(x|\()/g, '$1*$2').replace(/\)\s*(\(|x)/g, ')*$1').replace(/x\s*\(/g, 'x*(');
  return t;
}
export const fx = (s) => new Function('x', `return (${toJs(s)});`);
export const ev = (s, x = 0) => fx(s)(x);
export const clean = (s) => !/undefined|NaN|null|\[object/.test(String(s));
