'use client';
/* Proofs v3: small shared pieces. MathText isolates every maths run ("AO = OB", "△AOC ≅ △BOD", "∢A") in a
   left-to-right island so it never flips inside Hebrew; `**…**` is bold. Icons are inline SVG (no ✓ character in a
   button: the site runtime would take it for a "check" button). */
import React from 'react';
import { text } from './model/claims.js';

import { MATH } from './model/mathtext.js';

const AngSign = () => (
  <span className="pv3-ang" role="img" aria-label="∢"><svg viewBox="0 0 14 12" aria-hidden="true" focusable="false"><path d="M12.5 1.5L1.5 10.5H13" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path d="M6.4 6.6a4.6 4.6 0 0 1 1.1 3.9" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /></svg></span>
);

const ParSign = () => (
  <span className="pv3-par" role="img" aria-label="∥"><svg viewBox="0 0 10 14" aria-hidden="true" focusable="false"><path d="M3 1.5V12.5M7 1.5V12.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg></span>
);

// a one-letter Hebrew prefix glued to the maths by a maqaf ("ו־", "ל־", "ב־") and the punctuation right after it ("." ")")
// stay on the maths' line: they never wrap alone to the next line
const PREFIX = /(^|[\s(])([והבלכמש]־)$/;
const PUNCT = /^[.,:;!?)\]׳"]+/;
function islands(s, keyBase) {
  const out = [];
  let last = 0, m, i = 0;
  MATH.lastIndex = 0;
  while ((m = MATH.exec(s))) {
    let before = s.slice(last, m.index);
    const pre = before.match(PREFIX);
    const glue = pre ? pre[2] : '';
    if (glue) before = before.slice(0, before.length - glue.length);
    // a one-letter island at the end of a sentence ("…נחתכים בנקודה O.") keeps the word before it on its line
    else if (m[0].length === 1 && / $/.test(before) && /^[.,:;!?)]*\s*$/.test(s.slice(m.index + 1))) before = `${before.slice(0, -1)}\u00a0`;
    if (before) out.push(before);
    const k = `${keyBase}-${i++}`;
    // ∢ and ∥ are missing or thin in most fonts: drawn as small signs instead (screen readers still get the symbol)
    const sign = (t) => t.split(/([∢∥])/).map((b, j) => (b === '∢' ? <AngSign key={j} /> : b === '∥' ? <ParSign key={j} /> : b));
    // a long claim may wrap (.pv3-claim) — but only at its spaces ("∢AEB =" / "∢CFD"): each term is one unbreakable
    // piece, so "∢" never ends a line without its letters (final check g9 S2)
    const words = m[0].split(/( )/);
    const inner = words.length === 1 ? sign(m[0]) : words.map((w, j) => (w === ' ' || !w ? w : <span key={j} className="pv3-tok">{sign(w)}</span>));
    last = m.index + m[0].length;
    const post = s.slice(last).match(PUNCT);
    const tail = post ? post[0] : '';
    last += tail.length;
    out.push(glue || tail
      ? <span key={k} className="pv3-nw">{glue}<bdi dir="ltr" className="pv3-m">{inner}</bdi>{tail}</span>
      : <bdi key={k} dir="ltr" className="pv3-m">{inner}</bdi>);
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}
/** Hebrew text with maths islands and **bold**. */
export function MathText({ s, className }) {
  if (s == null) return null;
  const parts = String(s).split('**');
  return <span className={className}>{parts.map((p, i) => (i % 2 ? <b key={i}>{islands(p, `b${i}`)}</b> : <React.Fragment key={i}>{islands(p, `t${i}`)}</React.Fragment>))}</span>;
}
/** A claim as a line. */
export const Claim = ({ c, className }) => <MathText s={text(c)} className={className} />;

const svg = (d, extra) => ({ className = 'pv3-ic' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{d}{extra}</svg>
);
export const IcBack = svg(<path d="M9 6l6 6-6 6" />);
export const IcNext = svg(<path d="M15 6l-6 6 6 6" />);
export const IcCheck = svg(<path d="M5 12.5l4.5 4.5L19 7.5" />);
export const IcClose = svg(<path d="M6 6l12 12M18 6L6 18" />);
export const IcDown = svg(<path d="M6 9l6 6 6-6" />);
export const IcBulb = svg(<><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" /></>);
export const IcBox = svg(<><rect x="3" y="7" width="18" height="13" rx="2.5" /><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18M10.5 12.5v2h3v-2" /></>);
export const IcLock = svg(<><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>);
export const IcBook = svg(<><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" /><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" /></>);
export const IcPen = svg(<path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4" />);

/** The small "two triangles" sign used on theorem pills (slides). */
export function TriSign({ className = 'pv3-trisign' }) {
  return (
    <svg className={className} viewBox="0 0 28 18" aria-hidden="true" focusable="false">
      <path d="M2 16L8 3l6 13z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M15 16l5.5-11L26 16z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" opacity=".55" />
    </svg>
  );
}

/** Reduced motion (false on the server and the first paint). */
export function useReducedMotion() {
  const [r, setR] = React.useState(false);
  React.useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const f = () => setR(mq.matches); f();
    mq.addEventListener ? mq.addEventListener('change', f) : mq.addListener(f);
    return () => (mq.removeEventListener ? mq.removeEventListener('change', f) : mq.removeListener(f));
  }, []);
  return r;
}
