'use client';
/* qtype tri-4-1-c "מה חסר לחפיפה?" (chapter 4): two equalities stay, a third one changes: which theorem, or not enough? Logic: ./what-missing.js */
import React from 'react';
import StepRun from '../../statistics/more-run';
import { ChoiceFig, Given } from './a3-kit';
import { Drawn, Facts } from './a5-kit.jsx';
import { NO, TEXT, makeDeck } from './what-missing';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <Given tag="המטרה" title={it.title} sub={it.text} />,
  steps: it.steps.map((s, i) => ({
    kind: 'own', Comp: ChoiceFig,
    props: {
      step: { ...s, intro: <Facts facts={s.base} isNew={s.add} label="שלושת הנתונים" /> }, second: i > 0, last: i === 2, before: [0, 1].every((k) => st[k] && st[k].ok),
      after: s.right === NO ? <Drawn fig={it.fig} h={it.h} label={it.figLabel} cap={it.cap} /> : null,
    },
  })),
});
export default function WhatMissing() { return <StepRun makeDeck={makeDeck} view={view} cls="tc tg tg-six" />; }
