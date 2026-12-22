'use client';
/* "הפער בין הריבועים" (qtypes ea-6-2-d): a chip of tab "תרגול נוסף" in chapter "1 — חוק הפילוג המורחב" (list ./more.jsx, MORE1; link
   …&type=ea-6-2-d). Step 2 = the shared slider step, the slider is the answer (src/components/slide). Frame: ../statistics/more-run.jsx.
   Logic: ./square-gap.js. */
import React, { useRef } from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-sl2.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { slideStep } from '@/components/slide/SlideStep';
import SizedRects from '@/components/slide/SizedRects';
import { Solved } from './b5-ui';
import { onceOnly } from './sl2-kit';
import { makeDeck, TEXT, ask1, rows1, check1, solved1, pic, spec, ask2, gap, lesson } from './square-gap';

/** the square cut at a; areas = write them in (the exercise part is over); tested = the last cut that was checked, grey */
function Cut({ S, a, tested, over, cap }) {
  const b = S - a, t = (v) => (over ? v : undefined), old = !over && tested !== null && tested !== undefined ? tested : null;
  return (
    <figure className="sl2-fig">
      <SizedRects
        box={[S, S]} px={140} alt={`ריבוע שצלעו ${S}, מחולק ל-${a} ול-${b}: שני ריבועים ושני מלבנים`}
        rects={[
          { x: 0, y: 0, w: a, h: a, tone: 'plain', text: t(a * a) }, { x: a, y: a, w: b, h: b, tone: 'plain', text: t(b * b) },
          { x: a, y: 0, w: b, h: a, tone: 'part', text: t(a * b) }, { x: 0, y: a, w: a, h: b, tone: 'part', text: t(a * b) },
        ]}
        cuts={old !== null && old !== a ? [{ x: old }, { y: old }] : []}
        lens={[{ side: 't', from: 0, to: a, at: 0, t: a }, { side: 't', from: a, to: S, at: 0, t: b }, { side: 'l', from: 0, to: a, at: 0, t: a }, { side: 'l', from: a, to: S, at: 0, t: b }]}
      />
      {cap && <figcaption>{old !== null && old !== a ? <><i className="sl2-dash" aria-hidden="true" /><Glued text={`החלוקה שבדקתם: [[${old}]] ו-[[${S - old}]]`} /></> : over ? <Glued text={`הפער: [[2 * ${a} * ${b} = ${gap(S, a)}]]`} /> : ' '}</figcaption>}
    </figure>
  );
}
export default function SquareGap() {
  const mem = useRef(new Set());
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea sl2 sl2-words"
      view={(it, st) => ({
        title: TEXT.title,
        head: null,
        steps: [
          { kind: 'num', label: TEXT.label1, intro: <><p className="srn-q"><Glued text={ask1(it)} /></p><Cut S={it.S} a={it.a0} over={!!st[0]} /></>, rows: rows1, check: onceOnly(mem.current, `${it.key}-1`, (x) => check1(it, x)), solved: <Solved text={solved1(it)} /> },
          slideStep({ ...spec(it), label: TEXT.label2, ask: ask2(it), stage: (view) => <Cut {...pic(it)(view)} cap />, free: !!st[1] }),
        ],
        lesson,
      })}
    />
  );
}
