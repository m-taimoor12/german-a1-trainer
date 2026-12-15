// Spaced repetition (a compact SM-2 variant tuned for short exam preparation).
// Each learned word has a card; "due" is the day it should be reviewed next.
import { addDays } from './dates';

export type Grade = 'again' | 'hard' | 'good' | 'easy';

export interface SrsCard {
  due: string; // YYYY-MM-DD
  interval: number; // days
  ease: number; // multiplier, min 1.3
  reps: number; // successful reviews in a row
  lapses: number; // times forgotten
}

const MIN_EASE = 1.3;
const MAX_INTERVAL = 30; // the exam is close, so keep words in rotation

export function newCard(today: string): SrsCard {
  // Freshly learned words come back tomorrow.
  return { due: addDays(today, 1), interval: 1, ease: 2.5, reps: 0, lapses: 0 };
}

export function review(card: SrsCard, grade: Grade, today: string): SrsCard {
  let { interval, ease, reps, lapses } = card;

  switch (grade) {
    case 'again':
      lapses += 1;
      reps = 0;
      ease = Math.max(MIN_EASE, ease - 0.2);
      interval = 0; // see it again today
      break;
    case 'hard':
      ease = Math.max(MIN_EASE, ease - 0.15);
      interval = Math.max(1, Math.round(interval * 1.2));
      reps += 1;
      break;
    case 'good':
      interval = reps === 0 ? 1 : reps === 1 ? 3 : Math.round(interval * ease);
      reps += 1;
      break;
    case 'easy':
      interval = reps === 0 ? 3 : Math.round(Math.max(interval, 1) * ease * 1.3);
      ease += 0.15;
      reps += 1;
      break;
  }

  interval = Math.min(interval, MAX_INTERVAL);
  return { due: addDays(today, interval), interval, ease: +ease.toFixed(2), reps, lapses };
}

export function isDue(card: SrsCard, today: string): boolean {
  return card.due <= today;
}

/** Human label for the next interval a grade would give, e.g. "3d". */
export function previewInterval(card: SrsCard, grade: Grade, today: string): string {
  const next = review(card, grade, today);
  return next.interval === 0 ? 'now' : `${next.interval}d`;
}
