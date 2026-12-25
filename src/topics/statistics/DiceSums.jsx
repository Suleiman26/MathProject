'use client';
/* "איזה סכום סביר יותר?" (qtypes st-4-1-c): a chip of tab "תרגול נוסף" in chapter "4. הסתברות: מאורע משלים
   ודו-שלבי" (no groups; list ./more.jsx; link ?ch=4. הסתברות: מאורע משלים ודו-שלבי&sub=תרגול נוסף&type=st-4-1-c).
   Step 1: a prediction (סכום s1 / סכום s2 / לשניהם אותו סיכוי). Then the 6 × 6 table of sums comes in, with
   the cells of s1 (orange squares) and s2 (violet circles) marked and counted (fixes board #218), and step 2 asks both
   probabilities (two fraction boxes).
   Frame, double taps, banner: ./more-run.jsx. Logic: ./dice-sums.js. Styles: src/styles/qt-st-4-1-c.css (sds-*). */
import React, { useEffect, useRef } from 'react';
import '@/styles/qt-st-4-1-c.css';
import StepRun from './more-run';
import { Glued, bringUp } from './more-ui';
import { onceCheck } from './once-check';
import { makeDeck, TEXT, story, opts, why1, wrong1, caption, cellsN, rows, check, solvedLines, lesson } from './dice-sums';

const D = [1, 2, 3, 4, 5, 6];
function Sums({ it }) {
  const box = useRef(null);
  // the table is the answer to "why": it comes fully into view
  useEffect(() => {
    const t = setTimeout(() => bringUp(box.current), 420);
    return () => clearTimeout(t);
  }, []);
  const cls = (s) => (s === it.s1 ? ' is-a' : s === it.s2 ? ' is-b' : ' is-dim');
  return (
    <div className="sds-wrap" ref={box}>
      <p className="sds-cap">{caption}</p>
      <table className="sds-table" dir="ltr" aria-label="כל הסכומים של שתי קוביות">
        <thead><tr><th scope="col" className="sds-corner">+</th>{D.map((j) => <th scope="col" key={j}>{j}</th>)}</tr></thead>
        <tbody>
          {D.map((i) => (
            <tr key={i}><th scope="row">{i}</th>{D.map((j) => <td key={j} className={`sds-cell${cls(i + j)}`}><span>{i + j}</span></td>)}</tr>
          ))}
        </tbody>
      </table>
      <ul className="sds-keys">
        <li className="is-a"><i aria-hidden="true" /><span><Glued text={`סכום [[${it.s1}]]: ${cellsN(it.w1)}`} /></span></li>
        <li className="is-b"><i aria-hidden="true" /><span><Glued text={`סכום [[${it.s2}]]: ${cellsN(it.w2)}`} /></span></li>
      </ul>
    </div>
  );
}

export default function DiceSums() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="sds"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="srn-q"><Glued text={story(it)} /></p>,
        steps: [
          { kind: 'choice', label: TEXT.label1, opts: opts(it), right: it.right, why: why1(it), wrong: wrong1(it), wide: true },
          {
            kind: 'num', label: TEXT.label2, rows: rows(it), check: (v) => onceCheck(it, 'p', v, (x) => check(it, x)),
            intro: <Sums it={it} />,
            solved: solvedLines(it).map((l, i) => <p className="srn-solved-ln" key={i}><Glued text={l} /></p>),
          },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
