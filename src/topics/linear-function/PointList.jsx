'use client';
/* The points an exercise gives, one pill each (qtypes lf-2-1-c, lf-2-1-e): never two maths pieces side by side in a sentence.
   list = ["A(1, 1)", …]; order: each pill carries its number, as the points on the plane do. Styles: src/styles/qt-lf-graph-types.css */
import React from 'react';
import '@/styles/qt-lf-graph-types.css';
import { Glued } from '../statistics/more-ui';

export default function PointList({ list, order }) {
  const T = order ? 'ol' : 'ul';
  return <T className={`lfgt-list${order ? ' is-order' : ''}`}>{list.map((p, i) => <li key={i}>{order && <b>{i + 1}</b>}<Glued text={`[[${p}]]`} /></li>)}</T>;
}
