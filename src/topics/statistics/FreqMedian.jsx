'use client';
/* "חציון מטבלת שכיחויות" (qtypes st-2-4-a): a chip of tab "תרגול נוסף" in chapter "2. מדדים סטטיסטיים", group "חציון"
   (list ./more.jsx; link …&type=st-2-4-a). A vertical frequency table (value | frequency; fits 320px). Step 1: how many
   data. Step 2: the middle place(s) (one box, or two for an even count). Then the table gets a 3rd column "מקומות"
   (1–3, 4–8, …) Step 3: the median; only after it the row(s) holding the middle place(s) light up.
   Frame: ./more-run.jsx. Logic: ./freq-median.js. Styles: src/styles/qt-st-2-4-a.css (sft-*). */
import React from 'react';
import '@/styles/qt-st-2-4-a.css';
import StepRun from './more-run';
import { Glued } from './more-ui';
import { M } from '../new/rich';
import { makeDeck, TEXT, ROWS1, rows2, ROWS3, ask2, check1, check2, check3, solved1, solved2, solved3, lesson, places } from './freq-median';

function Table({ it, showPlaces, done }) {
  const pl = places(it.f);
  return (
    <table className={`sft-table${showPlaces ? ' has-places' : ''}`}>
      <thead>
        <tr><th scope="col">{it.st.col1}</th><th scope="col">{it.st.col2}</th>{showPlaces && <th scope="col" className="sft-pl">{TEXT.places}</th>}</tr>
      </thead>
      <tbody>
        {it.vals.map((v, i) => {
          const mid = done && it.rows.includes(i); // lit only after step 3: finding the row is the skill
          return (
            <tr key={v} className={`${mid ? 'is-mid' : ''}${mid && done ? ' is-done' : ''}`}>
              <td><M s={String(v)} /></td>
              <td><M s={String(it.f[i])} /></td>
              {showPlaces && <td className="sft-pl"><M s={pl[i][0] === pl[i][1] ? String(pl[i][0]) : `${pl[i][0]}–${pl[i][1]}`} /></td>}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export default function FreqMedian() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="sft"
      view={(it, st) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-story">{it.st.story}</p>
            <Table it={it} showPlaces={!!st[1]} done={!!st[2]} />
          </>
        ),
        steps: [
          { kind: 'num', label: TEXT.label1, rows: ROWS1, check: (v) => check1(it, v), solved: <p className="srn-solved-ln"><Glued text={solved1(it)} /></p> },
          {
            kind: 'num', label: TEXT.label2, rows: rows2(it), check: (v) => check2(it, v),
            intro: <p className="srn-q"><Glued text={ask2(it)} /></p>,
            solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p>,
          },
          { kind: 'num', label: TEXT.label3, rows: ROWS3, check: (v) => check3(it, v), solved: <p className="srn-solved-ln"><Glued text={solved3(it)} /></p> },
        ],
        lesson,
      })}
    />
  );
}
