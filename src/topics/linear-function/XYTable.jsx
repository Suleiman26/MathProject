'use client';
/* A small two-row table for the linear-function "תרגול נוסף" types lf-3-1-b and lf-3-1-h: a row of x over a row of
   y, read left to right like the math (dir ltr), the two headers first. Plain markup, not a tool.
   head: the two header texts (Glued: '[[x]]' or Hebrew words); mark: column indexes drawn as marked (e.g. the two
   columns with the same x once the answer is known). Styles: src/styles/qt-lf-table.css (classes lft-). */
import React from 'react';
import '@/styles/qt-lf-table.css';
import { Glued } from '../statistics/more-ui';

export default function XYTable({ xs, ys, head = ['[[x]]', '[[y]]'], mark = [], label }) {
  const cell = (i, v) => <td key={i} className={`lft-c${mark.includes(i) ? ' is-mark' : ''}`}><Glued text={`[[${v}]]`} /></td>;
  return (
    <div className="lft-wrap">
      <table className="lft" dir="ltr" aria-label={label}>
        <tbody>
          <tr><th scope="row" className="lft-h"><Glued text={head[0]} /></th>{xs.map((x, i) => cell(i, x))}</tr>
          <tr><th scope="row" className="lft-h"><Glued text={head[1]} /></th>{ys.map((y, i) => cell(i, y))}</tr>
        </tbody>
      </table>
    </div>
  );
}
