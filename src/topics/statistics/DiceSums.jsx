'use client';
/* "איזה סכום סביר יותר?" (qtypes st-4-1-c): a chip of tab "תרגול נוסף" in chapter "4. הסתברות: מאורע משלים
   ודו-שלבי" (no groups; list ./more.jsx; link ?ch=4. הסתברות: מאורע משלים ודו-שלבי&sub=תרגול נוסף&type=st-4-1-c).
   Step 1: a prediction (סכום s1 / סכום s2 / לשניהם אותו סיכוי). Then the 6 × 6 table of sums comes in and step 2
   asks both probabilities (two fraction boxes). Once step 2 is over, the cells of s1 and s2 light up in two colours.
   Frame, double taps, banner: ./more-run.jsx. Logic: ./dice-sums.js. Styles: src/styles/qt-st-4-1-c.css (sds-*). */
import React from 'react';
import '@/styles/qt-st-4-1-c.css';
import StepRun from './more-run';
import { Glued } from './more-ui';
import { makeDeck, TEXT, story, opts, why1, wrong1, rows, check, solvedLines, lesson } from './dice-sums';

const D = [1, 2, 3, 4, 5, 6];
function Sums({ it, lit }) {
  const cls = (s) => (!lit ? '' : s === it.s1 ? ' is-a' : s === it.s2 ? ' is-b' : ' is-dim');
  return (
    <div className="sds-wrap">
      <table className={`sds-table${lit ? ' is-lit' : ''}`} dir="ltr" aria-label="כל הסכומים של שתי קוביות">
        <thead><tr><th scope="col" className="sds-corner">+</th>{D.map((j) => <th scope="col" key={j}>{j}</th>)}</tr></thead>
        <tbody>
          {D.map((i) => (
            <tr key={i}><th scope="row">{i}</th>{D.map((j) => <td key={j} className={`sds-cell${cls(i + j)}`}>{i + j}</td>)}</tr>
          ))}
        </tbody>
      </table>
      {lit && (
        <ul className="sds-keys">
          <li className="is-a"><i aria-hidden="true" />סכום {it.s1}: {it.w1}</li>
          <li className="is-b"><i aria-hidden="true" />סכום {it.s2}: {it.w2}</li>
        </ul>
      )}
    </div>
  );
}

export default function DiceSums() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="sds"
      view={(it, st) => ({
        title: TEXT.title,
        head: <p className="srn-q"><Glued text={story(it)} /></p>,
        steps: [
          { kind: 'choice', label: TEXT.label1, opts: opts(it), right: it.right, why: why1, wrong: wrong1, wide: true },
          {
            kind: 'num', label: TEXT.label2, rows: rows(it), check: (v) => check(it, v),
            intro: <Sums it={it} lit={st[1] !== undefined} />,
            solved: solvedLines(it).map((l, i) => <p className="srn-solved-ln" key={i}><Glued text={l} /></p>),
          },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
