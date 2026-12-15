// A day-by-day plan from today to the exam: spreads the remaining lessons and unit
// tests over the days left and keeps the last days for full mock exams.
import { units } from '@/content';
import { addDays, daysBetween } from './dates';

export interface PlanItem {
  kind: 'lesson' | 'test' | 'mock' | 'quiz';
  id: string;
  label: string;
  href: string;
}

export interface PlanDay {
  date: string;
  items: PlanItem[];
}

interface Input {
  today: string;
  examDate: string;
  lessonsDone: Set<string>;
  testsPassed: Set<string>;
}

/** All remaining course steps in order (lessons, then that unit's test). */
export function remainingSteps({ lessonsDone, testsPassed }: Pick<Input, 'lessonsDone' | 'testsPassed'>): PlanItem[] {
  const steps: PlanItem[] = [];
  for (const u of units) {
    for (const l of u.lessons) {
      if (!lessonsDone.has(l.id)) steps.push({ kind: 'lesson', id: l.id, label: `Unit ${u.number} · ${l.title}`, href: `/lesson/${l.id}` });
    }
    if (!testsPassed.has(u.id)) steps.push({ kind: 'test', id: u.id, label: `Unit ${u.number} test`, href: `/test/${u.id}` });
  }
  return steps;
}

export function buildStudyPlan({ today, examDate, lessonsDone, testsPassed }: Input): PlanDay[] {
  const daysLeft = daysBetween(today, examDate); // the exam day itself is not a study day
  if (daysLeft <= 0) return [];
  const steps = remainingSteps({ lessonsDone, testsPassed });

  // Keep up to 2 final days for mock exams when there is time
  const mockDays = daysLeft >= 6 ? 2 : daysLeft >= 3 ? 1 : 0;
  const learnDays = Math.max(1, daysLeft - mockDays);
  const perDay = Math.ceil(steps.length / learnDays);

  const plan: PlanDay[] = [];
  for (let d = 0; d < daysLeft; d++) {
    const date = addDays(today, d);
    const items: PlanItem[] = [];
    if (d < learnDays) items.push(...steps.slice(d * perDay, (d + 1) * perDay));
    if (d >= learnDays || (d < learnDays && items.length === 0)) {
      items.push({ kind: 'mock', id: `mock-${date}`, label: 'Full mock exam (all 4 parts)', href: '/exam' });
    }
    items.push({ kind: 'quiz', id: `quiz-${date}`, label: 'Daily quiz + review', href: '/quiz/daily' });
    plan.push({ date, items });
  }
  return plan;
}
