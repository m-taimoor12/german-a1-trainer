// Content registry: every unit, plus lookups for lessons and words.
import type { Lesson, Unit, UpcomingUnit, Word } from '@/types/content';
import { unit01 } from './units/01-hallo';
import { unit02 } from './units/02-zahlen';
import { unit03 } from './units/03-familie';

export const units: Unit[] = [unit01, unit02, unit03];

/** The rest of the A1 syllabus, added in later updates. */
export const upcomingUnits: UpcomingUnit[] = [
  { number: 4, title: 'Essen & Trinken', titleEn: 'Food & drink', emoji: '🍽️' },
  { number: 5, title: 'Wohnen', titleEn: 'Home & furniture', emoji: '🛋️' },
  { number: 6, title: 'Zeit & Alltag', titleEn: 'Time & daily routine', emoji: '⏰' },
  { number: 7, title: 'Freizeit', titleEn: 'Free time & hobbies', emoji: '⚽' },
  { number: 8, title: 'Einkaufen & Kleidung', titleEn: 'Shopping & clothes', emoji: '🛍️' },
  { number: 9, title: 'Stadt & Verkehr', titleEn: 'City & transport', emoji: '🚋' },
  { number: 10, title: 'Körper & Gesundheit', titleEn: 'Body & health', emoji: '🩺' },
  { number: 11, title: 'Arbeit & Wetter', titleEn: 'Work & weather', emoji: '💼' },
  { number: 12, title: 'Termine & Nachrichten', titleEn: 'Appointments & messages', emoji: '✉️' },
];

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

export function unitWords(unit: Unit): Word[] {
  return unit.lessons.flatMap((l) => (l.kind === 'grammar' ? [] : l.words));
}
