'use client';
/* The lettered template that comes with a typed step of ineq-1-1-a and ineq-3-1-d: one Hebrew line, the template
   (../equations-advanced/Slots.jsx, imported, not copied) and a quiet hint. Styles: src/styles/qt-iq-slots.css (iqs-) */
import React from 'react';
import { Glued } from './iq-ui';
import Slots from '../equations-advanced/Slots';

export default function SlotLine({ line, parts, hint }) {
  return (
    <div className="iqs-intro">
      <p className="srn-ask"><Glued text={line} /></p>
      <Slots parts={parts} />
      {hint && <p className="iqs-hint"><Glued text={hint} /></p>}
    </div>
  );
}
