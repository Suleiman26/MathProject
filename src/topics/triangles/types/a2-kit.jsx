'use client';
/* Shared screen parts of batch A2 (isosceles basics). Logic: ./a2-kit.js
   Parts   the pieces of a triangle before it is put together: up to three corners, each at its true size, and one side at its length.
           A corner that is not known yet is a dashed "?" of the same size, so nothing moves when it is found, and no drawing
           shows which sides are equal before the student has worked it out.
   Pick    a choice step with a drawing above its card (a 288 stage does not fit inside one) and / or below it once it is answered. */
import React, { useEffect, useRef, useState } from 'react';
import { ChoiceStep } from '../../statistics/more-run';
import { Glued, bringUp, fine } from '../../statistics/more-ui';

const RAD = Math.PI / 180, r1 = (v) => Math.round(v * 10) / 10;
function Corner({ d, W, H, big }) {
  if (d == null) return <svg className="tt-corner is-open" viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true"><rect x={W / 2 - 22} y={H / 2 - 20} width="44" height="40" rx="10" /><text x={W / 2} y={H / 2} textAnchor="middle" dominantBaseline="central">?</text></svg>;
  const c = Math.cos(d * RAD), s = Math.sin(d * RAD), left = Math.max(0, -c);
  const R = Math.min((W - 10) / (1 + left), (H - (big ? 20 : 14)) / s, H), x0 = (W - R * (1 - left)) / 2, y0 = H - (big ? 14 : 8);   // in the middle, all on one ground line
  const p = (r, t) => `${r1(x0 + r * Math.cos(t * RAD))} ${r1(y0 - r * Math.sin(t * RAD))}`, k = Math.min(18, R * 0.42);
  return (
    <svg className="tt-corner" viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true">
      <path className="tt-wedge" d={`M${p(0, 0)}L${p(k, 0)}A${r1(k)} ${r1(k)} 0 0 0 ${p(k, d)}Z`} />
      <path className="tt-rays" d={`M${p(R, d)}L${p(0, 0)}L${p(R, 0)}`} />
      {d === 90 ? <path className="tt-arc" d={`M${p(10, 0)}l0 -10l-10 0`} /> : <path className="tt-arc" d={`M${p(k, 0)}A${r1(k)} ${r1(k)} 0 0 0 ${p(k, d)}`} />}
    </svg>
  );
}
/** corners: [{ d: degrees | null, text: '[[∢A = 50°]]', how: 'found' | 'shown' | undefined }] · stick: { text, len (px) } */
export function Parts({ corners, stick = null, label, big = false }) {
  return (
    <div className={`gk-stage tt-parts${big ? ' is-big' : ''}`} data-mp-keep="" role="img" aria-label={label}>
      {stick && <div className="tt-stick"><span><Glued text={stick.text} /></span><svg viewBox={`0 0 ${stick.len + 8} 10`} width={stick.len + 8} height="10" aria-hidden="true"><line x1="4" y1="5" x2={stick.len + 4} y2="5" /><circle cx="4" cy="5" r="3.4" /><circle cx={stick.len + 4} cy="5" r="3.4" /></svg></div>}
      <div className="tt-corners" dir="ltr">
        {corners.map((c, i) => (
          <div className={`tt-cell${c.how ? ` is-${c.how}` : ''}${c.d == null ? ' is-open' : ''}`} key={i}>
            <Corner d={c.d} W={big ? 200 : 88} H={big ? 84 : 58} big={big} />
            <span className="tt-cap" dir="rtl"><Glued text={c.text} /></span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** the new step comes fully into view, but a red message of the step before it is never scrolled away: it has just come */
function useArrive() {
  const el = useRef(null);
  useEffect(() => {
    const t = setTimeout(() => {
      const me = el.current, card = me && me.closest('.srn-card');
      const prev = card && [...card.querySelectorAll('.srn-step, .stn-step')].filter((s) => me.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_PRECEDING).pop();
      bringUp(me, (prev && prev.querySelector('.fb.err')) || me);
    }, fine() ? 700 : 320);
    return () => clearTimeout(t);
  }, []);
  return el;
}
/** before = all steps before it were right at the first tap (only for the last step) */
export function Pick({ step, last = true, before = true, over = null, after = null, onEnd }) {
  const [res, setRes] = useState(null);
  const el = useArrive();
  return (
    <div ref={el}>
      {typeof over === 'function' ? over(res) : over}
      <ChoiceStep step={step} res={res} last={last} allGood={before} onEnd={(x) => { setRes(x); onEnd(x); }} />
      {res && after}
    </div>
  );
}
export const Lines = ({ lines }) => lines.map((t, i) => <p key={i}><Glued text={t} /></p>);
