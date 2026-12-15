// Shared bits for games: word choice, a countdown timer and the score bar.
import { useEffect, useRef, useState } from 'react';
import { Timer, Trophy } from 'lucide-react';
import type { Word } from '@/types/content';
import { units, unitWords, findWord } from '@/content';
import type { SrsCard } from '@/lib/srs';
import type { LessonRecord, TestRecord } from '@/store/progress';
import { isUnitUnlocked } from '@/lib/progression';
import { shuffle } from '@/lib/utils';
import { cn } from '@/lib/utils';

export interface GameProps {
  words: Word[];
  onEnd: (score: number, summary?: string) => void;
}

/**
 * Words for games: the learner's own words if there are enough,
 * otherwise every word from the units they can open.
 */
export function gameWords(
  cards: Record<string, SrsCard>,
  lessons: Record<string, LessonRecord>,
  tests: Record<string, TestRecord>,
  unlockAll: boolean,
): Word[] {
  const learned = Object.keys(cards).map((id) => findWord(id)?.word).filter((w): w is Word => Boolean(w));
  if (learned.length >= 16) return shuffle(learned);
  const open = units.filter((u) => isUnitUnlocked(u, lessons, unlockAll, tests)).flatMap(unitWords);
  return shuffle([...learned, ...open.filter((w) => !learned.includes(w))]);
}

/** Counts down from `seconds`; calls onDone once at zero. */
export function useCountdown(seconds: number, onDone: () => void, running = true) {
  const [left, setLeft] = useState(seconds);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (!running) return;
    if (left <= 0) {
      done.current();
      return;
    }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left, running]);
  return left;
}

/** Top bar inside a game: score, optional streak and time left. */
export function GameHud({ score, timeLeft, streak, total }: { score: number; timeLeft?: number; streak?: number; total?: number }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500/15 px-3 py-1.5 font-semibold text-gold-600 dark:text-gold-400">
        <Trophy size={16} /> {score}{total !== undefined && <span className="text-ink-400">/{total}</span>}
      </span>
      {streak !== undefined && streak >= 2 && <span className="rounded-full bg-flag-red/10 px-3 py-1.5 text-sm font-semibold text-flag-red">🔥 {streak} in a row</span>}
      {timeLeft !== undefined && (
        <span className={cn('ml-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold tabular-nums', timeLeft <= 10 ? 'bg-die/12 text-die' : 'bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-200')}>
          <Timer size={16} /> {timeLeft}s
        </span>
      )}
    </div>
  );
}
