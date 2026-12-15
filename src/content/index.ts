// Content registry: every unit, plus lookups for lessons and words.
import type { Lesson, Unit, UpcomingUnit, Word } from '@/types/content';
import { unit01 } from './units/01-hallo';
import { unit02 } from './units/02-zahlen';
import { unit03 } from './units/03-familie';
import { unit04 } from './units/04-essen';
import { unit05 } from './units/05-wohnen';
import { unit06 } from './units/06-zeit';
import { unit07 } from './units/07-freizeit';
import { unit08 } from './units/08-einkaufen';
import { unit09 } from './units/09-stadt';
import { unit10 } from './units/10-gesundheit';
import { unit11 } from './units/11-arbeit';
import { unit12 } from './units/12-termine';

/** Level A1: all 12 units of the Goethe A1 syllabus. */
export const units: Unit[] = [unit01, unit02, unit03, unit04, unit05, unit06, unit07, unit08, unit09, unit10, unit11, unit12];

/** Units planned but not written yet (none for A1). */
export const upcomingUnits: UpcomingUnit[] = [];

const lessonIndex = new Map<string, { lesson: Lesson; unit: Unit; index: number }>();
const wordIndex = new Map<string, { word: Word; unit: Unit }>();

for (const unit of units) {
  unit.lessons.forEach((lesson, index) => {
    lessonIndex.set(lesson.id, { lesson, unit, index });
    if (lesson.kind !== 'grammar') {
      for (const word of lesson.words) {
        if (wordIndex.has(word.id)) console.warn(`Duplicate word id: ${word.id}`);
        wordIndex.set(word.id, { word, unit });
      }
    }
  });
}

export const allWords: Word[] = [...wordIndex.values()].map((w) => w.word);

export function findLesson(id: string) {
  return lessonIndex.get(id);
}

export function findWord(id: string) {
  return wordIndex.get(id);
}

export function findUnit(id: string) {
  return units.find((u) => u.id === id);
}

/** Total number of lessons in the course. */
export const totalLessons = units.reduce((n, u) => n + u.lessons.length, 0);

export function unitWords(unit: Unit): Word[] {
  return unit.lessons.flatMap((l) => (l.kind === 'grammar' ? [] : l.words));
}
