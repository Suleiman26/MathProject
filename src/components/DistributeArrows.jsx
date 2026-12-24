'use client';
/* The distributive-law arrows (fixes board #159): (a + b)(c + d) with a curved arrow from every term
   of the first bracket to every term of the second, like on the board in class. The two arrows of the
   first term arch ABOVE the expression, the two of the second term BELOW it, nested (never crossing,
   never over a symbol). Each arrow has its own colour, and the product it makes in the result has the
   same colour: a·c, a·d, b·c, b·d in that order.

   <DistributeArrows expr="(a + b)(c + d)" result="ac + ad + bc + bd" />
   <DistributeArrows expr="(x + 3)(x + 5) = x^2 + 5x + 3x + 15" />      (expr may carry " = result")

   One multiplier before a bracket (board #181): "a(b + c) = ab + ac" gets two arrows, from the multiplier
   to each term, above the expression.

   Math strings use the rich-math syntax of src/topics/new/rich.jsx. The arrows are measured from the
   real term positions (ResizeObserver), so they follow any font size and screen width. They draw in
   once when first seen (not with prefers-reduced-motion). Anything that is not one of these
   two forms is shown as plain math. Styles: src/styles/distribute-arrows.css (prefix da-). */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import '@/styles/distribute-arrows.css';
import { M, MathBits } from '@/topics/new/rich';

const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/* "x + 3" → { terms: ['x', '3'], ops: ['+'] } (top level only) */
function split(s) {
  const out = [];
  const ops = [];
  let depth = 0;
  let cur = '';
  const str = String(s).trim();
  for (let i = 0; i < str.length; i++) {
    const c = str[i];
    if (c === '(' || c === '{') depth++;
    if (c === ')' || c === '}') depth--;
    if (depth === 0 && c === ' ' && (str[i + 1] === '+' || str[i + 1] === '-') && str[i + 2] === ' ') {
      out.push(cur.trim()); ops.push(str[i + 1]); cur = ''; i += 2; continue;
    }
    cur += c;
  }
  out.push(cur.trim());
  return { terms: out, ops };
}

/** "(a + b)(c + d) = ac + ad + bc + bd" → the parts, or null when it is not 2 × 2 (→ 4 products)
    or one multiplier × 2 terms ("4(2x + 5) = 8x + 20", "-(3x + 4)" → 2 products). */
export function parseDistribute(expr, result) {
  let lhs = String(expr).trim();
  let rhs = result;
  const eq = lhs.indexOf(' = ');
  if (eq >= 0) { rhs = lhs.slice(eq + 3); lhs = lhs.slice(0, eq).trim(); }
  const m = /^\((.+)\)\((.+)\)$/.exec(lhs);
  const one = m ? null : /^(-|-?\d*[a-z]?)\(([^()]+)\)$/.exec(lhs);
  if (!m && !(one && one[1])) return null;
  const L = m ? split(m[1]) : { terms: [one[1]], ops: [] };
  const R = split(m ? m[2] : one[2]);
  if ((m && L.terms.length !== 2) || R.terms.length !== 2) return null;
  let P = null;
  if (rhs != null) {
    P = split(rhs);
    if (P.terms.length !== L.terms.length * 2) return null;
  }
  return { L, R, P };
}

const ARCS = [  // [from, to, side]: in the order of the products
  [0, 0, 'up'], [0, 1, 'up'], [1, 0, 'down'], [1, 1, 'down'],
];

export default function DistributeArrows({ expr, result, className = '' }) {
  const parts = parseDistribute(expr, result);
  const boxRef = useRef(null);
  const termRefs = useRef([]);   // a, b, c, d
  const rootRef = useRef(null);
  const [geo, setGeo] = useState(null);
  const [seen, setSeen] = useState(false);

  useIso(() => {
    const box = boxRef.current;
    if (!parts || !box) return undefined;
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const br = box.getBoundingClientRect();
        if (!br.width) return;
        const fs = parseFloat(getComputedStyle(box).fontSize) || 16;
        const nL = parts.L.terms.length;   // 1 = one multiplier, 2 = brackets × brackets
        const pts = termRefs.current.slice(0, nL + 2).filter(Boolean).map((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.left + r.width / 2 - br.left, t: r.top - br.top, b: r.bottom - br.top };
        });
        if (pts.length !== nL + 2) return;
        // clear of the tallest glyph (digits, d, b) above and of the descender room below
        const top = Math.min(...pts.map((p) => p.t)) - 0.04 * fs;
        const bot = Math.max(...pts.map((p) => p.b)) - 0.02 * fs;
        const lean = 0.05 * fs;                                             // italic letters lean right: aim at the glyph, not the box
        const off = 0.12 * fs;                                              // the two arrows of one term leave side by side
        const arcs = ARCS.slice(0, nL * 2).map(([i, j, side], k) => {
          const from = pts[i];
          const to = pts[nL + j];
          const outer = j === 1;
          const sx = from.x + (outer ? -off : off) + (side === 'up' ? lean : -lean * 0.4);
          const ex = to.x + (side === 'up' ? lean : -lean * 0.4);
          const y = side === 'up' ? top : bot;
          const dir = side === 'up' ? -1 : 1;
          const h = (outer ? 1.42 : 0.86) * fs * dir;
          const w = 0.15 * fs;
          const L = 0.22 * fs * dir;
          const tip = y;
          return {
            k,
            d: `M${sx.toFixed(1)} ${y.toFixed(1)}C${sx.toFixed(1)} ${(y + h).toFixed(1)} ${ex.toFixed(1)} ${(y + h).toFixed(1)} ${ex.toFixed(1)} ${(tip + L * 0.35).toFixed(1)}`,
            head: `M${(ex - w).toFixed(1)} ${(tip + L).toFixed(1)}L${ex.toFixed(1)} ${tip.toFixed(1)}L${(ex + w).toFixed(1)} ${(tip + L).toFixed(1)}`,
          };
        });
        setGeo({ w: br.width, h: br.height, sw: Math.max(1.6, 0.085 * fs), arcs });
      });
    };
    measure();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    if (ro) ro.observe(box);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure).catch(() => {});
    return () => { cancelAnimationFrame(raf); if (ro) ro.disconnect(); };
  }, [expr, result]);

  // draw in once, when the student first sees it
  useEffect(() => {
    const el = rootRef.current;
    if (!el || seen) return undefined;
    if (typeof IntersectionObserver !== 'function') { setSeen(true); return undefined; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);

  if (!parts) {
    const s = result != null ? `${expr} = ${result}` : expr;
    return <span className={'da da--plain' + (className ? ' ' + className : '')}><M s={s} /></span>;
  }
  const { L, R, P } = parts;
  const one = L.terms.length === 1;
  const T = (i, s) => <span className="da-t" ref={(el) => { termRefs.current[i] = el; }}><MathBits s={s} /></span>;
  const op = (o) => <span className="da-op">{o === '-' ? ' − ' : ' + '}</span>;

  return (
    <span ref={rootRef} className={'da' + (one ? ' da--one' : '') + (seen ? ' da--go' : '') + (className ? ' ' + className : '')} dir="ltr">
      <span className="da-box" ref={boxRef}>
        <span className="nw-m da-m">
          {one ? T(0, L.terms[0]) : <>({T(0, L.terms[0])}{op(L.ops[0])}{T(1, L.terms[1])})</>}
          ({T(L.terms.length, R.terms[0])}{op(R.ops[0])}{T(L.terms.length + 1, R.terms[1])})
        </span>
        {geo && (
          <svg className="da-svg" width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`} aria-hidden="true" focusable="false">
            {geo.arcs.map((a) => (
              <g key={a.k} className={`da-a da-a${a.k + 1}`} style={{ '--da-i': a.k }} strokeWidth={geo.sw}>
                <path className="da-arc" d={a.d} pathLength="1" />
                <path className="da-head" d={a.head} />
              </g>
            ))}
          </svg>
        )}
      </span>
      {P && (
        <span className="nw-m da-m da-res">
          <span className="da-op">{'= '}</span>
          {P.terms.map((t, k) => (
            <React.Fragment key={k}>
              {k > 0 && op(P.ops[k - 1])}
              <span className={`da-p da-p${k + 1}`} style={{ '--da-i': k }}><MathBits s={t} /></span>
            </React.Fragment>
          ))}
        </span>
      )}
    </span>
  );
}
