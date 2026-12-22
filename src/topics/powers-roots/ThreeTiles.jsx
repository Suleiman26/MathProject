'use client';
/* "שלושה אריחים" (qtypes pr-3-1-d): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "א. כפל פשוט"
   (list ./more.jsx; link …&type=pr-3-1-d). The target and □ · □ · □ with six power tiles: find all the ways.
   Frame: src/topics/statistics/more-run.jsx. Step: src/components/tiles/TileStep.jsx. Logic: ./three-tiles.js. */
import React from 'react';
import StepRun from '@/topics/statistics/more-run';
import TileStep from '@/components/tiles/TileStep';
import { M } from '../new/rich';
import { makeDeck, rules, stepText, target, lesson, TEXT } from './three-tiles.js';

export default function ThreeTiles() {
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
