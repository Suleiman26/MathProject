'use client';
/* "מהשטח לצלע" (qtypes pr-3-4-b): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "ד. חילוק"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-4-b).
   The screen is the shared typed engine ./PowSteps.jsx with this file's rectangle drawing in the question box (Fig);
   the cards, checks and messages are ./area-side.js. Styles: src/styles/qt-pr-3-d.css (pq3d-*). */
import React from 'react';
import '@/styles/qt-pr-3-d.css';
import PowSteps from './PowSteps';
import { M } from '../new/rich';
import * as mod from './area-side';

const nb = (s) => String(s).replace(/ /g, ' ');

function Dim({ name, math, ask, dir }) {
  return (
    <div className={`pq3d-dim pq3d-dim-${dir}${ask ? ' pq3d-is-ask' : ''}`}>
      <span className="pq3d-name">{name}</span>
      {ask ? <span className="pq3d-q">?</span> : <M s={nb(math)} className="pq3d-val" />}
    </div>
  );
}

/* the rectangle: the length along the top edge, the width along the side edge, the area inside */
function Rect({ card, text }) {
  const { area, known, asked } = card.fig;
  return (
    <div className="pq3d-fig" aria-hidden="true">
      <Dim dir="h" name={text.L} math={known} ask={asked === 'L'} />
      <Dim dir="v" name={text.W} math={known} ask={asked === 'W'} />
      <div className="pq3d-rect">
        <span className="pq3d-name">{text.area}</span>
        <M s={nb(area)} className="pq3d-area" />
      </div>
    </div>
  );
}

export default function AreaSide() {
  return <PowSteps mod={mod} id="pr-3-4-b" Fig={Rect} />;
}
