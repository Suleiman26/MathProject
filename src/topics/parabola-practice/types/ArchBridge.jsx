'use client';
/* "גשר בצורת קשת" (qtypes pp-11-1-c): chip of tab "תרגול נוסף" in chapter "11. חקירה מלאה" (list ../more.jsx FULL_MORE;
   link ?ch=11. חקירה מלאה&sub=תרגול נוסף&type=pp-11-1-c). The arch of a bridge / a gate: its width, its highest point, and
   where it is at least L metres high. Frame: PPRun (./pp-ui.jsx). Logic: ./arch-bridge.js */
import React from 'react';
import '@/styles/qt-pp-5.css';
import { PPRun, Glued } from './pp-ui';
import {
  makeDeck, TEXT, title, head, formula, ask1, rows1, check1, solved1, rows2, check2, solved2, ask3, rows3, check3, solved3,
} from './arch-bridge';

const step = (label, ask, rows, check, solved) => ({
  kind: 'num', label, rows, check,
  intro: <p className="srn-ask"><Glued text={ask} /></p>,
  solved: <p className="srn-solved-ln"><Glued text={solved} /></p>,
});

export default function ArchBridge() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="pp5"
      view={(it) => ({
        title: title(it),
        head: <><p className="srn-story"><Glued text={head(it)} /></p><p className="pp5-f"><Glued text={formula(it)} /></p></>,
        steps: [
          step(TEXT.label1, ask1(it), rows1, (v) => check1(it, v), solved1(it)),
          step(TEXT.label2, TEXT.ask2, rows2, (v) => check2(it, v), solved2(it)),
          step(TEXT.label3, ask3(it), rows3, (v) => check3(it, v), solved3(it)),
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
