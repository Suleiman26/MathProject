'use client';
/* OwnEq: "מוסיפים משוואה" beside one answer box: the student writes an equation, solves it line by line (./SolveInSteps.jsx), and x goes into
   the box. The equation is judged by its meaning (./own-eq.js): every right form, never one that is right by chance.
   USAGE (StepRun num step): { kind: 'num', …, tool: (box) => <OwnEq eq={it.eq} {...box} /> }
     eq = { spec (see ./own-eq.js), standard: '35h/2 = 294', ask: 'what to write' } */
import React from 'react';
import '@/styles/own-calc.css';
import SolveInSteps from './SolveInSteps';
import { checkOwn } from './own-eq';

export default function OwnEq({ eq, fill }) {
  return (
    <div className="oeq"><SolveInSteps standard={eq.standard} tone="topic" openText="מוסיפים משוואה" doneText="התשובה כבר כתובה למטה. לחצו על בדיקה" onSolved={fill}
      write={{ ask: eq.ask, extras: '', letter: eq.spec.letter || 'x', check: (s) => checkOwn(eq.spec, s) }} /></div>
  );
}
