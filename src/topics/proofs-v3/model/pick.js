/* Proofs v3: the pure part of a multiple-choice question (../Pick.jsx). Tested in fixes2.test.mjs. */
import { shuffled } from './problem.js';

const YES_NO = /^(כן|לא)(\s|$|[ —:,.])/;
/** The order the choices are shown in (authored indices): a stable shuffle per question, so the right one is not
    always first. A yes/no pair ("כן" / "לא…") keeps its authored order; `order: 'fixed'` forces it. */
export function choiceOrder(q) {
  const idx = q.choices.map((_, i) => i);
  const yesNo = q.choices.length === 2 && q.choices.some((c) => YES_NO.test(c));
  return q.order === 'fixed' || yesNo ? idx : shuffled(idx, `${q.id}:choices`);
}
/** One tap on choice i. state = { picked:[indices], end:null|{ right, second } } → the next state (the same object when
    the tap changes nothing: after the end, or the same wrong choice tapped again — a nervous double tap counts once). */
export function pickStep(state, i, q, once = false) {
  const { picked, end } = state;
  if (end || picked.includes(i)) return state;
  if (i === q.answer) return { picked: [...picked, i], end: { right: picked.length === 0, second: picked.length > 0 } };
  const next = [...picked, i];
  return { picked: next, end: once || next.length >= 2 ? { right: false, second: false } : null };
}
