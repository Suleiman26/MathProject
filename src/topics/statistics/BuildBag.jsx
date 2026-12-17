'use client';
/* "בנו את השקית" (qtypes st-3-1-b): a chip of tab "תרגול נוסף" in chapter "3. הסתברות" (no groups; list ./more.jsx;
   link ?ch=3. הסתברות&sub=תרגול נוסף&type=st-3-1-b). N grey balls in a bag ("?"); one number step with three boxes
   (one per colour). Solved or shown: the balls take their colours (a short stagger) + the three calculations.
   Frame, double taps, banner: ./more-run.jsx. Logic: ./build-bag.js. Styles: src/styles/qt-st-3-1-b.css (sbb-*). */
import React from 'react';
import '@/styles/qt-st-3-1-b.css';
import StepRun from './more-run';
import { Glued } from './more-ui';
import { makeDeck, TEXT, story, question, rows, check, balls, solvedLines, lesson } from './build-bag';

function Bag({ it, open }) {
  const list = balls(it);
  return (
    <div className={`sbb-bag${open ? ' is-open' : ''}`} style={{ '--cols': Math.min(10, Math.ceil(it.N / 2)) }} role="img" aria-label={open ? 'השקית בצבעים' : `שקית עם ${it.N} כדורים`}>
      {list.map((c, i) => <span key={i} className={`sbb-ball is-${c}`} style={{ '--i': i }} />)}
    </div>
  );
}

export default function BuildBag() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="sbb"
      view={(it, st) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-story"><Glued text={story(it)} /></p>
            <Bag it={it} open={st[0] !== undefined} />
            <p className="srn-q"><Glued text={question()} /></p>
          </>
        ),
        steps: [{
          kind: 'num', label: TEXT.label, rows: rows(it), check: (v) => check(it, v),
          solved: solvedLines(it).map((l, i) => <p className="srn-solved-ln" key={i}><Glued text={l} /></p>),
        }],
        lesson: lesson(it),
      })}
    />
  );
}
