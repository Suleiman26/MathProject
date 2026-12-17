'use client';
/* Shared pieces of the chapter-2 "discover" types (qtypes pr-2-2-e, pr-2-3-d, pr-2-4-f, pr-2-6-d): Hebrew text
   with [[math]] kept on one line, the − / slider / + control, scrolling helpers and the window click guard.
   Styles: src/styles/qt-pr-2-kit.css (classes pk-; the type's root carries class "pk"). Additive only:
   no older type uses it. */
import React, { useEffect } from 'react';
import '@/styles/qt-pr-2-kit.css';
import { M } from '../new/rich';

export const AGAIN_MS = 400;
export const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
export const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
export const focusQuiet = (el) => { if (el && el.isConnected) { try { el.focus({ preventScroll: true }); } catch (e) {} } };
export const nb = (s) => String(s).replace(/ /g, ' ');

export function topLimit() {
  try { const tb = document.querySelector('.mp-topbar'); return (tb ? Math.max(0, tb.getBoundingClientRect().bottom) : 0) + 12; } catch (e) { return 70; }
}
/** bring el's bottom on screen, never pushing `keep` under the top bar */
export function bringUp(el, keep) {
  if (!el || !el.isConnected) return;
  let over = el.getBoundingClientRect().bottom - (window.innerHeight - 12);
  if (keep && keep.isConnected) over = Math.min(over, keep.getBoundingClientRect().top - topLimit());
  if (over > 0) window.scrollBy({ top: over, behavior: fine() ? 'smooth' : 'instant' });
}
/** a new card: the tab panel's top just under the returning top bar (−68) */
export function toPanel(el) {
  try {
    const p = el && (el.closest('[role="tabpanel"]') || el);
    if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
  } catch (e) {}
}
/** the end of a card: the step must not sit under the top bar, then `end` comes on screen */
export function showEnd(step, end, keep) {
  try {
    if (step && step.isConnected) {
      const limit = topLimit();
      const y = step.getBoundingClientRect().top;
      if (y < limit) window.scrollBy(0, y - limit);
    }
    bringUp(end, keep);
  } catch (e) {}
}

export const countLine = (k) => (k === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${k} תרגילים`);

/** Hebrew with [[math]]: the math piece stays on one line with "ב-" / "ל-" / "מ-" / "ו-" before it and the
    punctuation after it */
export function Glued({ text }) {
  const seg = String(text).split(/(\[\[.*?\]\])/);
  const out = [];
  for (let i = 0; i < seg.length; i++) {
    const s = seg[i];
    if (!s.startsWith('[[')) { out.push(s); continue; }
    const before = /(?:^|\s)((?:ב-|ל-|מ-|ו-|ש-|כ-)?)$/.exec(out.length ? out[out.length - 1] : '');
    const pre = before ? before[1] : '';
    if (pre) out[out.length - 1] = out[out.length - 1].slice(0, -pre.length);
    const after = /^[,.:;?!]+/.exec(seg[i + 1] || '');
    const post = after ? after[0] : '';
    if (post) seg[i + 1] = seg[i + 1].slice(post.length);
    // a long equality may break after an "=" (only there; the CSS lets it wrap in messages and lessons)
    out.push(<span className="pk-glue" key={i}>{pre}{pre ? '\u2060' : ''}<M s={nb(s.slice(2, -2)).replace(/\u00a0=\u00a0/g, '\u00a0= ')} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

/** one exponent slider: "name = v" chip, label, − / range / + (44px taps) */
export function Slider({ name, label, value, min, max, onChange, disabled }) {
  const set = (v) => { if (!disabled) onChange(Math.min(max, Math.max(min, v))); };
  return (
    <div className={`pk-sl${disabled ? ' is-off' : ''}`}>
      <div className="pk-slhead">
        <span className="pk-slname"><M s={nb(`${name} = ${value}`)} /></span>
        <span className="pk-sllab">{label}</span>
      </div>
      <div className="pk-slrow" dir="ltr">
        <button type="button" className="btn pk-step" onClick={() => set(value - 1)} disabled={disabled || value <= min} aria-label={`${label}: פחות`}>−</button>
        <input
          type="range" min={min} max={max} step={1} value={value} disabled={disabled} className="pk-range"
          style={{ '--pk-p': `${((value - min) / (max - min)) * 100}%` }}
          onChange={(x) => set(Number(x.target.value))} aria-label={label} aria-valuetext={`${name} = ${value}`}
        />
        <button type="button" className="btn pk-step" onClick={() => set(value + 1)} disabled={disabled || value >= max} aria-label={`${label}: יותר`}>+</button>
      </div>
    </div>
  );
}

/** window capture-phase click guard (mp-runtime listens on the document in the capture phase):
    `rules` = [[selector, () => blocked?], …], checked against the clicked element inside `wrap` */
export function useClickGuard(wrap, rules) {
  useEffect(() => {
    const guard = (e) => {
      const el = e.target && e.target.closest ? e.target : null;
      if (!el || !wrap.current) return;
      for (const [sel, blocked] of rules.current) {
        const t = el.closest(sel);
        if (t && wrap.current.contains(t)) {
          if (blocked()) { e.stopPropagation(); e.preventDefault(); }
          return;
        }
      }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, [wrap, rules]);
}
