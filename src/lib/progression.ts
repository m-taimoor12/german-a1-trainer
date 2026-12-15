// What is unlocked, what comes next, and how far each unit is.
import { units } from '@/content';
import type { Lesson, Unit } from '@/types/content';
import type { LessonRecord } from '@/store/progress';

type Done = Record<string, LessonRecord>;

export function unitProgress(unit: Unit, done: Done): { completed: number; total: number; ratio: number } {
  const completed = unit.lessons.filter((l) => done[l.id]).length;
  return { completed, total: unit.lessons.length, ratio: completed / unit.lessons.length };
}

/** Unit 1 is always open; the next opens once the previous unit is finished. */
export function isUnitUnlocked(unit: Unit, done: Done, unlockAll: boolean): boolean {
  if (unlockAll || unit.number === 1) return true;
  const prev = units.find((u) => u.number === unit.number - 1);
  return !prev || unitProgress(prev, done).ratio === 1;
}

/** Inside a unit, a lesson opens once the one before it is done. */
export function isLessonUnlocked(unit: Unit, lessonIndex: number, done: Done, unlockAll: boolean): boolean {
  if (!isUnitUnlocked(unit, done, unlockAll)) return false;
  if (unlockAll || lessonIndex === 0) return true;
  return Boolean(done[unit.lessons[lessonIndex - 1].id]);
}

/** The first unfinished lesson, in course order. */
export function nextLesson(done: Done): { unit: Unit; lesson: Lesson; index: number } | null {
  for (const unit of units) {
    const index = unit.lessons.findIndex((l) => !done[l.id]);
    if (index >= 0) return { unit, lesson: unit.lessons[index], index };
  }
  return null;
}

export function lessonWordCount(lesson: Lesson): number {
  return lesson.kind === 'grammar' ? 0 : lesson.words.length;
}
