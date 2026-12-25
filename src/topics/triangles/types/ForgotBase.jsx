'use client';
/* qtype tri-3-6-c "זווית הבסיס שנשכחה" (chapter 3, "הגדרות ותכונות"): the wrong line, then the right angle. Logic: ./forgot-base.js */
import React from 'react';
import '@/styles/qt-tri-more.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { lineStep, LINE_TEXT, oneDeck } from '../../equations-advanced/more-kit';
import GeoFig from '@/components/geo/GeoFig';
import { TEXT, makeDeck } from './forgot-base';

const deck = oneDeck(makeDeck);
const Fig = ({ it, over }) => <GeoFig fig={it.fig} h="snug" veil={it.veil(over)} label={it.figLabel} />;
// phones: the lines and the keypad push the figure of the head off the screen, so step 2 comes with its own copy, right
// above the box (new content under the lines: nothing on the screen moves). Wider screens see the head's figure all along
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: (
    <>
      <p className="srn-story tm-story"><Glued text={it.text} /></p>
      <Fig it={it} over={!!st[1]} />
    </>
  ),
  steps: [
    lineStep(it),
    { kind: 'num', label: LINE_TEXT.label2, intro: <div className="tm-again"><Fig it={it} over={!!st[1]} /></div>, rows: [{ name: it.name, unit: '°' }], check: it.check, solved: <p className="srn-solved-ln"><Glued text={it.solved} /></p> },
  ],
});
export default function ForgotBase() { return <StepRun makeDeck={deck} view={view} cls="tm" />; }
