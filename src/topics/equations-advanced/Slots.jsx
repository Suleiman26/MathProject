'use client';
/* A math line with small lettered empty boxes (qtypes ea-2-1-a, ea-2-1-g: the head of the type, not an input);
   without letters it is a long equality that may wrap only at "=" (ea-1-1-c, ea-6-2-b).
   parts: math strings and box letters ('א', 'ב', 'ג'); fill: { letter: math text } once that box is known.
   Drawn left-to-right on one line (it wraps only between `lead` and the template). `tail` (optional, ea-1-1-a): a second
   lettered group after the template (e.g. "= (x + ב)^2"), so a long equality with boxes on both sides may wrap at its "=".
   Styles: src/styles/qt-ea-more.css (eas-*). */
import React from 'react';
import { M } from '../new/rich';

const BOX = /^[א-ת]$/;
function Group({ parts, fill }) {
  return (
    <span className="eas-tpl">
      {parts.map((p, i) => (BOX.test(p)
        ? (fill[p] != null
          ? <span key={i} className="eas-slot is-full"><M s={fill[p]} /></span>
          : <span key={i} className="eas-slot" aria-label={`תיבה ${p}`}>{p}</span>)
        : <M key={i} s={p} />))}
    </span>
  );
}
export default function Slots({ lead, parts, fill = {}, tail }) {
  return (
    <p className="eas" dir="ltr">
      {lead && <span className="eas-lead"><M s={lead} /></span>}
      <Group parts={parts} fill={fill} />
      {tail && <Group parts={tail} fill={fill} />}
    </p>
  );
}
