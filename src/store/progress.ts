// Learning progress: XP, streak, finished lessons, review cards and
// pronunciation scores. Everything is saved in localStorage.
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { addDays, dateKey } from '@/lib/dates';
import { newCard, review, type Grade, type SrsCard } from '@/lib/srs';
import { XP } from '@/lib/xp';
import type { Verdict } from '@/lib/pronunciation';

export interface DayActivity {
  xp: number;
  lessons: number;
  reviews: number;
  spoken: number;
}

export interface LessonRecord {
  score: number; // 0–100, best attempt
  completedOn: string;
  attempts: number;
}

export interface PronunciationRecord {
  attempts: number;
  correct: number;
  /** Last score 0–100 */
  last: number;
  best: number;
}

interface ProgressState {
  xp: number;
  streak: number;
  lastActiveDay: string | null;
  activity: Record<string, DayActivity>;
  lessons: Record<string, LessonRecord>;
  cards: Record<string, SrsCard>;
  pronunciation: Record<string, PronunciationRecord>;

  addXp: (amount: number) => void;
  completeLesson: (lessonId: string, score: number, learnedWordIds: string[]) => number;
  gradeCard: (wordId: string, grade: Grade) => void;
  recordPronunciation: (wordId: string, verdict: Verdict, score: number) => number;
  importProgress: (data: unknown) => boolean;
  reset: () => void;
}

const emptyDay = (): DayActivity => ({ xp: 0, lessons: 0, reviews: 0, spoken: 0 });

const initial = {
  xp: 0,
  streak: 0,
  lastActiveDay: null as string | null,
  activity: {} as Record<string, DayActivity>,
  lessons: {} as Record<string, LessonRecord>,
  cards: {} as Record<string, SrsCard>,
  pronunciation: {} as Record<string, PronunciationRecord>,
};

/** Streak rule: active yesterday → +1, active today → same, otherwise restart at 1. */
function nextStreak(streak: number, last: string | null, today: string): number {
  if (last === today) return Math.max(streak, 1);
  if (last === addDays(today, -1)) return streak + 1;
  return 1;
}

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => {
      /** Bump today's counters, XP and the streak in one update. */
      const track = (patch: Partial<DayActivity>) => {
        const today = dateKey();
        const s = get();
        const day = { ...emptyDay(), ...s.activity[today] };
        (Object.keys(patch) as (keyof DayActivity)[]).forEach((k) => {
          day[k] += patch[k] ?? 0;
        });
        set({
          xp: s.xp + (patch.xp ?? 0),
          streak: nextStreak(s.streak, s.lastActiveDay, today),
          lastActiveDay: today,
          activity: { ...s.activity, [today]: day },
        });
      };

      return {
        ...initial,

        addXp: (amount) => track({ xp: amount }),

        completeLesson: (lessonId, score, learnedWordIds) => {
          const today = dateKey();
          const s = get();
          const prev = s.lessons[lessonId];
          const correctish = Math.round((score / 100) * Math.max(learnedWordIds.length, 4));
          // Full XP the first time, a smaller bonus for repeats
          const gained = prev ? Math.round(XP.lessonBase / 2) : XP.lessonBase + correctish * XP.perCorrect;

          const cards = { ...s.cards };
          learnedWordIds.forEach((id) => {
            if (!cards[id]) cards[id] = newCard(today);
          });

          set({
            cards,
            lessons: {
              ...s.lessons,
              [lessonId]: {
                score: Math.max(score, prev?.score ?? 0),
                completedOn: prev?.completedOn ?? today,
                attempts: (prev?.attempts ?? 0) + 1,
              },
            },
          });
          track({ xp: gained, lessons: 1 });
          return gained;
        },

        gradeCard: (wordId, grade) => {
          const today = dateKey();
          const card = get().cards[wordId] ?? newCard(today);
          set({ cards: { ...get().cards, [wordId]: review(card, grade, today) } });
          track({ xp: grade === 'again' ? 0 : XP.review, reviews: 1 });
        },

        recordPronunciation: (wordId, verdict, score) => {
          const prev = get().pronunciation[wordId] ?? { attempts: 0, correct: 0, last: 0, best: 0 };
          set({
            pronunciation: {
              ...get().pronunciation,
              [wordId]: {
                attempts: prev.attempts + 1,
                correct: prev.correct + (verdict === 'correct' ? 1 : 0),
                last: score,
                best: Math.max(prev.best, score),
              },
            },
          });
          const gained = verdict === 'correct' ? XP.pronounceCorrect : verdict === 'close' ? XP.pronounceClose : 0;
          track({ xp: gained, spoken: 1 });
          return gained;
        },

        importProgress: (data) => {
          if (!data || typeof data !== 'object') return false;
          const d = data as Partial<typeof initial>;
          if (typeof d.xp !== 'number' || typeof d.lessons !== 'object' || typeof d.cards !== 'object') return false;
          set({ ...initial, ...d });
          return true;
        },

        reset: () => set({ ...initial }),
      };
    },
    {
      name: 'wortweg-progress',
      version: 1,
      partialize: (s) => ({
        xp: s.xp,
        streak: s.streak,
        lastActiveDay: s.lastActiveDay,
        activity: s.activity,
        lessons: s.lessons,
        cards: s.cards,
        pronunciation: s.pronunciation,
      }),
    },
  ),
);

/** The streak to show: it is broken if the learner missed yesterday. */
export function visibleStreak(streak: number, lastActiveDay: string | null, today = dateKey()): number {
  if (!lastActiveDay) return 0;
  return lastActiveDay === today || lastActiveDay === addDays(today, -1) ? streak : 0;
}

export function todayActivity(activity: Record<string, DayActivity>): DayActivity {
  return activity[dateKey()] ?? emptyDay();
}
