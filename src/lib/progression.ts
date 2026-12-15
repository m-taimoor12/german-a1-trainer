// What is unlocked, what comes next, and how far each unit is.
//   lessons of a unit → unit test (pass 70%) → next unit opens
//   all unit tests passed → A1 final exam (pass 60%) → next level opens
import { units } from '@/content';
import type { Lesson, Unit } from '@/types/content';
import type { LessonRecord, TestRecord } from '@/store/progress';

type Done = Record<string, LessonRecord>;
type Tests = Record<string, TestRecord>;

export const UNIT_TEST_PASS = 70;
export const EXAM_PASS = 60;

export function unitProgress(unit: Unit, done: Done): { completed: number; total: number; ratio: number } {
  const completed = unit.lessons.filter((l) => done[l.id]).length;
  return { completed, total: unit.lessons.length, ratio: completed / unit.lessons.length };
}

/** All lessons of the unit are finished. */
export function lessonsComplete(unit: Unit, done: Done): boolean {
  return unitProgress(unit, done).ratio === 1;
}

/** Unit 1 is always open; the next opens once the previous unit's test is passed. */
export function isUnitUnlocked(unit: Unit, _done: Done, unlockAll: boolean, tests: Tests = {}): boolean {
  if (unlockAll || unit.number === 1) return true;
  const prev = units.find((u) => u.number === unit.number - 1);
  return !prev || Boolean(tests[prev.id]?.passed);
}

/** Inside a unit, a lesson opens once the one before it is done. */
export function isLessonUnlocked(unit: Unit, lessonIndex: number, done: Done, unlockAll: boolean, tests: Tests = {}): boolean {
  if (!isUnitUnlocked(unit, done, unlockAll, tests)) return false;
  if (unlockAll || lessonIndex === 0) return true;
  return Boolean(done[unit.lessons[lessonIndex - 1].id]);
}

/** The unit test opens when all the unit's lessons are done. */
export function isUnitTestOpen(unit: Unit, done: Done, unlockAll: boolean, tests: Tests = {}): boolean {
  return isUnitUnlocked(unit, done, unlockAll, tests) && (unlockAll || lessonsComplete(unit, done));
}

/** The final exam opens when every unit test is passed. */
export function isFinalExamOpen(tests: Tests, unlockAll: boolean): boolean {
  return unlockAll || units.every((u) => tests[u.id]?.passed);
}

export type NextStep =
  | { kind: 'lesson'; unit: Unit; lesson: Lesson; index: number }
  | { kind: 'test'; unit: Unit }
  | { kind: 'exam' }
  | null;

/** The next thing to do in course order: a lesson, a unit test or the final exam. */
export function nextStep(done: Done, tests: Tests = {}, levelsPassed: string[] = []): NextStep {
  for (const unit of units) {
    const index = unit.lessons.findIndex((l) => !done[l.id]);
    if (index >= 0) return { kind: 'lesson', unit, lesson: unit.lessons[index], index };
    if (!tests[unit.id]?.passed) return { kind: 'test', unit };
  }
  return levelsPassed.includes('A1') ? null : { kind: 'exam' };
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
