'use client';
/* "מוסיפים שניים" (qtypes st-2-4-f): a chip of tab "תרגול נוסף" in chapter "2. מדדים סטטיסטיים", group "חציון"
   (list ./more.jsx; link …&type=st-2-4-f). A list of three numbers; under it, apart from it, two empty places: add two
   numbers so that the median becomes the target, in two ways. The sorted list with its middle marked appears only
   after a wrong check, under the message. Frame: ./more-run.jsx. Step: src/components/tiles/TileStep.jsx.
   Logic: ./add-two.js. Styles: src/styles/qt-st-2-4-f.css (sad-*). */
import React from 'react';
import '@/styles/qt-st-2-4-f.css';
import StepRun from './more-run';
import Vals from './more-list';
import TileStep from '@/components/tiles/TileStep';
import { makeDeck, rules, stepText, after, lesson, TEXT } from './add-two.js';

const aside = (ts, it) => <Vals small vals={after(ts, it)} mark={[2]} label="הרשימה המסודרת" />;

export default function AddTwo() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="sad"
      view={(it) => ({
        title: TEXT.title,
        head: null,
        steps: [{
          kind: 'own', Comp: TileStep,
          props: { it, rules, text: stepText(it), aside, lead: <><Vals vals={it.list} label="הרשימה" /><span className="ptt-cap" dir="rtl">{TEXT.list}</span></> },
        }],
        lesson: lesson(it),
      })}
    />
  );
}
