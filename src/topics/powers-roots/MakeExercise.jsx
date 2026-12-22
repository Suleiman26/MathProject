'use client';
/* "ממציאים תרגיל" (qtypes pr-3-7-f): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "ז. ביטוי מעורב"
   (list ./more.jsx; link …&type=pr-3-7-f). The target and □ · □ ÷ □ with seven tiles, two of them powers of a power.
   Frame: src/topics/statistics/more-run.jsx. Step: src/components/tiles/TileStep.jsx. Logic: ./make-exercise.js. */
import React from 'react';
import StepRun from '@/topics/statistics/more-run';
import TileStep from '@/components/tiles/TileStep';
import { M } from '../new/rich';
import { makeDeck, rules, stepText, target, lesson, TEXT } from './make-exercise.js';

export default function MakeExercise() {
  return (
    <StepRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: null,
        steps: [{ kind: 'own', Comp: TileStep, props: { it, rules, text: stepText(it), lead: <span className="tls-lead"><M s={target(it)} /><span className="tls-eq">=</span></span> } }],
        lesson: lesson(it),
      })}
    />
  );
}
