'use client';
/* "מרימים עמודות" (qtypes st-1-1-d): a chip of tab "תרגול נוסף" in chapter "1. שכיחות ושכיחות יחסית" (list ./more.jsx; link
   ?ch=1. שכיחות ושכיחות יחסית&sub=תרגול נוסף&type=st-1-1-d). A list of answers (or percents) → the columns are built on the shared data
   step (src/components/data), then one number. Frame: ./more-run.jsx. Logic: ./raise-bars.js. Styles: src/styles/qt-st-bars.css */
import React from 'react';
import '@/styles/qt-st-bars.css';
import StepRun from './more-run';
import { Glued } from './more-ui';
import { M } from '../new/rich';
import { dataStep } from '@/components/data/DataStep';
import { TEXT, makeDeck, story, step1, ask2, rows2, check2, solved2 } from './raise-bars';

export default function RaiseBars() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="stb"
      view={(it) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-story"><Glued text={story(it)} /></p>
            {it.list ? <ol className="stb-list" aria-label="התשובות">{it.list.map((c, i) => <li key={i}>{c}</li>)}</ol>
              : <ul className="stb-pct">{it.cats.map((c, i) => <li key={c}><span>{c}</span><b><M s={`${it.p[i]}%`} /></b></li>)}</ul>}
          </>
        ),
        steps: [
          dataStep(step1(it)),
          {
            kind: 'num', label: TEXT.label2[it.kind], intro: <p className="srn-q"><Glued text={ask2(it)} /></p>, rows: rows2(it),
            check: (v) => check2(it, v), solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p>,
          },
        ],
        lesson: TEXT.lesson[it.kind],
      })}
    />
  );
}
