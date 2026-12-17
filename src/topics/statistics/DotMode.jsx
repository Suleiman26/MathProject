'use client';
/* "שכיח מדיאגרמת נקודות" (qtypes st-2-2-g): a chip of tab "תרגול נוסף" in chapter "2. מדדים סטטיסטיים", group "שכיח"
   (list ./more.jsx; link …&type=st-2-2-g). A dot plot drawn in HTML (crisp at any width): one column of dots per value,
   the number line UNDER the columns with ticks, the value labels below the line (never on it), the axis name under
   them. Step 1: the mode (its column turns accent). Step 2: a counting question (the counted columns get a soft band).
   Frame: ./more-run.jsx. Logic: ./dot-mode.js. Styles: src/styles/qt-st-2-2-g.css (sdp-*). */
import React from 'react';
import '@/styles/qt-st-2-2-g.css';
import StepRun from './more-run';
import { Glued } from './more-ui';
import { M } from '../new/rich';
import { makeDeck, TEXT, ROWS1, rows2, question, check1, check2, solved1, solved2, lesson, inside } from './dot-mode';

function DotPlot({ it, showMode, showIn }) {
  const top = Math.max(...it.f);
  const L = it.vals.length;
  return (
    <figure className="sdp-fig" aria-label={`דיאגרמת נקודות: ${it.vals.map((v, i) => `${v}: ${it.f[i]}`).join(', ')}`}>
      <div className="sdp-plot" dir="ltr" style={{ '--sdp-n': L, '--sdp-top': top }}>
        {it.vals.map((v, i) => {
          const isMode = showMode && v === it.mode;
          const isIn = showIn && inside(it.kind, v, it.k);
          return (
            <div key={v} className={`sdp-col${isMode ? ' is-mode' : ''}${isIn ? ' is-in' : ''}`} style={{ gridColumn: i + 1 }}>
              {Array.from({ length: it.f[i] }, (_, k) => <span className="sdp-dot" key={k} />)}
            </div>
          );
        })}
        <div className="sdp-axis" aria-hidden="true">{it.vals.map((v) => <span key={v} />)}</div>
        {it.vals.map((v, i) => (
          <span key={`l${v}`} className={`sdp-lab${showMode && v === it.mode ? ' is-mode' : ''}`} style={{ gridColumn: i + 1 }}><M s={String(v)} /></span>
        ))}
      </div>
      <figcaption className="sdp-cap">{it.st.axis}</figcaption>
    </figure>
  );
}

export default function DotMode() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="sdp"
      view={(it, st) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-story">{it.st.story}</p>
            <DotPlot it={it} showMode={!!st[0]} showIn={!!st[1]} />
          </>
        ),
        steps: [
          { kind: 'num', label: TEXT.label1, rows: ROWS1, check: (v) => check1(it, v), solved: <p className="srn-solved-ln"><Glued text={solved1(it)} /></p> },
          {
            kind: 'num', label: TEXT.label2, rows: rows2(it), check: (v) => check2(it, v),
            intro: <p className="srn-q"><Glued text={question(it)} /></p>,
            solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p>,
          },
        ],
        lesson,
      })}
    />
  );
}
