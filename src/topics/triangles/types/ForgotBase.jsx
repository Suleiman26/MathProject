'use client';
/* qtype tri-3-6-c "זווית הבסיס שנשכחה" (chapter 3, "הגדרות ותכונות"): the wrong line, then the right angle. Logic: ./forgot-base.js */
import React from 'react';
import '@/styles/qt-tri-more.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { lineStep, LINE_TEXT } from '../../equations-advanced/more-kit';
import GeoFig from '@/components/geo/GeoFig';
import { TEXT, makeDeck } from './forgot-base';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: (
    <>
      <p className="srn-story tm-story"><Glued text={it.text} /></p>
      <GeoFig fig={it.fig} h={200} veil={it.veil(!!st[1])} label={it.figLabel} />
    </>
  ),
  steps: [
    lineStep(it),
    { kind: 'num', label: LINE_TEXT.label2, rows: [{ name: it.name, unit: '°' }], check: it.check, solved: <p className="srn-solved-ln"><Glued text={it.solved} /></p> },
  ],
});
export default function ForgotBase() { return <StepRun makeDeck={makeDeck} view={view} cls="tm" />; }
