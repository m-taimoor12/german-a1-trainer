// Learning progress: XP, streak, lessons, review cards, pronunciation, quizzes,
// unit tests, games and exams. Everything is saved in localStorage.
// New fields fall back to their empty defaults, so older saved progress keeps working.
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
  quizzes: number;
}

export interface LessonRecord {
  score: number; // 0–100, best attempt
  completedOn: string;
  attempts: number;
}

export interface PronunciationRecord {
  attempts: number;
  correct: number;
  last: number;
  best: number;
}

/** A unit test or final exam: best score, pass flag and the questions of the last attempt. */
export interface TestRecord {
  attempts: number;
  best: number;
  last: number;
  passed: boolean;
  passedOn?: string;
  /** Question ids of the last attempt, avoided next time after a fail */
  lastIds: string[];
}

export interface ExamAttempt {
  date: string;
  score: number;
  passed: boolean;
  sections: Record<string, number>;
  mode: 'full' | 'practice';
}

/** Result of one answered question, used to find weak words. */
export interface AnswerOutcome {
  wordId?: string;
  correct: boolean;
}

interface ProgressState {
  xp: number;
  streak: number;
  lastActiveDay: string | null;
  activity: Record<string, DayActivity>;
  lessons: Record<string, LessonRecord>;
  cards: Record<string, SrsCard>;
  pronunciation: Record<string, PronunciationRecord>;
  /** How often each word was answered wrong (minus right answers), for weak-word practice */
  mistakes: Record<string, number>;
  unitTests: Record<string, TestRecord>;
  /** Daily quiz score per day */
  dailyQuiz: Record<string, number>;
  games: Record<string, { best: number; plays: number }>;
  exam: { attempts: ExamAttempt[]; lastIds: string[]; levelsPassed: string[] };
  /** Finished dialogues, stories, sound drills: id → date */
  done: Record<string, string>;

  addXp: (amount: number) => void;
  completeLesson: (lessonId: string, score: number, learnedWordIds: string[]) => number;
  gradeCard: (wordId: string, grade: Grade) => void;
  recordPronunciation: (wordId: string, verdict: Verdict, score: number) => number;
  recordAnswers: (answers: AnswerOutcome[]) => void;
  recordDailyQuiz: (score: number) => number;
  recordUnitTest: (unitId: string, score: number, passed: boolean, ids: string[]) => number;
  recordGame: (gameId: string, score: number) => { best: boolean; xp: number };
  recordExam: (attempt: ExamAttempt, ids: string[], level: string) => number;
  markDone: (id: string, xp?: number) => void;
  importProgress: (data: unknown) => boolean;
  reset: () => void;
}

const emptyDay = (): DayActivity => ({ xp: 0, lessons: 0, reviews: 0, spoken: 0, quizzes: 0 });

const initial = {
  xp: 0,
  streak: 0,
  lastActiveDay: null as string | null,
  activity: {} as Record<string, DayActivity>,
  lessons: {} as Record<string, LessonRecord>,
  cards: {} as Record<string, SrsCard>,
  pronunciation: {} as Record<string, PronunciationRecord>,
  mistakes: {} as Record<string, number>,
  unitTests: {} as Record<string, TestRecord>,
  dailyQuiz: {} as Record<string, number>,
  games: {} as Record<string, { best: number; plays: number }>,
  exam: { attempts: [] as ExamAttempt[], lastIds: [] as string[], levelsPassed: [] as string[] },
  done: {} as Record<string, string>,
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

        recordAnswers: (answers) => {
          const mistakes = { ...get().mistakes };
          for (const a of answers) {
            if (!a.wordId) continue;
            const n = (mistakes[a.wordId] ?? 0) + (a.correct ? -1 : 2);
            if (n <= 0) delete mistakes[a.wordId];
            else mistakes[a.wordId] = Math.min(n, 10);
          }
          set({ mistakes });
        },

        recordDailyQuiz: (score) => {
          const today = dateKey();
          const first = get().dailyQuiz[today] === undefined;
          set({ dailyQuiz: { ...get().dailyQuiz, [today]: Math.max(score, get().dailyQuiz[today] ?? 0) } });
          const gained = first ? 10 + Math.round(score / 10) : Math.round(score / 20);
          track({ xp: gained, quizzes: 1 });
          return gained;
        },

        recordUnitTest: (unitId, score, passed, ids) => {
          const prev = get().unitTests[unitId];
          const firstPass = passed && !prev?.passed;
          set({
            unitTests: {
              ...get().unitTests,
              [unitId]: {
                attempts: (prev?.attempts ?? 0) + 1,
                best: Math.max(score, prev?.best ?? 0),
                last: score,
                passed: Boolean(prev?.passed || passed),
                passedOn: prev?.passedOn ?? (passed ? dateKey() : undefined),
                lastIds: ids,
              },
            },
          });
          const gained = firstPass ? 30 : 5;
          track({ xp: gained, quizzes: 1 });
          return gained;
        },

        recordGame: (gameId, score) => {
          const prev = get().games[gameId] ?? { best: 0, plays: 0 };
          const best = prev.plays === 0 || score > prev.best;
          set({ games: { ...get().games, [gameId]: { best: Math.max(score, prev.best), plays: prev.plays + 1 } } });
          const gained = Math.min(15, 3 + Math.floor(score / 3));
          track({ xp: gained });
          return { best, xp: gained };
        },

        recordExam: (attempt, ids, level) => {
          const s = get();
          const firstPass = attempt.passed && attempt.mode === 'full' && !s.exam.levelsPassed.includes(level);
          set({
            exam: {
              attempts: [...s.exam.attempts, attempt].slice(-30),
              lastIds: ids,
              levelsPassed: firstPass ? [...s.exam.levelsPassed, level] : s.exam.levelsPassed,
            },
          });
          const gained = firstPass ? 100 : attempt.mode === 'full' ? 20 : 8;
          track({ xp: gained, quizzes: 1 });
          return gained;
        },

        markDone: (id, xp = 5) => {
          const first = !get().done[id];
          set({ done: { ...get().done, [id]: get().done[id] ?? dateKey() } });
          track({ xp: first ? xp : 1 });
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
        mistakes: s.mistakes,
        unitTests: s.unitTests,
        dailyQuiz: s.dailyQuiz,
        games: s.games,
        exam: s.exam,
        done: s.done,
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
  return { ...emptyDay(), ...activity[dateKey()] };
}
