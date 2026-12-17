'use client';
/* "חצי-חצי של יוסי" (qtypes st-3-1-c): a chip of tab "תרגול נוסף" in chapter "3. הסתברות" (no groups; list
   ./more.jsx; link ?ch=3. הסתברות&sub=תרגול נוסף&type=st-3-1-c). The situation, Yossi's claim in a speech bubble,
   then three steps: נכון / לא נכון (choice) → the reason (three choices, each with numbers) → the right
   probability (one fraction box). Frame, double taps, banner: ./more-run.jsx. Logic: ./half-half.js.
   Styles: src/styles/qt-st-3-1-c.css (classes shh-*). */
import React from 'react';
import '@/styles/qt-st-3-1-c.css';
import StepRun from './more-run';
import { Glued } from './more-ui';
import { makeDeck, TEXT, claim, tfOpts, tfRight, tfWrong, reasonWrong, reasonWhy, check, solvedLine, lesson } from './half-half';

export default function HalfHalf() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="shh"
      view={(it) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-story"><Glued text={it.setup} /></p>
            <figure className="shh-say">
              <span className="shh-who" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="8.5" r="4" fill="currentColor" /><path d="M4.5 20.5c.8-4 3.8-6.2 7.5-6.2s6.7 2.2 7.5 6.2" fill="currentColor" /></svg></span>
              <blockquote className="shh-bubble"><span className="shh-name">יוסי:</span> <Glued text={claim(it)} /></blockquote>
            </figure>
          </>
        ),
        steps: [
          { kind: 'choice', label: TEXT.label1, opts: tfOpts, right: tfRight(it), wrong: tfWrong(it) },
          { kind: 'choice', label: TEXT.label2, ask: 'בחרו את הנימוק הנכון:', opts: it.opts, right: 'right', why: reasonWhy(it), wrong: (said) => reasonWrong(it, said) },
          {
            kind: 'num', label: TEXT.label3, rows: [{ name: 'ההסתברות', frac: true }], check: (v) => check(it, v),
            solved: <p className="srn-solved-ln"><Glued text={solvedLine(it)} /></p>,
          },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
