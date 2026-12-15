// Chooses which words and grammar checks go into the daily quiz and practice rounds.
import type { CheckQuestion, Word } from '@/types/content';
import { findLesson, findWord, units, unitWords } from '@/content';
import type { LessonRecord, PronunciationRecord } from '@/store/progress';
import type { SrsCard } from '@/lib/srs';
import { isDue } from '@/lib/srs';
import { shuffle } from '@/lib/utils';

export interface LearnerState {
  cards: Record<string, SrsCard>;
  lessons: Record<string, LessonRecord>;
  mistakes: Record<string, number>;
  pronunciation: Record<string, PronunciationRecord>;
}

/** Words the learner has met (in finished lessons). */
export function learnedWords(s: LearnerState): Word[] {
  return Object.keys(s.cards).map((id) => findWord(id)?.word).filter((w): w is Word => Boolean(w));
}

/**
 * Daily quiz words, most useful first:
 * due for review → often wrong → badly pronounced → anything learned.
 * Brand-new learners get Unit 1 words.
 */
export function dailyQuizWords(s: LearnerState, today: string, n = 10): Word[] {
  const learned = learnedWords(s);
  if (learned.length < 4) return shuffle(unitWords(units[0])).slice(0, n);

  const score = (w: Word) =>
    (s.cards[w.id] && isDue(s.cards[w.id], today) ? 4 : 0) +
    Math.min(s.mistakes[w.id] ?? 0, 6) +
    (s.pronunciation[w.id] && s.pronunciation[w.id].best < 70 ? 2 : 0) +
    Math.random() * 2; // keep it fresh every day
  return [...learned].sort((a, b) => score(b) - score(a)).slice(0, n);
}

/** Words answered wrong most often. */
export function weakWords(s: LearnerState, n = 12): Word[] {
  return Object.entries(s.mistakes)
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => findWord(id)?.word)
    .filter((w): w is Word => Boolean(w))
    .slice(0, n);
}

/** Grammar checks from finished grammar lessons (or Unit 1 for beginners). */
export function learnedChecks(s: LearnerState): { check: CheckQuestion; id: string }[] {
  const ids = Object.keys(s.lessons).length ? Object.keys(s.lessons) : units[0].lessons.map((l) => l.id);
  return ids.flatMap((id) => {
    const l = findLesson(id)?.lesson;
    return l && l.kind === 'grammar' ? l.checks.map((check, i) => ({ check, id: `chk:${l.id}:${i}` })) : [];
  });
}

/** All grammar checks of one unit. */
export function unitChecks(unitId: string): { check: CheckQuestion; id: string }[] {
  const unit = units.find((u) => u.id === unitId);
  if (!unit) return [];
  return unit.lessons.flatMap((l) => (l.kind === 'grammar' ? l.checks.map((check, i) => ({ check, id: `chk:${l.id}:${i}` })) : []));
}
