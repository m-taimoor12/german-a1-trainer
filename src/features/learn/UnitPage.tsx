import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Check, ClipboardCheck, Lock, MessageSquareText, Play, Puzzle, Target } from 'lucide-react';
import { findUnit, unitWords } from '@/content';
import { useProgress } from '@/store/progress';
import { useSettings } from '@/store/settings';
import { isLessonUnlocked, isUnitTestOpen, isUnitUnlocked, UNIT_TEST_PASS, unitProgress } from '@/lib/progression';
import { ProgressBar } from '@/components/ui/Progress';
import { ButtonLink } from '@/components/ui/Button';
import { GermanWord, WordPicture } from '@/components/learning/WordBits';
import { SpeakButton } from '@/components/learning/SpeakButton';
import { cn, spokenText } from '@/lib/utils';
import type { Lesson } from '@/types/content';

const kindMeta: Record<Lesson['kind'], { icon: typeof BookOpen; label: string }> = {
  vocab: { icon: BookOpen, label: 'Vocabulary' },
  phrases: { icon: MessageSquareText, label: 'Phrases' },
  grammar: { icon: Puzzle, label: 'Grammar' },
};

export function UnitPage() {
  const { unitId = '' } = useParams();
  const unit = findUnit(unitId);
  const lessons = useProgress((s) => s.lessons);
  const tests = useProgress((s) => s.unitTests);
  const unlockAll = useSettings((s) => s.unlockAll);

  if (!unit || !isUnitUnlocked(unit, lessons, unlockAll, tests)) return <Navigate to="/learn" replace />;
  const test = tests[unit.id];
  const testOpen = isUnitTestOpen(unit, lessons, unlockAll, tests);

  const p = unitProgress(unit, lessons);
  const words = unitWords(unit);

  return (
    <div className="space-y-6">
      <Link to="/learn" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 hover:text-ink-900 dark:text-ink-300 dark:hover:text-paper">
        <ArrowLeft size={16} /> All units
      </Link>

      <header className="card overflow-hidden">
        <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl bg-gold-500/15 text-5xl" aria-hidden>{unit.emoji}</div>
          <div className="min-w-0 flex-1">
            <p className="eyebrow">Unit {unit.number} · {unit.titleEn}</p>
            <h1 className="mt-1 text-4xl font-semibold">{unit.title}</h1>
            <p className="mt-2 text-ink-500 dark:text-ink-300">{unit.description}</p>
            <div className="mt-4 flex items-center gap-3">
              <ProgressBar value={p.ratio} className="flex-1" label="Unit progress" />
              <span className="text-sm font-semibold tabular-nums text-ink-500">{p.completed}/{p.total}</span>
            </div>
          </div>
        </div>
        <div className="border-t border-ink-100 bg-ink-50/60 px-6 py-4 sm:px-8 dark:border-ink-800 dark:bg-ink-800/40">
          <p className="eyebrow mb-2 flex items-center gap-1.5"><Target size={13} /> You will learn to</p>
          <ul className="grid grid-cols-1 gap-1.5 text-sm text-ink-600 sm:grid-cols-2 dark:text-ink-200">
            {unit.goals.map((g) => (
              <li key={g} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-das" />{g}</li>
            ))}
          </ul>
        </div>
      </header>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Lessons</h2>
        <ol className="space-y-2.5">
          {unit.lessons.map((lesson, i) => {
            const done = lessons[lesson.id];
            const open = isLessonUnlocked(unit, i, lessons, unlockAll, tests);
            const meta = kindMeta[lesson.kind];
            return (
              <li key={lesson.id} className={cn('card flex items-center gap-4 p-4', !open && 'opacity-55')}>
                <span
                  className={cn(
                    'grid h-11 w-11 shrink-0 place-items-center rounded-xl text-sm font-bold',
                    done ? 'bg-das/12 text-das' : 'bg-ink-50 text-ink-500 dark:bg-ink-800 dark:text-ink-200',
                  )}
                >
                  {done ? <Check size={20} /> : <meta.icon size={19} />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{lesson.title}</p>
                  <p className="truncate text-sm text-ink-500 dark:text-ink-300">
                    {meta.label} · {lesson.subtitle}
                    {done && <span className="ml-1 text-das">· {done.score}%</span>}
                  </p>
                </div>
                {open ? (
                  <ButtonLink to={`/lesson/${lesson.id}`} size="sm" variant={done ? 'secondary' : 'primary'}>
                    {done ? 'Repeat' : <><Play size={14} fill="currentColor" /> Start</>}
                  </ButtonLink>
                ) : (
                  <Lock size={18} className="text-ink-300" aria-label="Locked" />
                )}
              </li>
            );
          })}
        </ol>

        {/* Unit test: opens after the last lesson, passing opens the next unit */}
        <div className={cn('mt-3 flex items-center gap-4 rounded-[var(--radius-card)] border-2 p-4', test?.passed ? 'border-das/40 bg-das/5' : testOpen ? 'border-gold-500 bg-gold-500/8' : 'border-dashed border-ink-200 dark:border-ink-800')}>
          <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-xl', test?.passed ? 'bg-das/15 text-das' : 'bg-gold-500/20 text-gold-600')}>
            {test?.passed ? <Check size={20} /> : <ClipboardCheck size={20} />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">Unit {unit.number} test</p>
            <p className="text-sm text-ink-500 dark:text-ink-300">
              {test?.passed
                ? `Passed with ${test.best}% ✅`
                : testOpen
                  ? `15 questions · pass ${UNIT_TEST_PASS}% to open the next unit${test ? ` · best ${test.best}%` : ''}`
                  : 'Finish all lessons to open the test'}
            </p>
          </div>
          {testOpen ? (
            <ButtonLink to={`/test/${unit.id}`} size="sm" variant={test?.passed ? 'secondary' : 'gold'}>{test?.passed ? 'Retake' : 'Start test'}</ButtonLink>
          ) : (
            <Lock size={18} className="text-ink-300" aria-label="Locked" />
          )}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Words in this unit <span className="text-base font-normal text-ink-400">({words.length})</span></h2>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {words.map((w) => (
            <div key={w.id} className="card flex items-center gap-3 p-3">
              <WordPicture word={w} size="sm" />
              <div className="min-w-0 flex-1">
                <p lang="de" className="truncate font-semibold"><GermanWord word={w} /></p>
                <p className="truncate text-sm text-ink-500 dark:text-ink-300">{w.en}</p>
              </div>
              <SpeakButton text={spokenText(w)} size="sm" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
