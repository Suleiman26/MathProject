'use client';
/* A list of numbers as a row of soft chips, left to right (the statistics "תרגול נוסף" types of batch stats-c:
   st-2-2-b, st-2-3-a, st-2-3-c, st-2-4-c, st-2-5-a). vals: numbers, or null for the missing value (a dashed "?"
   chip). mark: indexes drawn in the accent colour (e.g. the middle ones); add: a value drawn as a new chip with a
   "+" (st-2-3-a). Styles: src/styles/qt-st-list.css (classes sls-*). */
import React from 'react';
import '@/styles/qt-st-list.css';
import { M } from '../new/rich';
import { th } from './num-check';

export default function Vals({ vals, mark = [], add = null, label, small = false }) {
  return (
    <ol className={`sls${small ? ' is-small' : ''}`} dir="ltr" aria-label={label}>
      {vals.map((v, i) => (
        <li key={i} className={`sls-v${v === null ? ' is-gap' : ''}${mark.includes(i) ? ' is-mark' : ''}`}>
          {v === null ? <M s="?" /> : <M s={th(v)} />}
        </li>
      ))}
      {add !== null && <li className="sls-v is-add"><span className="sls-plus" aria-hidden="true">+</span><M s={th(add)} /></li>}
    </ol>
  );
}
